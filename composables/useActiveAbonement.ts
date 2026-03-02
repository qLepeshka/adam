/**
 * @file composables/useActiveAbonement.ts
 * @description
 * Composable для получения и нормализации активного абонемента.
 *
 * Источник истины (бек):
 * - GET /catalog/student
 *
 * Что делает:
 * - Нормализует разнородные поля абонемента в единый VM.
 * - Возвращает UI-статусы (loading/none/active/empty/expired/paused).
 * - Поддерживает обновление по запросу (fetchActiveAbonement).
 */
import { computed, ref } from 'vue';

// =========================
// Types
// =========================
export type AbonementStatus = 'active' | 'expired' | 'paused' | 'cancelled' | 'unknown';

export type AbonementUiState = 'loading' | 'none' | 'active' | 'empty' | 'expired' | 'paused';

export type ActiveAbonementVm = {
  id: number;
  title: string;
  total: number;
  left: number;
  progressPercent: number; // left/total * 100 (0..100)
  classTypeName?: string;
  expiresAt?: string | null;
};

export type StudentAbonementDto = {
  // sa.*
  id: number;
  student_id?: number;
  abonement_id?: number;
  payment_id?: number | null;
  status?: 'active' | 'expired' | 'paused' | 'cancelled' | string;

  // joined fields
  abonement_name?: string;
  original_price?: number | string;
  final_price?: number | string;
  session_count?: number | string;
  duration_days?: number | string;
  class_type_name?: string;
  class_type_id?: number | string;

  // sessions counters (варианты имен)
  remaining_sessions?: number | string;
  sessions_left?: number | string;
  left_sessions?: number | string;

  used_sessions?: number | string;
  sessions_used?: number | string;
  used?: number | string;
  sessions_spent?: number | string;

  // expiry
  expiry_date?: string; // ISO from /catalog/student (у тебя именно оно)
  expires_at?: string; // fallback
  starts_at?: string;

  notes?: string | null;

  // fallback
  [k: string]: unknown;
};

export type AbonementUi = {
  state: AbonementUiState;

  title: string;
  captionKey: AbonementUiCaptionKey;
  left: number;
  total: number;
  leftText: string;
  canShowNumbers: boolean;

  // progress bar percent (used/total)
  percent: number;

  // receipts (future)
  canOpenReceipt: boolean;
  receiptTitleKey: AbonementUiReceiptTitleKey;
  paymentId: number | null;
};

export type AbonementCtaKey =
  | 'cta.loading'
  | 'cta.none'
  | 'cta.expired'
  | 'cta.empty'
  | 'cta.active';

export type AbonementUiCaptionKey =
  | 'caption.loading'
  | 'caption.none'
  | 'caption.active'
  | 'caption.empty'
  | 'caption.expired'
  | 'caption.paused';

export type AbonementUiReceiptTitleKey = 'receipt.available' | 'receipt.unavailable';

// =========================
// Helpers (safe parsing)
// =========================
function num(v: unknown): number | null {
  const n = typeof v === 'string' ? Number(v) : typeof v === 'number' ? v : NaN;
  return Number.isFinite(n) ? n : null;
}

function firstNumber(...vals: unknown[]): number | null {
  for (const v of vals) {
    const n = num(v);
    if (n !== null) return n;
  }
  return null;
}

function firstString(...vals: unknown[]): string | null {
  for (const v of vals) {
    if (typeof v === 'string' && v.trim()) return v;
  }
  return null;
}

function clamp01_100(n: number): number {
  return Math.max(0, Math.min(100, n));
}

function normalizeStatus(raw: unknown): AbonementStatus {
  const s = String(raw ?? '')
    .toLowerCase()
    .trim();
  if (s === 'active') return 'active';
  if (s === 'expired') return 'expired';
  if (s === 'paused') return 'paused';
  if (s === 'cancelled' || s === 'canceled') return 'cancelled';
  return 'unknown';
}

function parseIsoMs(iso: unknown): number | null {
  if (typeof iso !== 'string' || !iso.trim()) return null;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : null;
}

function isExpired(dto: StudentAbonementDto): boolean {
  const st = normalizeStatus(dto.status);
  if (st === 'expired') return true;

  // Если бэк вдруг не проставил status, но дата уже прошла — считаем expired.
  const t = parseIsoMs(dto.expiry_date ?? dto.expires_at);
  return t !== null ? t < Date.now() : false;
}

function dtoToVm(dto: StudentAbonementDto): ActiveAbonementVm {
  const total =
    firstNumber(
      dto.session_count,
      (dto as any).total_sessions,
      (dto as any).sessions_total,
      (dto as any).total,
    ) ?? 0;

  const used = firstNumber(dto.used_sessions, dto.sessions_used, dto.used, dto.sessions_spent) ?? 0;

  const left =
    firstNumber(dto.remaining_sessions, dto.sessions_left, dto.left_sessions, (dto as any).left) ??
    Math.max(0, total - used);

  const title = firstString(dto.abonement_name, (dto as any).name) ?? `Абонемент #${dto.id}`;

  // ВАЖНО: percent = осталось/всего (progress bar "остаток")
  const leftSafe = Math.max(0, Math.min(total, left));
  const percent = total > 0 ? Math.round((leftSafe / total) * 100) : 0;

  return {
    id: dto.id,
    title,
    total: Math.max(0, total),
    left: Math.max(0, left),
    progressPercent: clamp01_100(percent),
    classTypeName: firstString(dto.class_type_name) ?? undefined,
    expiresAt: firstString(dto.expiry_date, dto.expires_at) ?? null,
  };
}

// =========================
// UI mapping (no template logic)
// =========================
function stateFromDto(
  dto: StudentAbonementDto | null,
  isLoading: boolean,
  vm: ActiveAbonementVm | null,
): AbonementUiState {
  if (isLoading) return 'loading';
  if (!dto || !vm) return 'none';

  const st = normalizeStatus(dto.status);

  if (isExpired(dto)) return 'expired';
  if (st === 'paused') return 'paused';

  if (vm.total <= 0) return 'none';
  if (vm.left <= 0) return 'empty';
  if (st === 'active' || st === 'unknown') return 'active';

  return 'none';
}

function captionKeyByState(state: AbonementUiState): AbonementUiCaptionKey {
  const map: Record<AbonementUiState, AbonementUiCaptionKey> = {
    loading: 'caption.loading',
    none: 'caption.none',
    active: 'caption.active',
    empty: 'caption.empty',
    expired: 'caption.expired',
    paused: 'caption.paused',
  };
  return map[state];
}

function ctaKeyByState(state: AbonementUiState): AbonementCtaKey {
  const map: Record<AbonementUiState, AbonementCtaKey> = {
    loading: 'cta.loading',
    none: 'cta.none',
    active: 'cta.active',
    empty: 'cta.empty',
    expired: 'cta.expired',
    paused: 'cta.none', // можно перекинуть в отдельный CTA, если надо
  };
  return map[state];
}

// =========================
// Composable
// =========================
export function useActiveAbonement() {
  const { makeRequestAxios } = useAxios();

  // -------------------------
  // State
  // -------------------------
  const abonements = ref<StudentAbonementDto[]>([]);
  const isLoading = ref(false);
  const errorText = ref<string | null>(null);

  // -------------------------
  // Fetch
  // -------------------------
  async function fetchActiveAbonement(opts?: { spinner?: boolean }): Promise<void> {
    const spinner = opts?.spinner ?? false;

    isLoading.value = true;
    errorText.value = null;

    const { data, error } = await makeRequestAxios<StudentAbonementDto[]>(
      'GET',
      'catalog/student',
      undefined,
      { spinner },
    );

    if (error) {
      errorText.value = String(error);
      abonements.value = [];
      isLoading.value = false;
      return;
    }

    abonements.value = Array.isArray(data) ? data : [];
    isLoading.value = false;
  }

  // -------------------------
  // Domain: choose "best" abonement
  // -------------------------
  const activeDto = computed<StudentAbonementDto | null>(() => {
    const list = abonements.value;
    if (!list.length) return null;

    // 1) strict active first
    const active = list.find(x => normalizeStatus(x.status) === 'active');
    if (active) return active;

    // 2) if none active, prefer paused (still a valid "has abonement" state)
    const paused = list.find(x => normalizeStatus(x.status) === 'paused');
    if (paused) return paused;

    // 3) else take the newest-ish by expiry date (fallback)
    const sorted = [...list].sort((a, b) => {
      const ta = parseIsoMs(a.expiry_date ?? a.expires_at) ?? 0;
      const tb = parseIsoMs(b.expiry_date ?? b.expires_at) ?? 0;
      return tb - ta;
    });

    return sorted[0] ?? null;
  });

  const activeVm = computed<ActiveAbonementVm | null>(() => {
    const dto = activeDto.value;
    return dto ? dtoToVm(dto) : null;
  });

  // -------------------------
  // UI VM (shared between pages)
  // -------------------------
  const uiState = computed<AbonementUiState>(() =>
    stateFromDto(activeDto.value, isLoading.value, activeVm.value),
  );

  const ui = computed<AbonementUi>(() => {
    const dto = activeDto.value;
    const vm = activeVm.value;

    const state = uiState.value;

    const title = vm?.title ?? 'Абонемент';
    const total = vm?.total ?? 0;
    const left = vm?.left ?? 0;

    const canShowNumbers = state !== 'none' && state !== 'loading';
    const leftText = canShowNumbers ? `${left} из ${total}` : '— из —';

    const paymentId = dto?.payment_id ? Number(dto.payment_id) : null;
    const canOpenReceipt = Boolean(paymentId);
    const receiptTitleKey: AbonementUiReceiptTitleKey = canOpenReceipt
      ? 'receipt.available'
      : 'receipt.unavailable';

    const percent =
      state === 'active' || state === 'empty' || state === 'paused'
        ? (vm?.progressPercent ?? 0)
        : 0;

    return {
      state,
      title,
      captionKey: captionKeyByState(state),
      left,
      total,
      leftText,
      canShowNumbers,
      percent: clamp01_100(percent),
      canOpenReceipt,
      receiptTitleKey,
      paymentId,
    };
  });

  const canAddLesson = computed<boolean>(() => uiState.value === 'active');

  const ctaKey = computed<AbonementCtaKey>(() => ctaKeyByState(uiState.value));

  return {
    // raw data
    abonements,
    activeDto,
    activeVm,

    // ui
    uiState,
    ui,
    ctaKey,
    canAddLesson,

    // meta
    isLoading,
    errorText,

    // actions
    fetchActiveAbonement,
  };
}

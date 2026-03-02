import { computed, ref } from 'vue';

/**
 * Тип медиа-разрешения, с которым работаем:
 * - `audio` — микрофон
 * - `video` — камера
 */
export type MediaPermissionKind = 'audio' | 'video';

/**
 * Расширенное состояние разрешений, приводимое к удобному UI-формату.
 *
 * @remarks
 * - `unknown` — состояние неизвестно (нет Permissions API / query упал / ещё не проверяли)
 * - `missing` — устройства нет или оно недоступно (например, нет камеры/микрофона)
 */
export type PermissionStateEx = 'granted' | 'denied' | 'prompt' | 'unknown' | 'missing';

/**
 * Composition-функция для проверки и запроса разрешений на микрофон/камеру.
 *
 * @description
 * Даёт:
 * - реактивные состояния разрешений по аудио/видео
 * - флаги для UI (например, показывать ли ошибку)
 * - методы:
 *   - `checkPermissions()` — “тихая” проверка через Permissions API (если доступно)
 *   - `requestPermission(kind)` — явный запрос через `getUserMedia`
 *
 * @remarks
 * ⚠️ Permissions API (`navigator.permissions.query`) может быть недоступен или падать
 * для `camera`/`microphone` в некоторых браузерах/контекстах — в таком случае состояния
 * остаются `unknown`, чтобы не показывать ложную ошибку пользователю.
 *
 * @returns Набор реактивных состояний, computed-флагов и методов управления.
 */
export function useMediaPermissions() {
  /**
   * Флаг активной проверки/запроса разрешений (удобно для спиннера/disable кнопок).
   */
  const isCheckingPermissions = ref(false);

  /**
   * Текущее состояние разрешения на микрофон.
   *
   * @defaultValue 'unknown'
   */
  const audioState = ref<PermissionStateEx>('unknown');

  /**
   * Текущее состояние разрешения на камеру.
   *
   * @defaultValue 'unknown'
   */
  const videoState = ref<PermissionStateEx>('unknown');

  /**
   * Последняя ошибка запроса разрешения (для UX/логов).
   *
   * @remarks
   * Заполняется только при неуспешном `requestPermission`.
   */
  const lastRequestError = ref<{
    kind: MediaPermissionKind;
    name?: string;
    message?: string;
  } | null>(null);

  /**
   * Разрешение на микрофон выдано.
   */
  const audioGranted = computed(() => audioState.value === 'granted');

  /**
   * Разрешение на камеру выдано.
   */
  const videoGranted = computed(() => videoState.value === 'granted');

  /**
   * Ошибка по микрофону для UI.
   *
   * @remarks
   * Показываем “звёздочку”/ошибку только когда точно:
   * - доступ запрещён (`denied`)
   * - устройства нет (`missing`)
   */
  const audioPermissionError = computed(
    () => audioState.value === 'denied' || audioState.value === 'missing',
  );

  /**
   * Ошибка по камере для UI.
   *
   * @remarks
   * Показываем “звёздочку”/ошибку только когда точно:
   * - доступ запрещён (`denied`)
   * - устройства нет (`missing`)
   */
  const videoPermissionError = computed(
    () => videoState.value === 'denied' || videoState.value === 'missing',
  );

  /**
   * Устанавливает состояние разрешения для указанного типа медиа.
   *
   * @param kind - `audio` (микрофон) или `video` (камера)
   * @param state - новое состояние
   */
  const setState = (kind: MediaPermissionKind, state: PermissionStateEx) => {
    if (kind === 'audio') audioState.value = state;
    else videoState.value = state;
  };

  /**
   * Возвращает текущее состояние разрешения для указанного типа медиа.
   *
   * @param kind - `audio` (микрофон) или `video` (камера)
   * @returns Текущее состояние (`PermissionStateEx`)
   */
  const getState = (kind: MediaPermissionKind) =>
    kind === 'audio' ? audioState.value : videoState.value;

  /**
   * Тихая проверка разрешений через Permissions API (если поддерживается).
   *
   * @remarks
   * - Не триггерит системные диалоги.
   * - В некоторых браузерах `navigator.permissions.query` недоступен или падает
   *   для `camera`/`microphone` — тогда оставляем состояния как есть (обычно `unknown`).
   *
   * @example
   * ```ts
   * onMounted(() => checkPermissions());
   * ```
   */
  const checkPermissions = async () => {
    try {
      if (!('permissions' in navigator) || typeof navigator.permissions?.query !== 'function') {
        // Неизвестно — оставляем unknown (без “ошибки”)
        return;
      }

      const [mic, cam] = await Promise.all([
        navigator.permissions.query({ name: 'microphone' as PermissionName }),
        navigator.permissions.query({ name: 'camera' as PermissionName }),
      ]);

      const map = (s: PermissionState): PermissionStateEx => {
        if (s === 'granted') return 'granted';
        if (s === 'denied') return 'denied';
        return 'prompt';
      };

      audioState.value = map(mic.state);
      videoState.value = map(cam.state);
    } catch (e) {
      // Если API есть, но query падает — просто оставим unknown
      console.warn('[useMediaPermissions] checkPermissions failed:', e);
    }
  };

  /**
   * Явный запрос разрешения через `navigator.mediaDevices.getUserMedia`.
   *
   * @description
   * - Успех => `state = granted` и сразу останавливаем треки (стрим не нужен дальше).
   * - `NotAllowedError`/`SecurityError` => `state = denied`
   * - `NotFoundError`/`OverconstrainedError` => `state = missing`
   * - прочее => состояние не ухудшаем (если было `unknown`, оставляем `unknown`)
   *
   * @param kind - `audio` (микрофон) или `video` (камера)
   * @returns `true`, если разрешение успешно получено, иначе `false`
   *
   * @example
   * ```ts
   * const ok = await requestPermission('audio');
   * if (!ok) console.log(lastRequestError.value);
   * ```
   */
  const requestPermission = async (kind: MediaPermissionKind): Promise<boolean> => {
    try {
      isCheckingPermissions.value = true;
      lastRequestError.value = null;

      const constraints: MediaStreamConstraints =
        kind === 'audio' ? { audio: true, video: false } : { audio: false, video: true };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      stream.getTracks().forEach(t => {
        t.stop();
      });

      setState(kind, 'granted');
      return true;
    } catch (err) {
      const e = err as Error & { name?: string };

      lastRequestError.value = { kind, name: e.name, message: e.message };

      if (e.name === 'NotAllowedError' || e.name === 'SecurityError') {
        setState(kind, 'denied');
      } else if (e.name === 'NotFoundError' || e.name === 'OverconstrainedError') {
        setState(kind, 'missing');
      } else {
        // Не знаем точно (может быть AbortError и т.п.)
        // Оставим текущий state, но если он был unknown — не превращаем в denied
        if (getState(kind) === 'unknown') setState(kind, 'unknown');
      }

      return false;
    } finally {
      isCheckingPermissions.value = false;
    }
  };

  return {
    // state
    isCheckingPermissions,
    audioState,
    videoState,
    lastRequestError,

    // flags
    audioGranted,
    videoGranted,
    audioPermissionError,
    videoPermissionError,

    // actions
    checkPermissions,
    requestPermission,
  };
}

<template>
  <div
    v-if="password"
    class="card-interactive relative overflow-hidden rounded-[22px] bg-[linear-gradient(138.33deg,#FFFFFF_23.55%,#F3F6FA_114.45%)] p-5 ring-1 ring-black/5"
  >
    <div class="card-border" />
    <div
      class="card-glow bg-[radial-gradient(220px_160px_at_22%_10%,rgba(21,101,216,0.18),transparent_68%)]"
    />
    <div class="card-sheen bg-white/35 blur-[1px]" />

    <div class="relative">
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
          <div class="text-[13px] font-semibold text-[#1F2330]">Надёжность пароля</div>
          <div class="mt-1 text-[12px] leading-4 text-black/55">
            {{ isValid ? 'Все требования соблюдены.' : 'Выполните требования ниже.' }}
          </div>
        </div>

        <div
          class="inline-flex shrink-0 items-center rounded-full px-3 py-1 text-[12px] font-semibold ring-1"
          :class="
            isValid
              ? 'bg-black text-white ring-black/10'
              : 'bg-white/70 text-black/60 ring-black/10'
          "
        >
          {{ strengthLabel }}
        </div>
      </div>

      <!-- smooth bar (transform-based, no width jitter) -->
      <div class="mt-4">
        <div class="relative h-[12px] w-full overflow-hidden rounded-full bg-black/10">
          <div
            class="absolute inset-0 opacity-[0.65]"
            style="
              background: radial-gradient(
                80% 140% at 20% 0%,
                rgba(255, 255, 255, 0.9),
                transparent 62%
              );
            "
            aria-hidden="true"
          />
          <div
            class="bg-primary h-full origin-left rounded-full transition-transform duration-500 ease-out"
            :style="{ transform: `scaleX(${Math.max(0.06, Math.min(1, strengthPercent / 100))})` }"
          />
        </div>

        <div class="mt-2 flex items-center justify-between text-[11px] text-black/45">
          <span>Слабый</span>
          <span>Сильный</span>
        </div>
      </div>

      <!-- requirements list -->
      <div class="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div
          class="flex items-center justify-between rounded-[16px] bg-white/70 px-4 py-3 ring-1 ring-black/10"
        >
          <span class="text-[12px] font-semibold text-[#202020]">8+ символов</span>
          <span
            class="text-[12px] font-semibold"
            :class="req.minLen ? 'text-black' : 'text-black/35'"
          >
            {{ req.minLen ? 'Готово' : 'Нужно' }}
          </span>
        </div>

        <div
          class="flex items-center justify-between rounded-[16px] bg-white/70 px-4 py-3 ring-1 ring-black/10"
        >
          <span class="text-[12px] font-semibold text-[#202020]">Без пробелов</span>
          <span
            class="text-[12px] font-semibold"
            :class="req.noSpaces ? 'text-black' : 'text-black/35'"
          >
            {{ req.noSpaces ? 'Готово' : 'Нужно' }}
          </span>
        </div>

        <div
          class="flex items-center justify-between rounded-[16px] bg-white/70 px-4 py-3 ring-1 ring-black/10"
        >
          <span class="text-[12px] font-semibold text-[#202020]">Строчная буква</span>
          <span
            class="text-[12px] font-semibold"
            :class="req.lower ? 'text-black' : 'text-black/35'"
          >
            {{ req.lower ? 'Готово' : 'Нужно' }}
          </span>
        </div>

        <div
          class="flex items-center justify-between rounded-[16px] bg-white/70 px-4 py-3 ring-1 ring-black/10"
        >
          <span class="text-[12px] font-semibold text-[#202020]">Заглавная буква</span>
          <span
            class="text-[12px] font-semibold"
            :class="req.upper ? 'text-black' : 'text-black/35'"
          >
            {{ req.upper ? 'Готово' : 'Нужно' }}
          </span>
        </div>

        <div
          class="flex items-center justify-between rounded-[16px] bg-white/70 px-4 py-3 ring-1 ring-black/10"
        >
          <span class="text-[12px] font-semibold text-[#202020]">Минимум одна цифра</span>
          <span
            class="text-[12px] font-semibold"
            :class="req.digit ? 'text-black' : 'text-black/35'"
          >
            {{ req.digit ? 'Готово' : 'Нужно' }}
          </span>
        </div>

        <div
          class="group relative flex items-center justify-between rounded-[16px] bg-white/70 px-4 py-3 ring-1 ring-black/10"
        >
          <span class="text-[12px] font-semibold text-[#202020]">Спецсимвол</span>
          <span
            class="text-[12px] font-semibold"
            :class="req.special ? 'text-black' : 'text-black/35'"
          >
            {{ req.special ? 'Готово' : 'Нужно' }}
          </span>

          <div
            class="pointer-events-none absolute -top-2 right-3 z-10 hidden -translate-y-full rounded-[14px] bg-black px-3 py-2 text-[11px] leading-4 text-white shadow-lg group-hover:block"
          >
            <div class="font-semibold">Допустимые:</div>
            <div class="mt-1 font-mono">
              {{ SPECIAL_CHARS }}
            </div>
          </div>
        </div>
      </div>

      <div v-if="!isValid && helperText" class="mt-3 text-[12px] leading-4 text-black/45">
        {{ helperText }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, watch } from 'vue';

  const props = defineProps<{
    password: string;
    /** v-model:valid */
    valid?: boolean;
    mode?: 'register' | 'settings';
  }>();

  const emit = defineEmits<{
    (e: 'update:valid', v: boolean): void;
  }>();

  const SPECIAL_CHARS = `! @ # $ % ^ & * ( ) _ - + = [ ] { } ; : ' " , . < > / ? \\ | ~ \``;

  // =========================
  // Password requirements (Unicode-aware)
  // =========================
  const req = computed(() => {
    const p = String(props.password ?? '');

    const minLen = p.length >= 8;
    const lower = /\p{Ll}/u.test(p);
    const upper = /\p{Lu}/u.test(p);
    const digit = /\p{Nd}/u.test(p);
    const noSpaces = !/\s/u.test(p);
    const special = /[!@#$%^&*()_\-+=[\]{};:'",.<>/?\\|~`]/.test(p);

    return { minLen, lower, upper, digit, noSpaces, special };
  });

  const isValid = computed<boolean>(() => {
    const r = req.value;
    return r.minLen && r.lower && r.upper && r.digit && r.noSpaces && r.special;
  });

  const strengthPercent = computed<number>(() => {
    const r = req.value;
    const checks = [r.minLen, r.lower, r.upper, r.digit, r.noSpaces, r.special].filter(
      Boolean,
    ).length;

    // 0..100, визуально “богато”
    const base = (checks / 6) * 85;
    const lenBonus = Math.max(0, Math.min(15, (String(props.password).length - 8) * 2.5));

    return Math.round(Math.max(6, Math.min(100, base + lenBonus)));
  });

  const strengthLabel = computed<string>(() => {
    const v = strengthPercent.value;
    if (isValid.value && v >= 80) return 'Сильный';
    if (v >= 55) return 'Нормальный';
    if (v >= 30) return 'Слабый';
    return 'Очень слабый';
  });

  const helperText = computed(() => {
    if (isValid.value) return '';
    return props.mode === 'settings'
      ? 'Смена пароля станет доступна, когда все требования будут выполнены.'
      : 'Регистрация станет доступна, когда все требования будут выполнены.';
  });

  // отдаём наружу valid
  watch(
    () => isValid.value,
    v => {
      emit('update:valid', v);
    },
    { immediate: true },
  );
</script>

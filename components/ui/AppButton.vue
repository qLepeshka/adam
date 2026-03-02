<template>
  <button
    v-bind="$attrs"
    :type="nativeType"
    :disabled="disabled || loading"
    class="btn-interactive inline-flex items-center justify-center gap-2 whitespace-nowrap"
    :class="[
      variantClass,
      selectedClass,
      className,
      fullWidth ? 'w-full' : '',
      disabled || loading ? 'cursor-not-allowed opacity-70' : '',
      presetFxClass,
    ]"
    :style="rootStyle"
    @click="onClick"
  >
    <!-- fx layers -->
    <span class="btn-border" aria-hidden="true" />
    <span class="btn-glow" aria-hidden="true" />
    <span class="btn-glow-white" aria-hidden="true" />
    <span class="btn-sheen" aria-hidden="true" />
    <span class="btn-micro-sheen" aria-hidden="true" />
    <span class="btn-top-highlight" aria-hidden="true" />

    <slot name="left" />
    <span class="relative leading-none" :style="textStyle">
      <slot>{{ label }}</slot>
    </span>
    <slot name="right" />

    <span v-if="loading" class="btn-spinner" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  type ButtonPreset = 'black' | 'blackGradient' | 'primary' | 'white';
  type NativeButtonType = 'button' | 'submit' | 'reset';
  type PxOrCss = number | string;

  const props = withDefaults(
    defineProps<{
      label?: string;
      preset?: ButtonPreset;
      nativeType?: NativeButtonType;
      disabled?: boolean;
      loading?: boolean;
      selected?: boolean;
      height?: PxOrCss;
      width?: PxOrCss;
      fullWidth?: boolean;
      px?: PxOrCss;
      py?: PxOrCss;
      fontSize?: PxOrCss;
      radius?: PxOrCss;
      maxWidth?: PxOrCss;
      className?: string;
    }>(),
    {
      preset: 'black',
      nativeType: 'button',
      disabled: false,
      loading: false,
      selected: false,
      height: 44,
      px: 20,
      py: 0,
      fontSize: 14,
      radius: 14,
      fullWidth: false,
      className: '',
      label: '',
      width: undefined,
      maxWidth: undefined,
    },
  );

  const emit = defineEmits<{ (e: 'click', ev: MouseEvent): void }>();

  function onClick(ev: MouseEvent) {
    if (props.disabled || props.loading) return;
    if (props.nativeType === 'submit') return;
    emit('click', ev);
  }

  const variantClass = computed(() => {
    const base =
      'transition-[transform,box-shadow,filter,background-color,border-color,color,opacity] duration-200 ease-out ' +
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white ' +
      'select-none';

    switch (props.preset) {
      case 'black':
        return [base, 'bg-[#1F2330] text-white', 'focus-visible:ring-[#1F2330]/20'].join(' ');

      case 'blackGradient':
        return [base, 'text-white', 'focus-visible:ring-[#1F2330]/20'].join(' ');

      case 'primary':
        return [base, 'bg-primary text-white', 'focus-visible:ring-primary/35'].join(' ');

      case 'white':
        return [
          base,
          'bg-white text-[#1F2330] border border-[#1F2330]/15',
          'focus-visible:ring-[#1F2330]/15',
        ].join(' ');

      default:
        return [base, 'bg-[#1F2330] text-white'].join(' ');
    }
  });

  const presetFxClass = computed(() => `btn-fx--${props.preset ?? 'black'}`);

  const selectedClass = computed(() =>
    props.selected ? 'ring-2 ring-primary/35 ring-offset-2 ring-offset-white' : '',
  );

  const rootStyle = computed<Record<string, string>>(() => {
    const s: Record<string, string> = {};
    if (props.preset === 'blackGradient') {
      s.background = 'linear-gradient(100.07deg, #202020 17.44%, #868686 162.64%)';
    }

    const h = typeof props.height === 'number' ? `${props.height}px` : String(props.height);
    s.height = h;
    s.minHeight = h;

    if (props.px !== undefined) {
      const px = typeof props.px === 'number' ? `${props.px}px` : String(props.px);
      s.paddingLeft = px;
      s.paddingRight = px;
    }
    if (props.py !== undefined) {
      const py = typeof props.py === 'number' ? `${props.py}px` : String(props.py);
      s.paddingTop = py;
      s.paddingBottom = py;
    }

    if (!props.fullWidth && props.width !== undefined) {
      s.width = typeof props.width === 'number' ? `${props.width}px` : String(props.width);
    }
    if (props.maxWidth !== undefined) {
      s.maxWidth =
        typeof props.maxWidth === 'number' ? `${props.maxWidth}px` : String(props.maxWidth);
    }

    s.borderRadius = typeof props.radius === 'number' ? `${props.radius}px` : String(props.radius);
    return s;
  });

  const textStyle = computed<Record<string, string>>(() => ({
    fontSize: typeof props.fontSize === 'number' ? `${props.fontSize}px` : String(props.fontSize),
  }));
</script>

<style scoped>
  .btn-interactive {
    position: relative;
    overflow: hidden;
    will-change: transform;
    transform: translateZ(0);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
  }

  /* чуть мягче, но “дороже”: меньше прыжок, больше глубина */
  .btn-interactive:hover {
    transform: translateY(-1px);
    box-shadow:
      0 18px 54px rgba(0, 0, 0, 0.12),
      0 2px 0 rgba(255, 255, 255, 0.05) inset;
  }
  .btn-interactive:active {
    transform: translateY(0) scale(0.992);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  }

  /* ===== Layers ===== */
  .btn-border,
  .btn-glow,
  .btn-glow-white,
  .btn-sheen,
  .btn-micro-sheen,
  .btn-top-highlight {
    position: absolute;
    inset: 0;
    pointer-events: none;
    border-radius: inherit;
  }

  /* “дорогая” окантовка: внутренняя линия + лёгкая внешняя подсветка */
  .btn-border {
    box-shadow:
      inset 0 0 0 1px var(--btn-border, rgba(0, 0, 0, 0.06)),
      0 1px 0 rgba(255, 255, 255, 0.08);
  }

  /* основная аура */
  .btn-glow {
    opacity: 0;
    transition: opacity 0.28s ease;
    background: radial-gradient(
      320px 240px at 18% 18%,
      var(--btn-glow-color, rgba(0, 0, 0, 0.12)),
      transparent 72%
    );
  }
  .btn-interactive:hover .btn-glow {
    opacity: 1;
  }

  /* белый “стеклянный” подсвет */
  .btn-glow-white {
    opacity: 0;
    transition: opacity 0.28s ease;
    background: radial-gradient(
      320px 220px at 22% 10%,
      var(--btn-glow-white, rgba(255, 255, 255, 0.3)),
      transparent 70%
    );
  }
  .btn-interactive:hover .btn-glow-white {
    opacity: 1;
  }

  /* верхний хайлайт как у премиум-материалов (не квадрат, а тонкая дуга) */
  .btn-top-highlight {
    opacity: 0;
    transition: opacity 0.28s ease;
    background: linear-gradient(
      180deg,
      var(--btn-top-highlight, rgba(255, 255, 255, 0.22)) 0%,
      rgba(255, 255, 255, 0.1) 18%,
      transparent 55%
    );
    mix-blend-mode: soft-light;
  }
  .btn-interactive:hover .btn-top-highlight {
    opacity: 1;
  }

  /* ===== Sheen (узкая диагональная полоса с мягкими краями) ===== */
  .btn-sheen {
    inset: -45% -65%;
    opacity: 0;
    transform: translateX(-42%) rotate(14deg);
    transition:
      transform 0.7s cubic-bezier(0.2, 0.9, 0.2, 1),
      opacity 0.3s ease;
    filter: blur(7px);
    background: linear-gradient(
      90deg,
      transparent 0%,
      transparent 44%,
      var(--btn-sheen-color, rgba(255, 255, 255, 0.18)) 50%,
      transparent 56%,
      transparent 100%
    );
  }

  /* micro-sheen — тоньше/ярче, создаёт эффект “двух источников света” */
  .btn-micro-sheen {
    inset: -50% -70%;
    opacity: 0;
    transform: translateX(-52%) rotate(14deg);
    transition:
      transform 0.85s cubic-bezier(0.2, 0.9, 0.2, 1),
      opacity 0.3s ease;
    filter: blur(3.5px);
    background: linear-gradient(
      90deg,
      transparent 0%,
      transparent 47%,
      var(--btn-micro-sheen, rgba(255, 255, 255, 0.24)) 50%,
      transparent 53%,
      transparent 100%
    );
  }

  /* запуск анимации */
  .btn-interactive:hover .btn-sheen {
    opacity: 1;
    transform: translateX(42%) rotate(14deg);
  }
  .btn-interactive:hover .btn-micro-sheen {
    opacity: 1;
    transform: translateX(52%) rotate(14deg);
  }

  /* ===== Material tuning per preset ===== */
  .btn-fx--black {
    --btn-border: rgba(255, 255, 255, 0.08);
    --btn-glow-color: rgba(0, 0, 0, 0.22);
    --btn-glow-white: rgba(255, 255, 255, 0.22);
    --btn-top-highlight: rgba(255, 255, 255, 0.18);
    --btn-sheen-color: rgba(255, 255, 255, 0.2);
    --btn-micro-sheen: rgba(255, 255, 255, 0.26);
  }

  .btn-fx--blackGradient {
    /* “металл”: белый хайлайт + микроблик чуть сильнее */
    --btn-border: rgba(255, 255, 255, 0.1);
    --btn-glow-color: rgba(0, 0, 0, 0.18);
    --btn-glow-white: rgba(255, 255, 255, 0.26);
    --btn-top-highlight: rgba(255, 255, 255, 0.22);
    --btn-sheen-color: rgba(255, 255, 255, 0.22);
    --btn-micro-sheen: rgba(255, 255, 255, 0.3);
  }

  .btn-fx--primary {
    /* “эмаль”: аура фирменная, но блики аккуратные */
    --btn-border: rgba(255, 255, 255, 0.16);
    --btn-glow-color: rgba(90, 88, 246, 0.34);
    --btn-glow-white: rgba(255, 255, 255, 0.2);
    --btn-top-highlight: rgba(255, 255, 255, 0.18);
    --btn-sheen-color: rgba(255, 255, 255, 0.18);
    --btn-micro-sheen: rgba(255, 255, 255, 0.22);
  }

  .btn-fx--white {
    /* “стекло”: меньше “пятен”, больше верхний хайлайт */
    --btn-border: rgba(31, 35, 48, 0.1);
    --btn-glow-color: rgba(31, 35, 48, 0.08);
    --btn-glow-white: rgba(255, 255, 255, 0.65);
    --btn-top-highlight: rgba(255, 255, 255, 0.48);
    --btn-sheen-color: rgba(31, 35, 48, 0.05);
    --btn-micro-sheen: rgba(31, 35, 48, 0.07);
  }
  .btn-fx--white .btn-border {
    box-shadow:
      inset 0 0 0 1px rgba(31, 35, 48, 0.12),
      0 1px 0 rgba(255, 255, 255, 0.55);
  }

  /* motion-safe */
  @media (prefers-reduced-motion: reduce) {
    .btn-interactive,
    .btn-interactive:hover,
    .btn-interactive:active {
      transform: none !important;
      transition: none !important;
    }
    .btn-glow,
    .btn-glow-white,
    .btn-top-highlight,
    .btn-sheen,
    .btn-micro-sheen {
      transition: none !important;
      opacity: 0 !important;
    }
  }
  /* allow consumer to kill shadow via tailwind class */
  .btn-interactive.shadow-none {
    box-shadow: none !important;
  }
  .btn-interactive.shadow-none:hover {
    box-shadow: none !important;
  }
  .btn-interactive.shadow-none:active {
    box-shadow: none !important;
  }

  .btn-spinner {
    position: relative;
    margin-left: 12px;
    width: 22px;
    height: 22px;
    border-radius: 9999px;

    /* основное вращающееся кольцо */
    border: 4px solid currentColor;
    border-top-color: transparent;

    /* максимально читаемо */
    opacity: 0.98;

    /* быстрее, чтобы воспринималось как “живее” */
    animation: btn-spin 0.62s linear infinite;

    /* подсветка/контраст */
    filter: drop-shadow(0 2px 14px rgba(0, 0, 0, 0.22))
      drop-shadow(0 0 22px rgba(255, 255, 255, 0.18));
  }

  /* внешний “ореол-контур”, чтобы было видно даже на ярком primary */
  .btn-spinner::after {
    content: '';
    position: absolute;
    inset: -3px;
    border-radius: inherit;

    /* тонкая рамка + лёгкий белый хайлайт */
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.55),
      0 0 0 1px rgba(0, 0, 0, 0.08);

    opacity: 0.85;
    pointer-events: none;
  }

  @keyframes btn-spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>

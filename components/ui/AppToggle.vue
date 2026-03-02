<template>
  <button
    type="button"
    role="switch"
    :aria-checked="value"
    :disabled="disabled"
    class="group inline-flex items-center align-middle outline-none select-none"
    :class="[
      disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
      // чуть мягче и “дороже” focus
      'focus-visible:ring-4 focus-visible:ring-[#34C759]/20 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
      className,
    ]"
    @click="toggle"
    @keydown.enter.prevent="toggle"
    @keydown.space.prevent="toggle"
  >
    <!-- Track -->
    <span
      class="relative block rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08),inset_0_12px_24px_rgba(255,255,255,0.25)] transition-all duration-200 ease-out will-change-transform group-hover:-translate-y-[0.5px] group-hover:shadow-[inset_0_0_0_1px_rgba(0,0,0,0.10),inset_0_16px_28px_rgba(255,255,255,0.28),0_10px_22px_rgba(17,24,39,0.10)] group-active:translate-y-0 group-active:shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12),inset_0_10px_20px_rgba(255,255,255,0.22),0_6px_14px_rgba(17,24,39,0.10)]"
      :class="trackClass"
      :style="trackStyle"
    >
      <!-- Soft highlight / glass -->
      <span
        class="pointer-events-none absolute inset-0 rounded-full opacity-90 transition-opacity duration-200 group-hover:opacity-100"
        :style="highlightStyle"
      />

      <!-- On glow -->
      <span
        class="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-200"
        :class="value ? 'opacity-100' : 'opacity-0'"
        :style="glowStyle"
      />

      <!-- Thumb -->
      <span
        class="absolute top-1/2 rounded-full bg-white shadow-[0_10px_18px_rgba(17,24,39,0.18),0_2px_4px_rgba(17,24,39,0.10)] ring-1 ring-black/5 transition-transform duration-200 ease-out will-change-transform group-hover:shadow-[0_12px_22px_rgba(17,24,39,0.22),0_3px_6px_rgba(17,24,39,0.12)] group-active:shadow-[0_8px_14px_rgba(17,24,39,0.18),0_2px_4px_rgba(17,24,39,0.10)]"
        :style="thumbInlineStyle"
      >
        <!-- tiny specular -->
        <span
          class="pointer-events-none absolute top-[18%] left-[18%] h-[38%] w-[38%] rounded-full opacity-80"
          :style="thumbSpecularStyle"
        />
      </span>
    </span>
  </button>
</template>

<script setup lang="ts">
  import { useVModel } from '@vueuse/core';
  import { computed } from 'vue';

  const props = withDefaults(
    defineProps<{
      modelValue: boolean;
      disabled?: boolean;
      preset?: 'default' | 'compact';
      width?: number;
      height?: number;
      pad?: number;
      className?: string;
    }>(),
    {
      disabled: false,
      preset: 'default',
      width: undefined,
      height: undefined,
      pad: undefined,
      className: '',
    },
  );

  const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>();

  const value = useVModel(props, 'modelValue', emit);

  const PRESETS = {
    default: { w: 56, h: 31, pad: 3 },
    compact: { w: 44, h: 24, pad: 2 },
  } as const;

  const cfg = computed(() => PRESETS[props.preset]);

  const w = computed(() => props.width ?? cfg.value.w);
  const h = computed(() => props.height ?? cfg.value.h);
  const pad = computed(() => props.pad ?? cfg.value.pad);

  const thumb = computed(() => h.value - pad.value * 2);
  const travelPx = computed(() => w.value - pad.value * 2 - thumb.value);

  function toggle(): void {
    if (props.disabled) return;
    value.value = !value.value;
  }

  /**
   * Track: через градиенты, но цвета те же.
   */
  const trackClass = computed(() =>
    value.value
      ? // зелёный: мягкий градиент + чуть глубины
        'bg-gradient-to-b from-[#43D96B] via-[#34C759] to-[#2DB84F]'
      : // серый: аккуратный градиент вместо плоского
        'bg-gradient-to-b from-[#F1F2F6] via-[#E5E5EA] to-[#DADAE1]',
  );

  const trackStyle = computed<Record<string, string>>(() => ({
    width: `${w.value}px`,
    height: `${h.value}px`,
    // тонкий “inner ring”, чтобы не было пластилина
    boxShadow: value.value
      ? 'inset 0 0 0 1px rgba(0,0,0,0.06)'
      : 'inset 0 0 0 1px rgba(0,0,0,0.10)',
  }));

  /**
   * Блик сверху (glass)
   */
  const highlightStyle = computed<Record<string, string>>(() => ({
    background:
      'linear-gradient(to bottom, rgba(255,255,255,0.55), rgba(255,255,255,0.12) 48%, rgba(255,255,255,0.00))',
  }));

  /**
   * Glow когда включен — очень деликатно
   */
  const glowStyle = computed<Record<string, string>>(() => ({
    background:
      'radial-gradient(60% 120% at 30% 50%, rgba(52,199,89,0.35), rgba(52,199,89,0.00) 70%)',
    filter: 'blur(0.2px)',
  }));

  /**
   * Thumb
   */
  const thumbInlineStyle = computed<Record<string, string>>(() => ({
    left: `${pad.value}px`,
    width: `${thumb.value}px`,
    height: `${thumb.value}px`,
    transform: `translate(${value.value ? travelPx.value : 0}px, -50%)`,
  }));

  const thumbSpecularStyle = computed<Record<string, string>>(() => ({
    background:
      'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.95), rgba(255,255,255,0.00) 70%)',
    filter: 'blur(0.1px)',
  }));
</script>

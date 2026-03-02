<template>
  <div
    class="view-panel rounded-[22px] border border-black/10 bg-white/90 p-2.5 shadow-[0_20px_46px_rgba(0,0,0,0.16)] backdrop-blur"
  >
    <div class="flex items-center gap-2">
      <button
        type="button"
        class="ctl-btn"
        :disabled="!canZoomOut"
        title="Уменьшить"
        aria-label="Уменьшить"
        @click="emit('zoomOut')"
      >
        −
      </button>

      <button
        type="button"
        class="ctl-btn h-9 min-w-[76px] px-3 text-[13px] font-semibold text-gray-900"
        title="100%"
        aria-label="Установить 100%"
        @click="emit('set100')"
      >
        {{ scalePercent }}%
      </button>

      <button
        type="button"
        class="ctl-btn"
        :disabled="!canZoomIn"
        title="Увеличить"
        aria-label="Увеличить"
        @click="emit('zoomIn')"
      >
        +
      </button>

      <button
        type="button"
        class="ctl-btn h-9 min-w-[76px] px-3 text-[13px] font-semibold text-gray-900"
        title="Сбросить вид"
        aria-label="Сбросить вид"
        @click="emit('reset')"
      >
        Сброс
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  type Props = { scalePercent: number; canZoomIn: boolean; canZoomOut: boolean };
  defineProps<Props>();

  const emit = defineEmits<{
    (e: 'zoomIn' | 'zoomOut' | 'set100' | 'reset'): void;
  }>();
</script>

<style scoped>
  .view-panel {
    animation: view-in 170ms ease;
  }

  @keyframes view-in {
    from {
      opacity: 0;
      transform: translateY(6px) scale(0.985);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .ctl-btn {
    height: 36px;
    width: 36px;
    border-radius: 14px;
    background: rgba(0, 0, 0, 0.045);
    transition:
      background-color 120ms ease,
      transform 120ms ease,
      box-shadow 120ms ease,
      border-color 120ms ease,
      opacity 120ms ease;
    border: 1px solid transparent;
  }

  .ctl-btn:hover {
    background: rgba(0, 0, 0, 0.08);
    border-color: rgba(0, 0, 0, 0.08);
    box-shadow: 0 10px 18px rgba(0, 0, 0, 0.08);
  }

  .ctl-btn:active {
    transform: scale(0.98);
  }

  .ctl-btn:disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }

  .ctl-btn:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px rgba(91, 91, 255, 0.45);
  }
</style>

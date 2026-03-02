<template>
  <div
    class="ctx-panel fixed z-[80] flex h-11 items-center gap-1.5 rounded-[18px] border border-black/10 bg-white/95 p-1.5 shadow-[0_20px_44px_rgba(0,0,0,0.16)] backdrop-blur"
    @pointerdown.stop
  >
    <button
      type="button"
      class="cp-btn"
      title="Удалить"
      aria-label="Удалить"
      @click="emit('delete')"
    >
      <Trash2 class="h-[18px] w-[18px]" />
    </button>

    <button
      type="button"
      class="cp-btn"
      title="Дублировать"
      aria-label="Дублировать"
      @click="emit('duplicate')"
    >
      <Copy class="h-[18px] w-[18px]" />
    </button>

    <span class="mx-0.5 h-5 w-px bg-black/10" />

    <button
      type="button"
      class="cp-btn"
      title="На передний план"
      aria-label="На передний план"
      @click="emit('bring-front')"
    >
      <BringToFront class="h-[18px] w-[18px]" />
    </button>

    <button
      type="button"
      class="cp-btn"
      title="На задний план"
      aria-label="На задний план"
      @click="emit('send-back')"
    >
      <SendToBack class="h-[18px] w-[18px]" />
    </button>
  </div>
</template>

<script setup lang="ts">
  import { BringToFront, Copy, SendToBack, Trash2 } from 'lucide-vue-next';

  const emit = defineEmits<{
    (e: 'delete' | 'duplicate' | 'bring-front' | 'send-back'): void;
  }>();
</script>

<style scoped>
  .ctx-panel {
    animation: ctx-in 150ms ease;
  }

  @keyframes ctx-in {
    from {
      opacity: 0;
      transform: translateY(4px) scale(0.985);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .cp-btn {
    height: 34px;
    width: 34px;
    border-radius: 13px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    user-select: none;
    background: rgba(0, 0, 0, 0.02);
    border: 1px solid transparent;
    transition:
      background-color 120ms ease,
      transform 120ms ease,
      opacity 120ms ease,
      border-color 120ms ease;
  }

  .cp-btn:hover {
    background: rgba(0, 0, 0, 0.06);
    border-color: rgba(0, 0, 0, 0.08);
  }

  .cp-btn:active {
    transform: translateY(1px);
  }

  .cp-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .cp-btn:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px rgba(91, 91, 255, 0.45);
  }
</style>

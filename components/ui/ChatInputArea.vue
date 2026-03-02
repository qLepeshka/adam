<template>
  <div
    class="rounded-2xl border border-[#E6EAF2] bg-white/95 p-1.5 shadow-[0_8px_20px_rgba(31,35,48,0.08)] backdrop-blur supports-[backdrop-filter]:bg-white/80"
  >
    <div
      :class="[
        'flex items-center gap-2 transition-[align-items] duration-150',
        isExpanded ? 'items-end' : 'items-center',
      ]"
    >
      <textarea
        ref="textareaRef"
        v-model="messageText"
        :disabled="disabled || loading"
        rows="1"
        placeholder="Введите сообщение..."
        class="scrollbar-hide min-h-[42px] w-full flex-1 resize-none rounded-xl border border-transparent bg-transparent px-3.5 py-2.5 text-[14px] leading-[1.45] text-[#0F172A] outline-none placeholder:text-[#94A3B8] focus:ring-[#4F46E5]/10 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-[44px] sm:px-4 sm:py-3 sm:text-[15px]"
        style="
          transition:
            border-color 160ms ease,
            box-shadow 160ms ease,
            background-color 160ms ease;
        "
        @keydown="handleKeyDown"
        @input="scheduleResize"
        @focus="onFocus"
      />

      <transition name="send-button">
        <button
          v-if="buttonVisible"
          type="button"
          :disabled="!canSend"
          class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-[0_8px_18px_rgba(79,70,229,0.26)] transition-[box-shadow,filter,transform] duration-200 hover:shadow-[0_10px_24px_rgba(79,70,229,0.32),0_0_0_3px_rgba(79,70,229,0.12)] hover:saturate-[1.08] active:scale-[0.96] active:shadow-[0_6px_14px_rgba(79,70,229,0.2)] disabled:cursor-not-allowed"
          :style="{ alignSelf: isExpanded ? 'flex-end' : 'center' }"
          aria-label="Отправить"
          @click="handleSend"
        >
          <svg v-if="!loading" width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>

          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" class="animate-spin">
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" opacity="0.25" />
            <path d="M12 3a9 9 0 019 9" stroke="currentColor" stroke-width="2" />
          </svg>
        </button>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onMounted, ref } from 'vue';

  interface Props {
    disabled?: boolean;
    loading?: boolean;
    maxHeight?: number;
  }
  interface Emits {
    (e: 'send', text: string): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    loading: false,
    maxHeight: 160,
  });
  const emit = defineEmits<Emits>();

  const messageText = ref('');
  const textareaRef = ref<HTMLTextAreaElement | null>(null);
  const textareaHeight = ref(42);
  const baseTextareaHeight = ref<number | null>(null);

  const canSend = computed(() => {
    const hasText = messageText.value.trim().length > 0;
    return hasText && !props.disabled && !props.loading;
  });
  const buttonVisible = computed(() => messageText.value.trim().length > 0 || props.loading);
  const isExpanded = computed(() => {
    const base = baseTextareaHeight.value ?? 46;
    return textareaHeight.value > base + 2;
  });

  let rafId: number | null = null;

  function resizeNow() {
    const el = textareaRef.value;
    if (!el) return;
    el.style.height = 'auto';
    const newHeight = Math.min(el.scrollHeight, props.maxHeight);
    el.style.height = `${newHeight}px`;
    textareaHeight.value = newHeight;
    if (baseTextareaHeight.value === null) baseTextareaHeight.value = newHeight;
    el.style.overflowY = el.scrollHeight > props.maxHeight ? 'auto' : 'hidden';
  }

  function scheduleResize() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      rafId = null;
      resizeNow();
    });
  }

  function onFocus() {
    requestAnimationFrame(() => {
      resizeNow();
    });
  }

  function handleSend() {
    const text = messageText.value.trim();
    if (!text || !canSend.value) return;
    emit('send', text);
    messageText.value = '';
    nextTick(() => {
      scheduleResize();
    });
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  onMounted(() => {
    nextTick(() => {
      resizeNow();
    });
  });
</script>

<style scoped>
  .send-button-enter-active,
  .send-button-leave-active {
    transition:
      opacity 180ms ease,
      transform 200ms ease;
  }

  .send-button-enter-from,
  .send-button-leave-to {
    opacity: 0;
    transform: translateY(4px) scale(0.92);
  }
</style>

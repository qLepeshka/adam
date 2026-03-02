<template>
  <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
    <!-- Backdrop -->
    <div
      class="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300"
      :class="show ? 'animate-in fade-in' : 'animate-out fade-out'"
      aria-hidden="true"
      @click.self="$emit('cancel')"
    />
    <!-- Modal container -->
    <div
      ref="modalRef"
      class="relative w-full max-w-6xl rounded-[50px] bg-white shadow-[0px_14px_42px_0px_#080F340F] transition-all duration-300"
      :class="[
        show ? 'animate-in zoom-in-95' : 'animate-out zoom-out-95',
        maxWidthClass,
        roundedClass,
        containerClass,
      ]"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
    >
      <!--      Close btn-->
      <button
        v-if="showClose"
        type="button"
        aria-label="Закрыть"
        class="absolute top-6 right-6 grid h-10 w-10 place-items-center text-[#1F2330]/60 transition hover:text-[#1F2330]"
        @click="$emit('cancel')"
      >
        <img src="/icons/general/close.svg" alt="Закрыть" class="h-[44px] w-[44px]" />
      </button>
      <!-- Header slot -->
      <slot name="header" />

      <!-- Body slot -->
      <div v-if="$slots.default" :class="bodyClass" class="p-4">
        <slot />
      </div>

      <!-- Footer slot -->
      <div :class="footerClass" class="px-4 pb-4">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import {
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    toRefs,
    watch,
    type WritableComputedRef,
  } from 'vue';

  import { useScrollLock } from '#imports';

  type ScrollLockRef = WritableComputedRef<boolean>;

  interface Props {
    show: boolean;
    showClose?: boolean;
    maxWidthClass?: string;
    roundedClass?: string;
    containerClass?: string;
    bodyClass?: string;
    footerClass?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    showClose: true,
    maxWidthClass: '',
    roundedClass: '',
    containerClass: '',
    bodyClass: '',
    footerClass: '',
  });

  const emit = defineEmits<{
    (e: 'cancel'): void;
  }>();

  const { show, showClose, maxWidthClass, roundedClass, containerClass, bodyClass, footerClass } =
    toRefs(props);

  const modalRef = ref<HTMLElement | null>(null);
  let bodyScrollLock: ScrollLockRef | null = null;
  const removeKeydown = ref<(() => void) | null>(null);
  const lastFocused = ref<HTMLElement | null>(null);

  onMounted(() => {
    const lock = useScrollLock(document.body);
    bodyScrollLock = lock;

    const onKeydown = (event: KeyboardEvent) => {
      if (!show.value) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        emit('cancel');
        return;
      }

      if (event.key !== 'Tab') return;

      const root = modalRef.value ?? null;
      if (!root) return;

      const nodes = Array.from(
        root.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])',
        ),
      ).filter(node => node.offsetParent !== null && node.getAttribute('aria-hidden') !== 'true');

      if (nodes.length === 0) {
        event.preventDefault();
        root.focus();
        return;
      }

      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !root.contains(active)) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (!active || active === last || !root.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeydown);
    removeKeydown.value = () => {
      document.removeEventListener('keydown', onKeydown);
    };

    watch(
      show,
      (val: boolean) => {
        lock.value = val;

        if (val) {
          lastFocused.value = document.activeElement as HTMLElement | null;
          void nextTick(() => {
            const root = modalRef.value ?? null;
            if (!root) return;

            const firstFocusable = root.querySelector<HTMLElement>(
              'input:not([disabled]),button:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])',
            );

            (firstFocusable ?? root).focus();
          });
          return;
        }

        if (lastFocused.value) {
          lastFocused.value.focus();
          lastFocused.value = null;
        }
      },
      { immediate: true },
    );
  });

  onBeforeUnmount(() => {
    if (bodyScrollLock) bodyScrollLock.value = false;

    if (removeKeydown.value) removeKeydown.value();
  });
</script>

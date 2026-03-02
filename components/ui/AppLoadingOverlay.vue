<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="show"
        class="fixed inset-0 z-[10000] grid place-items-center bg-black/50 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Загрузка"
        aria-busy="true"
      >
        <div class="flex flex-col items-center gap-4">
          <!-- spinner ring -->
          <div
            class="h-16 w-16 animate-spin rounded-full border-4 border-white/90 border-t-transparent"
            aria-hidden="true"
          />

          <!-- message -->
          <p
            v-if="resolvedMessage"
            class="text-center text-[14px] leading-snug text-white/90"
            aria-live="polite"
          >
            {{ resolvedMessage }}
          </p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
  import { useScrollLock } from '@vueuse/core';
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

  type Props = {
    show?: boolean;
    message?: string;
  };

  const props = withDefaults(defineProps<Props>(), {
    show: true,
    message: '',
  });

  // =========================
  // Derived UI state
  // =========================
  const resolvedMessage = computed((): string => {
    const s = (props.message ?? '').trim();
    return s.length ? s : '';
  });

  // =========================
  // Side effects: body scroll lock
  // =========================
  const bodyLockedRef = ref<{ value: boolean } | null>(null);
  let stopWatch: (() => void) | null = null;

  onMounted(() => {
    // VueUse ref that controls locking <body> scroll
    bodyLockedRef.value = useScrollLock(document.body, false);

    // Keep lock strictly in sync with `show`
    stopWatch = watch(
      () => props.show,
      visible => {
        if (!bodyLockedRef.value) return;
        bodyLockedRef.value.value = Boolean(visible);
      },
      { immediate: true },
    );
  });

  onBeforeUnmount(() => {
    // stop watcher
    stopWatch?.();
    stopWatch = null;

    // always unlock on teardown
    if (bodyLockedRef.value) bodyLockedRef.value.value = false;
    bodyLockedRef.value = null;
  });
</script>

<style scoped>
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.18s ease;
  }

  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
</style>

<template>
  <Transition name="controls" appear>
    <div
      v-show="panelShown"
      class="pointer-events-auto absolute z-50 transform-gpu"
      :class="panelDockClass"
      :style="panelDockStyle"
      @mouseenter="onMouseEnter"
      @mouseleave="onMouseLeave"
    >
      <div ref="shellRef" class="pointer-events-auto" :class="panelShellClass">
        <div :class="controlsWrapClass">
          <pages-videoconference-circle-button
            :preset="compactLayout ? 'microphoneSplit' : 'microphone'"
            :active="isAudioMuted"
            :compact="compactLayout"
            @click="$emit('toggle-audio')"
          />
          <pages-videoconference-circle-button
            :preset="compactLayout ? 'cameraSplit' : 'camera'"
            :active="isVideoMuted"
            :compact="compactLayout"
            @click="$emit('toggle-video')"
          />
          <pages-videoconference-circle-button
            :preset="compactLayout ? 'screenShareSplit' : 'screenShare'"
            :active="isScreenSharing"
            :compact="compactLayout"
            @click="$emit('toggle-screen-share')"
          />
          <pages-videoconference-circle-button
            :preset="compactLayout ? 'chatSplit' : 'chat'"
            :active="isChatOpen"
            :compact="compactLayout"
            @click="$emit('open-chat')"
          />
          <!--
            TODO: re-enable recording button when product scope includes call recording again.
            Keep recording logic/events in page state; only hide recording entry from toolbar UI for now.
          -->
          <pages-videoconference-circle-button
            :preset="compactLayout ? 'textbooksSplit' : 'textbooks'"
            :compact="compactLayout"
            @click="$emit('open-textbooks')"
          />
          <pages-videoconference-circle-button
            v-if="isTeacher"
            :preset="compactLayout ? 'splitToggleSplit' : 'splitToggle'"
            :active="isSplitView"
            :compact="compactLayout"
            @click="$emit('toggle-split')"
          />

          <template v-if="compactLayout">
            <pages-videoconference-circle-button
              preset="endCallSplit"
              :compact="true"
              @click="$emit('end-call')"
            />
          </template>
          <template v-else-if="!isChatOpen">
            <button
              title="Завершить звонок"
              aria-label="Завершить звонок"
              class="ml-2 flex h-[3.25rem] items-center justify-center rounded-full bg-red-600 px-4 py-3 font-semibold whitespace-nowrap text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400/60 active:translate-y-0 active:scale-[0.98] sm:px-6"
              @click="$emit('end-call')"
            >
              <span>Завершить звонок</span>
            </button>
          </template>
          <template v-else>
            <pages-videoconference-circle-button
              preset="endCallSplit"
              :compact="true"
              @click="$emit('end-call')"
            />
          </template>
        </div>
      </div>
    </div>
  </Transition>
  <!-- Область активации (когда панель скрыта) -->
  <button
    v-show="!isLoading && !panelShown"
    type="button"
    class="absolute inset-x-0 bottom-0 z-[45] h-[70px] cursor-pointer bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity duration-300 hover:opacity-30"
    :style="panelDockStyle"
    aria-label="Показать панель управления конференцией"
    @mouseenter="showControls"
    @focus="showControls"
  />
</template>

<script setup lang="ts">
  import { useMediaQuery, useResizeObserver, useTimeoutFn } from '@vueuse/core';
  import { computed, ref, watch } from 'vue';

  const props = withDefaults(
    defineProps<{
      isLoading: boolean;
      isSplitView: boolean;
      isAudioMuted: boolean;
      isVideoMuted: boolean;
      isScreenSharing: boolean;
      isRecording: boolean;
      isChatOpen: boolean;
      isTeacher: boolean;
      autoHideMs?: number;
    }>(),
    { autoHideMs: 3000 },
  );

  defineEmits<{
    (
      e:
        | 'toggle-audio'
        | 'toggle-video'
        | 'toggle-screen-share'
        | 'open-chat'
        | 'toggle-recording'
        | 'open-textbooks'
        | 'toggle-split'
        | 'end-call',
    ): void;
  }>();

  const visible = ref(false);
  const hovered = ref(false);
  const lastActivityAt = ref(Date.now());
  const isNarrowViewport = useMediaQuery('(max-width: 767px)');
  const isDesktopViewport = useMediaQuery('(min-width: 768px)');

  const shellRef = ref<HTMLElement | null>(null);
  const splitCols = ref<2 | 3 | 4 | 5 | 7>(7);

  useResizeObserver(shellRef, entries => {
    const w = entries[0]?.contentRect.width ?? 0;

    // пороги можешь подвинуть, но эти хорошо работают на практике
    splitCols.value = w < 260 ? 2 : w < 340 ? 3 : w < 440 ? 4 : w < 520 ? 5 : 7;
  });

  const compactLayout = computed(
    () =>
      props.isSplitView || isNarrowViewport.value || (props.isChatOpen && isDesktopViewport.value),
  );
  const isDesktopChatMode = computed(
    () => !props.isSplitView && props.isChatOpen && isDesktopViewport.value,
  );

  const controlsWrapClass = computed(() => {
    if (!compactLayout.value) {
      if (props.isChatOpen) {
        return 'flex items-center justify-start gap-2 overflow-x-auto px-2 py-3';
      }

      return 'flex items-center justify-center gap-2 px-2 py-3 sm:gap-4 sm:px-6 sm:py-4';
    }

    const colsClass =
      splitCols.value === 2
        ? 'grid-cols-2'
        : splitCols.value === 3
          ? 'grid-cols-3'
          : splitCols.value === 4
            ? 'grid-cols-4'
            : splitCols.value === 5
              ? 'grid-cols-5'
              : 'grid-cols-7';

    return `grid ${colsClass} gap-1 p-2 justify-items-center sm:gap-1.5 sm:p-2.5`;
  });

  const panelShellClass = computed(() => {
    if (compactLayout.value && props.isChatOpen) {
      return 'rounded-2xl border border-gray-200/60 bg-white/95 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.28)] backdrop-blur';
    }

    return props.isSplitView
      ? 'mx-auto mb-3 w-full max-w-[min(560px,calc(100%-1rem))] rounded-2xl border border-gray-200/60 bg-white shadow-[0_10px_30px_-12px_rgba(0,0,0,0.28)]'
      : 'rounded-t-2xl border-t border-gray-200/60 bg-white shadow-[0_-10px_24px_-14px_rgba(0,0,0,0.28)]';
  });

  const panelDockClass = computed(() => {
    if ((props.isSplitView || isDesktopChatMode.value) && props.isChatOpen) {
      return 'top-2 left-2';
    }

    return 'inset-x-0 bottom-0';
  });

  const panelDockStyle = computed(() => {
    return undefined;
  });

  // панель не показываем во время лоадинга, но и не удаляем из DOM
  const panelShown = computed(() => {
    if (props.isLoading) return false;
    return visible.value;
  });

  const { start, stop } = useTimeoutFn(() => {
    if (isNarrowViewport.value) return;
    const idle = Date.now() - lastActivityAt.value;
    if (idle >= props.autoHideMs && !hovered.value) visible.value = false;
  }, props.autoHideMs);

  const showControls = () => {
    if (props.isLoading) return;
    visible.value = true;
    if (isNarrowViewport.value) return;
    stop();
    start();
  };

  const notifyActivity = () => {
    lastActivityAt.value = Date.now();
    showControls();
  };

  const onMouseEnter = () => {
    hovered.value = true;
  };

  const onMouseLeave = () => {
    if (isNarrowViewport.value) return;
    hovered.value = false;
    stop();
    start();
  };

  watch(
    isNarrowViewport,
    narrow => {
      if (narrow) {
        visible.value = true;
        stop();
      }
    },
    { immediate: true },
  );

  watch(
    () => props.isLoading,
    v => {
      if (v) {
        // уйдёт с leave-анимацией
        visible.value = false;
        stop();
      }
    },
    { immediate: true },
  );

  defineExpose({ notifyActivity, showControls });
</script>

<style scoped>
  /* Более плавно (особенно на hide): дольше + translate3d */
  .controls-enter-active,
  .controls-leave-active {
    transition:
      transform 650ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 650ms cubic-bezier(0.22, 1, 0.36, 1);
    will-change: transform, opacity;
  }

  .controls-enter-from,
  .controls-leave-to {
    transform: translate3d(0, 120%, 0);
    opacity: 0;
  }

  .controls-enter-to,
  .controls-leave-from {
    transform: translate3d(0, 0, 0);
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    .controls-enter-active,
    .controls-leave-active {
      transition: none;
    }
  }
</style>

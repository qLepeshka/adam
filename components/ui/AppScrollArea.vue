<template>
  <div ref="wrapEl" class="relative h-full min-h-0 w-full min-w-0">
    <div
      ref="scrollEl"
      class="no-native-scrollbar h-full min-h-0 w-full min-w-0 overflow-y-auto overscroll-contain pr-2 sm:pr-[46px]"
      :style="scrollStyle"
      @scroll="onScroll"
    >
      <slot />
    </div>

    <!-- rail -->
    <div
      class="absolute top-0 right-[6px] bottom-0 w-[10px] select-none sm:right-[10px] sm:w-[18px]"
    >
      <!-- TRACK -->
      <div
        v-show="showThumb"
        class="absolute top-[10px] bottom-[10px] left-1/2 w-[8px] -translate-x-1/2 cursor-pointer rounded-full bg-[#EEF1F6] sm:w-[14px]"
        @mousedown="onTrackMouseDown"
      />
      <!-- THUMB -->
      <div
        v-show="showThumb"
        ref="thumbEl"
        class="absolute left-1/2 w-[8px] -translate-x-1/2 cursor-grab rounded-full bg-[#111111] active:cursor-grabbing sm:w-[14px]"
        :style="{ height: thumbHeightPx, top: thumbTopPx }"
        @mousedown="onThumbMouseDown"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useEventListener, useRafFn, useResizeObserver, useThrottleFn } from '@vueuse/core';
  import { computed, nextTick, onMounted, ref } from 'vue';

  type Props = {
    height?: string;
    maxHeight?: string;
    minThumbPx?: number;
    scrollPaddingTop?: number;
  };

  const props = withDefaults(defineProps<Props>(), {
    height: undefined,
    maxHeight: '270px',
    minThumbPx: 56,
    scrollPaddingTop: 0,
  });

  const emit = defineEmits<{
    (e: 'scroll', payload: { scrollTop: number; maxScrollTop: number }): void;
  }>();

  const wrapEl = ref<HTMLDivElement | null>(null);
  const scrollEl = ref<HTMLDivElement | null>(null);
  const thumbEl = ref<HTMLDivElement | null>(null);

  const viewportH = ref(0);
  const contentH = ref(0);
  const scrollTop = ref(0);

  const railPadding = 10;

  const scrollStyle = computed(() =>
    props.height ? { height: props.height } : { maxHeight: props.maxHeight },
  );
  const maxScrollTop = computed(() => Math.max(0, contentH.value - viewportH.value));
  const showThumb = computed(() => maxScrollTop.value > 0);
  const trackH = computed(() => Math.max(0, viewportH.value - railPadding * 2));

  const thumbH = computed(() => {
    if (!showThumb.value) return 0;
    const raw = trackH.value * (viewportH.value / contentH.value);
    return Math.max(props.minThumbPx, Math.min(trackH.value, raw));
  });

  const maxThumbTop = computed(() => Math.max(0, trackH.value - thumbH.value));
  const thumbTop = computed(() =>
    showThumb.value && maxScrollTop.value !== 0
      ? (scrollTop.value / maxScrollTop.value) * maxThumbTop.value
      : 0,
  );
  const thumbHeightPx = computed(() => `${Math.round(thumbH.value)}px`);
  const thumbTopPx = computed(() => `${Math.round(railPadding + thumbTop.value)}px`);

  function measure() {
    const el = scrollEl.value;
    if (!el) return;
    viewportH.value = el.clientHeight;
    contentH.value = el.scrollHeight;
    scrollTop.value = el.scrollTop;
  }

  const emitScroll = useThrottleFn(() => {
    emit('scroll', { scrollTop: scrollTop.value, maxScrollTop: maxScrollTop.value });
  }, 60);

  function onScroll() {
    const el = scrollEl.value;
    if (!el) return;
    scrollTop.value = el.scrollTop;
    emitScroll();
  }

  function setScrollTop(next: number, behavior: ScrollBehavior = 'auto') {
    const el = scrollEl.value;
    if (!el) return;
    el.scrollTo({ top: Math.max(0, Math.min(maxScrollTop.value, next)), behavior });
  }

  function setScrollByThumbTop(t: number) {
    if (!scrollEl.value || maxThumbTop.value === 0) return;
    const clamped = Math.max(0, Math.min(maxThumbTop.value, t));
    const nextScroll = (clamped / maxThumbTop.value) * maxScrollTop.value;
    setScrollTop(nextScroll, 'auto');
  }

  /** Drag thumb */
  const dragging = ref(false);
  let dragStartY = 0;
  let dragStartThumbTop = 0;

  function onThumbMouseDown(e: MouseEvent) {
    if (!showThumb.value) return;
    dragging.value = true;
    dragStartY = e.clientY;
    dragStartThumbTop = thumbTop.value;
    e.preventDefault();
  }

  useEventListener(window, 'mousemove', (e: MouseEvent) => {
    if (!dragging.value) return;
    setScrollByThumbTop(dragStartThumbTop + (e.clientY - dragStartY));
  });

  useEventListener(window, 'mouseup', () => {
    dragging.value = false;
  });

  /** Click on track */
  function onTrackMouseDown(e: MouseEvent) {
    if (!showThumb.value) return;
    const track = e.currentTarget as HTMLDivElement | null;
    if (!track) return;

    const rect = track.getBoundingClientRect();
    const yInTrack = e.clientY - rect.top;
    setScrollByThumbTop(yInTrack - thumbH.value / 2);
  }

  async function refresh() {
    await nextTick();
    measure();
    emitScroll();
  }

  function scrollToEl(el: HTMLElement, behavior: ScrollBehavior = 'smooth') {
    const sc = scrollEl.value;
    if (!sc) return;

    const scRect = sc.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const delta = elRect.top - scRect.top;
    setScrollTop(sc.scrollTop + delta - (props.scrollPaddingTop ?? 0), behavior);
  }

  onMounted(() => {
    measure();
    emitScroll();
  });

  useResizeObserver(scrollEl, () => {
    measure();
    emitScroll();
  });

  useRafFn(
    () => {
      measure();
    },
    { immediate: true },
  );

  defineExpose({
    getScrollEl: () => scrollEl.value,
    refresh,
    scrollTo: (top: number, behavior: ScrollBehavior = 'smooth') => {
      setScrollTop(top, behavior);
    },
    scrollToEl,
  });
</script>

<style scoped>
  .no-native-scrollbar {
    scrollbar-width: none;
  }

  .no-native-scrollbar::-webkit-scrollbar {
    width: 0;
    height: 0;
  }
</style>

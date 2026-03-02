<template>
  <div class="flex items-center gap-4">
    <!-- Play / Pause -->
    <button
      type="button"
      class="text-primary focus-visible:ring-primary/10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white ring-1 ring-black/10 transition-colors duration-150 hover:bg-[#F8FAFF] focus-visible:ring-4 focus-visible:outline-none active:scale-[0.98]"
      :title="isPlaying ? 'Пауза' : 'Пуск'"
      :aria-label="isPlaying ? 'Пауза' : 'Пуск'"
      @click="togglePlay"
    >
      <Play
        v-if="!isPlaying"
        class="h-[18px] w-[18px] fill-current stroke-current"
        :stroke-width="1.5"
      />
      <Pause v-else class="h-[18px] w-[18px] fill-current stroke-current" :stroke-width="1.5" />
    </button>

    <!-- Time -->
    <div class="shrink-0 text-[13px] font-semibold whitespace-nowrap text-[#111827] tabular-nums">
      <span>{{ fmt(currentTime) }}</span>
      <span class="opacity-55">/ {{ fmt(duration) }}</span>
    </div>

    <!-- Timeline -->
    <div class="flex-1">
      <div ref="barRef" class="group relative h-[18px] select-none" @pointerdown="onSeekStart">
        <div class="absolute inset-x-0 top-1/2 -translate-y-1/2">
          <div
            class="h-[6px] rounded-full bg-black/10 transition-colors duration-150 group-hover:bg-black/15"
          >
            <div class="bg-primary h-[6px] rounded-full" :style="{ width: `${progressPct}%` }" />
          </div>

          <div
            class="bg-primary absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_6px_16px_rgba(0,0,0,0.10)] transition-transform duration-150 group-hover:scale-110"
            :style="{ left: `${progressPct}%` }"
          />
        </div>
      </div>
    </div>

    <audio
      ref="audioRef"
      preload="metadata"
      @loadedmetadata="onLoaded"
      @timeupdate="onTimeUpdate"
      @ended="onEnded"
      @play="onPlay"
      @pause="onPause"
      @error="onError"
    >
      <source :src="src" />
    </audio>
  </div>
</template>

<script setup lang="ts">
  /**
   * AudioMiniPlayer
   * - компактный плеер без нативных controls
   * - seek по таймлайну с drag
   */
  import { useEventListener } from '@vueuse/core';
  import { Pause, Play } from 'lucide-vue-next';
  import { computed, onBeforeUnmount, ref, watch } from 'vue';

  const props = defineProps<{ src: string }>();
  const emit = defineEmits<{ (e: 'error'): void }>();

  /** refs */
  const audioRef = ref<HTMLAudioElement | null>(null);
  const barRef = ref<HTMLDivElement | null>(null);

  /** state */
  const isPlaying = ref(false);
  const duration = ref(0);
  const currentTime = ref(0);

  /** derived */
  const progressPct = computed(() =>
    duration.value > 0 ? (currentTime.value / duration.value) * 100 : 0,
  );

  /** reset when src changes */
  watch(
    () => props.src,
    () => {
      isPlaying.value = false;
      duration.value = 0;
      currentTime.value = 0;
      const a = audioRef.value;
      if (!a) return;
      a.pause();
      a.currentTime = 0;
      a.load();
    },
  );

  /** ui */
  function fmt(sec: number): string {
    const s = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  /** playback */
  function togglePlay(): void {
    const a = audioRef.value;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  }

  function onLoaded(): void {
    const a = audioRef.value;
    if (!a) return;
    duration.value = Number.isFinite(a.duration) ? a.duration : 0;
  }

  function onTimeUpdate(): void {
    const a = audioRef.value;
    if (!a) return;
    currentTime.value = a.currentTime;
  }

  function onPlay(): void {
    isPlaying.value = true;
  }

  function onPause(): void {
    isPlaying.value = false;
  }

  function onEnded(): void {
    isPlaying.value = false;
  }

  function onError(): void {
    isPlaying.value = false;
    emit('error');
  }

  /** seek */
  let seeking = false;
  let stopMove: (() => void) | null = null;
  let stopUp: (() => void) | null = null;

  function cleanupSeekListeners(): void {
    stopMove?.();
    stopUp?.();
    stopMove = null;
    stopUp = null;
  }

  function seekToClientX(clientX: number): void {
    const a = audioRef.value;
    const bar = barRef.value;
    if (!a || !bar || duration.value <= 0) return;

    const rect = bar.getBoundingClientRect();
    const x = Math.min(rect.right, Math.max(rect.left, clientX));
    const pct = rect.width > 0 ? (x - rect.left) / rect.width : 0;
    a.currentTime = pct * duration.value;
  }

  function onSeekStart(ev: PointerEvent): void {
    const bar = barRef.value;
    if (!bar) return;

    seeking = true;
    bar.setPointerCapture(ev.pointerId);
    seekToClientX(ev.clientX);

    cleanupSeekListeners();
    stopMove = useEventListener(
      window,
      'pointermove',
      (e: PointerEvent) => {
        if (!seeking) return;
        seekToClientX(e.clientX);
      },
      { passive: true },
    );

    stopUp = useEventListener(
      window,
      'pointerup',
      () => {
        seeking = false;
        cleanupSeekListeners();
      },
      { passive: true },
    );
  }

  onBeforeUnmount(() => {
    seeking = false;
    cleanupSeekListeners();
  });
</script>

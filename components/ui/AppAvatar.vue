<template>
  <div
    class="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/5 leading-none font-semibold text-white"
    :style="containerStyle"
    :class="hasVisibleImage ? 'bg-gray-200' : backgroundColor"
    :title="safeName"
    :aria-label="safeName"
  >
    <img
      v-if="hasResolvedSrc && !hasError"
      :key="imgKey"
      :src="resolvedSrc"
      :alt="safeName"
      class="h-full w-full rounded-full object-cover"
      draggable="false"
      @load="onLoad"
      @error="onError"
    />

    <template v-if="showInitials">
      {{ initials }}
    </template>

    <div
      v-if="isLoading"
      class="absolute inset-0 grid place-items-center bg-white/55 backdrop-blur-[1px]"
      aria-hidden="true"
    >
      <div
        class="animate-spin rounded-full border-2 border-black/15 border-t-black/45"
        :style="spinnerStyle"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';

  const COLOR_CLASSES = [
    'bg-blue-400',
    'bg-purple-400',
    'bg-pink-400',
    'bg-green-400',
    'bg-orange-400',
    'bg-teal-400',
    'bg-red-400',
    'bg-indigo-400',
    'bg-rose-400',
    'bg-amber-400',
    'bg-cyan-400',
    'bg-emerald-400',
    'bg-violet-400',
    'bg-sky-400',
    'bg-lime-400',
    'bg-fuchsia-400',
  ];

  interface Props {
    src?: string | null;
    previewSrc?: string | null;
    name?: string;
    size?: number | string;
    colorIndex?: number | null;
    useStoreFallback?: boolean;
    loading?: boolean;
    refreshKey?: number | string;
  }

  const props = withDefaults(defineProps<Props>(), {
    src: null,
    previewSrc: null,
    name: 'Пользователь',
    size: 44,
    colorIndex: null,
    useStoreFallback: false,
    loading: false,
    refreshKey: '',
  });

  const authStore = useAuthStore();
  const config = useRuntimeConfig();
  const imgKey = ref(0);
  const isLoaded = ref(false);
  const hasError = ref(false);

  const imagesBaseUrl = computed(() => {
    const base = String((config.public as { imagesBaseUrl?: string }).imagesBaseUrl || '');
    return base.replace(/\/$/, '');
  });

  const safeName = computed(() => props.name?.trim() || 'Пользователь');

  function normalizeSrc(v: unknown): string {
    const s = String(v ?? '').trim();
    if (!s || s === 'null' || s === 'undefined') return '';
    return s;
  }

  type UserAvatarAliases = {
    avatar?: string | null;
    avatar_url?: string | null;
    avatarUrl?: string | null;
  };

  const sourceRaw = computed(() => {
    const direct = normalizeSrc(props.src) || normalizeSrc(props.previewSrc);
    if (direct) return direct;
    if (!props.useStoreFallback) return '';
    const user = authStore.user as UserAvatarAliases | null;
    return (
      normalizeSrc(user?.avatar) || normalizeSrc(user?.avatar_url) || normalizeSrc(user?.avatarUrl)
    );
  });

  const resolvedSrc = computed(() => {
    const avatar = sourceRaw.value;
    if (!avatar) return '';

    if (
      avatar.startsWith('data:image/') ||
      avatar.startsWith('http://') ||
      avatar.startsWith('https://')
    ) {
      return avatar;
    }

    const base = imagesBaseUrl.value;
    if (!base) return avatar;

    const version =
      normalizeSrc(props.refreshKey) || normalizeSrc(authStore.avatarRefreshKey) || '';
    return version ? `${base}/${avatar}?v=${encodeURIComponent(version)}` : `${base}/${avatar}`;
  });

  const hasResolvedSrc = computed(() => Boolean(resolvedSrc.value));
  const hasVisibleImage = computed(() => hasResolvedSrc.value && isLoaded.value && !hasError.value);
  const showInitials = computed(() => !hasResolvedSrc.value || hasError.value);

  watch(
    () => resolvedSrc.value,
    () => {
      isLoaded.value = false;
      hasError.value = false;
      imgKey.value += 1;
    },
    { immediate: true },
  );

  function onLoad(): void {
    isLoaded.value = true;
    hasError.value = false;
  }

  function onError(): void {
    isLoaded.value = false;
    hasError.value = true;
  }

  function toPositivePx(v: number | string | undefined, fallback: number): number {
    if (v === undefined || v === null || v === '') return fallback;
    if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? v : fallback;

    const raw = String(v).trim();
    if (!raw) return fallback;

    const cleaned = raw.endsWith('px') ? raw.slice(0, -2).trim() : raw;
    const n = Number(cleaned);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }

  const sizePx = computed(() => toPositivePx(props.size, 44));
  const containerStyle = computed(() => {
    const px = `${sizePx.value}px`;
    return {
      width: px,
      height: px,
      fontSize: `${Math.max(12, Math.min(52, Math.round(sizePx.value * 0.38)))}px`,
    };
  });

  const spinnerStyle = computed(() => {
    const px = Math.max(14, Math.round(sizePx.value * 0.32));
    return { width: `${px}px`, height: `${px}px` };
  });

  const isLoading = computed(() => Boolean(props.loading));

  const initials = computed(() => {
    const parts = safeName.value.split(/\s+/);
    const useSingleLetter = sizePx.value < 40;

    if (parts.length >= 2) {
      return useSingleLetter
        ? `${parts[0][0]}`.toUpperCase()
        : `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return useSingleLetter
      ? safeName.value.slice(0, 1).toUpperCase()
      : safeName.value.slice(0, 2).toUpperCase();
  });

  const backgroundColor = computed(() => {
    if (typeof props.colorIndex === 'number' && Number.isFinite(props.colorIndex)) {
      const safeIndex = Math.abs(props.colorIndex) % COLOR_CLASSES.length;
      return COLOR_CLASSES[safeIndex];
    }

    const seed = getSeed(safeName.value);
    return COLOR_CLASSES[seed % COLOR_CLASSES.length];
  });

  function getSeed(value: string): number {
    const cleaned = value.trim();
    if (!cleaned) return 0;

    let hash = 0;
    for (let i = 0; i < cleaned.length; i += 1) {
      hash = (hash * 31 + cleaned.charCodeAt(i)) % 2147483647;
    }
    return Math.abs(hash);
  }
</script>

<template>
  <div class="rounded-2xl bg-white ring-1 ring-black/5">
    <!-- Header -->
    <div class="flex items-start justify-between gap-3 px-4 py-3">
      <div class="min-w-0">
        <div class="text-[13px] font-semibold text-[#202020]">{{ title }}</div>
        <div v-if="description" class="mt-0.5 text-[12px] text-[#8B93A7]">{{ description }}</div>
      </div>

      <div class="flex items-center gap-2">
        <!-- clear -->
        <button
          v-if="model"
          type="button"
          class="grid h-9 w-9 place-items-center rounded-2xl bg-white text-[#B42318] ring-1 ring-black/10 transition hover:bg-black/[0.03] active:scale-[0.98]"
          title="Очистить файл"
          aria-label="Очистить файл"
          @click="clear"
        >
          <Trash2 class="h-4 w-4" />
        </button>
      </div>
    </div>

    <div class="h-px bg-black/5" />

    <div class="space-y-4 p-4">
      <!-- Dropzone + URL (merged) -->
      <div class="overflow-hidden rounded-2xl bg-[#F8FAFF] ring-1 ring-black/5">
        <!-- Dropzone -->
        <div
          ref="dropzoneRef"
          class="relative"
          :class="
            isDragOver
              ? 'border-primary/50 bg-[#EEF1FF]'
              : 'border-[#E6EAF2] bg-white hover:border-[#D7DCEE]'
          "
          @dragenter.prevent
          @dragover.prevent
          @dragleave.prevent
          @drop.prevent
        >
          <input
            ref="fileInputRef"
            class="sr-only"
            type="file"
            :accept="accept"
            @change="onPickFile"
          />

          <button
            type="button"
            class="w-full px-4 py-5 text-left"
            :title="browseHint"
            @click="openPicker"
          >
            <div class="flex items-start gap-4">
              <div
                class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white ring-1 ring-black/5"
              >
                <component :is="kindIcon" class="h-5 w-5 text-[#202020]/70" />
              </div>

              <div class="min-w-0 flex-1">
                <div class="text-[13px] font-semibold text-[#202020]">
                  Перетащите файл сюда или нажмите, чтобы выбрать
                </div>
                <div class="mt-1 text-[12px] leading-[1.45] text-[#8B93A7]">
                  {{ acceptHint }}
                  <span v-if="maxSizeBytes" class="ml-1">
                    • лимит: {{ prettyBytes(maxSizeBytes) }}
                  </span>
                </div>
              </div>

              <div
                class="focus-visible:ring-primary/10 inline-flex h-9 shrink-0 items-center gap-2 rounded-2xl bg-[#F8FAFF] px-3 text-[12px] font-semibold text-[#202020] ring-1 ring-[#E6EAF2] transition-all duration-200 hover:ring-[#D7DCEE] focus-visible:ring-4 focus-visible:outline-none active:scale-[0.98]"
              >
                <UploadCloud class="h-4 w-4 text-[#202020]/70" />
                Выбрать
              </div>
            </div>
          </button>
        </div>

        <!-- Divider -->
        <div v-if="allowUrl" class="h-px bg-black/5" />

        <!-- URL -->
        <div v-if="allowUrl" class="bg-[#F8FAFF] p-4">
          <div class="mb-2 flex items-center">
            <div class="text-[12px] font-semibold text-[#202020]">Или ссылка</div>
          </div>

          <div class="flex items-center gap-2">
            <div class="relative w-full">
              <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2">
                <Link2 class="h-4 w-4 text-[#8B93A7]" />
              </span>
              <input
                v-model="urlDraft"
                type="text"
                class="focus:border-primary focus:ring-primary/10 h-10 w-full appearance-none rounded-2xl border border-[#E6EAF2] bg-white pr-4 pl-10 text-[13px] text-[#1F2330] transition-all duration-200 outline-none placeholder:text-[#B7BDC9] hover:border-[#D7DCEE] focus:ring-4"
                placeholder="Например: /audio/example.mp3 или https://..."
              />
            </div>

            <button
              type="button"
              class="inline-flex h-10 shrink-0 items-center justify-center rounded-2xl bg-white px-3 text-[12px] font-semibold text-[#202020] ring-1 ring-black/10 transition hover:bg-black/[0.03] active:scale-[0.98] disabled:opacity-50"
              :disabled="!urlDraft.trim()"
              @click="applyUrl"
            >
              Применить
            </button>
          </div>

          <div v-if="urlWarning" class="mt-2 text-[12px] text-[#8B93A7]">{{ urlWarning }}</div>
        </div>
      </div>

      <!-- Preview -->
      <div v-if="model" class="rounded-2xl bg-[#F8FAFF] p-4 ring-1 ring-black/5">
        <div class="min-w-0">
          <div class="text-[12px] font-semibold text-[#202020]">Превью</div>

          <div class="mt-0.5 text-[11px] text-[#8B93A7]">
            <template v-if="model.kind === 'base64'">
              base64 • {{ model.mime }}
              <span v-if="model.name">• {{ model.name }}</span>
              <span v-if="model.size">• {{ prettyBytes(model.size) }}</span>
            </template>
            <template v-else>url • {{ model.url }}</template>
          </div>
        </div>

        <div class="mt-3">
          <!-- ✅ Aspect picker (only for image preview) -->
          <div v-if="previewType === 'image' && showAspectPicker" class="mb-3 flex flex-wrap gap-2">
            <button
              v-for="o in aspectOptions"
              :key="o.value"
              type="button"
              class="inline-flex h-8 items-center rounded-2xl px-3 text-[12px] font-semibold ring-1 transition active:scale-[0.98]"
              :class="
                aspectLocal === o.value
                  ? 'bg-[#EEF1FF] text-[#1F2330] ring-black/10'
                  : 'bg-white text-[#202020]/70 ring-black/10 hover:bg-black/[0.03]'
              "
              @click="aspectLocal = o.value"
            >
              {{ o.label }}
            </button>
          </div>

          <!-- image -->
          <div
            v-if="previewType === 'image'"
            class="overflow-hidden rounded-[20px] bg-black/5"
            :style="imageAspectStyle"
          >
            <!-- auto: keep old fixed height -->
            <div v-if="aspectLocal === 'auto'" class="h-[240px] w-full">
              <img
                :key="previewSrc"
                :src="previewSrc"
                alt=""
                class="h-full w-full object-cover"
                draggable="false"
                @error="onImgError"
                @load="onImgLoad"
              />
            </div>

            <!-- fixed aspect: container drives height via aspect-ratio -->
            <img
              v-else
              :key="previewSrc"
              :src="previewSrc"
              alt=""
              class="h-full w-full object-cover"
              draggable="false"
              @error="onImgError"
              @load="onImgLoad"
            />

            <div v-if="imgError" class="bg-white/85 px-4 py-3 text-[12px] text-red-500">
              Не удалось загрузить изображение по ссылке. Возможно, ссылка ведёт на HTML-страницу, а
              не на файл картинки. Попробуйте прямую ссылку на .jpg/.png.
            </div>
          </div>

          <!-- audio -->
          <div
            v-else-if="previewType === 'audio'"
            class="rounded-[20px] bg-white px-4 py-3 ring-1 ring-black/5"
          >
            <ui-app-audio-player :src="previewSrc" @error="audioPreviewError = true" />
            <div v-if="audioPreviewError" class="mt-2 text-[12px] text-red-500">
              Не удалось загрузить аудио по ссылке.
            </div>
          </div>

          <!-- video -->
          <div
            v-else-if="previewType === 'video'"
            class="overflow-hidden rounded-[20px] bg-black/5"
          >
            <template v-if="videoEmbed?.kind === 'iframe'">
              <iframe
                :key="videoEmbed.src"
                :src="videoEmbed.src"
                class="h-[320px] w-full"
                frameborder="0"
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowfullscreen
                referrerpolicy="no-referrer"
                sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
              />
            </template>

            <template v-else-if="videoEmbed?.kind === 'unsupported'">
              <div class="bg-white/90 p-4 text-[12px] text-[#8B93A7]">
                {{ videoEmbed.reason }}
                <div class="mt-2">
                  <a
                    :href="previewSrc"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-primary underline"
                  >
                    Открыть ссылку в новой вкладке
                  </a>
                </div>
              </div>
            </template>

            <template v-else>
              <video :key="previewSrc" :src="previewSrc" controls class="max-h-[320px] w-full" />
            </template>
          </div>

          <!-- fallback -->
          <div
            v-else
            class="rounded-[20px] bg-white px-4 py-3 text-[13px] text-[#8B93A7] ring-1 ring-black/5"
          >
            Файл выбран. Превью недоступно для этого типа.
          </div>
        </div>
      </div>

      <!-- Errors -->
      <div v-if="errorText" class="text-[12px] text-red-500">{{ errorText }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useDropZone } from '@vueuse/core';
  import { Image as ImageIcon, Link2, Music2, Trash2, UploadCloud, Video } from 'lucide-vue-next';
  import { computed, ref, watch } from 'vue';

  import type { FileAsset } from '~/types/textbooks/builder';

  type PreviewType = 'image' | 'audio' | 'video' | 'other';
  type PreferredKind = 'image' | 'audio' | 'video' | 'auto';
  type VideoEmbed =
    | { kind: 'iframe'; src: string }
    | { kind: 'direct' }
    | { kind: 'unsupported'; reason: string };
  type PreviewAspect = 'auto' | '4/3' | '1/1' | '16/9' | '3/4';

  const props = withDefaults(
    defineProps<{
      modelValue: FileAsset | null;
      title?: string | null;
      description?: string;
      accept?: string;
      allowUrl?: boolean;
      maxSizeBytes?: number;
      previewAspect?: PreviewAspect;
      showAspectPicker?: boolean;
    }>(),
    {
      description: '',
      accept: 'audio/*,video/*,image/*',
      allowUrl: true,
      maxSizeBytes: undefined,
      title: '',
      previewAspect: '4/3',
      showAspectPicker: true,
    },
  );

  const emit = defineEmits<{
    (e: 'update:modelValue' | 'change', value: FileAsset | null): void;
  }>();

  /** =========================
   * Model bridge
   * ========================= */
  const model = computed(() => props.modelValue);

  function setValue(v: FileAsset | null): void {
    emit('update:modelValue', v);
    emit('change', v);
  }

  /** =========================
   * UI state
   * ========================= */
  const errorText = ref('');
  const urlDraft = ref('');
  const imgError = ref(false);
  const audioPreviewError = ref(false);

  const fileInputRef = ref<HTMLInputElement | null>(null);
  const dropzoneRef = ref<HTMLElement | null>(null);

  watch(
    () => props.modelValue,
    v => {
      errorText.value = '';
      imgError.value = false;
      audioPreviewError.value = false;
      urlDraft.value = v?.kind === 'url' ? v.url : '';
    },
    { immediate: true },
  );

  /** =========================
   * Accept / kind / hints
   * ========================= */
  const accept = computed(() => props.accept ?? 'audio/*,video/*,image/*');
  const allowUrl = computed(() => Boolean(props.allowUrl));
  const maxSizeBytes = computed(() => props.maxSizeBytes);

  const preferredKind = computed<PreferredKind>(() => {
    const a = accept.value.toLowerCase();
    const hasImage = a.includes('image/');
    const hasAudio = a.includes('audio/');
    const hasVideo = a.includes('video/');

    // если указан один тип — считаем его приоритетом (это важно для URL без расширения)
    if (hasImage && !hasAudio && !hasVideo) return 'image';
    if (hasAudio && !hasImage && !hasVideo) return 'audio';
    if (hasVideo && !hasImage && !hasAudio) return 'video';
    return 'auto';
  });

  const kindIcon = computed(() =>
    preferredKind.value === 'image'
      ? ImageIcon
      : preferredKind.value === 'audio'
        ? Music2
        : preferredKind.value === 'video'
          ? Video
          : UploadCloud,
  );
  const browseHint = computed(() =>
    preferredKind.value === 'image'
      ? 'Выберите изображение'
      : preferredKind.value === 'audio'
        ? 'Выберите аудиофайл'
        : preferredKind.value === 'video'
          ? 'Выберите видеофайл'
          : 'Выберите файл',
  );
  const acceptHint = computed(() =>
    preferredKind.value === 'image'
      ? 'Поддерживаются изображения (jpg, png, webp)'
      : preferredKind.value === 'audio'
        ? 'Поддерживается аудио (mp3, wav, ogg)'
        : preferredKind.value === 'video'
          ? 'Поддерживается видео (mp4, webm)'
          : 'Поддерживаются файлы из accept',
  );

  /** =========================
   * URL normalization + warning
   * ========================= */
  function normalizeUserUrl(input: string): string | null {
    let u = input.trim();
    if (!u) return null;

    // запрещаем опасные схемы
    const lowered = u.toLowerCase();
    if (
      lowered.startsWith('javascript:') ||
      lowered.startsWith('data:') ||
      lowered.startsWith('file:') ||
      lowered.startsWith('vbscript:')
    )
      return null;

    // разрешаем относительные пути
    if (u.startsWith('/')) return u;

    // scheme-less: //host/path -> https
    if (u.startsWith('//')) return `https:${u}`;

    // голый домен -> https://
    if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(u) && !/^https?:\/\//i.test(u)) u = `https://${u}`;

    // допускаем только http/https
    if (!/^https?:\/\//i.test(u)) return null;

    return u;
  }

  const urlWarning = computed(() => {
    const u = urlDraft.value.trim();
    if (!u) return '';
    const looksLikeHtmlPage = !/\.(png|jpe?g|webp|gif|mp3|wav|ogg|mp4|webm)(\?.*)?$/i.test(u);
    if (looksLikeHtmlPage && preferredKind.value === 'image') {
      return 'Если превью не появится — ссылка может вести на страницу, а не на файл. Лучше вставить прямую ссылку на .jpg/.png.';
    }
    return '';
  });

  function applyUrl(): void {
    const url = normalizeUserUrl(urlDraft.value);
    if (!url) {
      errorText.value =
        'Некорректная ссылка. Разрешены только http/https или /relative. Запрещены data:/javascript: и т.п.';
      return;
    }

    errorText.value = '';
    imgError.value = false;
    audioPreviewError.value = false;

    urlDraft.value = url;
    setValue({ kind: 'url', url });
  }

  /** =========================
   * File handling (base64)
   * ========================= */
  function readAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => {
        reject(new Error('FileReader error'));
      };
      reader.onload = () => {
        resolve(String(reader.result ?? ''));
      };
      reader.readAsDataURL(file);
    });
  }

  /** data:<mime>;base64,<data> -> { mime, base64 } */
  function splitDataUrl(dataUrl: string): { mime: string; base64: string } | null {
    const m = dataUrl.match(/^data:([^;]+);base64,(.*)$/);
    if (!m) return null;
    return { mime: m[1] ?? '', base64: m[2] ?? '' };
  }

  async function handleFile(file: File): Promise<void> {
    errorText.value = '';

    if (maxSizeBytes.value && file.size > maxSizeBytes.value) {
      errorText.value = `Файл слишком большой: ${prettyBytes(file.size)}. Лимит: ${prettyBytes(maxSizeBytes.value)}.`;
      return;
    }

    try {
      const dataUrl = await readAsDataUrl(file);
      const parsed = splitDataUrl(dataUrl);
      if (!parsed?.mime || !parsed.base64) {
        errorText.value = 'Не удалось прочитать файл (base64).';
        return;
      }

      urlDraft.value = '';
      imgError.value = false;
      audioPreviewError.value = false;

      setValue({
        kind: 'base64',
        mime: parsed.mime,
        base64: parsed.base64,
        name: file.name,
        size: file.size,
      });
    } catch {
      errorText.value = 'Не удалось прочитать файл.';
    }
  }

  async function onPickFile(e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    input.value = ''; // allow re-pick same file
    if (!file) return;
    await handleFile(file);
  }

  function openPicker(): void {
    fileInputRef.value?.click();
  }

  function clear(): void {
    errorText.value = '';
    imgError.value = false;
    audioPreviewError.value = false;
    urlDraft.value = '';
    setValue(null);
  }

  /** =========================
   * Drag & drop (vueuse)
   * - заменяет ручные dragenter/over/leave/drop
   * ========================= */
  const { isOverDropZone: isDragOver } = useDropZone(dropzoneRef, {
    onDrop: files => {
      const file = files?.[0] ?? null;
      if (!file) return;
      void handleFile(file);
    },
  });

  /** =========================
   * Preview helpers
   * ========================= */
  const previewSrc = computed(() => {
    const v = model.value;
    if (!v) return '';
    return v.kind === 'url' ? v.url : `data:${v.mime};base64,${v.base64}`;
  });

  function guessMimeFromUrl(url: string): string {
    const u = url.toLowerCase();
    if (u.endsWith('.png') || u.includes('.png?')) return 'image/png';
    if (u.endsWith('.jpg') || u.endsWith('.jpeg') || u.includes('.jpg?') || u.includes('.jpeg?'))
      return 'image/jpeg';
    if (u.endsWith('.webp') || u.includes('.webp?')) return 'image/webp';
    if (u.endsWith('.gif') || u.includes('.gif?')) return 'image/gif';
    if (u.endsWith('.mp3') || u.includes('.mp3?')) return 'audio/mpeg';
    if (u.endsWith('.wav') || u.includes('.wav?')) return 'audio/wav';
    if (u.endsWith('.ogg') || u.includes('.ogg?')) return 'audio/ogg';
    if (u.endsWith('.mp4') || u.includes('.mp4?')) return 'video/mp4';
    if (u.endsWith('.webm') || u.includes('.webm?')) return 'video/webm';
    return 'application/octet-stream';
  }

  const previewType = computed<PreviewType>(() => {
    const v = model.value;
    if (!v) return 'other';

    // ✅ ключевой фикс: если accept явно image/*/audio/*/video/* — используем его как тип превью даже без расширения
    if (preferredKind.value !== 'auto') return preferredKind.value;

    const mime = v.kind === 'base64' ? v.mime : guessMimeFromUrl(v.url);
    if (mime.startsWith('image/')) return 'image';
    if (mime.startsWith('audio/')) return 'audio';
    if (mime.startsWith('video/')) return 'video';
    return 'other';
  });

  function onImgError(): void {
    imgError.value = true;
  }

  function onImgLoad(): void {
    imgError.value = false;
  }

  /** =========================
   * Video embed
   * - строим iframe только для известных кейсов (rutube)
   * - для VK просим embed-ссылку с hash
   * ========================= */
  function tryMakeVideoEmbed(url: string): VideoEmbed {
    try {
      const u = new URL(url, 'https://example.com');
      const host = u.hostname.replace(/^www\./, '').toLowerCase();
      const path = u.pathname;

      // --- RUTUBE ---
      if (host === 'rutube.ru') {
        // embed: /play/embed/<id>
        const mEmbed = path.match(/^\/play\/embed\/([^/]+)\/?$/i);
        if (mEmbed?.[1])
          return { kind: 'iframe', src: `https://rutube.ru/play/embed/${mEmbed[1]}${u.search}` };

        // page: /video/<id>
        const m = path.match(/^\/video\/([^/]+)\/?$/i);
        if (m?.[1])
          return { kind: 'iframe', src: `https://rutube.ru/play/embed/${m[1]}${u.search}` };

        return { kind: 'direct' };
      }

      // --- VK / VKVIDEO ---
      if (host === 'vk.com' || host === 'm.vk.com' || host === 'vkvideo.ru') {
        if (path.endsWith('/video_ext.php')) return { kind: 'iframe', src: url };

        if (/^\/video-?\d+_\d+$/i.test(path)) {
          return {
            kind: 'unsupported',
            reason:
              'Для VK/VKvideo вставь ссылку из “Код вставки” (video_ext.php?oid=...&id=...&hash=...). Обычная ссылка vk.com/video-... часто не воспроизводится в iframe без hash.',
          };
        }

        return { kind: 'direct' };
      }

      return { kind: 'direct' };
    } catch {
      return { kind: 'direct' };
    }
  }

  const videoEmbed = computed<VideoEmbed | null>(() => {
    const v = model.value;
    if (!v || v.kind !== 'url') return null;
    if (previewType.value !== 'video') return null;
    return tryMakeVideoEmbed(v.url);
  });

  /** =========================
   * Bytes formatting
   * ========================= */
  function prettyBytes(n: number): string {
    const v = Math.max(0, n || 0);
    if (v < 1024) return `${v} B`;
    const kb = v / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    const gb = mb / 1024;
    return `${gb.toFixed(1)} GB`;
  }

  const aspectOptions: Array<{ value: PreviewAspect; label: string }> = [
    { value: 'auto', label: 'Авто' },
    { value: '4/3', label: '4:3' },
    { value: '1/1', label: '1:1' },
    { value: '16/9', label: '16:9' },
    { value: '3/4', label: '3:4' },
  ];

  const imageAspectStyle = computed(() => {
    const a = aspectLocal.value;
    if (a === 'auto') return {};
    // CSS aspect-ratio принимает строку "4 / 3"
    const css = a.replace('/', ' / ');
    return { aspectRatio: css };
  });

  const aspectLocal = ref<PreviewAspect>(props.previewAspect ?? '4/3');

  watch(
    () => props.previewAspect,
    v => {
      if (v) aspectLocal.value = v;
    },
  );
</script>

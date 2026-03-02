<template>
  <section class="w-full">
    <!-- EDIT MODE -->
    <div v-if="uiMode === 'edit'" class="space-y-4">
      <!-- Files -->
      <div class="space-y-3">
        <ui-app-file-input
          v-model="audioAsset"
          title="Аудиофайл"
          description="Загрузите аудио (мы сохраним base64) или вставьте ссылку."
          accept="audio/*"
          :allow-url="true"
          button-label="Загрузить аудио"
        />

        <!-- Видео -->
        <ui-app-file-input
          v-model="videoAsset"
          title="Видеофайл (опционально)"
          description="Если задано видео — оно показывается в превью вместо аудио."
          accept="video/*"
          :allow-url="true"
          button-label="Загрузить видео"
        />

        <!-- Картинка над плеером:
             - для аудио: показываем выше плеера
             - для видео: используем как poster -->
        <ui-app-file-input
          v-model="coverImageAsset"
          title="Обложка (опционально)"
          description="Картинка над плеером (для видео — используется как постер)."
          accept="image/*"
          :allow-url="true"
          button-label="Загрузить картинку"
        />
      </div>

      <!-- Options -->
      <div class="rounded-2xl bg-white ring-1 ring-black/5">
        <div class="flex items-start justify-between gap-3 px-4 py-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <div class="text-[14px] font-semibold text-[#202020]">Варианты ответа</div>
              <span
                class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#EEF1FF] text-[10px] font-extrabold text-[#1F2330] tabular-nums shadow-[0_6px_16px_rgba(0,0,0,0.06)] ring-1 ring-black/10"
              >
                <span class="relative top-[0.5px]">{{ draft.options.length }}</span>
              </span>
            </div>
            <div class="mt-1 text-[12px] text-[#8B93A7]">
              Добавьте варианты и отметьте правильный.
            </div>
          </div>

          <ui-app-button
            preset="primary"
            :height="40"
            :px="12"
            :radius="16"
            font-size="13"
            title="Добавить вариант"
            aria-label="Добавить вариант"
            @click="addOption"
          >
            <template #left>
              <Plus class="h-4 w-4" />
            </template>
            Добавить
          </ui-app-button>
        </div>

        <div class="h-px bg-black/5" />

        <div class="space-y-3 p-4">
          <exercises-ui-choice-option-row
            v-for="(opt, idx) in draft.options"
            :key="opt.id"
            :label="opt.label"
            :placeholder="`Вариант ${idx + 1}`"
            :is-correct="draft.correctOptionId === opt.id"
            :disable-remove="draft.options.length <= 2"
            @set-correct="setCorrect(opt.id)"
            @update:label="val => updateOptionLabel(opt.id, val)"
            @remove="removeOption(opt.id)"
          />

          <div v-if="draft.options.length < 2" class="text-[12px] text-red-500">
            Должно быть минимум 2 варианта.
          </div>
        </div>
      </div>
    </div>

    <!-- PREVIEW MODE -->
    <div v-else class="mx-auto mt-6 max-w-[1200px] space-y-6 lg:mt-10 lg:space-y-8">
      <div
        class="rounded-[30px] bg-white p-6 shadow-[0_10px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
      >
        <exercises-ui-task-header
          v-if="showHeader"
          :homework-title="homeworkTitle"
          :task-label="taskLabel"
          :task-title="taskTitle"
          :hint="hint"
          :show-menu="showHeaderMenu"
          @add-to-homework="emitAddToHomework"
        />

        <div class="mt-6 space-y-4">
          <!-- cover preview: показываем только для аудио (для видео это poster) -->
          <div v-if="coverSrc && !videoSrc" class="overflow-hidden rounded-[28px] bg-black/5">
            <img
              :src="coverSrc"
              alt=""
              class="h-[220px] w-full object-cover sm:h-[280px] lg:h-[360px]"
              draggable="false"
            />
          </div>

          <!-- media -->
          <div class="rounded-[22px]">
            <!-- VIDEO -->
            <div v-if="videoSrc" class="overflow-hidden rounded-[22px] bg-black/5">
              <video
                :src="videoSrc"
                controls
                playsinline
                class="max-h-[420px] w-full"
                :poster="coverSrc || undefined"
                @error="onMediaError"
              />
            </div>

            <!-- AUDIO -->
            <div v-else class="rounded-[22px] bg-[#EEF1FF] px-4 py-3">
              <ui-app-audio-player v-if="audioSrc" :src="audioSrc" @error="onMediaError" />
              <div v-else class="text-[12px] text-[#8B93A7]">
                Аудио не задано. Перейдите в редактирование и загрузите файл.
              </div>
              <div v-if="hasError" class="mt-2 text-[12px] text-red-500">
                Медиа не загрузилось. Проверьте файл/ссылку.
              </div>
            </div>
          </div>

          <!-- options -->
          <div class="mt-7 space-y-7">
            <button
              v-for="opt in optionsVM"
              :key="opt.id"
              type="button"
              class="inline-flex w-full items-center justify-start gap-6 select-none"
              :disabled="isLocked || hasError"
              @click="selectOption(opt.id)"
            >
              <exercises-ui-selection-circle
                size="lg"
                :checked="selectedId === opt.id"
                :disabled="isLocked || hasError"
              />
              <span
                class="text-[18px] leading-tight font-normal transition-colors sm:text-[20px] lg:text-[24px]"
                :class="optionTextClass(opt.id)"
              >
                {{ opt.label }}
              </span>

              <span
                v-if="isLocked && selectedId === opt.id"
                class="ml-auto rounded-full px-3 py-1 text-[12px] font-semibold"
                :class="
                  status === 'correct'
                    ? 'bg-[#22C55E]/15 text-[#16A34A]'
                    : 'bg-[#EF4444]/15 text-[#DC2626]'
                "
              >
                {{ status === 'correct' ? 'Верно' : 'Неверно' }}
              </span>
            </button>

            <exercises-ui-exercise-check-button
              v-if="showManualCheck"
              :disabled="!selectedId"
              @click="manualCheck"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { useTimeoutFn } from '@vueuse/core';
  import { Plus } from 'lucide-vue-next';
  import { computed, onBeforeUnmount, ref, watch } from 'vue';

  import { useDraftPayload } from '#imports';
  import type {
    AudioListeningChoiceAnswerV1,
    AudioListeningChoiceCheckPolicy,
    AudioListeningChoiceOption,
    AudioListeningChoicePayloadV1,
  } from '~/types/exercises/audioListeningChoice';
  import { AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1 } from '~/types/exercises/audioListeningChoice';
  import type { FileAsset } from '~/types/textbooks/builder';
  import { assetToSrc, normalizeAsset, seededShuffle, uid } from '~/utils/exercises';

  type UiMode = 'edit' | 'preview';
  type CheckStatus = 'idle' | 'correct' | 'wrong';

  const props = withDefaults(
    defineProps<{
      mode?: UiMode;
      chrome?: 'full' | 'body';
      payload: AudioListeningChoicePayloadV1;
      modelValue?: AudioListeningChoiceAnswerV1 | null;
      taskLabel?: string;
      homeworkTitle?: string;
      hint?: string;
      showHeaderMenu?: boolean;
    }>(),
    {
      mode: 'preview',
      chrome: 'full',
      modelValue: null,
      taskLabel: '',
      homeworkTitle: '',
      hint: '',
      showHeaderMenu: true,
    },
  );

  const emit = defineEmits<{
    (e: 'update:payload', value: AudioListeningChoicePayloadV1): void;
    (e: 'update:modelValue', value: AudioListeningChoiceAnswerV1 | null): void;
    (e: 'change', value: AudioListeningChoiceAnswerV1): void;
    (e: 'add-to-homework'): void;
  }>();

  /** =========================
   * Mode / header
   * ========================= */
  const uiMode = computed<UiMode>(() => props.mode ?? 'preview');
  const showHeader = computed(() => uiMode.value === 'preview' && props.chrome !== 'body');

  const homeworkTitle = computed(() => props.homeworkTitle ?? '');
  const taskLabel = computed(() => props.taskLabel ?? '');
  const hint = computed(() => props.hint ?? '');

  function emitAddToHomework(): void {
    emit('add-to-homework');
  }

  /** =========================
   * Normalization helpers
   * ========================= */
  function asId(v: unknown): string {
    return String(v ?? '').trim();
  }

  function asRecord(v: unknown): Record<string, unknown> {
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  }

  function isCheckPolicy(v: unknown): v is AudioListeningChoiceCheckPolicy {
    return v === 'after_each_answer' || v === 'manual';
  }

  function normalizeOptions(input: unknown): AudioListeningChoiceOption[] {
    const arr = Array.isArray(input) ? (input as unknown[]) : [];
    const seen = new Set<string>();
    const out: AudioListeningChoiceOption[] = [];

    for (const x of arr) {
      const item = asRecord(x);
      let id = asId(item.id) || uid('o');
      if (seen.has(id)) id = uid('o');
      seen.add(id);
      out.push({ id, label: String(item.label ?? '') });
    }

    // минимум 2 варианта (фабрика может дать дефолты, но тут защищаемся от мусора)
    while (out.length < 2) out.push({ id: uid('o'), label: '' });

    return out;
  }

  function normalizePayload(v: AudioListeningChoicePayloadV1): AudioListeningChoicePayloadV1 {
    const rawPayload = asRecord(v);
    const rawSettings = asRecord(rawPayload.settings);
    const settings = {
      ...AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1,
      checkPolicy: isCheckPolicy(rawSettings.checkPolicy)
        ? rawSettings.checkPolicy
        : AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1.checkPolicy,
      checkDelayMs:
        typeof rawSettings.checkDelayMs === 'number' && rawSettings.checkDelayMs >= 0
          ? rawSettings.checkDelayMs
          : AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1.checkDelayMs,
      shuffleOptions:
        typeof rawSettings.shuffleOptions === 'boolean'
          ? rawSettings.shuffleOptions
          : AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1.shuffleOptions,
    };

    const options = normalizeOptions(rawPayload.options);
    const correctCandidate = asId(rawPayload.correctOptionId ?? '');
    const correctOptionId =
      correctCandidate && options.some(o => o.id === correctCandidate) ? correctCandidate : null;

    return {
      version: 1,
      instructions: String(rawPayload.instructions ?? ''),
      audio: normalizeAsset(rawPayload.audio) ?? null,
      video: normalizeAsset(rawPayload.video) ?? null,
      coverImage: normalizeAsset(rawPayload.coverImage) ?? null,
      options,
      correctOptionId,
      settings,
    };
  }

  /** =========================
   * Draft bridge
   * ========================= */
  const { payloadSafe, draft, commitDraft } = useDraftPayload(
    computed(() => props.payload),
    v => normalizePayload(v),
    v => {
      emit('update:payload', v);
    },
    { debounceMs: 0 },
  );

  const taskTitle = computed(() => {
    const t = String(payloadSafe.value.instructions ?? '').trim();
    return t || 'Прослушайте аудио и выберите правильный ответ';
  });

  /** =========================
   * File models (avoid undefined in v-model)
   * - важно: draft.video/coverImage в типах могут быть optional -> приводим к null
   * ========================= */
  const audioAsset = computed<FileAsset | null>({
    get: () => draft.value.audio ?? null,
    set: v => {
      draft.value.audio = v ?? null;
      commitDraft();
    },
  });

  const videoAsset = computed<FileAsset | null>({
    get: () => draft.value.video ?? null,
    set: v => {
      draft.value.video = v ?? null; // никогда не undefined
      commitDraft();
    },
  });

  const coverImageAsset = computed<FileAsset | null>({
    get: () => draft.value.coverImage ?? null,
    set: v => {
      draft.value.coverImage = v ?? null; // никогда не undefined
      commitDraft();
    },
  });

  /** =========================
   * Edit: options CRUD
   * ========================= */
  function addOption(): void {
    draft.value.options.push({ id: uid('o'), label: '' });
    commitDraft();
  }

  function removeOption(id: string): void {
    if (draft.value.options.length <= 2) return;
    const idx = draft.value.options.findIndex(o => o.id === id);
    if (idx === -1) return;

    draft.value.options.splice(idx, 1);
    if (draft.value.correctOptionId === id)
      draft.value.correctOptionId = draft.value.options[0]?.id ?? null;

    commitDraft();
  }

  function updateOptionLabel(id: string, label: string): void {
    const o = draft.value.options.find(x => x.id === id);
    if (!o) return;
    o.label = label;
    commitDraft();
  }

  function setCorrect(id: string): void {
    if (!draft.value.options.some(o => o.id === id)) return;
    draft.value.correctOptionId = id;
    commitDraft();
  }

  /** =========================
   * Preview: media
   * ========================= */
  const audioSrc = computed(() => assetToSrc(payloadSafe.value.audio));
  const videoSrc = computed(() => assetToSrc(payloadSafe.value.video ?? null));
  const coverSrc = computed(() => assetToSrc(payloadSafe.value.coverImage ?? null));

  const hasError = ref(false);
  watch([audioSrc, videoSrc], () => {
    hasError.value = false;
  });

  function onMediaError(): void {
    hasError.value = true;
  }

  /** =========================
   * Preview: options order
   * ========================= */
  const optionsVM = computed(() => {
    const base = payloadSafe.value.options ?? [];
    const shuffle = Boolean(payloadSafe.value.settings?.shuffleOptions ?? false);
    if (!shuffle) return base;
    const seed = `alc:${base.map(o => o.id).join('|')}`;
    return seededShuffle(base, seed);
  });

  /** =========================
   * Preview: answering + check (vueuse timer)
   * ========================= */
  const selectedId = ref<string | null>(props.modelValue?.selectedId ?? null);
  const status = ref<CheckStatus>('idle');
  const isLocked = ref(false);

  const checkPolicy = computed<AudioListeningChoiceCheckPolicy>(
    () => payloadSafe.value.settings?.checkPolicy ?? 'after_each_answer',
  );
  const checkDelayMs = computed<number>(() => payloadSafe.value.settings?.checkDelayMs ?? 650);
  const showManualCheck = computed(() => checkPolicy.value === 'manual');

  function runCheck(): void {
    if (!selectedId.value) return;
    const correctId = payloadSafe.value.correctOptionId ?? null;
    status.value = selectedId.value === correctId ? 'correct' : 'wrong';
    isLocked.value = true;
  }

  const { start: startCheck, stop: stopCheck } = useTimeoutFn(runCheck, checkDelayMs, {
    immediate: false,
  });

  function resetCheckState(): void {
    status.value = 'idle';
    isLocked.value = false;
    stopCheck();
    runCheck();
  }

  watch(
    () => props.modelValue?.selectedId ?? null,
    nextId => {
      // если пришло то же самое значение — это наш же v-model roundtrip, НЕ сбрасываем проверку
      if (nextId === selectedId.value) return;
      // иначе это реально внешнее изменение (например, сброс/подстановка)
      selectedId.value = nextId;
      resetCheckState();
    },
  );

  function emitAnswers(): void {
    const out: AudioListeningChoiceAnswerV1 = { selectedId: selectedId.value ?? null };
    emit('update:modelValue', out);
    emit('change', out);
  }

  function manualCheck(): void {
    stopCheck();
    runCheck();
  }

  function selectOption(id: string): void {
    if (isLocked.value) return;

    selectedId.value = id;
    status.value = 'idle';
    emitAnswers();

    stopCheck();
    if (checkPolicy.value === 'manual') return;

    startCheck();
  }

  function optionTextClass(optionId: string): string {
    if (!isLocked.value) return 'text-[#111827]';
    if (selectedId.value !== optionId) return 'text-black/25';
    return status.value === 'correct' ? 'text-[#16A34A]' : 'text-[#DC2626]';
  }

  onBeforeUnmount(() => {
    stopCheck();
  });
</script>

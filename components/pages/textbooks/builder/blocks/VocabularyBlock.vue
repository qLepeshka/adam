<template>
  <div class="w-full">
    <!-- ===================== -->
    <!-- PREVIEW MODE -->
    <!-- ===================== -->
    <div v-if="mode === 'preview'" class="flex w-full items-start gap-6">
      <!-- left actions -->
      <div class="flex shrink-0 items-start gap-4">
        <!-- plus -->
        <button
          v-if="showAdd"
          type="button"
          class="text-primary grid h-[56px] w-[56px] place-items-center rounded-[18px] bg-[#EEF1FF] transition hover:bg-[#E7EBFF] active:scale-[0.98]"
          aria-label="Добавить в словарь"
          title="Добавить это слово в личный словарь ученика"
          @click="emitAdd"
        >
          <Plus class="h-7 w-7" />
        </button>

        <!-- audio (optional) -->
        <button
          v-if="showAudio"
          type="button"
          class="text-primary grid h-[56px] w-[56px] place-items-center rounded-[18px] bg-[#EEF1FF] transition hover:bg-[#E7EBFF] active:scale-[0.98]"
          aria-label="Произнести"
          title="Прослушать произношение слова"
          @click="emitSpeak"
        >
          <Volume2 class="h-7 w-7" />
        </button>
      </div>

      <!-- text -->
      <div class="min-w-0 pt-[2px]">
        <div class="truncate text-[26px] leading-none font-extrabold text-[#111827]">
          <span>{{ wordPreview }}</span>
          <span v-if="transcriptionPreview" class="ml-3 font-extrabold text-[#111827]">
            [{{ transcriptionPreview }}]
          </span>
        </div>

        <div class="mt-2 text-[20px] leading-none font-medium text-black/35">
          {{ translationPreview }}
        </div>

        <div v-if="examplePreview" class="mt-3 text-[12px] leading-[1.5] text-black/45">
          {{ examplePreview }}
        </div>
      </div>
    </div>

    <!-- ===================== -->
    <!-- EDIT MODE -->
    <!-- ===================== -->
    <div v-else class="flex flex-col gap-3">
      <!-- Word (required) -->
      <ui-app-input
        v-model="localWord"
        label="Слово или фраза"
        placeholder="Например: improve"
        :error="wordError"
        preset="settings"
      />
      <!-- Translation (required) -->
      <ui-app-input
        v-model="localTranslation"
        label="Перевод"
        placeholder="Например: улучшать"
        :error="translationError"
        preset="settings"
      />
      <!-- Optional: transcription -->
      <ui-app-input
        v-model="localTranscription"
        label="Транскрипция (опционально)"
        placeholder="Например: /ɪmˈpruːv/"
        preset="settings"
      />
      <!-- Optional: example textarea -->
      <div class="w-full">
        <label class="mb-2 block text-[18px] font-semibold text-[#1F2330]">
          Пример использования (опционально)
        </label>
        <div class="relative">
          <textarea
            v-model="localExample"
            class="focus:border-primary focus:ring-primary/10 w-full resize-none appearance-none rounded-[15px] border border-[#E6EAF2] bg-white px-4 py-4 text-[18px] leading-normal font-medium tracking-[0.02em] text-[#707070] transition-all duration-200 outline-none placeholder:text-[#B7BDC9] hover:border-[#D7DCEE] focus:ring-4 active:scale-[0.998]"
            :style="{ minHeight: `${exampleHeightPx}px` }"
            placeholder="Например: I want to improve my English."
            @blur="onExampleBlur"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useDebounceFn } from '@vueuse/core';
  import { Plus, Volume2 } from 'lucide-vue-next';
  import { computed, ref, watch } from 'vue';

  import type { VocabularyItem } from '~/types/textbooks/builder';

  /* =========================
   * Props / Emits
   * ========================= */
  type Mode = 'edit' | 'preview';

  const props = withDefaults(
    defineProps<{
      mode?: Mode;

      /** NEW CONTRACT: single item */
      item: VocabularyItem;

      /** edit-only */
      exampleHeight?: number;

      /** preview UI options */
      showAudio?: boolean;
      showAdd?: boolean;
    }>(),
    {
      mode: 'edit',
      exampleHeight: 140,
      showAudio: true,
      showAdd: true,
    },
  );

  const emit = defineEmits<{
    /** NEW CONTRACT: update whole item */
    (e: 'update:item', v: VocabularyItem): void;

    /** preview actions */
    (e: 'add' | 'speak'): void;
  }>();

  /* =========================
   * Helpers
   * ========================= */
  function normalizeOptional(v: string): string | undefined {
    const s = String(v ?? '').trim();
    return s ? s : undefined;
  }

  function normalizeRequired(v: string): string {
    return String(v ?? '').trim();
  }

  /* =========================
   * Local editable state (edit mode)
   * ========================= */
  const localWord = ref<string>(props.item.word ?? '');
  const localTranslation = ref<string>(props.item.translation ?? '');
  const localTranscription = ref<string>(props.item.transcription ?? '');
  const localExample = ref<string>(props.item.example ?? '');

  // guard to prevent emitting while syncing props -> local
  const isSyncingFromProps = ref(false);

  watch(
    () => props.item,
    it => {
      isSyncingFromProps.value = true;

      localWord.value = it.word ?? '';
      localTranslation.value = it.translation ?? '';
      localTranscription.value = it.transcription ?? '';
      localExample.value = it.example ?? '';

      isSyncingFromProps.value = false;
    },
    { deep: true },
  );

  /* =========================
   * Validation (UI-only)
   * ========================= */
  const wordError = computed<string>(() =>
    normalizeRequired(localWord.value) ? '' : 'Обязательное поле',
  );
  const translationError = computed<string>(() =>
    normalizeRequired(localTranslation.value) ? '' : 'Обязательное поле',
  );

  const exampleHeightPx = computed<number>(() => props.exampleHeight ?? 140);

  function onExampleBlur(): void {
    if (!normalizeRequired(localExample.value)) localExample.value = '';
  }

  /* =========================
   * Commit (emit update:item)
   * - edit-only
   * - guarded from prop sync
   * - debounced to reduce churn
   * ========================= */
  function buildNextItem(): VocabularyItem {
    return {
      id: props.item.id,
      word: localWord.value,
      translation: localTranslation.value,
      transcription: normalizeOptional(localTranscription.value),
      example: normalizeOptional(localExample.value),
    };
  }

  const emitItemUpdate = () => {
    emit('update:item', buildNextItem());
  };

  const commit = useDebounceFn(() => {
    if (props.mode === 'preview') return;
    if (isSyncingFromProps.value) return;
    emitItemUpdate();
  }, 0);

  watch(localWord, commit);
  watch(localTranslation, commit);
  watch(localTranscription, commit);
  watch(localExample, commit);

  /* =========================
   * Preview view-model
   * ========================= */
  const wordPreview = computed<string>(() => normalizeRequired(props.item.word) || '—');
  const transcriptionPreview = computed<string>(() =>
    normalizeRequired(props.item.transcription ?? ''),
  );
  const translationPreview = computed<string>(
    () => normalizeRequired(props.item.translation) || '—',
  );
  const examplePreview = computed<string>(() => normalizeRequired(props.item.example ?? ''));

  /* =========================
   * Preview actions
   * ========================= */
  function emitAdd(): void {
    emit('add');
  }

  function emitSpeak(): void {
    emit('speak');
  }
</script>

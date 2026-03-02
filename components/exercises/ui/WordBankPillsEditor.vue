<template>
  <div class="rounded-2xl bg-[#F8FAFF] p-4 ring-1 ring-black/5">
    <div class="mb-3 flex items-center justify-between gap-3">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <div class="text-[13px] font-semibold text-[#202020]">{{ title }}</div>
          <span
            class="inline-flex h-5 items-center justify-center rounded-full bg-white px-2 text-[10px] font-extrabold text-[#1F2330] tabular-nums ring-1 ring-black/10"
            title="Количество слов"
          >
            {{ words.length }}
          </span>
        </div>
        <div v-if="subtitle" class="mt-0.5 text-[12px] text-[#8B93A7]">
          {{ subtitle }}
        </div>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <div
        v-for="(w, i) in words"
        :key="w.id"
        class="inline-flex h-9 items-center rounded-2xl px-3 ring-1 transition"
        :class="
          wordHasDuplicate(w.id)
            ? 'bg-[#FFF6F6] text-[#B42318]/90 ring-[#B42318]/20'
            : editingWordId === w.id
              ? 'bg-[#EEF1FF] text-[#1F2330] ring-black/10'
              : 'bg-white text-[#202020]/80 ring-black/10 hover:bg-black/[0.03]'
        "
      >
        <button
          v-if="editingWordId !== w.id"
          type="button"
          class="inline-flex h-9 items-center gap-2 text-[12px] font-semibold active:scale-[0.98]"
          @click="startEditWord(w.id)"
        >
          <span class="max-w-[220px] truncate">
            {{ w.text?.trim() ? w.text : `Слово ${i + 1}` }}
          </span>
        </button>

        <input
          v-else
          :ref="setWordEditInputEl"
          :value="editingWordDraft"
          type="text"
          class="h-8 w-[220px] max-w-[60vw] border-0 bg-transparent px-0 text-[12px] font-semibold text-[#1F2330] outline-none placeholder:text-[#B7BDC9]"
          placeholder="Введите слово…"
          @input="editingWordDraft = ($event.target as HTMLInputElement).value"
          @keydown.enter.prevent="commitEditWord()"
          @keydown.esc.prevent="cancelEditWord()"
          @blur="commitEditWord()"
        />

        <button
          type="button"
          class="ml-2 inline-flex h-9 items-center"
          title="Удалить слово"
          aria-label="Удалить слово"
          :disabled="words.length <= minWords"
          @click="emitRemoveWord(w.id)"
        >
          <X
            class="h-3.5 w-3.5 text-[#8B93A7] transition-colors duration-150 hover:scale-110 hover:text-[#B42318]/70 active:scale-95"
          />
        </button>
      </div>

      <button
        type="button"
        class="inline-flex h-9 items-center rounded-2xl px-3 ring-1 transition active:scale-[0.98]"
        :class="
          canAddWordPill
            ? 'bg-white text-[#202020]/80 ring-black/10 hover:bg-black/[0.03]'
            : 'cursor-not-allowed bg-white text-[#202020]/40 opacity-60 ring-black/10'
        "
        title="Добавить слово"
        aria-label="Добавить слово"
        :disabled="!canAddWordPill"
        @click="$emit('add-word')"
      >
        <Plus class="h-4 w-4" />
      </button>
    </div>

    <div v-if="hasAnyDuplicateWords" class="mt-2 text-[12px] text-[#B42318]">
      Есть дубликаты — исправьте слова.
    </div>
  </div>
</template>

<script setup lang="ts">
  import { Plus, X } from 'lucide-vue-next';
  import { type ComponentPublicInstance, computed, nextTick, ref } from 'vue';

  type Word = { id: string; text: string };

  const props = withDefaults(
    defineProps<{
      words: Word[];
      minWords?: number;
      title?: string;
      subtitle?: string;
    }>(),
    {
      minWords: 1,
      title: 'Банк слов',
      subtitle: 'Нажмите на слово, чтобы отредактировать. Дубли запрещены.',
    },
  );

  const emit = defineEmits<{
    (e: 'add-word'): void;
    (e: 'remove-word', wordId: string): void;
    (e: 'update-word', payload: { wordId: string; text: string }): void;
  }>();

  /** edit state */
  const editingWordId = ref<string | null>(null);
  const editingWordDraft = ref<string>('');
  const wordEditInputEl = ref<HTMLInputElement | null>(null);

  function setWordEditInputEl(el: Element | ComponentPublicInstance | null): void {
    wordEditInputEl.value = el instanceof HTMLInputElement ? el : null;
  }

  function startEditWord(wordId: string): void {
    const w = props.words.find(x => x.id === wordId);
    if (!w) return;

    editingWordId.value = wordId;
    editingWordDraft.value = w.text ?? '';

    nextTick(() => {
      wordEditInputEl.value?.focus();
      wordEditInputEl.value?.select();
    });
  }

  function cancelEditWord(): void {
    editingWordId.value = null;
    editingWordDraft.value = '';
  }

  function commitEditWord(): void {
    const wordId = editingWordId.value;
    if (!wordId) return;

    emit('update-word', { wordId, text: editingWordDraft.value });

    editingWordId.value = null;
    editingWordDraft.value = '';
  }

  function emitRemoveWord(wordId: string): void {
    cancelEditWord();
    emit('remove-word', wordId);
  }

  /** duplicates / add-availability */
  function normalizeWordKey(s: string): string {
    return String(s ?? '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  const wordKeyById = computed<Record<string, string>>(() =>
    Object.fromEntries(props.words.map(w => [w.id, normalizeWordKey(w.text)])),
  );

  const hasAnyDuplicateWords = computed<boolean>(() => {
    const keys = Object.values(wordKeyById.value).filter(Boolean);
    return new Set(keys).size !== keys.length;
  });

  function wordHasDuplicate(wordId: string): boolean {
    const key = wordKeyById.value[wordId];
    if (!key) return false;

    let count = 0;
    for (const k of Object.values(wordKeyById.value)) {
      if (k === key) count += 1;
      if (count > 1) return true;
    }
    return false;
  }

  const hasEmptyWord = computed<boolean>(() => props.words.some(w => !String(w.text ?? '').trim()));

  const canAddWordPill = computed<boolean>(
    () => !hasEmptyWord.value && !hasAnyDuplicateWords.value,
  );
</script>

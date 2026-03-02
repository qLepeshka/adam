<template>
  <div class="mt-4 pb-4">
    <div class="flex flex-wrap items-center gap-2">
      <div
        v-for="(chapter, idx) in chapters"
        :key="chapter.id"
        class="group/chip relative w-full sm:w-auto sm:min-w-[260px]"
      >
        <div
          role="button"
          tabindex="0"
          class="relative inline-flex h-11 w-full cursor-pointer items-center gap-2 rounded-full border px-4 pr-11 text-[13px] font-semibold transition select-none"
          :class="
            activeChapterId === chapter.id
              ? 'border-primary/30 bg-primary text-white shadow-[0_12px_26px_rgba(0,0,0,0.12)]'
              : 'hover:border-primary/35 border-[#E6EAF2] bg-white text-[#1F2330] hover:bg-[#F7F7FF]'
          "
          :aria-label="`Выбрать главу ${idx + 1}`"
          :title="getSelectChapterTooltip(chapter.id, chapter.title, idx)"
          @click="$emit('select', chapter.id)"
          @keydown.enter.prevent="$emit('select', chapter.id)"
          @keydown.space.prevent="$emit('select', chapter.id)"
        >
          <span
            class="min-w-0 flex-1 truncate"
            :class="activeChapterId === chapter.id ? 'text-white/95' : 'text-[#1F2330]/70'"
          >
            {{ displayChapterTitle(chapter.title, idx) }}
          </span>
        </div>

        <button
          type="button"
          class="absolute top-1/2 right-2 z-[2] grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full transition disabled:opacity-30"
          :class="
            activeChapterId === chapter.id
              ? 'bg-white/15 opacity-100 hover:bg-white/25'
              : 'bg-black/5 opacity-0 group-hover/chip:opacity-100 hover:bg-black/10'
          "
          :disabled="isRemoveDisabled"
          :aria-label="`Удалить главу ${idx + 1}`"
          :title="getRemoveChapterTooltip(chapter.title, idx)"
          @click="$emit('remove', chapter.id)"
        >
          <X
            class="h-4 w-4"
            :class="activeChapterId === chapter.id ? 'text-white' : 'text-[#202020]/70'"
          />
        </button>
      </div>

      <div class="grid h-11 w-11 place-items-center">
        <button
          type="button"
          class="group text-primary hover:ring-primary/25 relative grid h-11 w-11 place-items-center rounded-full bg-white ring-1 ring-black/10 transition hover:bg-[#F7F7FF] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          :disabled="isAddingChapter"
          aria-label="Добавить главу"
          title="Добавить новую главу в учебник"
          @click="$emit('add')"
        >
          <span v-if="isAddingChapter" class="absolute inset-0 rounded-full bg-[#F3F5FF]" />
          <span
            v-if="isAddingChapter"
            class="absolute inset-[-4px] rounded-full border border-[#5A58F6]/25"
          />
          <span
            v-if="isAddingChapter"
            class="relative inline-flex h-6 w-6 items-center justify-center"
          >
            <span
              class="absolute h-6 w-6 animate-spin rounded-full border-2 border-transparent border-t-[#5A58F6] border-r-[#5A58F6]/45"
            />
            <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-[#5A58F6]" />
          </span>
          <Plus v-else class="h-5 w-5" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { Plus, X } from 'lucide-vue-next';
  import { computed } from 'vue';

  type ChapterLike = { id: string; title: string };

  const props = defineProps<{
    chapters: ChapterLike[];
    activeChapterId: string;
    disableDeleteWhenSingle?: boolean;
    isAddingChapter?: boolean;
  }>();

  defineEmits<{
    (e: 'select' | 'remove', id: string): void;
    (e: 'add'): void;
  }>();

  function displayChapterTitle(title: string, idx: number): string {
    const trimmed = title.trim();
    if (!trimmed) return `Глава ${idx + 1}`;
    if (/^глава\s+\d+(?:\s*[.:\-]\s*.+)?$/i.test(trimmed)) return trimmed;
    return `${idx + 1}. ${trimmed}`;
  }

  const isRemoveDisabled = computed(() =>
    props.disableDeleteWhenSingle ? props.chapters.length <= 1 : false,
  );

  function getSelectChapterTooltip(id: string, title: string, idx: number): string {
    if (props.activeChapterId === id) {
      return `Текущая глава: ${displayChapterTitle(title, idx)}`;
    }

    return `Перейти к главе: ${displayChapterTitle(title, idx)}`;
  }

  function getRemoveChapterTooltip(title: string, idx: number): string {
    if (isRemoveDisabled.value) {
      return 'Нельзя удалить единственную главу';
    }

    return `Удалить главу: ${displayChapterTitle(title, idx)}`;
  }
</script>

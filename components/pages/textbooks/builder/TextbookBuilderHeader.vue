<template>
  <header class="-mx-4 mb-6 border-b border-black/5 bg-white px-4 pt-4">
    <div class="flex items-start justify-between gap-4">
      <div class="flex min-w-0 items-start gap-3">
        <button
          type="button"
          class="group mt-[2px] inline-flex h-12 items-center justify-center rounded-2xl bg-black/[0.03] px-3 ring-1 ring-black/5 transition hover:bg-black/[0.06] hover:ring-black/10 active:scale-[0.98]"
          aria-label="Назад"
          title="К списку учебников"
          @click="$emit('back')"
        >
          <ArrowLeft class="h-5 w-5 text-[#1F2330]/70 transition group-hover:text-[#1F2330]" />
        </button>

        <div class="min-w-0">
          <pages-textbooks-builder-editable-title
            v-model="titleProxy"
            placeholder="Название учебника"
            fallback-title="Новый учебник"
            aria-label="Переименовать учебник"
            @commit="$emit('commit-title', $event)"
          />
        </div>
      </div>

      <div class="inline-flex shrink-0">
        <div class="relative inline-flex">
          <ui-app-button
            preset="black"
            :font-size="16"
            :radius="14"
            class-name="!h-11"
            :disabled="isSaving"
            title="Сохранить все изменения в учебнике"
            @click="$emit('save')"
          >
            <span class="inline-flex h-11 items-center gap-2 px-4">
              <LoaderCircle v-if="isSaving" class="h-4 w-4 animate-spin" />
              <Save v-else class="h-4 w-4" />
              {{ isSaving ? 'Сохраняем...' : 'Сохранить' }}
            </span>
          </ui-app-button>

          <span
            v-if="isDirty"
            class="pointer-events-none absolute -top-2 -right-2 z-10 grid h-5 w-5 place-items-center rounded-full bg-[#F59E0B] text-white shadow-[0_10px_24px_rgba(245,158,11,0.35)]"
            title="Есть несохранённые изменения"
            aria-label="Есть несохранённые изменения"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-white" />
          </span>
        </div>
      </div>
    </div>

    <pages-textbooks-builder-header-meta-chips
      :chapters-count="chapters.length"
      :total-blocks="totalBlocks"
      :is-dirty="isDirty"
    />

    <pages-textbooks-builder-chapters-chips-row
      :chapters="chapters"
      :active-chapter-id="activeChapterId"
      :disable-delete-when-single="true"
      :is-adding-chapter="isAddingChapter"
      @select="$emit('select-chapter', $event)"
      @remove="$emit('remove-chapter', $event)"
      @add="$emit('add-chapter')"
    />
  </header>
</template>

<script setup lang="ts">
  import { ArrowLeft, LoaderCircle, Save } from 'lucide-vue-next';
  import { computed } from 'vue';

  type ChapterLike = { id: string; title: string };

  const props = defineProps<{
    title: string;
    chapters: ChapterLike[];
    activeChapterId: string;
    totalBlocks: number;
    isDirty: boolean;
    isAddingChapter?: boolean;
    isSaving?: boolean;
  }>();

  const emit = defineEmits<{
    (e: 'update:title' | 'select-chapter' | 'remove-chapter', v: string): void;
    (e: 'commit-title', payload: { value: string; previous: string }): void;
    (e: 'back' | 'save' | 'add-chapter'): void;
  }>();

  const titleProxy = computed({
    get: () => props.title,
    set: v => {
      emit('update:title', v);
    },
  });
</script>

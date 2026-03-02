<template>
  <div :class="containerClass">
    <TextbookCard
      v-for="textbook in textbooks"
      :id="textbook.id"
      :key="textbook.id"
      :title="textbook.title"
      :description="textbook.description"
      :chapters-count="textbook.chaptersCount"
      :show-actions="canManageTextbooks"
      :updated_at="textbook.updated_at"
      @click="$emit('open', textbook.id)"
      @edit="$emit('edit', textbook.id)"
      @remove="$emit('remove', textbook.id)"
    />

    <div
      v-for="skeleton in skeletonCards"
      v-show="isLoading"
      :key="`skeleton_${skeleton}`"
      class="h-[250px] animate-pulse rounded-[30px] border border-black/10 bg-white/80"
    />

    <div
      v-if="loadError"
      class="rounded-[30px] border border-[#F2C4C4] bg-[#FFF5F5] p-6 text-[14px] text-[#8B1E1E]"
    >
      <div class="text-[18px] font-semibold">Не удалось загрузить учебники</div>
      <div class="mt-2 text-[14px] leading-[1.45]">{{ loadError }}</div>
      <div class="mt-4">
        <ui-app-button
          :height="42"
          preset="black"
          :radius="14"
          :font-size="15"
          title="Повторить загрузку списка учебников"
          @click="$emit('retry')"
        >
          Повторить
        </ui-app-button>
      </div>
    </div>

    <div
      v-if="!isLoading && !loadError && textbooks.length === 0"
      class="rounded-[30px] border border-black/10 bg-white p-6 text-[14px] text-black/60"
    >
      Учебники не найдены.
    </div>
  </div>
</template>

<script setup lang="ts">
  import TextbookCard from '~/components/pages/textbooks/TextbookCard.vue';
  import type { TextbookListItem } from '~/types/textbooks/textbooks';

  withDefaults(
    defineProps<{
      textbooks: TextbookListItem[];
      isLoading: boolean;
      loadError: string;
      canManageTextbooks?: boolean;
      skeletonCards?: number[];
      containerClass?: string;
    }>(),
    {
      canManageTextbooks: false,
      skeletonCards: () => [1, 2, 3],
      containerClass: 'mx-auto grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2',
    },
  );

  defineEmits<{
    (e: 'open' | 'edit' | 'remove', id: string): void;
    (e: 'retry'): void;
  }>();
</script>

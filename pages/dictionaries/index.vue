<template>
  <div class="w-full">
    <ui-app-page-hero
      title="Словарь"
      emoji="📖"
      description="Мы уже отобрали самые важные слова из твоих курсов и разложили их по полочкам. Добавляй
        новые выражения или повторяй изученное — вся необходимая лексика в одном месте"
    />
    <!-- Search + Add -->
    <div class="mt-8 flex items-center gap-6">
      <!-- Search -->
      <div class="relative flex h-[50px] flex-1 items-center rounded-full bg-[#F2F4F9] px-4">
        <svg
          class="absolute left-4 text-[#C7CBD6]"
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
            stroke="currentColor"
            stroke-width="2.5"
          />
          <path
            d="M20 20l-3.8-3.8"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
          />
        </svg>

        <input
          v-model.trim="query"
          type="text"
          placeholder="Поиск"
          class="w-full bg-transparent pr-4 pl-10 text-[25px] font-normal text-[#202020] outline-none placeholder:text-[#C8C8C8]"
        />
      </div>

      <!-- Add word -->
      <button type="button" class="flex items-center gap-4 select-none" @click="onAddWord">
        <span class="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-[#202020]">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" class="text-white">
            <path d="M12 5v14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
            <path d="M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
          </svg>
        </span>

        <span class="text-[20px] font-bold text-[#202020]">Добавить слово</span>
      </button>
    </div>
    <!-- List container -->
    <div class="mt-5">
      <ui-app-scroll-area max-height="650px">
        <pages-dictionaries-dictionary-card
          v-for="item in filtered"
          :key="item.id"
          :word="item.word"
          :meaning="item.meaning"
          @play="onPlay(item.id)"
        />
      </ui-app-scroll-area>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';

  type DictionaryItem = {
    id: number;
    word: string;
    meaning: string;
  };

  const query = ref('');

  const items = ref<DictionaryItem[]>([
    { id: 1, word: 'sustainable', meaning: 'устойчивый, экологически рациональный' },
    { id: 2, word: 'to upgrade', meaning: 'обновлять, улучшать' },
    { id: 3, word: 'ambition', meaning: 'амбиция, стремление, цель' },
    { id: 4, word: 'observation', meaning: 'наблюдение, замечание' },
    { id: 5, word: 'maiden name', meaning: 'девичья фамилия' },
    { id: 6, word: 'system', meaning: 'система' },
    { id: 7, word: 'government', meaning: 'правительство' },
    { id: 8, word: 'human', meaning: 'человек' },
    { id: 9, word: 'improve', meaning: 'улучшать, совершенствовать' },
    { id: 10, word: 'assignment', meaning: 'задание, поручение' },
  ]);

  const filtered = computed(() => {
    const q = query.value.toLowerCase();
    if (!q) return items.value;
    return items.value.filter(x => `${x.word} ${x.meaning}`.toLowerCase().includes(q));
  });

  function onAddWord() {
    // eslint-disable-next-line no-console
    console.log('Add word');
  }

  function onPlay(id: number) {
    // eslint-disable-next-line no-console
    console.log('Play word', id);
  }
</script>

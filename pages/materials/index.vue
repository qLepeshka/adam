<template>
  <div class="w-full">
    <ui-app-page-hero
      title="Учебные материалы"
      emoji="📚"
      description="Добро пожаловать в нашу библиотеку бесплатных образовательных ресурсов! Мы подготовили
      вспомогательные материалы, которые помогут вам закрепить знания и быстрее продвинуться в
      изучении иностранного языка."
    />
    <!-- Filters -->
    <div class="my-8 flex w-full flex-wrap gap-4">
      <button
        v-for="(filter, index) in filters"
        :key="index"
        :class="[
          'h-[48px] rounded-[15px] px-4 py-2 text-[18px] font-medium whitespace-nowrap',
          activeFilter === filter ? 'bg-black text-white' : 'border border-gray-300 text-black',
        ]"
        @click="setActiveFilter(filter)"
      >
        {{ filter }}
      </button>
    </div>

    <!-- Material List -->
    <div class="space-y-6">
      <ui-app-scroll-area v-if="filteredMaterials.length > 0" max-height="500px">
        <div class="space-y-2">
          <div
            v-for="(material, index) in filteredMaterials"
            :key="index"
            class="flex items-center gap-4 border-t border-gray-200 p-4 transition-colors hover:bg-gray-50"
          >
            <!-- Material Icon -->
            <div class="shrink-0">
              <img
                v-if="material.type === 'pdf'"
                src="/public/icons/general/pdf.svg"
                alt="PDF"
                class="size-[52px]"
              />
              <img
                v-else-if="['mp4', 'mov', 'avi', 'mkv', 'wmv'].includes(material.type)"
                src="/public/icons/general/videofile.svg"
                alt="Video"
                class="size-[52px]"
              />
              <img
                v-else-if="['mp3', 'wav', 'aac', 'flac'].includes(material.type)"
                src="/public/icons/general/audiofile.svg"
                alt="Audio"
                class="size-[52px]"
              />
            </div>
            <!-- Material Title and Author -->
            <div class="min-w-0 grow">
              <div class="truncate text-sm font-medium text-[#1F2330]">
                {{ removeExtension(material.name) }}
              </div>
              <div class="truncate text-xs text-gray-500">{{ material.author }}</div>
            </div>
            <!-- File Type Badge -->
            <div class="shrink-0 rounded-md bg-gray-100 px-2 py-1 text-xs">
              .{{ material.type }}
            </div>
          </div>
        </div>
      </ui-app-scroll-area>
      <p v-else class="py-8 text-center text-gray-500">Материалы не найдены.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';

  // Material data with extensions
  interface Material {
    name: string;
    type: string;
    author: string;
  }

  const materials: Material[] = [
    {
      name: 'English Grammar in USA. Fourth edition Book with answers and Interactive eBook.pdf',
      type: 'pdf',
      author: 'РЕЙМОНД МЕРФИ',
    },
    { name: "Harry Potter and the Philosopher's Stone.mp4", type: 'mp4', author: 'ДЖОАН РОУЛИНГ' },
    {
      name: 'Spoken English. Пособие по разговорной речи.pdf',
      type: 'pdf',
      author: 'ЮРИЙ ГОЛИЦИНСКИЙ',
    },
    {
      name: 'Быстрый английский для энергичных лентяев.mp3',
      type: 'mp3',
      author: 'АЛЕКСАНДР ДРАГУНКИН',
    },
    { name: 'The Little Prince.pdf', type: 'pdf', author: 'ANTOINE DE SAINT EXUPÉRY' },
    { name: 'Peter Pan.mov', type: 'mov', author: 'ДЖЕЙМС МЭТЬЮ БАРРИ' },
    {
      name: 'Моя первая 1000 английских слов. Техника запоминания.wav',
      type: 'wav',
      author: 'ПАВЕЛ ЛИТВИНОВ',
    },
    { name: 'English File.pdf', type: 'pdf', author: 'OXFORD' },
    { name: 'Speaking Practice.mp3', type: 'mp3', author: 'Cambridge' },
    { name: 'Reading Practice.avi', type: 'avi', author: 'BBC Learning' },
  ];

  // Filter options
  const filters: string[] = [
    'Все материалы',
    'Грамматика',
    'Чтение',
    'Письмо',
    'Видео',
    'Аудио',
    'Говорение',
  ];

  // Mapping for file types for each filter
  const filterTypes: Record<string, string[]> = {
    Видео: ['mp4', 'mov', 'avi', 'mkv', 'wmv', 'flv', 'webm'],
    Аудио: ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a'],
    Грамматика: ['pdf', 'doc', 'docx', 'txt'],
    Чтение: ['pdf', 'epub', 'fb2', 'mobi'],
    Письмо: ['pdf', 'doc', 'docx', 'txt'],
    Говорение: ['mp3', 'mp4', 'mov', 'wav', 'aac'],
  };

  const activeFilter = ref('Все материалы');

  // Filtered materials based on the active filter
  const filteredMaterials = computed(() => {
    if (activeFilter.value === 'Все материалы') return materials;

    // Get allowed file types based on the active filter
    const fileTypes = filterTypes[activeFilter.value] || [];
    return materials.filter(material => fileTypes.includes(material.type));
  });

  function setActiveFilter(filter: string) {
    activeFilter.value = filter;
  }

  function removeExtension(fileName: string): string {
    return fileName.replace(/\.[^/.]+$/, '');
  }
</script>

<style scoped>
  /* Make the buttons for filters responsive */
  button {
    white-space: nowrap;
  }

  /* Add some space between material items */
  div > .space-y-2 > .flex {
    border-top: 1px solid #e2e8f0;
  }
</style>

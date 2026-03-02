<template>
  <div class="mb-4 sm:mb-6 lg:mb-8">
    <div class="space-y-2">
      <h1
        v-if="title"
        class="text-[24px] leading-[1.15] font-bold text-[#211C37] sm:text-[30px] lg:text-[35px]"
      >
        {{ title }}
        <span v-if="emoji" aria-hidden="true">{{ emoji }}</span>
      </h1>
      <p
        v-if="description"
        class="max-w-[720px] text-[13px] leading-[1.4] font-normal text-[#8B93A7] sm:text-[16px] lg:text-[18px]"
      >
        {{ description }}
      </p>
      <!-- дополнительный контент: кнопки, бейджи, ссылки, фильтры и т.п. -->
      <div v-if="$slots.default" class="pt-2">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  type Props = {
    title?: string | null;
    description?: string | null;
    emoji?: string | null;
  };

  withDefaults(defineProps<Props>(), { title: null, description: null, emoji: null });
</script>

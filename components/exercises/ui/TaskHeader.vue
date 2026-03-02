<template>
  <header class="w-full">
    <div class="mt-6 flex items-center justify-between gap-4">
      <div class="flex min-w-0 items-center gap-4">
        <div
          class="text-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EEF1FF] px-4 text-[20px] font-bold"
        >
          {{ taskLabel }}
        </div>

        <div class="min-w-0">
          <div class="text-primary text-[20px] font-bold">{{ taskTitle }}</div>
          <div v-if="hint" class="mt-1 text-[14px] text-[#8B93A7]">{{ hint }}</div>
        </div>
      </div>
      <div v-if="showMenu" class="shrink-0" @click.stop>
        <ui-app-menu :items="menuItems" @select="onMenuSelect" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
  import { Plus } from 'lucide-vue-next';
  import type { Component } from 'vue';
  import { computed } from 'vue';

  type MenuItem = {
    key: string;
    label: string;
    icon?: Component;
    disabled?: boolean;
    hidden?: boolean;
  };

  const props = withDefaults(
    defineProps<{
      taskLabel: string;
      taskTitle: string;
      hint?: string;
      showMenu?: boolean;
    }>(),
    {
      hint: '',
      showMenu: true,
    },
  );

  const emit = defineEmits<{ (e: 'add-to-homework'): void }>();

  const hint = computed(() => props.hint ?? '');
  const showMenu = computed(() => Boolean(props.showMenu));
  const menuItems = computed<MenuItem[]>(() => [
    {
      key: 'add-to-homework',
      label: 'Добавить в ДЗ',
      icon: Plus,
    },
  ]);

  function onMenuSelect(key: string): void {
    if (key === 'add-to-homework') emitAddToHomework();
  }

  function emitAddToHomework(): void {
    emit('add-to-homework');
  }
</script>

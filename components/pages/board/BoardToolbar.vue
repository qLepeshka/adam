<template>
  <aside
    class="w-[74px] rounded-[22px] border border-black/10 bg-white/90 p-2.5 shadow-[0_20px_46px_rgba(0,0,0,0.16)] backdrop-blur"
  >
    <div class="flex flex-col items-center">
      <!-- tools -->
      <div class="flex flex-col items-center gap-1">
        <button
          v-for="btn in buttons"
          :key="btn.key"
          type="button"
          :title="`${btn.title} (${btn.shortcut})`"
          :aria-label="btn.title"
          class="toolbar-btn group"
          :class="btn.key === modelValue ? 'is-active' : ''"
          @click="$emit('update:modelValue', btn.key)"
        >
          <component
            :is="btn.icon"
            :size="22"
            :stroke-width="2"
            class="transition group-hover:text-gray-900"
            :class="btn.key === modelValue ? 'text-[#4F46E5]' : 'text-gray-700'"
          />
        </button>
      </div>

      <div
        class="my-3 h-px w-full bg-gradient-to-r from-transparent via-black/12 to-transparent"
      ></div>

      <!-- history + clear -->
      <div class="flex flex-col items-center gap-1">
        <button
          type="button"
          :disabled="!canUndo"
          title="Действие назад (Ctrl/Cmd+Z)"
          aria-label="Назад"
          class="toolbar-btn disabled:opacity-40 disabled:hover:bg-transparent disabled:active:scale-100"
          @click="$emit('undo')"
        >
          <Undo2 :size="20" :stroke-width="2" class="text-gray-700" />
        </button>

        <button
          type="button"
          :disabled="!canRedo"
          title="Вернуть (Ctrl+Y / Cmd+Shift+Z)"
          aria-label="Вперед"
          class="toolbar-btn disabled:opacity-40 disabled:hover:bg-transparent disabled:active:scale-100"
          @click="$emit('redo')"
        >
          <Redo2 :size="20" :stroke-width="2" class="text-gray-700" />
        </button>

        <button
          type="button"
          :disabled="!canClear"
          title="Удалить всё"
          aria-label="Удалить все"
          class="toolbar-btn disabled:opacity-40 disabled:hover:bg-transparent disabled:active:scale-100"
          @click="$emit('clear')"
        >
          <Trash2 :size="20" :stroke-width="2" class="text-gray-700" />
        </button>
      </div>

      <div
        class="my-3 h-px w-full bg-gradient-to-r from-transparent via-black/12 to-transparent"
      ></div>

      <!-- settings -->
      <button
        type="button"
        :title="`Параметры (${isOptionsOpen ? 'Tab — скрыть' : 'Tab — показать'})`"
        aria-label="Параметры"
        class="toolbar-btn group relative"
        :class="isOptionsOpen ? 'is-active' : ''"
        @click="$emit('toggleOptions')"
      >
        <Settings
          :size="22"
          :stroke-width="2"
          class="text-gray-700 transition group-hover:text-gray-900"
        />
        <span v-if="isOptionsOpen" class="bg-primary absolute top-2 right-2 h-2 w-2 rounded-full" />
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
  import {
    ArrowRight,
    Circle,
    Eraser,
    MousePointer2,
    Pen,
    Redo2,
    Settings,
    Square,
    Trash2,
    Type,
    Undo2,
  } from 'lucide-vue-next';

  import type { Tool } from '~/types/board';

  defineProps<{
    modelValue: Tool;
    canUndo: boolean;
    canRedo: boolean;
    canClear: boolean;
    isOptionsOpen: boolean;
  }>();

  defineEmits<{
    (e: 'update:modelValue', v: Tool): void;
    (e: 'undo' | 'redo' | 'clear' | 'toggleOptions'): void;
  }>();

  const buttons = [
    { key: 'select' as const, title: 'Выбор', icon: MousePointer2, shortcut: 'V' },
    { key: 'pen' as const, title: 'Ручка', icon: Pen, shortcut: 'P' },
    { key: 'eraser' as const, title: 'Ластик', icon: Eraser, shortcut: 'E' },
    { key: 'rect' as const, title: 'Прямоугольник', icon: Square, shortcut: 'R' },
    { key: 'circle' as const, title: 'Круг', icon: Circle, shortcut: 'O' },
    { key: 'arrow' as const, title: 'Стрелка', icon: ArrowRight, shortcut: 'A' },
    { key: 'text' as const, title: 'Текст', icon: Type, shortcut: 'T' },
  ];
</script>

<style scoped>
  .toolbar-btn {
    height: 50px;
    width: 50px;
    border-radius: 17px;
    display: grid;
    place-items: center;
    transition:
      transform 120ms ease,
      background-color 120ms ease,
      box-shadow 120ms ease,
      border-color 120ms ease;
    border: 1px solid transparent;
    -webkit-tap-highlight-color: transparent; /* убирает синее/серое подсвечивание на некоторых браузерах */
  }

  .toolbar-btn:hover {
    background: rgba(0, 0, 0, 0.045);
    border-color: rgba(0, 0, 0, 0.08);
    transform: translateY(-1px);
  }

  .toolbar-btn:active {
    transform: scale(0.98);
  }

  /* ✅ убираем “синий бордер” фокуса, но оставляем доступность через focus-visible */
  .toolbar-btn:focus {
    outline: none;
    box-shadow: none;
  }

  .toolbar-btn:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px rgba(91, 91, 255, 0.55);
  }

  .is-active {
    background: rgba(91, 91, 255, 0.1);
    border-color: rgba(91, 91, 255, 0.28);
    box-shadow:
      0 0 0 1px rgba(91, 91, 255, 0.22) inset,
      0 10px 18px rgba(91, 91, 255, 0.14);
  }
</style>

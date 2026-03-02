<template>
  <button
    type="button"
    class="toolbtn"
    :class="danger ? 'toolbtn-danger' : ''"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :title="title"
    @click="$emit('click')"
  >
    <component :is="Icon" class="h-4 w-4" />
  </button>
</template>

<script setup lang="ts">
  import { ChevronDown, ChevronUp, Copy, Eye, Pencil, Plus, X } from 'lucide-vue-next';
  import { computed } from 'vue';

  type Action = 'add-after' | 'duplicate' | 'move-up' | 'move-down' | 'remove' | 'preview' | 'edit';

  const props = defineProps<{
    action: Action;
    disabled?: boolean;
  }>();

  defineEmits<{ (e: 'click'): void }>();

  const config = computed(() => {
    switch (props.action) {
      case 'add-after':
        return {
          Icon: Plus,
          title: 'Добавить новый блок сразу после текущего',
          aria: 'Добавить блок после',
          danger: false,
        };
      case 'duplicate':
        return {
          Icon: Copy,
          title: 'Создать копию этого блока',
          aria: 'Дублировать блок',
          danger: false,
        };
      case 'move-up':
        return {
          Icon: ChevronUp,
          title: 'Поднять блок выше в главе',
          aria: 'Переместить вверх',
          danger: false,
        };
      case 'move-down':
        return {
          Icon: ChevronDown,
          title: 'Опустить блок ниже в главе',
          aria: 'Переместить вниз',
          danger: false,
        };
      case 'remove':
        return {
          Icon: X,
          title: 'Удалить этот блок из главы',
          aria: 'Удалить блок',
          danger: true,
        };
      case 'preview':
        return {
          Icon: Eye,
          title: 'Показать, как этот блок увидит ученик',
          aria: 'Показать как увидит ученик',
          danger: false,
        };
      case 'edit':
        return {
          Icon: Pencil,
          title: 'Вернуться к редактированию этого блока',
          aria: 'Вернуться к настройке',
          danger: false,
        };
      default: {
        const _exhaustive: never = props.action;
        return {
          Icon: Pencil,
          title: 'Вернуться к редактированию этого блока',
          aria: 'Вернуться к настройке',
          danger: false,
        };
      }
    }
  });

  const Icon = computed(() => config.value.Icon);
  const title = computed(() => config.value.title);
  const ariaLabel = computed(() => config.value.aria);
  const danger = computed(() => config.value.danger);
</script>

<style scoped>
  .toolbtn {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 16px;
    background: rgba(0, 0, 0, 0.04);
    border: 1px solid rgba(0, 0, 0, 0.06);
    color: rgba(32, 32, 32, 0.72);
    transition:
      transform 140ms ease,
      background-color 140ms ease,
      border-color 140ms ease,
      box-shadow 140ms ease,
      filter 140ms ease;
  }
  .toolbtn:hover {
    background: rgba(0, 0, 0, 0.07);
    border-color: rgba(0, 0, 0, 0.1);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.08);
  }
  .toolbtn:active {
    transform: scale(0.98);
  }
  .toolbtn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
    box-shadow: none;
  }
  .toolbtn-danger {
    background: rgba(239, 68, 68, 0.92);
    border-color: rgba(239, 68, 68, 0.4);
    color: #fff;
  }
  .toolbtn-danger:hover {
    background: rgba(220, 38, 38, 0.96);
    border-color: rgba(239, 68, 68, 0.5);
    box-shadow: 0 14px 30px rgba(239, 68, 68, 0.22);
  }
</style>

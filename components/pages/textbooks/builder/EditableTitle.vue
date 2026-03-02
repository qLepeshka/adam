<template>
  <div class="min-w-0">
    <div class="relative min-w-0">
      <div
        class="group flex h-12 min-w-0 items-center gap-2 rounded-2xl px-2 transition hover:bg-black/[0.03]"
      >
        <!-- display -->
        <button
          v-if="!isEditing"
          ref="titleButtonRef"
          type="button"
          class="flex min-w-0 flex-1 items-center gap-2 text-left"
          :aria-label="ariaLabel"
          title="Нажмите, чтобы переименовать учебник"
          @click="startEdit"
        >
          <h1 class="truncate text-[28px] leading-[1.08] font-bold text-[#202020]">
            {{ modelValue || fallbackTitle }}
          </h1>
          <Pencil
            class="h-[18px] w-[18px] shrink-0 text-[#202020]/45 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
            aria-hidden="true"
          />
        </button>

        <!-- edit -->
        <div v-else ref="titleEditWrapRef" class="flex min-w-0 flex-1 items-center gap-4">
          <input
            ref="titleInputRef"
            :value="modelValue"
            type="text"
            class="selection:bg-primary/20 h-12 min-w-0 flex-1 bg-transparent px-0 text-[28px] leading-[1.08] font-bold text-[#202020] outline-none selection:text-[#111827] placeholder:text-[#202020]/30"
            :placeholder="placeholder"
            @input="onInput"
            @keydown.enter.prevent="stopEdit(true)"
            @keydown.esc.prevent="stopEdit(false)"
          />

          <div class="flex shrink-0 items-center gap-2">
            <button
              type="button"
              class="bg-primary grid h-10 w-10 place-items-center rounded-xl text-white shadow-[0_10px_26px_rgba(0,0,0,0.10)] transition hover:brightness-105 active:scale-[0.98]"
              aria-label="Сохранить"
              title="Сохранить новое название"
              @mousedown.prevent
              @click="stopEdit(true)"
            >
              <Check class="h-5 w-5" />
            </button>

            <button
              type="button"
              class="grid h-10 w-10 place-items-center rounded-xl bg-black/[0.05] text-[#202020]/70 ring-1 ring-black/10 transition hover:bg-black/[0.08] active:scale-[0.98]"
              aria-label="Отменить"
              title="Отменить переименование"
              @mousedown.prevent
              @click="stopEdit(false)"
            >
              <X class="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div class="mt-1 h-4 px-2 text-[12px] leading-4 text-[#8B93A7]">
        <span :class="isEditing ? 'opacity-100' : 'opacity-0'">
          Enter — сохранить • Esc — отмена
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onClickOutside } from '@vueuse/core';
  import { Check, Pencil, X } from 'lucide-vue-next';
  import { nextTick, ref } from 'vue';

  const props = defineProps<{
    modelValue: string;
    placeholder?: string;
    fallbackTitle?: string;
    ariaLabel?: string;
  }>();

  const emit = defineEmits<{
    (e: 'update:modelValue', v: string): void;
    (e: 'start'): void;
    (e: 'cancel' | 'commit', payload: { value: string; previous: string }): void;
  }>();

  const placeholder = props.placeholder ?? 'Название учебника';
  const fallbackTitle = props.fallbackTitle ?? 'Новый учебник';
  const ariaLabel = props.ariaLabel ?? 'Переименовать учебник';

  const isEditing = ref(false);
  const snapshot = ref('');

  const titleInputRef = ref<HTMLInputElement | null>(null);
  const titleButtonRef = ref<HTMLElement | null>(null);
  const titleEditWrapRef = ref<HTMLElement | null>(null);

  function onInput(e: Event): void {
    const v = (e.target as HTMLInputElement).value;
    emit('update:modelValue', v);
  }

  function startEdit(): void {
    snapshot.value = props.modelValue ?? '';
    isEditing.value = true;
    emit('start');

    nextTick(() => {
      const el = titleInputRef.value;
      if (!el) return;
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
    });
  }

  function stopEdit(save: boolean): void {
    if (!isEditing.value) return;

    const previous = snapshot.value;

    if (!save) {
      emit('update:modelValue', previous);
      isEditing.value = false;
      emit('cancel', { value: previous, previous });
      return;
    }

    const trimmed = (props.modelValue ?? '').trim();
    const next = trimmed || previous || fallbackTitle;

    // привести к нормальному значению (как у тебя было)
    emit('update:modelValue', next);
    isEditing.value = false;
    emit('commit', { value: next, previous });
  }

  onClickOutside(
    titleEditWrapRef,
    () => {
      if (isEditing.value) stopEdit(true);
    },
    { ignore: [titleButtonRef] },
  );
</script>

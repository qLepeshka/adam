<template>
  <section class="w-full">
    <!-- EDIT -->
    <div v-if="mode === 'edit'" class="space-y-4">
      <div v-if="showEditorIntro || showStudentInstructions">
        <div v-if="showEditorIntro" class="flex items-start gap-4">
          <div class="bg-primary grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white">
            <component :is="icon" class="h-6 w-6" />
          </div>
          <div class="min-w-0">
            <div class="text-[18px] font-bold text-[#202020]">{{ editorTitle }}</div>
            <div v-if="editorSubtitle" class="mt-1 text-[14px] leading-[1.45] text-[#8B93A7]">
              {{ editorSubtitle }}
            </div>
          </div>
        </div>

        <!-- divider between header and task text -->
        <div v-if="showEditorIntro && showStudentInstructions" class="mt-5 h-px bg-black/5" />

        <div v-if="showStudentInstructions" class="mt-5">
          <div class="text-[13px] font-semibold text-[#202020]">Текст задания</div>
          <div class="mt-3">
            <ui-app-input
              preset="settings"
              :model-value="studentTitle"
              :placeholder="studentTitlePlaceholder || 'Введите текст задания…'"
              container-class="!w-full"
              input-class="!w-full !text-[14px] !rounded-[20px] !text-[#1F2330]"
              @update:model-value="emit('update:studentTitle', $event)"
            />
          </div>
        </div>
      </div>

      <!-- BODY -->

      <slot />

      <!-- SETTINGS -->
      <div
        v-if="settingsMeta?.settings?.length"
        class="rounded-[24px] bg-white p-4 ring-1 ring-black/5"
      >
        <div class="mb-3">
          <div class="text-[14px] font-semibold text-[#202020]">Настройки</div>
          <div class="mt-0.5 text-[12px] text-[#8B93A7]">
            Эти параметры применяются ко всему упражнению.
          </div>
        </div>

        <exercises-ui-exercise-settings-panel
          v-if="type && payload"
          :type="type"
          :meta="settingsMeta"
          :payload="payload"
          @update:payload="emit('update:payload', $event)"
        />
        <slot name="settings-extra" />
      </div>
    </div>

    <!-- PREVIEW -->
    <div v-else>
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
  import type { Component } from 'vue';

  import type { ExerciseTypeMeta } from '~/components/exercises/factory/exerciseFactory';
  import type { ExercisePayload } from '~/types/exercises';
  import type { ExerciseTaskType } from '~/types/textbooks/builder';

  type Props = {
    mode: 'edit' | 'preview';

    // editor intro
    icon: Component;
    editorTitle: string;
    editorSubtitle?: string;
    showEditorIntro?: boolean;

    // student instructions (stored in payload)
    showStudentInstructions?: boolean;
    studentTitle: string;
    studentTitlePlaceholder?: string;

    // settings panel
    type?: ExerciseTaskType;
    settingsMeta?: ExerciseTypeMeta;
    payload?: ExercisePayload<ExerciseTaskType>;
  };

  withDefaults(defineProps<Props>(), {
    editorSubtitle: '',
    studentTitlePlaceholder: '',
    showEditorIntro: true,
    showStudentInstructions: true,
    type: undefined,
    settingsMeta: undefined,
    payload: undefined,
  });

  const emit = defineEmits<{
    (e: 'update:studentTitle', v: string): void;
    (e: 'update:payload', v: ExercisePayload<ExerciseTaskType>): void;
  }>();
</script>

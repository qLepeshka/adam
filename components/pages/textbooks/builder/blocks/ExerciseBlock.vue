<template>
  <div>
    <exercises-ui-exercise-task-shell
      :mode="uiMode"
      :icon="meta.icon"
      :editor-title="meta.editorTitle"
      :editor-subtitle="meta.editorSubtitle"
      :student-title="studentTitle"
      :student-title-placeholder="meta.studentTitlePlaceholder"
      :show-editor-intro="meta.showEditorIntro !== false"
      :show-student-instructions="meta.showStudentInstructions !== false"
      :settings-meta="meta"
      :payload="exercise.payload"
      :type="exercise.exerciseType"
      @update:student-title="onUpdateStudentTitle"
      @update:payload="$emit('update:payload', $event)"
    >
      <component
        :is="exerciseComponent(exercise.exerciseType)"
        :mode="uiMode"
        :payload="exercise.payload"
        :chrome="exerciseChrome"
        :task-label="taskLabel"
        :show-header-menu="showHeaderMenu"
        :homework-title="homeworkTitle"
        :hint="hint"
        @update:payload="$emit('update:payload', $event)"
      />
    </exercises-ui-exercise-task-shell>
  </div>
</template>

<script setup lang="ts">
  import { type Component, computed } from 'vue';

  import {
    getExerciseTypeMeta,
    readStudentTitle,
    writeStudentTitle,
  } from '~/components/exercises/factory/exerciseFactory';
  import AudioListeningChoice from '~/components/exercises/tasks/AudioListeningChoice.vue';
  import FillGapsFromWordBank from '~/components/exercises/tasks/FillGapsFromWordBank.vue';
  import MatchWordsToDefinitions from '~/components/exercises/tasks/MatchWordsToDefinitions.vue';
  import MatchWordsToGaps from '~/components/exercises/tasks/MatchWordsToGaps.vue';
  import MatchWordsToImages from '~/components/exercises/tasks/MatchWordsToImages.vue';
  import PictureSpeakingPrompt from '~/components/exercises/tasks/PictureSpeakingPrompt.vue';
  import type { ExercisePayload } from '~/types/exercises';
  import type { ExerciseEntity, ExerciseTaskType, ExerciseUiMode } from '~/types/textbooks/builder';

  const props = withDefaults(
    defineProps<{
      exercise: ExerciseEntity<ExercisePayload<ExerciseTaskType>>;
      uiMode: ExerciseUiMode;

      // нумерация среди упражнений в главе
      exerciseNumber?: number; // 1..N
      exercisesTotal?: number; // N

      // флаги для шапки упражнения
      showHeaderMenu?: boolean; // показывать меню "***"
      homeworkTitle?: string; // если нужно
      hint?: string; // если нужно
    }>(),
    {
      exerciseNumber: 0,
      exercisesTotal: 0,
      showHeaderMenu: false, // ВАЖНО: в builder preview меню скрыто по умолчанию
      homeworkTitle: '',
      hint: '',
    },
  );

  const emit = defineEmits<{ (e: 'update:payload', v: unknown): void }>();

  const taskLabel = computed(() => (props.exerciseNumber ? String(props.exerciseNumber) : ''));

  const exerciseChrome = computed<'full' | 'body'>(() =>
    props.uiMode === 'preview' ? 'full' : 'body',
  );

  const exerciseComponentByType = {
    audio_listening_choice: AudioListeningChoice,
    fill_gaps_from_word_bank: FillGapsFromWordBank,
    match_words_to_definitions: MatchWordsToDefinitions,
    match_words_to_gaps: MatchWordsToGaps,
    match_words_to_images: MatchWordsToImages,
    picture_speaking_prompt: PictureSpeakingPrompt,
  } satisfies Record<ExerciseTaskType, Component>;

  function exerciseComponent(t: ExerciseTaskType): Component {
    return exerciseComponentByType[t];
  }

  const meta = computed(() => getExerciseTypeMeta(props.exercise.exerciseType));

  function readStudentTitleSafe(type: ExerciseTaskType, payload: unknown): string {
    return readStudentTitle(type, payload as ExercisePayload<ExerciseTaskType>);
  }

  function writeStudentTitleSafe(
    type: ExerciseTaskType,
    payload: unknown,
    next: string,
  ): ExercisePayload<ExerciseTaskType> {
    return writeStudentTitle(type, payload as ExercisePayload<ExerciseTaskType>, next);
  }

  const studentTitle = computed(() =>
    readStudentTitleSafe(props.exercise.exerciseType, props.exercise.payload),
  );

  function onUpdateStudentTitle(v: string) {
    const next = writeStudentTitleSafe(props.exercise.exerciseType, props.exercise.payload, v);
    emit('update:payload', next);
  }
</script>

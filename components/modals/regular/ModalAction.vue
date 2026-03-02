ModalLessonActions
<template>
  <modals-base-modal-base
    :show="show"
    max-width-class="max-w-[420px]"
    rounded-class="rounded-[40px]"
    container-class="overflow-visible"
    :show-close="false"
    @cancel="$emit('cancel')"
  >
    <div class="w-full bg-white">
      <div class="p-6">
        <lessons-lesson-summary-left
          compact
          :avatar-src="participantAvatarSrc"
          :person-role="participantRole"
          :display-name="
            participantName || (participantRole === 'teacher' ? 'Преподаватель' : 'Ученик')
          "
          :person-caption="participantCaption"
          :title="title"
          :duration-minutes="durationMinutes"
          :has-chosen-date-time="Boolean(summary)"
          :summary="summary"
        />

        <div class="mt-10 space-y-4">
          <!-- Отмена занятия с использованием AppButton -->
          <ui-app-button
            preset="black"
            :disabled="isPastLesson"
            :height="68"
            full-width
            :font-size="22"
            @click="$emit('cancel-lesson')"
          >
            <template #left>
              <img
                src="/icons/general/close.svg"
                alt=""
                class="h-[30px] w-[30px] brightness-0 invert filter"
              />
            </template>
            Отменить занятие
          </ui-app-button>

          <!-- Перенос занятия с использованием AppButton -->
          <ui-app-button
            preset="black"
            :disabled="isPastLesson"
            :height="68"
            full-width
            :font-size="22"
            @click="$emit('reschedule')"
          >
            <template #left>
              <img
                src="/icons/general/reschedule.svg"
                alt=""
                class="h-[30px] w-[30px] brightness-0 invert filter"
              />
            </template>
            Перенести занятие
          </ui-app-button>
        </div>
      </div>
    </div>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  interface Props {
    show: boolean;
    title?: string;
    durationMinutes?: number;
    summary?: string;
    participantName?: string;
    participantCaption?: string;
    participantAvatarSrc?: string | null;
    participantRole?: 'student' | 'teacher';
    isPastLesson: boolean;
  }

  withDefaults(defineProps<Props>(), {
    title: 'English Class',
    durationMinutes: 20,
    summary: '',
    participantName: '',
    participantCaption: '',
    participantAvatarSrc: null,
    participantRole: 'teacher',
  });

  defineEmits<{
    (e: 'cancel' | 'cancel-lesson' | 'reschedule'): void;
  }>();
</script>

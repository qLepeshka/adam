<template>
  <modals-base-modal-base
    :show="show"
    max-width-class="max-w-[720px]"
    container-class="max-h-[calc(100dvh-2rem)] overflow-visible px-4 py-5 space-y-6 sm:px-8 sm:py-8 sm:space-y-8 lg:px-20 lg:py-10 lg:space-y-10"
    body-class="!p-1 max-h-[calc(100dvh-16rem)] overflow-y-auto"
    footer-class="!p-0"
    @cancel="onCancel"
  >
    <!-- Header -->
    <template #header>
      <div class="text-left">
        <div class="text-[22px] leading-[1.2] font-bold text-[#1F2330]">{{ title }}</div>
        <div class="mt-2 text-[14px] leading-[1.45] text-[#6B7280]">{{ subtitle }}</div>
      </div>
    </template>

    <!-- Body -->
    <div class="text-left">
      <!-- COMPLETE -->
      <div v-if="mode === 'complete'" class="space-y-3">
        <label class="block text-[13px] font-semibold text-[#1F2330]">
          Комментарий (необязательно)
        </label>
        <ui-app-textarea
          v-model="notes"
          :rows="5"
          placeholder="Например: хорошо отработали времена, домашнее задание выдано…"
        />
        <div class="text-[12px] text-black/45">
          Это попадёт в notes занятия (добавится отметка о завершении).
        </div>
      </div>

      <!-- CANCEL -->
      <div v-else class="space-y-3">
        <label class="block text-[13px] font-semibold text-[#1F2330]">
          {{ cancelReasonLabel }}
          <span class="text-red-600">*</span>
        </label>
        <ui-app-textarea v-model="reason" :rows="4" :placeholder="cancelReasonPlaceholder" />
        <div v-if="localError" class="text-[13px] text-red-600">{{ localError }}</div>
        <div class="text-[10px] text-black/45">{{ cancelRuleHint }}</div>
      </div>

      <!-- Remote error from parent -->
      <div
        v-if="error"
        class="mt-4 rounded-[16px] bg-red-50 p-4 text-left text-[13px] text-red-700 ring-1 ring-red-100"
      >
        {{ error }}
      </div>
    </div>

    <!-- Footer -->
    <template #footer>
      <div class="">
        <div class="flex flex-col gap-3 sm:flex-row sm:justify-around">
          <ui-app-button
            preset="black"
            native-type="button"
            :height="54"
            :radius="16"
            :font-size="16"
            :full-width="true"
            :disabled="loading"
            @click="onCancel"
          >
            {{ mode === 'cancel' ? 'Назад' : 'Отмена' }}
          </ui-app-button>

          <ui-app-button
            :preset="mode === 'cancel' ? 'primary' : 'primary'"
            native-type="button"
            :height="54"
            :radius="16"
            :font-size="16"
            :full-width="true"
            :disabled="loading || submitDisabled"
            @click="onSubmit"
          >
            {{ submitButtonText }}
          </ui-app-button>
        </div>
      </div>
    </template>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';

  type Mode = 'complete' | 'cancel';

  type Props = {
    show: boolean;
    mode: Mode;
    loading?: boolean;
    error?: string;
    cancelContext?: 'cancel' | 'reschedule';
    actorRole?: 'student' | 'teacher';
  };

  const props = withDefaults(defineProps<Props>(), {
    loading: false,
    error: '',
    cancelContext: 'cancel',
    actorRole: 'student',
  });

  const emit = defineEmits<{
    (e: 'cancel'): void;
    (e: 'submit', payload: { mode: Mode; notes?: string | null; reason?: string }): void;
  }>();

  const notes = ref('');
  const reason = ref('');
  const localError = ref('');

  watch(
    () => props.show,
    v => {
      if (!v) return;
      // reset each time modal opens
      notes.value = '';
      reason.value = '';
      localError.value = '';
    },
  );

  const title = computed(() =>
    props.mode === 'complete'
      ? 'Завершить занятие'
      : props.cancelContext === 'reschedule'
        ? 'Завершение переноса'
        : 'Отменить занятие',
  );
  const subtitle = computed(() =>
    props.mode === 'complete'
      ? 'Подтверди завершение. Можно оставить комментарий.'
      : props.cancelContext === 'reschedule'
        ? 'Чтобы завершить перенос, укажи причину отмены исходного занятия.'
        : props.actorRole === 'teacher'
          ? 'Укажи причину отмены занятия. Она будет добавлена в заметки занятия ученика.'
          : 'Укажи причину отмены. Она будет добавлена в заметки занятия.',
  );

  const cancelReasonLabel = computed(() =>
    props.cancelContext === 'reschedule' ? 'Причина переноса' : 'Причина отмены',
  );

  const cancelReasonPlaceholder = computed(() =>
    props.cancelContext === 'reschedule'
      ? 'Например: перенос по просьбе ученика / изменение расписания / форс-мажор…'
      : props.actorRole === 'teacher'
        ? 'Например: изменение расписания учителя / форс-мажор / болезнь…'
        : 'Например: перенос по просьбе ученика / форс-мажор / болезнь…',
  );

  const cancelRuleHint = computed(() =>
    props.cancelContext === 'reschedule'
      ? 'Для переноса отмена исходного занятия доступна только за 12 часов до начала.'
      : 'Отмена возможна только за 12 часов до начала.',
  );

  const submitButtonText = computed(() => {
    if (props.mode === 'complete') return 'Завершить занятие';
    if (props.cancelContext === 'reschedule') return 'Подтвердить перенос';
    return 'Подтвердить отмену';
  });

  const submitDisabled = computed(() => {
    if (props.mode === 'cancel') return !reason.value.trim();
    return false;
  });

  function onCancel(): void {
    emit('cancel');
  }

  function onSubmit(): void {
    localError.value = '';

    if (props.mode === 'cancel' && !reason.value.trim()) {
      localError.value = 'Укажи причину отмены';
      return;
    }

    emit('submit', {
      mode: props.mode,
      notes: props.mode === 'complete' ? notes.value.trim() || null : undefined,
      reason: props.mode === 'cancel' ? reason.value.trim() : undefined,
    });
  }
</script>

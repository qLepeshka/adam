<template>
  <modals-base-modal-base
    :show="show"
    container-class="overflow-hidden max-h-[600px]"
    :show-close="true"
    @cancel="onClose"
  >
    <div class="w-full bg-white">
      <div class="flex min-h-[500px] items-center justify-center px-10 py-16">
        <div class="w-full max-w-[520px] text-center">
          <div class="flex flex-col items-center">
            <ui-app-avatar :size="48" :src="avatarSrc" :name="fullName" />
            <div class="mt-3 text-[18px] leading-none font-medium text-[#929292]">
              {{ fullName }}
            </div>
          </div>

          <div class="mt-10 flex items-center justify-center gap-3">
            <span class="grid h-6 w-6 place-items-center">
              <component :is="iconComponent" class="h-6 w-6" />
            </span>
            <div class="text-[20px] font-bold text-[#1A1A1A]">
              {{ activePreset.title }}
            </div>
          </div>

          <div
            v-if="activePreset.description"
            class="mt-3 text-[15px] leading-[1.45] whitespace-pre-line text-[#737373]"
          >
            {{ activePreset.description }}
          </div>

          <div class="mt-10 flex justify-center">
            <ui-app-button
              preset="black"
              :radius="14"
              :font-size="18"
              :max-width="320"
              full-width
              class-name="h-[64px] font-light"
              @click="onOk"
            >
              {{ activePreset.buttonText }}
            </ui-app-button>
          </div>
        </div>
      </div>
    </div>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { AlertTriangle, Check, Info, XCircle } from 'lucide-vue-next';
  import { computed } from 'vue';

  export type ResultPresetKey =
    | 'lessonCreated'
    | 'lessonCanceled'
    | 'lessonRescheduled'
    | 'trialLessonCreated'
    | 'trialLessonCanceled'
    | 'trialLessonRescheduled'
    | 'trialLessonError'
    | 'genericSuccess'
    | 'genericError'
    | 'paymentSuccess'
    | 'paymentError';

  type ResultIcon = 'checkMark' | 'info' | 'warning' | 'error';

  type ResultPreset = {
    icon: ResultIcon;
    title: string;
    description?: string;
    buttonText: string;
  };

  const RESULT_PRESETS: Record<ResultPresetKey, ResultPreset> = {
    lessonCreated: {
      icon: 'checkMark',
      title: 'Вы запланировали новое занятие!',
      description:
        'Информация о времени занятия появится в календаре, а ссылка\nна веб-конференцию будет отправлена на ваш e-mail',
      buttonText: 'Хорошо',
    },
    lessonCanceled: {
      icon: 'checkMark',
      title: 'Вы отменили занятие!',
      description: 'Занятие удалено из расписания.',
      buttonText: 'Хорошо',
    },
    lessonRescheduled: {
      icon: 'checkMark',
      title: 'Вы перенесли занятие!',
      description: 'Новое время занятия сохранено и отображается в расписании.',
      buttonText: 'Хорошо',
    },
    trialLessonCreated: {
      icon: 'checkMark',
      title: 'Вы записались на пробное занятие!',
      description:
        'Информация о времени появится в календаре, а ссылка\nна веб-конференцию будет отправлена на ваш e-mail',
      buttonText: 'Хорошо',
    },
    trialLessonCanceled: {
      icon: 'checkMark',
      title: 'Вы отменили пробное занятие!',
      description: 'Запись на пробное занятие отменена.',
      buttonText: 'Хорошо',
    },
    genericSuccess: {
      icon: 'checkMark',
      title: 'Готово!',
      description: '',
      buttonText: 'Хорошо',
    },
    genericError: {
      icon: 'error',
      title: 'Ошибка',
      description: 'Что-то пошло не так. Попробуйте ещё раз.',
      buttonText: 'Понятно',
    },
    paymentSuccess: {
      icon: 'checkMark',
      title: 'Оплата прошла успешно!',
      description: 'Абонемент активирован.\nСейчас вы перейдёте на главную страницу.',
      buttonText: 'Хорошо',
    },
    paymentError: {
      icon: 'warning',
      title: 'Не удалось подтвердить оплату',
      description:
        'Если деньги списались — подождите пару минут и обновите страницу.\nЕсли проблема останется, напишите в поддержку.',
      buttonText: 'Понятно',
    },
    trialLessonRescheduled: {
      icon: 'checkMark',
      title: 'Вы перенесли пробное занятие!',
      description: 'Новое время пробного занятия сохранено и отображается в расписании.',
      buttonText: 'Хорошо',
    },

    trialLessonError: {
      icon: 'error',
      title: 'Не удалось записать на пробное занятие',
      description: 'Попробуйте выбрать другое время или повторите попытку позже.',
      buttonText: 'Понятно',
    },
  };

  const authStore = useAuthStore();

  type UserWithAvatarAliases = {
    avatar?: string | null;
    avatar_url?: string | null;
    avatarUrl?: string | null;
  };

  const props = withDefaults(
    defineProps<{
      show: boolean;
      preset?: ResultPresetKey;
    }>(),
    {
      preset: 'lessonCreated',
    },
  );

  const emit = defineEmits<{
    (e: 'close' | 'action'): void;
  }>();

  function onClose(): void {
    emit('close');
  }

  const fullName = computed<string>(
    () => authStore.user?.full_name || authStore.user?.email || '—',
  );

  const avatarSrc = computed<string | null>(() => {
    const user = authStore.user as UserWithAvatarAliases | null;
    return user?.avatar || user?.avatar_url || user?.avatarUrl || null;
  });

  const activePreset = computed<ResultPreset>(() => {
    return RESULT_PRESETS[props.preset] ?? RESULT_PRESETS.lessonCreated;
  });

  const iconComponent = computed(() => {
    const icons: Record<ResultIcon, typeof Check> = {
      checkMark: Check,
      info: Info,
      warning: AlertTriangle,
      error: XCircle,
    };
    return icons[activePreset.value.icon];
  });

  function onOk(): void {
    emit('action');
    emit('close');
  }
</script>

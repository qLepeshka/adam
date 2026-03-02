<template>
  <div
    class="flex h-full w-full flex-col items-center justify-center overflow-y-auto bg-white p-3 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6"
  >
    <div
      class="relative max-h-[calc(100dvh-1.25rem)] w-full max-w-[34rem] overflow-y-auto rounded-[24px] border border-[#D9E2EE] bg-[linear-gradient(160deg,#FAFCFF_0%,#F1F5FB_100%)] p-4 pb-5 shadow-[0_12px_30px_rgba(15,23,42,0.07)] sm:max-h-none sm:overflow-visible sm:rounded-[30px] sm:p-7 sm:shadow-[0_16px_40px_rgba(15,23,42,0.08)]"
    >
      <div
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(220px_140px_at_15%_0%,rgba(255,255,255,0.8),transparent_70%)]"
      />
      <div
        class="pointer-events-none absolute inset-0 rounded-[24px] ring-1 ring-white/40 sm:rounded-[30px]"
      />

      <div class="relative mb-4 flex items-center justify-start sm:hidden">
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-[14px] border border-[#D8E1EC] bg-white/80 px-2.5 py-1.5 text-[12px] font-medium text-[#44506A] shadow-[0_2px_8px_rgba(15,23,42,0.06)] transition-colors duration-150 hover:bg-white active:scale-[0.99] sm:rounded-[16px]"
          aria-label="Вернуться назад"
          @click="$emit('back')"
        >
          <span class="grid h-4 w-4 place-items-center text-[11px]">←</span>
          <span>Назад</span>
        </button>

        <div
          class="pointer-events-none absolute left-1/2 grid h-9 w-9 -translate-x-1/2 place-items-center rounded-full border border-[#D5DEEA] bg-white/90 shadow-[0_4px_12px_rgba(15,23,42,0.08)]"
        >
          <img
            src="/icons/general/videoconference.svg"
            class="h-4 w-4 opacity-75"
            alt=""
            aria-hidden="true"
          />
        </div>
      </div>

      <div class="relative mb-7 text-center sm:mb-8">
        <div
          class="mx-auto mb-3 hidden h-10 w-10 place-items-center rounded-full border border-[#D5DEEA] bg-white/90 shadow-[0_6px_18px_rgba(15,23,42,0.08)] sm:grid sm:h-11 sm:w-11"
        >
          <img
            src="/icons/general/videoconference.svg"
            class="h-5 w-5 opacity-75"
            alt=""
            aria-hidden="true"
          />
        </div>
        <h1
          class="text-[20px] leading-[1.15] font-semibold tracking-[-0.01em] whitespace-nowrap text-[#1F2736] sm:text-[26px]"
        >
          Подключение к конференции
        </h1>
        <p class="mt-1.5 text-[12px] text-[#6B7890] sm:text-[13px]">
          Проверьте имя и настройки устройств
        </p>
      </div>

      <div class="relative mb-7">
        <p class="mb-2.5 text-[14px] font-semibold text-[#273247] sm:mb-3 sm:text-[15px]">
          Имя в конференции
        </p>
        <ui-app-input
          v-model="username"
          label=""
          placeholder="Например, Анна Иванова"
          preset="default"
          :height="54"
          :label-size="15"
          input-class="rounded-[14px] border-[#D7DFEB] bg-white/90 px-3.5 text-[15px] font-medium tracking-[0.01em] text-[#243047] placeholder:text-[#9AA5B8] sm:rounded-[16px] sm:px-4 sm:text-[16px]"
          @keyup.enter="submit"
        />
      </div>

      <div class="relative mb-6">
        <p class="mb-2.5 text-[14px] font-semibold text-[#273247] sm:mb-3 sm:text-[15px]">
          Настройки подключения
        </p>

        <div class="flex flex-col gap-3.5">
          <!-- Audio toggle -->
          <div class="relative">
            <label
              class="flex min-h-[68px] cursor-pointer items-center justify-between rounded-[14px] border border-[#D7DFEB] bg-white/90 px-3.5 py-2.5 text-[14px] text-[#232A3A] shadow-[0_4px_14px_rgba(15,23,42,0.04)] transition-colors hover:bg-white sm:min-h-[72px] sm:rounded-[16px] sm:px-4 sm:py-3 sm:text-[15px]"
            >
              <div class="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <div class="rounded-[12px] border border-[#D9E2ED] bg-[#EEF3F9] p-1.5 sm:p-2">
                  <img
                    src="/icons/general/micro.svg"
                    class="h-4 w-4 opacity-70 brightness-0 sm:h-5 sm:w-5"
                    alt=""
                    aria-hidden="true"
                  />
                </div>
                <div class="min-w-0">
                  <div class="truncate font-semibold text-[#243047]">Войти с микрофоном</div>
                  <div class="mt-0.5 text-[11px] text-[#7A869D] sm:text-[12px]">
                    Голосовое общение с участниками
                  </div>
                </div>
              </div>

              <ui-app-toggle
                v-model="enableAudio"
                :disabled="isCheckingPermissions"
                preset="compact"
                class="ml-2 shrink-0"
                @update:model-value="handleAudioToggle"
              />

              <span
                v-if="audioPermissionError"
                class="absolute top-2 right-2 cursor-pointer text-red-500"
                title="Для использования микрофона необходимо разрешение или устройство недоступно."
                aria-label="Для использования микрофона необходимо разрешение"
              >
                *
              </span>
            </label>
          </div>

          <!-- Video toggle -->
          <div class="relative">
            <label
              class="flex min-h-[68px] cursor-pointer items-center justify-between rounded-[14px] border border-[#D7DFEB] bg-white/90 px-3.5 py-2.5 text-[14px] text-[#232A3A] shadow-[0_4px_14px_rgba(15,23,42,0.04)] transition-colors hover:bg-white sm:min-h-[72px] sm:rounded-[16px] sm:px-4 sm:py-3 sm:text-[15px]"
            >
              <div class="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <div class="rounded-[12px] border border-[#D9E2ED] bg-[#EEF3F9] p-1.5 sm:p-2">
                  <img
                    src="/icons/general/video.svg"
                    class="h-4 w-4 opacity-70 brightness-0 sm:h-5 sm:w-5"
                    alt=""
                    aria-hidden="true"
                  />
                </div>
                <div class="min-w-0">
                  <div class="truncate font-semibold text-[#243047]">Войти с камерой</div>
                  <div class="mt-0.5 text-[11px] text-[#7A869D] sm:text-[12px]">
                    Ваше видео будет видно на занятии
                  </div>
                </div>
              </div>

              <ui-app-toggle
                v-model="enableVideo"
                :disabled="isCheckingPermissions"
                preset="compact"
                class="ml-2 shrink-0"
                @update:model-value="handleVideoToggle"
              />

              <span
                v-if="videoPermissionError"
                class="absolute top-2 right-2 cursor-pointer text-red-500"
                title="Для использования камеры необходимо разрешение или устройство недоступно."
                aria-label="Для использования камеры необходимо разрешение"
              >
                *
              </span>
            </label>
          </div>
        </div>
      </div>

      <div class="relative mb-4 h-px bg-[#D8E1EC]/90 sm:mb-5" />

      <ui-app-button
        :disabled="!username.trim() || isConnecting || !canJoinConference"
        :loading="isConnecting"
        preset="primary"
        full-width
        :height="54"
        :radius="16"
        :font-size="15"
        :px="16"
        :py="11"
        class-name="font-medium"
        :class="!username.trim() || !canJoinConference ? 'cursor-not-allowed opacity-70' : ''"
        @click="submit"
      >
        <template #left>
          <svg v-if="isConnecting" class="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            />
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        </template>

        {{ joinButtonText }}
      </ui-app-button>

      <p
        class="relative mt-3 text-center text-[11px] leading-[1.4] text-[#73809A] sm:mt-4 sm:text-[12px]"
      >
        Если устройство не определяется, проверьте доступ в настройках браузера.
      </p>

      <modals-base-modal-alert
        :show="isAlertOpen"
        :title="alertTitle"
        :subtitle="alertSubtitle"
        :message="alertMessage"
        @close="isAlertOpen = false"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue';

  import { useMediaPermissions } from '#imports';

  type SubmitPayload = { username: string; enableAudio: boolean; enableVideo: boolean };

  const props = defineProps<{
    isConnecting: boolean;
    defaultUsername?: string;
  }>();

  const emit = defineEmits<{
    (e: 'submit', payload: SubmitPayload): void;
    (e: 'back'): void;
  }>();

  const username = ref(props.defaultUsername?.trim() || 'Гость');
  const enableAudio = ref(true);
  const enableVideo = ref(true);
  const isAlertOpen = ref(false);
  const alertTitle = ref('Внимание');
  const alertSubtitle = ref('Сообщение системы');
  const alertMessage = ref('');

  const openAlert = (message: string, title = 'Внимание', subtitle = 'Сообщение системы') => {
    alertTitle.value = title;
    alertSubtitle.value = subtitle;
    alertMessage.value = message;
    isAlertOpen.value = true;
  };

  const {
    isCheckingPermissions,
    audioGranted,
    videoGranted,
    audioPermissionError,
    videoPermissionError,
    lastRequestError,
    checkPermissions,
    requestPermission,
  } = useMediaPermissions();

  const canJoinConference = computed(() => {
    return (enableAudio.value && audioGranted.value) || (enableVideo.value && videoGranted.value);
  });

  const joinButtonText = computed(() => {
    if (props.isConnecting) return 'Подключение...';

    // Если пользователь включил тумблер, но разрешение ещё не granted — значит надо разрешение
    if ((enableAudio.value && !audioGranted.value) || (enableVideo.value && !videoGranted.value)) {
      return 'Требуется разрешение';
    }

    if (enableAudio.value && enableVideo.value) return 'Войти с микрофоном и камерой';
    if (enableAudio.value) return 'Войти с микрофоном';
    if (enableVideo.value) return 'Войти с камерой';
    return 'Войти в конференцию';
  });

  const showPermissionAlertIfNeeded = () => {
    const e = lastRequestError.value;
    if (!e) return;

    if (e.name === 'NotAllowedError' || e.name === 'SecurityError') {
      openAlert(
        `Доступ к ${e.kind === 'audio' ? 'микрофону' : 'камере'} запрещен. Разрешите доступ в настройках браузера.`,
        'Нет доступа к устройству',
        'Браузер отклонил доступ к устройству',
      );
    } else if (e.name === 'NotFoundError' || e.name === 'OverconstrainedError') {
      openAlert(
        `${e.kind === 'audio' ? 'Микрофон' : 'Камера'} не найден(а). Убедитесь, что устройство подключено.`,
        'Устройство не найдено',
        'Проверьте подключение и системные настройки',
      );
    }
  };

  const handleAudioToggle = async (value: boolean) => {
    if (!value) return; // выключили — ничего не просим

    if (!audioGranted.value) {
      const ok = await requestPermission('audio');
      if (!ok) {
        enableAudio.value = false;
        showPermissionAlertIfNeeded();
      }
    }
  };

  const handleVideoToggle = async (value: boolean) => {
    if (!value) return;

    if (!videoGranted.value) {
      const ok = await requestPermission('video');
      if (!ok) {
        enableVideo.value = false;
        showPermissionAlertIfNeeded();
      }
    }
  };

  const submit = () => {
    if (!username.value.trim()) {
      openAlert(
        'Пожалуйста, введите имя перед подключением.',
        'Нужно указать имя',
        'Это имя увидят участники конференции',
      );
      return;
    }

    if (!canJoinConference.value) {
      openAlert(
        'Для использования выбранных устройств необходимо разрешение.',
        'Нужен доступ к устройствам',
        'Разрешите микрофон или камеру, чтобы продолжить',
      );
      return;
    }

    emit('submit', {
      username: username.value.trim(),
      enableAudio: enableAudio.value,
      enableVideo: enableVideo.value,
    });
  };

  // ===== init from localStorage + permissions =====

  onMounted(async () => {
    const savedUsername = localStorage.getItem('username')?.trim() || '';
    const storeUsername = props.defaultUsername?.trim() || '';

    username.value = storeUsername || savedUsername || 'Гость';

    // сперва проверим текущие состояния (если поддерживается)
    await checkPermissions();

    // восстановим тумблеры — но только если разрешение уже granted
    const savedAudio = localStorage.getItem('enableAudio') === 'true';
    const savedVideo = localStorage.getItem('enableVideo') === 'true';

    enableAudio.value = savedAudio && audioGranted.value;
    enableVideo.value = savedVideo && videoGranted.value;
  });

  // чтобы при повторных checkPermissions (в будущем) не оставлять включенным то, что стало недоступно
  watch(audioGranted, granted => {
    if (!granted) enableAudio.value = false;
  });
  watch(videoGranted, granted => {
    if (!granted) enableVideo.value = false;
  });

  watch(
    () => props.defaultUsername,
    newDefaultUsername => {
      const nextUsername = newDefaultUsername?.trim() || '';
      if (nextUsername) {
        username.value = nextUsername;
        return;
      }

      if (!username.value.trim()) username.value = 'Гость';
    },
  );
</script>

<template>
  <div class="mt-6">
    <form class="max-w-[640px]" autocomplete="off" @submit.prevent="onSavePassword">
      <h2 class="text-[25px] font-bold text-[#202020]">Сменить пароль</h2>

      <div class="mt-6 space-y-6">
        <!-- a11y + autocomplete hint for browsers -->
        <label class="sr-only" for="password-username">Email</label>
        <input
          id="password-username"
          class="sr-only"
          type="text"
          name="username"
          autocomplete="username"
          :value="emailValue"
          readonly
        />

        <ui-app-input
          v-model="security.newPassword"
          type="password"
          label="Новый пароль"
          preset="auth2"
          name="newPassword"
          autocomplete="new-password"
          :show-password-toggle="true"
        />

        <auth-password-requirements-card
          v-model:valid="passwordReqValid"
          :password="security.newPassword"
          mode="settings"
        />

        <ui-app-input
          v-model="security.confirmPassword"
          type="password"
          label="Подтвердите еще раз"
          preset="auth2"
          name="confirmPassword"
          autocomplete="new-password"
          :show-password-toggle="true"
          :error="confirmError"
        />

        <ui-app-flash-notice
          v-if="submitNotice"
          :preset="submitNotice.preset"
          :title="submitNotice.title"
          :message="submitNotice.message"
          :hint="submitNotice.hint"
          @close="clearSubmitNotice"
        />
      </div>

      <div class="mt-10">
        <ui-app-button
          preset="primary"
          :radius="16"
          :font-size="18"
          class-name="!h-[56px] !px-16"
          type="submit"
          :disabled="!canSubmitPassword || isSaving"
        >
          Сохранить
        </ui-app-button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
  import axios from 'axios';
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

  import { useRuntimeConfig } from '#imports';
  import { toFriendlyAuthError } from '~/utils/apiErrors';

  const authStore = useAuthStore();
  const config = useRuntimeConfig();

  const emailValue = computed(() => authStore.user?.email ?? '');

  const isSaving = ref(false);

  /**
   * Security
   */
  const security = ref({ newPassword: '', confirmPassword: '' });

  const passwordReqValid = ref(false);
  const submitNotice = ref<{
    preset: 'error' | 'success';
    title: string;
    message: string;
    hint?: string;
  } | null>(null);

  const confirmError = computed(() => {
    if (!security.value.confirmPassword) return '';
    return security.value.newPassword === security.value.confirmPassword
      ? ''
      : 'Пароли не совпадают';
  });

  const canSubmitPassword = computed(() => {
    return (
      security.value.newPassword.length > 0 &&
      security.value.confirmPassword.length > 0 &&
      confirmError.value === ''
    );
  });

  function resetForm(): void {
    security.value = { newPassword: '', confirmPassword: '' };
    passwordReqValid.value = false;
    submitNotice.value = null;
  }

  function clearSubmitNotice(): void {
    submitNotice.value = null;
  }

  watch(
    () => [security.value.newPassword, security.value.confirmPassword],
    () => {
      if (submitNotice.value?.preset === 'error') clearSubmitNotice();
    },
  );

  onMounted(() => {
    resetForm();
  });

  onBeforeUnmount(() => {
    resetForm();
  });

  async function onSavePassword(): Promise<void> {
    if (!canSubmitPassword.value) return;
    if (isSaving.value) return;

    clearSubmitNotice();

    isSaving.value = true;

    try {
      const token = authStore.token;
      if (!token) {
        submitNotice.value = {
          preset: 'error',
          title: 'Не удалось сменить пароль',
          message: 'Нужно войти в аккаунт.',
        };
        return;
      }

      const url = `${config.public.apiServerUrl}/api/v1/students/reset-password`;

      const { data } = await axios.post<{ success: boolean; message?: string }>(
        url,
        {
          new_password: security.value.newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            from: 'selfree-web-app',
          },
        },
      );

      resetForm();

      submitNotice.value = {
        preset: 'success',
        title: 'Пароль изменен',
        message: data?.message || 'Новый пароль успешно сохранен.',
      };
    } catch (err: unknown) {
      const friendly = toFriendlyAuthError(err);
      const hint =
        friendly.kind === 'network' || friendly.kind === 'timeout'
          ? 'Проверьте интернет или попробуйте позже.'
          : friendly.kind === 'server'
            ? 'Если ошибка повторяется — напишите в поддержку.'
            : '';

      submitNotice.value = {
        preset: 'error',
        title: 'Не удалось сменить пароль',
        message: friendly.message,
        hint,
      };
    } finally {
      isSaving.value = false;
    }
  }
</script>

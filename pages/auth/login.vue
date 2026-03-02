<template>
  <div class="min-h-screen bg-white">
    <!-- Top bar -->
    <div class="w-full px-6 pt-6">
      <div class="mx-auto flex w-full max-w-[1200px] items-center justify-between">
        <NuxtLink
          to="/auth/login"
          class="ux-sheen rounded-2xl select-none focus-visible:ring-2 focus-visible:ring-black/15 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <span class="flex items-center gap-3">
            <img
              src="/icons/general/logo.svg"
              alt="SELFREE"
              class="h-[53px] w-[205px]"
              draggable="false"
            />
          </span>
        </NuxtLink>

        <div class="text-[18px] font-light text-[#111111]">
          Еще нет аккаунта?
          <NuxtLink
            to="/auth/register"
            class="group text-primary relative ml-1 inline-flex items-center font-bold transition hover:-translate-y-[1px] hover:drop-shadow-[0_3px_14px_rgba(85,82,235,0.75)] hover:drop-shadow-[0_14px_40px_rgba(85,82,235,0.60)] focus-visible:ring-2 focus-visible:ring-[rgba(85,82,235,0.35)] focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-0"
          >
            <span class="relative z-10">Регистрация</span>

            <!-- outer glow -->
            <span
              aria-hidden="true"
              class="pointer-events-none absolute -inset-x-6 -inset-y-5 rounded-[28px] opacity-0 blur-3xl transition duration-300 group-hover:opacity-100"
              style="
                background: radial-gradient(
                  75% 150% at 50% 50%,
                  rgba(85, 82, 235, 0.65),
                  transparent 72%
                );
              "
            />

            <!-- inner glow -->
            <span
              aria-hidden="true"
              class="pointer-events-none absolute -inset-x-3 -inset-y-2 rounded-2xl opacity-0 blur-xl transition duration-300 group-hover:opacity-100"
              style="
                background: radial-gradient(
                  60% 120% at 50% 50%,
                  rgba(85, 82, 235, 0.55),
                  transparent 70%
                );
              "
            />
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Center -->
    <div class="flex min-h-[calc(100vh-84px)] items-center justify-center px-4">
      <div class="w-full max-w-[520px]">
        <h1 class="text-center text-[45px] font-medium text-[#000000]">Войти</h1>

        <div class="mt-8">
          <form class="space-y-4" @submit.prevent="handleSubmit">
            <ui-app-input
              v-model="form.email"
              preset="auth2"
              type="email"
              placeholder="E-mail*"
              name="email"
              autocomplete="email"
              :disabled="isLoading"
              :required="true"
            />

            <ui-app-input
              v-model="form.password"
              preset="auth2"
              type="password"
              placeholder="Пароль*"
              name="password"
              autocomplete="current-password"
              :disabled="isLoading"
              :required="true"
              :show-password-toggle="true"
            />

            <ui-app-button
              preset="primary"
              native-type="submit"
              :radius="15"
              full-width
              :font-size="23"
              :height="77"
              :loading="isLoading"
              :disabled="isLoading"
            >
              ПРОДОЛЖИТЬ
            </ui-app-button>

            <!-- Premium error alert (same as register) -->
            <ui-app-flash-notice
              v-if="errorText"
              preset="error"
              title="Не получилось войти"
              :message="errorText"
              :hint="errorHint"
              @close="clearErrors"
            />
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useTimeoutFn } from '@vueuse/core';
  import axios from 'axios';
  import { onMounted, reactive, ref } from 'vue';

  import { useRoute, useRouter, useRuntimeConfig } from '#imports';
  import type { AuthPayload, UserData, UserRole } from '~/stores/auth';
  import { toFriendlyAuthError } from '~/utils/apiErrors';

  definePageMeta({ layout: 'auth' });

  type LoginResponse = {
    success: boolean;
    token: string;
    jitsiToken: string;
    user: {
      id: number;
      email: string;
      full_name?: string;
      role: string;
      phone: string;
      firstName?: string;
      middleName?: string;
      lastName?: string;
      age?: number;
      avatar?: string | null;
    };
  };

  type LoginForm = { email: string; password: string };

  const router = useRouter();
  const route = useRoute();
  const config = useRuntimeConfig();
  const auth = useAuthStore();

  const isLoading = ref(false);
  const errorText = ref('');
  const errorHint = ref('');

  const form = reactive<LoginForm>({ email: '', password: '' });

  const { start: startAutoHideError, stop: stopAutoHideError } = useTimeoutFn(
    () => {
      errorText.value = '';
      errorHint.value = '';
    },
    6000,
    { immediate: false },
  );

  function clearErrors(): void {
    stopAutoHideError();
    errorText.value = '';
    errorHint.value = '';
  }

  function setFormError(message: string, hint = ''): void {
    errorText.value = message;
    errorHint.value = hint;
    startAutoHideError();
  }

  function handleError(err: unknown): void {
    const friendly = toFriendlyAuthError(err);

    if (friendly.kind === 'network' || friendly.kind === 'timeout') {
      setFormError(friendly.message, 'Проверьте интернет или попробуйте позже.');
      return;
    }

    if (friendly.kind === 'server') {
      setFormError(friendly.message, 'Если ошибка повторяется — напишите в поддержку.');
      return;
    }

    setFormError(friendly.message);
  }

  async function handleSubmit(): Promise<void> {
    if (isLoading.value) return;

    clearErrors();

    // Валидация формы (без подсветки полей по требованию)
    if (!form.email.trim() || !form.password.trim()) {
      setFormError('Проверьте введённые данные');
      return;
    }

    isLoading.value = true;

    try {
      const url = `${config.public.apiServerUrl}/api/v1/authentication/login`;

      const { data } = await axios.post<LoginResponse>(url, {
        email: form.email,
        password: form.password,
      });

      if (!data.success) throw new Error('Ошибка авторизации');

      const userData: UserData = {
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.full_name,
        role: data.user.role as UserRole,
        phone: data.user.phone,
        firstName: data.user.firstName,
        middleName: data.user.middleName,
        lastName: data.user.lastName,
        age: data.user.age,
        avatar: data.user.avatar ?? null,
      };

      const authPayload: AuthPayload = {
        token: data.token,
        tokenJitsi: data.jitsiToken,
        user: userData,
      };

      // Сохраняем авторизацию в store
      auth.setAuth(authPayload);

      // Редирект на главную согласно middleware
      const redirectTo = router.currentRoute.value.query.redirect as string | undefined;
      await router.push(redirectTo || '/');

      // Очищаем форму
      form.email = '';
      form.password = '';
    } catch (err: unknown) {
      console.error('Login error:', err);
      handleError(err);
    } finally {
      isLoading.value = false;
    }
  }

  // На страницах авторизации принудительно сбрасываем текущую сессию,
  // если пользователь уже был залогинен.
  // Зачем:
  // - чтобы "Войти другим аккаунтом" работало предсказуемо
  // - чтобы не оставались старые токены/роль из persist при ручном заходе на /auth/login
  // Важно: logout делаем только если isAuthed=true, чтобы не трогать состояние лишний раз.
  onMounted(() => {
    if (auth.isAuthed) auth.logout();

    if (route.query.reason === 'session_expired') {
      setFormError(
        'Сессия истекла. Войдите снова.',
        'Для безопасности мы вышли из вашего аккаунта.',
      );
    }
  });
</script>

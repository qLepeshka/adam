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
          Уже есть аккаунт?
          <NuxtLink
            to="/auth/login"
            class="group text-primary relative ml-1 inline-flex items-center font-bold transition hover:-translate-y-[1px] hover:drop-shadow-[0_3px_14px_rgba(85,82,235,0.75)] hover:drop-shadow-[0_14px_40px_rgba(85,82,235,0.60)] focus-visible:ring-2 focus-visible:ring-[rgba(85,82,235,0.35)] focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-0"
          >
            <span class="relative z-10">Войти</span>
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
        <h1 class="text-center text-[45px] font-medium text-[#000000]">Регистрация</h1>

        <div class="mt-8">
          <form class="space-y-4" @submit.prevent="handleSubmit">
            <ui-app-input
              v-model="form.lastName"
              preset="auth2"
              type="text"
              placeholder="Фамилия*"
              name="lastName"
              autocomplete="family-name"
              :disabled="isLoading"
              :required="true"
            />

            <ui-app-input
              v-model="form.firstName"
              preset="auth2"
              type="text"
              placeholder="Имя*"
              name="firstName"
              autocomplete="given-name"
              :disabled="isLoading"
              :required="true"
            />

            <ui-app-input
              v-model="form.middleName"
              preset="auth2"
              type="text"
              placeholder="Отчество"
              name="middleName"
              autocomplete="additional-name"
              :disabled="isLoading"
            />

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
              v-model="form.phone"
              preset="auth2"
              type="tel"
              placeholder="Телефон*"
              name="phone"
              autocomplete="tel"
              :disabled="isLoading"
              :required="true"
            />

            <ui-app-input
              v-model="form.password"
              preset="auth2"
              type="password"
              placeholder="Пароль*"
              name="password"
              autocomplete="new-password"
              :disabled="isLoading"
              :required="true"
              :show-password-toggle="true"
            />

            <auth-password-requirements-card
              v-model:valid="isPasswordValid"
              :password="form.password"
              mode="register"
            />

            <!-- Consent (premium, matches auth2 + card) -->
            <label
              class="group mt-2 flex items-start gap-4 select-none"
              :class="isLoading ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'"
            >
              <input
                v-model="form.accept"
                type="checkbox"
                class="sr-only"
                required
                :disabled="isLoading"
              />

              <!-- чекбокс -->
              <span
                class="relative mt-[2px] inline-grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-[16px] bg-[linear-gradient(138.33deg,#FFFFFF_23.55%,#F3F6FA_114.45%)] ring-1 ring-black/10 backdrop-blur transition group-hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)] group-hover:ring-black/15 active:scale-[0.98]"
                aria-hidden="true"
              >
                <!-- внутренний “инсет” чтобы выглядело богато -->
                <span
                  class="absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100"
                  style="
                    background: radial-gradient(
                      80% 120% at 20% 0%,
                      rgba(255, 255, 255, 0.9),
                      transparent 60%
                    );
                  "
                />
                <span
                  class="absolute inset-[1px] rounded-[15px] ring-1 ring-black/5"
                  aria-hidden="true"
                />

                <!-- маркер -->
                <svg
                  v-if="form.accept"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  class="relative text-black"
                >
                  <path
                    d="M20 6L9 17l-5-5"
                    stroke="currentColor"
                    stroke-width="2.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>

                <!-- точка-плейсхолдер когда не отмечено -->
                <span
                  v-else
                  class="relative h-2.5 w-2.5 rounded-full bg-black/20 transition group-hover:bg-black/30"
                />
              </span>

              <!-- текст -->
              <span class="text-[12px] leading-4 font-normal text-black/80">
                Я согласен с условиями обработки моих персональных данных и соглашаюсь с
                <button
                  type="button"
                  class="font-extrabold text-black/90 underline underline-offset-2 transition hover:text-black"
                  :disabled="isLoading"
                  @click="onPrivacyPolicy"
                >
                  Политикой конфиденциальности
                </button>
              </span>
            </label>

            <ui-app-button
              preset="primary"
              native-type="submit"
              :radius="15"
              full-width
              :font-size="23"
              :height="77"
              :loading="isLoading"
              :disabled="isLoading || !isFormReady"
            >
              ПРОДОЛЖИТЬ
            </ui-app-button>

            <!-- Premium error alert -->
            <ui-app-flash-notice
              v-if="errorText"
              preset="error"
              title="Не получилось зарегистрироваться"
              :message="errorText"
              :hint="errorHint"
              @close="clearAllErrors"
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
  import { computed, nextTick, onMounted, reactive, ref } from 'vue';

  import { useRouter, useRuntimeConfig } from '#imports';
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
      full_name: string;
      role: string;
      phone: string;
      firstName: string;
      middleName: string;
      lastName: string;
      age: number;
      avatar?: string | null;
    };
  };

  interface RegisterForm {
    firstName: string;
    lastName: string;
    middleName: string;
    email: string;
    password: string;
    phone: string;
    accept: boolean;
  }

  const router = useRouter();
  const config = useRuntimeConfig();
  const auth = useAuthStore();

  const isLoading = ref(false);
  const errorText = ref('');
  const errorHint = ref('');

  const form = reactive<RegisterForm>({
    firstName: '',
    lastName: '',
    middleName: '',
    email: '',
    password: '',
    phone: '',
    accept: false,
  });

  const isPasswordValid = ref(false);

  // таймер автоскрытия ошибок
  const { start: startAutoHideError, stop: stopAutoHideError } = useTimeoutFn(
    () => {
      errorText.value = '';
      errorHint.value = '';
    },
    6000,
    { immediate: false },
  );

  function clearAllErrors(): void {
    // ✅ если пользователь закрыл — убираем таймер, чтобы он не "стрелял" позже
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

    // 400/401/403/409 и прочее — уже “человеческие” сообщения от apiErrors
    setFormError(friendly.message);
  }

  function onPrivacyPolicy(): void {
    console.warn('Политика конфиденциальности (заглушка)');
  }

  function resetForm(): void {
    form.firstName = '';
    form.lastName = '';
    form.middleName = '';
    form.email = '';
    form.password = '';
    form.phone = '';
    form.accept = false;
  }

  const isFormReady = computed<boolean>(() => {
    if (!form.lastName.trim()) return false;
    if (!form.firstName.trim()) return false;
    if (!form.email.trim()) return false;
    if (!form.password.trim()) return false;
    if (!form.phone.trim()) return false;
    if (!form.accept) return false;
    return isPasswordValid.value;
  });

  // =========================
  // Validation
  // =========================
  function validateBeforeSubmit(): boolean {
    // очищаем старые ошибки перед новой попыткой
    clearAllErrors();

    if (!form.lastName.trim()) {
      setFormError('Проверьте введённые данные', 'Введите фамилию.');
      return false;
    }
    if (!form.firstName.trim()) {
      setFormError('Проверьте введённые данные', 'Введите имя.');
      return false;
    }
    if (!form.email.trim()) {
      setFormError('Проверьте введённые данные', 'Введите e-mail.');
      return false;
    }
    if (!form.password.trim()) {
      setFormError('Проверьте введённые данные', 'Введите пароль.');
      return false;
    }
    if (!isPasswordValid.value) {
      setFormError('Пароль не соответствует требованиям');
      return false;
    }
    if (!form.phone.trim()) {
      setFormError('Проверьте введённые данные', 'Введите телефон.');
      return false;
    }
    if (!form.accept) {
      setFormError('Нужно ваше согласие', 'Подтвердите политику конфиденциальности.');
      return false;
    }

    return true;
  }

  // =========================
  // API payload helpers
  // =========================
  function buildRegisterPayload() {
    return {
      email: form.email,
      password: form.password,
      phone: form.phone,
      firstName: form.firstName,
      middleName: form.middleName,
      lastName: form.lastName,
      age: 0,
      languageResult: 0,
      grammarResult: 0,
    };
  }

  function buildLoginPayload() {
    return { email: form.email, password: form.password };
  }

  function buildAuthPayload(data: LoginResponse): AuthPayload {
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
      // avatar может появиться с бека — не ломаемся
      ...(data.user.avatar !== undefined ? { avatar: data.user.avatar as any } : {}),
    };

    return {
      token: data.token,
      tokenJitsi: data.jitsiToken,
      user: userData,
    };
  }

  async function waitMinSpinner(startedAt: number, minMs: number): Promise<void> {
    const elapsed = Date.now() - startedAt;
    const waitMs = Math.max(0, minMs - elapsed);
    if (waitMs) await new Promise(resolve => setTimeout(resolve, waitMs));
  }

  // =========================
  // Submit
  // =========================
  async function handleSubmit(): Promise<void> {
    if (isLoading.value) return;
    if (!validateBeforeSubmit()) return;

    const minSpinnerMs = 500;
    const startedAt = Date.now();

    isLoading.value = true;
    await nextTick(); // ✅ гарантируем отрисовку спиннера до сетевых запросов

    try {
      const registerUrl = `${config.public.apiServerUrl}/api/v1/authentication/register`;
      await axios.post(registerUrl, buildRegisterPayload());

      const loginUrl = `${config.public.apiServerUrl}/api/v1/authentication/login`;
      const { data } = await axios.post<LoginResponse>(loginUrl, buildLoginPayload());

      auth.setAuth(buildAuthPayload(data));

      const redirectTo = router.currentRoute.value.query.redirect as string | undefined;
      await router.push(redirectTo || '/');

      resetForm();
    } catch (err: unknown) {
      console.error('Register error:', err);
      handleError(err);
    } finally {
      await waitMinSpinner(startedAt, minSpinnerMs); // ✅ минимальные 500мс — и при успехе, и при ошибке
      isLoading.value = false;
    }
  }

  onMounted(() => {
    if (auth.isAuthed) auth.logout();
  });
</script>

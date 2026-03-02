<template>
  <header class="sticky top-0 z-50 w-full border-gray-200 bg-white">
    <div class="xs:px-4 flex h-14 items-center justify-between px-3 sm:h-16 sm:px-5">
      <div class="flex items-center gap-3">
        <button
          v-if="isMobile"
          type="button"
          aria-label="Открыть меню"
          class="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 transition-colors hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/15 focus-visible:ring-offset-2 focus-visible:outline-none"
          @click="menuStore.toggleMobileMenu()"
        >
          <svg class="h-6 w-6" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20">
            <path
              clip-rule="evenodd"
              fill-rule="evenodd"
              d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z"
            />
          </svg>
        </button>

        <NuxtLink
          to="/"
          class="ux-sheen rounded-2xl select-none focus-visible:ring-2 focus-visible:ring-black/15 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <span class="flex items-center gap-3">
            <img
              src="/icons/general/logo.svg"
              alt="SELFREE"
              class="h-[40px] w-[150px] sm:h-[55px] sm:w-[205px] md:h-[60px] md:w-[225px]"
              draggable="false"
            />
          </span>
        </NuxtLink>
      </div>

      <div class="flex items-center gap-4">
        <NuxtLink
          v-if="canOpenSettings"
          to="/settings"
          class="ux-sheen group rounded-2xl px-2 py-2 ring-1 ring-transparent transition-[background-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-[1px] hover:bg-black/[0.02] hover:shadow-[0_10px_26px_rgba(31,35,48,0.05)] hover:ring-black/5 focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:ring-offset-2 focus-visible:outline-none"
          :title="settingsTooltip"
          :aria-label="settingsTooltip"
        >
          <span class="flex items-center gap-3">
            <span
              v-if="isAuthProfileLoading"
              class="h-10 w-10 shrink-0 animate-pulse rounded-full bg-black/8"
              aria-hidden="true"
            />
            <span
              v-else-if="!hasHeaderAvatar"
              class="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-black/8 bg-[#F4F6FA] text-black/40"
              aria-hidden="true"
            >
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M16 19v-1a4 4 0 00-4-4h-1a4 4 0 00-4 4v1"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <circle cx="11.5" cy="8" r="3" stroke="currentColor" stroke-width="1.8" />
              </svg>
            </span>
            <ui-app-avatar
              v-else
              :size="40"
              :src="headerAvatarSrc"
              :name="userDisplayName"
              class="transition-transform duration-200 group-hover:scale-[1.02]"
            />
            <span
              class="hidden text-[18px] leading-none font-normal tracking-normal text-[#1F2330]/80 transition-colors duration-200 group-hover:text-[#1F2330] sm:inline"
            >
              {{ userDisplayName }}
            </span>
          </span>
        </NuxtLink>

        <div v-else class="rounded-2xl px-2 py-2">
          <span class="flex items-center gap-3">
            <span
              v-if="isAuthProfileLoading"
              class="h-10 w-10 shrink-0 animate-pulse rounded-full bg-black/8"
              aria-hidden="true"
            />
            <span
              v-else-if="!hasHeaderAvatar"
              class="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-black/8 bg-[#F4F6FA] text-black/40"
              aria-hidden="true"
            >
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M16 19v-1a4 4 0 00-4-4h-1a4 4 0 00-4 4v1"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <circle cx="11.5" cy="8" r="3" stroke="currentColor" stroke-width="1.8" />
              </svg>
            </span>
            <ui-app-avatar v-else :size="40" :src="headerAvatarSrc" :name="userDisplayName" />
            <span
              class="hidden text-[18px] leading-none font-normal tracking-normal text-gray-900 sm:inline"
            >
              {{ userDisplayName }}
            </span>
          </span>
        </div>

        <button
          type="button"
          class="rounded-2xl focus-visible:ring-2 focus-visible:ring-black/15 focus-visible:ring-offset-2 focus-visible:outline-none"
          aria-label="Язык обучения"
          :title="languageTooltip"
        >
          <span class="flex h-10 w-12 items-center justify-center">
            <img
              :src="language.flagUrl"
              :alt="language.title"
              class="h-5 w-8 rounded-[4px] object-cover"
              draggable="false"
            />
          </span>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
  import { useMediaQuery } from '@vueuse/core';
  import type { Ref } from 'vue';
  import { computed, onMounted, reactive, ref } from 'vue';

  type LanguageKey = 'ru' | 'am';

  interface HeaderLanguage {
    key: LanguageKey;
    title: string;
    flagUrl: string;
  }

  type HeaderUser = {
    avatar?: string | null;
    avatar_url?: string | null;
    avatarUrl?: string | null;
    role?: 'admin' | 'assistant' | 'teacher' | 'pre_student' | 'student' | null;
  };

  const menuStore = useMenuStore();
  const authStore = useAuthStore();

  const isMobileQuery = useMediaQuery('(max-width: 767px)') as Ref<boolean>;
  const isMobile = computed(() => isMobileQuery.value);
  const isClientMounted = ref(false);

  onMounted(() => {
    isClientMounted.value = true;
  });

  /** Имя в шапке: актуально из стора + безопасные фолбэки */
  const userDisplayName = computed<string>(() => {
    const u = authStore.user;
    if (!u) return 'Ученик';

    if (u.full_name?.trim()) return u.full_name.trim();

    const parts = [u.lastName, u.firstName, u.middleName]
      .map(v => (typeof v === 'string' ? v.trim() : ''))
      .filter(Boolean);

    if (parts.length) return parts.join(' ');

    return u.email?.trim() || 'Ученик';
  });

  function normalizeAvatarSrc(value?: string | null): string | null {
    if (!value) return null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  const headerAvatarSrc = computed<string | null>(() => {
    const u = authStore.user as HeaderUser | null;
    return (
      normalizeAvatarSrc(u?.avatar) ||
      normalizeAvatarSrc(u?.avatar_url) ||
      normalizeAvatarSrc(u?.avatarUrl) ||
      null
    );
  });

  const hasHeaderAvatar = computed<boolean>(() => Boolean(headerAvatarSrc.value));

  const role = computed<HeaderUser['role']>(
    () => (authStore.user as HeaderUser | null)?.role ?? null,
  );

  const canOpenSettings = computed<boolean>(() => {
    if (!role.value) return true;
    return role.value === 'teacher' || role.value === 'student' || role.value === 'pre_student';
  });

  const isAuthProfileLoading = computed<boolean>(
    () => !isClientMounted.value || (Boolean(authStore.token) && !authStore.user),
  );

  const settingsTooltip = computed<string>(() => 'Перейти в профиль и настройки');

  const amFlagSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="48" height="30" viewBox="0 0 48 30">
  <rect width="48" height="30" fill="#F3F4F6"/>
  <rect x="1" y="1" width="46" height="28" fill="white" stroke="#9CA3AF" stroke-width="0.5"/>
  <rect x="1" y="1" width="46" height="9.33" fill="#D90012"/>
  <rect x="1" y="10.33" width="46" height="9.33" fill="#0033A0"/>
  <rect x="1" y="19.66" width="46" height="9.33" fill="#F2A800"/>
</svg>
`;

  const language = reactive<HeaderLanguage>({
    key: 'am',
    title: 'Армянский',
    flagUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent(amFlagSvg),
  });

  const languageTooltip = computed<string>(() => `Изучаемый язык: ${language.title}`);
</script>

<template>
  <div class="flex gap-8">
    <!-- Left avatar block -->
    <div class="shrink-0">
      <div class="group relative">
        <ui-app-avatar
          :size="147"
          :src="resolvedAvatarSrc"
          :name="avatarDisplayName"
          :loading="isUploadingAvatar"
          :refresh-key="avatarRefreshKey"
        />

        <button
          type="button"
          class="bg-primary focus-visible:ring-primary/35 absolute bottom-2 left-[90px] grid h-[28px] w-[28px] place-items-center rounded-full shadow-[0_8px_18px_rgba(90,88,246,0.30)] ring-1 ring-white/55 transition duration-200 ease-out group-hover:brightness-[1.03] hover:-translate-y-[1px] hover:scale-[1.06] hover:shadow-[0_12px_26px_rgba(90,88,246,0.38)] hover:ring-white/80 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:outline-none active:translate-y-0 active:scale-[0.96] active:shadow-[0_6px_14px_rgba(90,88,246,0.28)] disabled:cursor-not-allowed disabled:opacity-70"
          aria-label="Изменить аватар"
          :disabled="isUploadingAvatar"
          @click="onAvatarEdit"
        >
          <Pencil
            class="h-[18px] w-[18px] !text-white transition duration-200 ease-out group-hover:scale-[1.04] group-hover:rotate-[-8deg] active:rotate-0"
          />
        </button>

        <!-- input для выбора файла -->
        <input
          ref="avatarInputEl"
          type="file"
          class="hidden"
          accept="image/png,image/jpeg"
          @change="onAvatarFileChange"
        />
      </div>
    </div>

    <!-- Right form -->
    <div class="max-w-[560px] flex-1 space-y-5">
      <ui-app-input
        v-model="form.firstName"
        :disabled="true"
        type="text"
        label="Имя"
        preset="auth2"
      />
      <ui-app-input
        v-model="form.lastName"
        :disabled="true"
        type="text"
        label="Фамилия"
        preset="auth2"
      />
      <ui-app-input
        v-model="form.middleName"
        :disabled="true"
        type="text"
        label="Отчество"
        preset="auth2"
      />
      <ui-app-input
        v-model="form.email"
        :disabled="true"
        label="Email"
        type="email"
        preset="auth2"
      />
      <ui-app-input v-model="form.age" :disabled="true" label="Дата рождения" preset="auth2" />
      <ui-app-input
        v-model="form.phone"
        :disabled="true"
        type="tel"
        label="Телефон"
        preset="auth2"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useObjectUrl } from '@vueuse/core';
  import { Pencil } from 'lucide-vue-next';
  import { computed, onMounted, ref } from 'vue';

  import type { UserData } from '~/stores/auth';

  const { makeRequestAxios } = useAxios();
  const authStore = useAuthStore();
  const menuStore = useMenuStore();
  const config = useRuntimeConfig();

  type StudentProfileDTO = {
    id: number | null;
    fullName: string | null;
    email: string | null;
    phone: string | null;
    age: string | number | null;
    avatar: string | null;
    validActiveDate: string | null;
    firstName: string | null;
    lastName: string | null;
    middleName: string | null;
    full_name?: string | null;
  };

  type UploadAvatarResponse = { user_id: number; avatar: string };

  // Базовые данные из стора
  const userFromStore = computed<UserData | null>(() => authStore.user);

  const imagesBaseUrl = computed(() => {
    const base = String((config.public as { imagesBaseUrl?: string }).imagesBaseUrl || '');
    return base.replace(/\/$/, '');
  });

  const avatarRefreshKey = computed(() => authStore.avatarRefreshKey);

  // Превью (мгновенно) — ObjectURL
  const selectedAvatarFile = ref<File | null>(null);
  const avatarPreviewUrl = useObjectUrl(selectedAvatarFile);

  const resolvedAvatarSrc = computed<string | null>(() => {
    // 1) локальное превью при аплоаде
    if (avatarPreviewUrl.value) return avatarPreviewUrl.value;

    // 2) аватар из загруженного профиля
    if (form.value.avatar) return form.value.avatar;

    // 3) fallback из стора (поддерживаем разные ключи)
    const user = authStore.user as
      | (UserData & { avatar_url?: string | null; avatarUrl?: string | null })
      | null;
    return user?.avatar || user?.avatar_url || user?.avatarUrl || null;
  });

  const avatarDisplayName = computed(() => {
    const value =
      form.value.fullName ||
      [form.value.lastName, form.value.firstName, form.value.middleName].filter(Boolean).join(' ');

    return value.trim() || userFromStore.value?.full_name || userFromStore.value?.email || 'Ученик';
  });

  const avatarInputEl = ref<HTMLInputElement | null>(null);
  const isUploadingAvatar = ref(false);

  // Form (локальный editable слой)
  const form = ref({
    age: '',
    avatar: '',
    email: '',
    firstName: '',
    fullName: '',
    id: 0,
    lastName: '',
    middleName: '',
    phone: '',
    validActiveDate: '',
  });

  function onAvatarEdit(): void {
    if (isUploadingAvatar.value) return;
    avatarInputEl.value?.click();
  }

  function readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => {
        reject(new Error('read_error'));
      };
      reader.onload = () => {
        resolve(String(reader.result || ''));
      };
      reader.readAsDataURL(file);
    });
  }

  function applyProfileToForm(p: StudentProfileDTO): void {
    form.value = {
      id: Number(p.id ?? 0),
      fullName: String(p.fullName ?? ''),
      email: String(p.email ?? ''),
      phone: String(p.phone ?? ''),
      age: String(p.age ?? ''),
      avatar: String(p.avatar ?? ''),
      validActiveDate: String(p.validActiveDate ?? ''),
      firstName: String(p.firstName ?? ''),
      lastName: String(p.lastName ?? ''),
      middleName: String(p.middleName ?? ''),
    };
  }

  function profileToUserPatch(p: StudentProfileDTO): Partial<UserData> {
    const parsedAge = typeof p.age === 'number' ? p.age : Number.parseInt(String(p.age ?? ''), 10);

    return {
      id: Number(p.id ?? 0),
      email: p.email ?? undefined,
      phone: p.phone ?? '',
      firstName: p.firstName ?? undefined,
      middleName: p.middleName ?? undefined,
      lastName: p.lastName ?? undefined,
      age: Number.isFinite(parsedAge) ? parsedAge : undefined,
      // не затираем avatar, если бек вернул пусто/null
      avatar: p.avatar ? p.avatar : undefined,
      full_name: p.full_name ?? p.fullName ?? undefined,
    };
  }

  function mergeUserSafe(current: UserData, patch: Partial<UserData>): UserData {
    return { ...current, ...patch, role: current.role };
  }

  async function syncProfileToStore(p: StudentProfileDTO): Promise<void> {
    const current = userFromStore.value;
    if (!current) return;
    authStore.setUser(mergeUserSafe(current, profileToUserPatch(p)));
  }

  async function loadProfile(): Promise<StudentProfileDTO | null> {
    const { data, error } = await makeRequestAxios<StudentProfileDTO[]>(
      'GET',
      'students/studentProfile',
    );
    if (error) return null;
    return data?.[0] ?? null;
  }

  function waitForImage(url: string, timeoutMs = 2500): Promise<boolean> {
    return new Promise(resolve => {
      const img = new Image();
      let done = false;

      const timer = window.setTimeout(() => {
        if (done) return;
        done = true;
        cleanup();
        resolve(false);
      }, timeoutMs);

      const cleanup = () => {
        window.clearTimeout(timer);
        img.onload = null;
        img.onerror = null;
      };

      img.onload = () => {
        if (done) return;
        done = true;
        cleanup();
        resolve(true);
      };

      img.onerror = () => {
        if (done) return;
        done = true;
        cleanup();
        resolve(false);
      };

      img.src = url;
    });
  }

  async function onAvatarFileChange(e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0] || null;
    input.value = '';
    if (!file || isUploadingAvatar.value) return;

    const okType = file.type === 'image/png' || file.type === 'image/jpeg';
    if (!okType) return;

    const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5MB
    if (file.size > MAX_AVATAR_BYTES) return;

    isUploadingAvatar.value = true;
    selectedAvatarFile.value = file; // ✅ мгновенное превью

    try {
      const dataUrl = await readFileAsDataUrl(file);

      const { data: uploadData, error: uploadError } = await makeRequestAxios<UploadAvatarResponse>(
        'POST',
        'students/upload',
        { image: dataUrl } as Record<string, unknown>,
      );

      if (uploadError) {
        selectedAvatarFile.value = null; // откат превью
        return;
      }

      const newAvatarFile = String(uploadData?.avatar || '').trim();
      if (newAvatarFile && authStore.user)
        authStore.setUser({ ...authStore.user, avatar: newAvatarFile });

      const refreshKey = Date.now();
      authStore.bumpAvatarRefreshKey(refreshKey);

      if (authStore.user) {
        authStore.setUser({
          ...authStore.user,
          avatar: newAvatarFile,
        });
      }
      // ✅ держим превью, пока новый файл реально не стал доступен по URL
      const base = imagesBaseUrl.value;
      const serverUrl = base && newAvatarFile ? `${base}/${newAvatarFile}?v=${refreshKey}` : '';
      const ok = serverUrl ? await waitForImage(serverUrl, 2500) : false;
      if (ok) selectedAvatarFile.value = null;

      // Подтянем профиль (синк формы/стора)
      const p = await loadProfile();
      if (p) {
        applyProfileToForm(p);
        await syncProfileToStore(p);
      }
    } finally {
      isUploadingAvatar.value = false;
    }
  }

  onMounted(async () => {
    menuStore.startLoading('Загружаем данные профиля…');
    try {
      const p = await loadProfile();
      if (!p) return;
      applyProfileToForm(p);
      await syncProfileToStore(p);
      authStore.bumpAvatarRefreshKey(); // чтобы шапка/другие места могли пересобрать url при старте
    } finally {
      menuStore.stopLoading();
    }
  });
</script>

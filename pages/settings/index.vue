<template>
  <div class="w-full">
    <div class="min-h-full">
      <!-- Title -->
      <ui-app-page-hero title="Настройки аккаунта" />

      <!-- Tabs -->
      <div class="mt-6 border-b border-black/5">
        <div class="flex items-center justify-start">
          <div class="flex items-center gap-12">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              type="button"
              class="relative pb-5 text-[16px] font-medium transition"
              :class="activeTab === tab.key ? 'text-primary' : 'text-[#949495] hover:text-black/55'"
              @click="activeTab = tab.key"
            >
              {{ tab.label }}

              <!-- underline только для активной -->
              <span
                v-if="activeTab === tab.key"
                class="bg-primary absolute -bottom-[1px] left-0 h-[3px] w-full rounded-full"
              />
            </button>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div class="mt-8">
        <!-- TAB: PROFILE -->
        <settings-profile-tab v-if="activeTab === 'profile'" />
        <!-- TAB: SECURITY -->
        <settings-security-tab v-else-if="activeTab === 'security'" />
        <!-- TAB: NOTIFICATIONS  -->
        <settings-notifications-tab v-else-if="activeTab === 'notifications'" />
        <!-- TAB: PATH -->
        <settings-path-tab v-else-if="activeTab === 'path'" />
        <!-- Fallback (если вдруг activeTab слетел в неизвестное значение) -->
        <settings-profile-tab v-else />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';

  type TabKey = 'profile' | 'security' | 'notifications' | 'path';

  const SHOW_NOTIFICATIONS = false;
  const SHOW_PATH = true;

  const allTabs = [
    { key: 'profile' as const, label: 'Профиль' },
    { key: 'security' as const, label: 'Пароль и безопасность' },
    { key: 'notifications' as const, label: 'Уведомления' },
    { key: 'path' as const, label: 'Мой путь' },
  ];

  const tabs = computed(() => {
    return allTabs.filter(t => {
      if (t.key === 'notifications') return SHOW_NOTIFICATIONS;
      if (t.key === 'path') return SHOW_PATH;
      return true;
    });
  });

  const activeTab = ref<TabKey>('profile');

  // ✅ Гарантия: activeTab всегда указывает на вкладку, которая реально существует в tabs.
  watch(
    () => tabs.value,
    list => {
      if (!list.length) {
        // теоретически (если вырубить все табы) — чтобы не было undefined состояния
        activeTab.value = 'profile';
        return;
      }

      const exists = list.some(t => t.key === activeTab.value);
      if (!exists) activeTab.value = list[0].key;
    },
    { immediate: true },
  );
</script>

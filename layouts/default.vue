<template>
  <div class="min-h-screen max-w-[100vw]">
    <ui-app-loading-overlay v-if="menuStore.showSpinner" :message="menuStore.spinnerMessage" />

    <div
      class="mx-auto w-full"
      :class="
        isSidebarHidden
          ? 'max-w-[1200px] px-0 py-6 sm:px-6 sm:py-8'
          : 'max-w-[1200px] px-0 py-6 sm:px-6 sm:py-8'
      "
    >
      <layout-header />

      <div class="flex min-w-0">
        <!-- Mobile overlay -->
        <div
          v-if="isMobile && menuStore.isMobileMenuOpen && !isSidebarHidden"
          class="fixed top-14 right-0 bottom-0 left-0 z-30 bg-black/40 sm:top-16 md:hidden"
          @click="menuStore.closeMobileMenu()"
        />

        <layout-sidebar v-if="!isSidebarHidden" />

        <main
          id="main-content"
          class="min-w-0 flex-1"
          :class="[
            isSidebarHidden ? 'p-2 sm:p-4 md:p-6' : 'p-4 md:p-6',
            isMobile && menuStore.isMobileMenuOpen && !isSidebarHidden ? 'pointer-events-none' : '',
          ]"
        >
          <nuxt-page />
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useMediaQuery, useScrollLock } from '@vueuse/core';
  import type { WritableComputedRef } from 'vue';
  import { computed, onBeforeUnmount, onMounted, watch } from 'vue';

  const menuStore = useMenuStore();
  const route = useRoute();

  const isMobileQuery = useMediaQuery('(max-width: 767px)');
  const isMobile = computed<boolean>(() => isMobileQuery.value);
  const isSidebarHidden = computed<boolean>(() => route.meta.hideSidebar === true);

  let bodyScrollLock: WritableComputedRef<boolean> | null = null;

  onMounted(() => {
    bodyScrollLock = useScrollLock(document.body);

    watch(
      [isMobile, () => menuStore.isMobileMenuOpen, () => menuStore.showSpinner],
      ([mobile, open, loading]) => {
        // Лочим скролл, если:
        // - открыт mobile menu на мобиле
        // - либо идет глобальная загрузка (спиннер)
        const shouldLock = Boolean((mobile && open) || loading);

        if (bodyScrollLock) bodyScrollLock.value = shouldLock;

        // если перешли на десктоп — закрываем меню и снимаем лок
        if (!mobile && open) menuStore.closeMobileMenu();
      },
      { immediate: true },
    );

    watch(
      isSidebarHidden,
      hidden => {
        if (hidden && menuStore.isMobileMenuOpen) {
          menuStore.closeMobileMenu();
        }
      },
      { immediate: true },
    );
  });

  onBeforeUnmount(() => {
    if (bodyScrollLock) bodyScrollLock.value = false;
  });
</script>

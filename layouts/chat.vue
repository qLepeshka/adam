<template>
  <div class="flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden">
    <ui-app-loading-overlay v-if="menuStore.showSpinner" :message="menuStore.spinnerMessage" />

    <div :class="pageContainerClass">
      <layout-header v-if="!isMobileDialogView" />

      <div class="flex min-h-0 flex-1">
        <!-- Mobile overlay -->
        <div
          v-if="!isMobileDialogView && isMobile && menuStore.isMobileMenuOpen"
          class="fixed top-14 right-0 bottom-0 left-0 z-30 bg-black/40 sm:top-16 md:hidden"
          @click="menuStore.closeMobileMenu()"
        />

        <layout-sidebar v-if="!isMobileDialogView" />

        <main id="main-content" :class="mainContentClass">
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
  const isChatConversationRoute = computed<boolean>(() => route.path.startsWith('/chats/'));
  const isMobileDialogView = computed<boolean>(
    () => isMobile.value && isChatConversationRoute.value,
  );

  const pageContainerClass = computed<string>(() => {
    if (isMobileDialogView.value) {
      return 'flex min-h-0 h-full w-full flex-1 flex-col px-0 py-0';
    }

    return 'mx-auto flex min-h-0 w-full max-w-[1200px] flex-1 flex-col px-0 py-4 sm:px-6 sm:py-6';
  });

  const mainContentClass = computed<string>(() => {
    const base = 'flex min-h-0 flex-1 flex-col overflow-hidden';

    const spacing = isMobileDialogView.value ? 'p-0' : 'p-4 md:p-6';
    const mobileMenuLock =
      !isMobileDialogView.value && isMobile.value && menuStore.isMobileMenuOpen;

    return `${base} ${spacing}${mobileMenuLock ? ' pointer-events-none' : ''}`;
  });

  let bodyScrollLock: WritableComputedRef<boolean> | null = null;

  onMounted(() => {
    bodyScrollLock = useScrollLock(document.body);

    watch(
      [isMobile, () => menuStore.isMobileMenuOpen, () => menuStore.showSpinner],
      ([mobile, open, loading]) => {
        const shouldLock = Boolean((mobile && open) || loading);

        if (bodyScrollLock) bodyScrollLock.value = shouldLock;

        if (!mobile && open) menuStore.closeMobileMenu();
      },
      { immediate: true },
    );
  });

  onBeforeUnmount(() => {
    if (bodyScrollLock) bodyScrollLock.value = false;
  });
</script>

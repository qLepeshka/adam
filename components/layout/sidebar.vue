<template>
  <aside ref="asideRef" class="min-h-0 bg-white md:block" :class="asideClass">
    <div class="flex flex-col px-4 py-6">
      <nav class="flex flex-col gap-1">
        <!-- TOP -->
        <NuxtLink
          v-for="item in topItems"
          v-show="item.visible"
          :key="item.key"
          :to="item.href"
          class="group relative flex items-center gap-3 rounded-[22px] px-3.5 py-3 transition-colors duration-200 ease-out focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:ring-offset-2 focus-visible:outline-none"
          :class="navItemClass(item)"
          :title="item.locked ? (item.lockReason ?? '') : item.text"
          :aria-disabled="item.locked || undefined"
          :aria-current="isActive(item.href) ? 'page' : undefined"
          @click="onNavItemClick($event, item)"
        >
          <div class="flex h-6 w-6 shrink-0 items-center justify-center">
            <component
              :is="item.icon.component"
              v-if="item.icon.kind === 'lucide'"
              aria-hidden="true"
              class="h-5 w-5 shrink-0 transition-opacity duration-200"
              :class="iconClass(item)"
            />
            <img
              v-else
              :src="item.icon.kind === 'path' ? item.icon.src : iconSrc(item.icon.name)"
              :alt="item.text"
              class="h-5 w-5 shrink-0 object-contain transition-opacity duration-200"
              :class="iconClass(item)"
              draggable="false"
            />
          </div>

          <span
            class="min-w-0 flex-1 text-[16px] leading-[1.25] font-normal tracking-normal whitespace-nowrap transition-colors duration-200"
            :class="textClass(item)"
          >
            {{ item.text }}
          </span>

          <span
            v-if="item.key === 'chats' && !item.locked && shouldShowUnreadBadge"
            class="bg-primary ml-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] leading-none font-semibold text-white tabular-nums"
            :aria-label="unreadBadgeAriaLabel"
            :aria-live="isUnreadBadgeLoading ? 'polite' : 'off'"
            :title="unreadBadgeTitle"
          >
            <span v-if="isUnreadBadgeLoading" class="badge-loader" aria-hidden="true">
              <span class="badge-loader__ring" />
              <span class="badge-loader__comet" />
              <span class="badge-loader__core" />
            </span>
            <span v-else-if="isUnreadBadgeError" class="badge-error-mark" aria-hidden="true">
              !
            </span>
            <template v-else>{{ unreadBadgeLabel }}</template>
          </span>
        </NuxtLink>

        <div class="my-5 flex justify-center">
          <div class="h-px w-40 bg-black/10" />
        </div>

        <!-- BOTTOM -->
        <NuxtLink
          v-for="item in bottomItems"
          v-show="item.visible"
          :key="item.key"
          :to="item.href"
          class="group relative flex items-center gap-3 rounded-[22px] px-3.5 py-3 transition-colors duration-200 ease-out focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:ring-offset-2 focus-visible:outline-none"
          :class="navItemClass(item)"
          :title="item.locked ? (item.lockReason ?? '') : item.text"
          :aria-disabled="item.locked || undefined"
          :aria-current="isActive(item.href) ? 'page' : undefined"
          @click="onNavItemClick($event, item)"
        >
          <div class="flex h-6 w-6 shrink-0 items-center justify-center">
            <component
              :is="item.icon.component"
              v-if="item.icon.kind === 'lucide'"
              aria-hidden="true"
              class="h-5 w-5 shrink-0 transition-opacity duration-200"
              :class="iconClass(item)"
            />
            <img
              v-else
              :src="item.icon.kind === 'path' ? item.icon.src : iconSrc(item.icon.name)"
              :alt="item.text"
              class="h-5 w-5 shrink-0 object-contain transition-opacity duration-200"
              :class="iconClass(item)"
              draggable="false"
            />
          </div>

          <span
            class="min-w-0 flex-1 text-[18px] leading-[1.25] font-normal tracking-normal whitespace-nowrap transition-colors duration-200"
            :class="textClass(item)"
          >
            {{ item.text }}
          </span>
        </NuxtLink>

        <!-- LOGOUT -->
        <button
          type="button"
          class="group relative mt-1 flex w-full items-center gap-3 rounded-[22px] px-3.5 py-3 text-left ring-1 ring-transparent transition-[background-color,box-shadow] duration-200 ease-out hover:bg-black/[0.02] hover:shadow-[0_10px_26px_rgba(31,35,48,0.05)] hover:ring-black/5 focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:ring-offset-2 focus-visible:outline-none"
          @click="logout"
        >
          <div class="flex h-6 w-6 shrink-0 items-center justify-center">
            <img
              :src="iconSrc('logout')"
              alt="Выйти"
              class="h-5 w-5 shrink-0 object-contain opacity-70 transition-opacity duration-200 group-hover:opacity-90"
              draggable="false"
            />
          </div>

          <span
            class="min-w-0 flex-1 text-[18px] leading-[1.25] font-normal tracking-normal whitespace-nowrap text-[#1F2330]/80 group-hover:text-[#1F2330]"
          >
            Выйти
          </span>
        </button>
      </nav>
    </div>
  </aside>
</template>

<script setup lang="ts">
  import { useEventListener, useMediaQuery, useScrollLock } from '@vueuse/core';
  import { LayoutGrid, Library } from 'lucide-vue-next';
  import type { Component, Ref } from 'vue';
  import { computed, onBeforeUnmount, ref, watch } from 'vue';

  import { useAccess, useChatWebSocket, useRoute, useRouter } from '#imports';

  type NavKey =
    | 'home'
    | 'schedule'
    | 'homework'
    | 'balance'
    | 'dictionaries'
    | 'bonuses'
    | 'materials'
    | 'videoconference'
    | 'board'
    | 'textbook'
    | 'chats'
    | 'support'
    | 'settings'
    | 'books';

  type IconName = NavKey | 'logout';

  type NavIcon =
    | { kind: 'svg'; name: IconName } // /icons/general/<name>.svg
    | { kind: 'path'; src: string } // любой путь/URL
    | { kind: 'lucide'; component: Component }; // lucide component

  type NavItemBase = {
    key: NavKey;
    text: string;
    href: string;
    icon: NavIcon;
    visible: boolean; // базовая видимость (до применения правил ролей/доступа)
  };

  type NavItemView = NavItemBase & {
    locked: boolean; // можно показать, но нельзя открыть (UX)
    lockReason: string | null; // причина блокировки
  };

  const asideRef = ref<HTMLElement | null>(null);

  const menuStore = useMenuStore();
  const authStore = useAuthStore();

  /**
   * useAccess теперь должен учитывать РОЛИ (а не тариф).
   * Ожидаемые поля:
   * - role: текущая роль пользователя (строка)
   * - isStaff: admin | assistant
   * - isPreStudent: pre_student
   * - getFeatureState(key): { allowed, locked, reason, ... }
   */
  const { getFeatureState, isStaff, isPreStudent } = useAccess();
  const chatStore = useChatStore();

  const route = useRoute();
  const router = useRouter();

  const isMobileQuery = useMediaQuery('(max-width: 767px)') as Ref<boolean>;
  const isMobile = computed<boolean>(() => isMobileQuery.value);

  /**
   * Домашний путь по роли:
   * - staff (admin/assistant) -> /videoconference
   * - pre_student -> /demo
   * - teacher/student/unknown -> /
   */
  function homeByRole(): string {
    if (isStaff.value) return '/videoconference';
    if (isPreStudent.value) return '/demo';
    return '/';
  }

  /**
   * Для пункта "Главная" href должен зависеть от роли:
   * - pre_student: /demo
   * - staff: /videoconference (по правилам доступа)
   * - остальные: /
   */
  const homeHref = computed<string>(() => homeByRole());

  /**
   * Базовые пункты верхнего блока.
   * Важно: здесь только "структура меню".
   * Правила видимости/блокировок применяются ниже в mapWithAccess().
   */
  const topItemsBase = computed<NavItemBase[]>(() => [
    {
      key: 'home',
      text: 'Главная',
      href: homeHref.value,
      icon: { kind: 'svg', name: 'home' },
      visible: true,
    },
    {
      key: 'schedule',
      text: 'Расписание',
      href: '/schedule',
      icon: { kind: 'svg', name: 'schedule' },
      visible: true,
    },
    {
      key: 'homework',
      text: 'Домашнее задание',
      href: '/homework',
      icon: { kind: 'svg', name: 'homework' },
      visible: true,
    },
    {
      key: 'balance',
      text: 'Баланс',
      href: '/balance',
      icon: { kind: 'svg', name: 'balance' },
      visible: true,
    },
    {
      key: 'dictionaries',
      text: 'Словари',
      href: '/dictionaries',
      icon: { kind: 'svg', name: 'dictionaries' },
      visible: true,
    },
    {
      key: 'bonuses',
      text: 'Бонусы',
      href: '/bonuses',
      icon: { kind: 'svg', name: 'bonuses' },
      visible: true,
    },
    {
      key: 'materials',
      text: 'Материалы',
      href: '/materials',
      icon: { kind: 'svg', name: 'materials' },
      visible: true,
    },
    {
      key: 'textbook',
      text: 'Учебники',
      href: '/textbooks',
      icon: { kind: 'lucide', component: Library },
      visible: true,
    },
    {
      key: 'books',
      text: 'Учебник-конструктор',
      href: '/textbooks/builder',
      icon: { kind: 'lucide', component: LayoutGrid },
      visible: true,
    },
    {
      key: 'videoconference',
      text: 'Видеоконференция',
      href: '/videoconference',
      icon: { kind: 'svg', name: 'videoconference' },
      visible: true,
    },
    {
      key: 'board',
      text: 'Доска',
      href: '/board',
      icon: { kind: 'svg', name: 'board' },
      visible: true,
    },
    {
      key: 'chats',
      text: 'Чаты',
      href: '/chats',
      icon: { kind: 'svg', name: 'chats' },
      visible: true,
    },
  ]);

  /**
   * Базовые пункты нижнего блока.
   * По правилам: staff видит только /videoconference, поэтому settings для staff скрываем.
   */
  const bottomItemsBase = computed<NavItemBase[]>(() => [
    {
      key: 'support',
      text: 'Поддержка',
      href: '/support',
      icon: { kind: 'svg', name: 'support' },
      visible: false,
    },
    {
      key: 'settings',
      text: 'Настройка',
      href: '/settings',
      icon: { kind: 'svg', name: 'settings' },
      visible: !isStaff.value,
    },
  ]);

  /**
   * Применяет правила доступа к пунктам меню:
   * - locked/lockReason берём из useAccess()
   * - для staff (admin/assistant) показываем только разрешённые разделы
   * - для разделов учебников скрываем пункт, если доступ запрещён
   */
  function mapWithAccess(items: NavItemBase[]): NavItemView[] {
    return items
      .map(item => {
        const st = getFeatureState(item.key);
        const shouldHideIfLocked = item.key === 'textbook' || item.key === 'books';

        const visible = isStaff.value
          ? item.visible && st.allowed
          : item.visible && (!shouldHideIfLocked || st.allowed);

        return { ...item, visible, locked: st.locked, lockReason: st.reason };
      })
      .filter(it => it.visible);
  }

  const topItems = computed<NavItemView[]>(() => mapWithAccess(topItemsBase.value));
  const bottomItems = computed<NavItemView[]>(() => mapWithAccess(bottomItemsBase.value));
  const unreadBadgeLabel = computed<string>(() =>
    chatStore.totalUnread > 99 ? '99' : String(chatStore.totalUnread),
  );
  const isUnreadBadgeLoading = computed<boolean>(() => chatStore.unreadBadgeState === 'loading');
  const unreadContextKey = computed<string | null>(() => {
    const userId = authStore.user?.id;
    const role = authStore.user?.role;
    if (!userId || !role) return null;
    if (role !== 'admin' && role !== 'teacher' && role !== 'student') return null;
    return `${userId}:${role}`;
  });
  const shouldKeepChatSocketAlive = computed<boolean>(() => unreadContextKey.value !== null);
  const {
    isConnected: isChatSocketConnected,
    hasConnectionError: isChatSocketError,
    updateDialogList,
  } = useChatWebSocket({
    persistent: shouldKeepChatSocketAlive,
  });
  const isUnreadBadgeError = computed<boolean>(
    () => isChatSocketError.value && shouldKeepChatSocketAlive.value && !isUnreadBadgeLoading.value,
  );
  const shouldShowUnreadBadge = computed<boolean>(
    () => isUnreadBadgeLoading.value || isUnreadBadgeError.value || chatStore.totalUnread > 0,
  );
  const unreadBadgeAriaLabel = computed<string>(() =>
    isUnreadBadgeLoading.value
      ? 'Обновляем количество непрочитанных сообщений'
      : isUnreadBadgeError.value
        ? 'Ошибка подключения чатов'
        : `Непрочитанные сообщения: ${unreadBadgeLabel.value}`,
  );
  const unreadBadgeTitle = computed<string | undefined>(() => {
    if (isUnreadBadgeError.value) {
      return 'Проблема с соединением чата. Обновление счетчика временно недоступно.';
    }

    if (isUnreadBadgeLoading.value || chatStore.totalUnread <= 0) {
      return undefined;
    }

    return `Непрочитанные сообщения: ${chatStore.totalUnread}`;
  });

  const asideClass = computed<Record<string, boolean>>(() => {
    const classes: Record<string, boolean> = {
      'w-70 shrink-0': !isMobile.value,
    };

    if (!isMobile.value) {
      if (route.path.startsWith('/chats')) {
        classes['h-full overflow-y-auto scrollbar-hide overscroll-contain'] = true;
      }
      return classes;
    }

    const opened = menuStore.isMobileMenuOpen;
    classes['fixed left-0 z-40 w-[86vw] max-w-80'] = true;
    classes['top-14 sm:top-16 bottom-0'] = true;
    classes['h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4rem)]'] = true;
    classes['rounded-r-[28px] shadow-2xl bg-white'] = true;
    classes['transition-transform duration-300 ease-in-out'] = true;
    classes['overflow-y-auto'] = true;
    classes['-translate-x-full'] = !opened;
    classes['translate-x-0'] = opened;
    return classes;
  });

  function iconSrc(name: IconName): string {
    return `/icons/general/${name}.svg`;
  }

  /**
   * Активность пункта:
   * - для /demo нужно явное сравнение, иначе "home special-case" может быть неверным
   * - для /textbooks не используем prefix-match, чтобы не подсвечивать пункт
   *   на маршруте /textbooks/builder
   */
  const exactActiveHrefs = new Set<string>(['/textbooks']);

  function isActive(href: string): boolean {
    if (href === '/') return route.path === '/';
    if (href === '/demo') return route.path === '/demo';
    if (exactActiveHrefs.has(href)) return route.path === href;
    return route.path === href || route.path.startsWith(href + '/');
  }

  function navItemClass(item: NavItemView): string {
    const active = isActive(item.href);
    const locked = item.locked;

    const base = 'ring-1 ring-transparent';

    if (locked) return `${base} opacity-55 cursor-not-allowed`;

    if (active) {
      return [
        base,
        'bg-[linear-gradient(138.33deg,#F4F5F7_23.55%,#E1E8ED_114.45%)]',
        'shadow-[0_10px_28px_rgba(31,35,48,0.06)]',

        // sheen base
        'before:content-[""] before:absolute before:inset-0 before:pointer-events-none',
        'before:bg-[linear-gradient(180deg,rgba(255,255,255,0.65),transparent_45%)]',

        // hover sheen (сделали ЯВНО видимым)
        'after:content-[""] after:absolute after:inset-0 after:pointer-events-none',
        'after:opacity-0 hover:after:opacity-100',
        'after:bg-[linear-gradient(180deg,rgba(255,255,255,0.22),transparent_55%)]',
        'after:transition-opacity after:duration-200',

        // ✅ именно hover-эффект (как у обычных, но мягче)
        'transition-[box-shadow,transform] duration-200',
        'hover:shadow-[0_12px_34px_rgba(31,35,48,0.08)]',
        'hover:-translate-y-[1px]',

        // ring
        '!ring-black/5',
        'hover:ring-black/10',
      ].join(' ');
    }

    return [
      base,
      'hover:bg-black/[0.02]',
      'hover:ring-black/5',
      'hover:shadow-[0_10px_26px_rgba(31,35,48,0.05)]',
      'transition-[background-color,box-shadow] duration-200',
    ].join(' ');
  }

  function textClass(item: NavItemView): string {
    if (item.locked) return 'text-[#1F2330]/60';
    return isActive(item.href)
      ? 'text-[#202020] font-medium'
      : 'text-[#1F2330]/80 group-hover:text-[#1F2330]';
  }

  function iconClass(item: NavItemView): string {
    if (item.locked) return 'opacity-40';
    return isActive(item.href) ? 'opacity-95' : 'opacity-65 group-hover:opacity-85';
  }

  /**
   * Scroll lock body when mobile menu is open
   */
  const scrollLockEl = ref<HTMLElement | null>(null);
  const isBodyScrollLocked = useScrollLock(scrollLockEl);

  watch(
    () => (isMobile.value ? menuStore.isMobileMenuOpen : false),
    opened => {
      if (!import.meta.client) return;
      scrollLockEl.value = document.body;
      isBodyScrollLocked.value = opened;
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    if (!import.meta.client) return;
    isBodyScrollLocked.value = false;
  });

  /**
   * Close mobile menu on outside click (pointerdown avoids "open then instantly close")
   */
  useEventListener(document, 'pointerdown', (ev: PointerEvent) => {
    if (!import.meta.client) return;
    if (!isMobile.value) return;
    if (!menuStore.isMobileMenuOpen) return;

    const target = ev.target as Node | null;
    if (target && asideRef.value?.contains(target)) return;

    menuStore.closeMobileMenu();
  });

  /**
   * Close mobile menu on Escape
   */
  useEventListener(window, 'keydown', (e: KeyboardEvent) => {
    if (!isMobile.value) return;
    if (!menuStore.isMobileMenuOpen) return;
    if (e.key === 'Escape') menuStore.closeMobileMenu();
  });

  /**
   * Auto-close mobile menu on route change
   */
  watch(
    () => route.fullPath,
    () => {
      if (isMobile.value) menuStore.closeMobileMenu();
    },
  );

  watch(
    unreadContextKey,
    nextKey => {
      chatStore.handleAuthContextChange(nextKey);
    },
    { immediate: true },
  );

  watch(
    () => [isChatSocketConnected.value, shouldKeepChatSocketAlive.value] as const,
    ([connected, keepAlive]) => {
      if (!connected || !keepAlive) return;
      updateDialogList();
    },
    { immediate: true },
  );

  function triggerLockedFeedback(el: HTMLElement | null): void {
    if (!el) return;

    el.classList.remove('nav-shake');
    // форсируем reflow, чтобы animation перезапустилась
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    el.offsetWidth;
    el.classList.add('nav-shake');

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      (navigator as Navigator & { vibrate?: (p: number | number[]) => boolean }).vibrate?.([
        12, 30, 12,
      ]);
    }
  }

  /**
   * Click handler:
   * - locked: блокируем переход, даём UX-фидбек, отправляем "домой по роли"
   * - unlocked: обычное поведение + закрываем мобильное меню
   */
  async function onNavItemClick(e: MouseEvent, item: NavItemView): Promise<void> {
    if (item.locked) {
      e.preventDefault();
      e.stopPropagation();
      triggerLockedFeedback(e.currentTarget as HTMLElement | null);
      return;
    }

    if (isMobile.value) menuStore.closeMobileMenu();
  }

  /**
   * Выход:
   * - чистим auth-store (jwt/user/role/tokenJitsi и т.д.)
   * - переходим на login
   */
  async function logout(): Promise<void> {
    authStore.logout();
    await router.push('/auth/login');
    if (isMobile.value) menuStore.closeMobileMenu();
  }
</script>

<style scoped>
  /* Mobile: remove tap highlight without changing layout */
  a,
  button {
    -webkit-tap-highlight-color: transparent;
  }

  @keyframes nav-shake {
    0% {
      transform: translateX(0);
    }
    18% {
      transform: translateX(-2px);
    }
    36% {
      transform: translateX(2px);
    }
    54% {
      transform: translateX(-1.5px);
    }
    72% {
      transform: translateX(1.5px);
    }
    100% {
      transform: translateX(0);
    }
  }

  .nav-shake {
    animation: nav-shake 320ms ease-out;
  }

  .badge-loader {
    position: relative;
    display: inline-flex;
    height: 12px;
    width: 12px;
    align-items: center;
    justify-content: center;
  }

  .badge-loader__ring {
    position: absolute;
    inset: 1px;
    border-radius: 9999px;
    border: 1px solid rgba(255, 255, 255, 0.45);
    opacity: 0.85;
    animation: badge-ring-pulse 900ms ease-in-out infinite;
  }

  .badge-loader__comet {
    position: absolute;
    left: 50%;
    top: 50%;
    height: 10px;
    width: 10px;
    margin-left: -5px;
    margin-top: -5px;
    animation: badge-comet-spin 900ms linear infinite;
  }

  .badge-loader__comet::after {
    content: '';
    position: absolute;
    left: 50%;
    top: -1px;
    height: 3px;
    width: 3px;
    margin-left: -1.5px;
    border-radius: 9999px;
    background: #fff;
    box-shadow: 0 0 8px rgba(255, 255, 255, 0.8);
  }

  .badge-loader__core {
    height: 3px;
    width: 3px;
    border-radius: 9999px;
    background: rgba(255, 255, 255, 0.95);
    box-shadow: 0 0 6px rgba(255, 255, 255, 0.65);
    animation: badge-core-breathe 900ms ease-in-out infinite;
  }

  .badge-error-mark {
    display: inline-block;
    transform: translateY(-0.5px);
    font-size: 11px;
    line-height: 1;
    font-weight: 700;
    letter-spacing: 0.01em;
  }

  @keyframes badge-comet-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes badge-ring-pulse {
    0%,
    100% {
      transform: scale(0.92);
      opacity: 0.7;
    }
    50% {
      transform: scale(1);
      opacity: 1;
    }
  }

  @keyframes badge-core-breathe {
    0%,
    100% {
      transform: scale(0.9);
      opacity: 0.9;
    }
    50% {
      transform: scale(1.15);
      opacity: 1;
    }
  }
</style>

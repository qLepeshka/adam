<template>
  <div class="flex h-full min-h-0 w-full flex-1 flex-col">
    <div class="flex min-h-0 w-full flex-1 flex-col overflow-visible rounded-none bg-white">
      <div class="shrink-0 border-b border-[#E8EDF6] bg-white pb-3 md:pb-4">
        <ui-app-page-hero title="Чаты" description="Общайтесь с поддержкой и преподавателями" />

        <div>
          <ui-app-input
            v-model="searchQuery"
            placeholder="Поиск по чатам..."
            :height="44"
            input-class="rounded-[14px] px-4 text-[14px] sm:text-[15px]"
            container-class="w-full"
          >
            <template #right>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" class="text-[#8B93A7]">
                <path
                  d="M21 21l-4.35-4.35M10.8 18.2a7.4 7.4 0 100-14.8 7.4 7.4 0 000 14.8z"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </template>
          </ui-app-input>
        </div>

        <div class="mt-3">
          <div class="relative overflow-hidden rounded-2xl bg-[#F7F9FC] p-1 ring-1 ring-[#E3E8F3]">
            <div
              ref="filtersScrollRef"
              class="scrollbar-hide relative z-10 overflow-x-auto overflow-y-visible px-1 py-0.5"
              @scroll="updateFilterScrollMask"
            >
              <div class="inline-flex w-max min-w-full snap-x snap-mandatory gap-1 pr-1">
                <button
                  v-for="filter in filters"
                  :key="filter.key"
                  :data-filter-key="filter.key"
                  class="group shrink-0 snap-start rounded-xl px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#C9D6F4] focus-visible:outline-none active:scale-[0.985] sm:px-4 sm:py-2 sm:text-[14px] md:hover:-translate-y-px"
                  :class="
                    activeFilter === filter.key
                      ? '-translate-y-px bg-white text-[#1F2330] shadow-[0_1px_3px_rgba(31,35,48,0.09)] ring-1 ring-[#D8E2F5]'
                      : 'text-[#4A5162] md:hover:bg-white md:hover:text-[#1F2330] md:hover:shadow-[0_2px_8px_rgba(31,35,48,0.08)]'
                  "
                  @click="activeFilter = filter.key as ChatType | 'all'"
                >
                  {{ filter.label }}
                  <span
                    v-if="filter.count > 0"
                    class="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] leading-none font-semibold"
                    :class="
                      activeFilter === filter.key
                        ? 'bg-[#E8EEFD] text-[#2D3D66]'
                        : 'bg-white text-[#5D6984] md:group-hover:bg-white md:group-hover:text-[#334155]'
                    "
                    :title="String(filter.count)"
                  >
                    <span
                      class="inline-block origin-center leading-none"
                      :style="getFilterCountStyle(filter.count)"
                    >
                      {{ filter.count }}
                    </span>
                  </span>
                </button>
              </div>
            </div>

            <div
              v-show="showFilterLeftFade"
              class="pointer-events-none absolute inset-y-1.5 left-1.5 z-0 w-6 rounded-l-xl bg-gradient-to-r from-[#F8FAFE]/95 to-transparent sm:hidden"
            />
            <div
              v-show="showFilterRightFade"
              class="pointer-events-none absolute inset-y-1.5 right-1.5 z-0 w-6 rounded-r-xl bg-gradient-to-l from-[#F8FAFE]/95 to-transparent sm:hidden"
            />
          </div>
        </div>
      </div>

      <div
        class="chat-list-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain pt-3 pb-4 md:px-2 md:pt-4 md:pb-5"
      >
        <div
          v-if="filteredChats.length > 0"
          class="space-y-3 md:rounded-2xl md:bg-[#F7FAFF] md:p-4 md:ring-1 md:ring-[#E6ECF6]"
        >
          <pages-chat-list-card
            v-for="chat in filteredChats"
            :key="chat.id"
            :chat="chat"
            :is-active="chat.id === currentChatIdFromRoute"
            :avatar-color-index="avatarColorIndexMap[chat.id]"
            @click="selectChat(chat.id)"
          />
        </div>

        <pages-chat-empty-state
          v-else
          :title="emptyStateContent.title"
          :description="emptyStateContent.description"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

  import { useChatWebSocket, useRoute, useRouter } from '#imports';
  import type { ChatType } from '~/stores/chat';
  import { parseApiDateTime, toApiDateTimeLocal } from '~/utils/dateTime';
  import { formatUserSearchName } from '~/utils/formatUserName';

  definePageMeta({ layout: 'chat', pageTransition: false });

  const router = useRouter();
  const route = useRoute();
  const chatStore = useChatStore();
  const auth = useAuthStore();
  const config = useRuntimeConfig();
  const { updateDialogList, isConnected } = useChatWebSocket();

  const supportUserId = Number((config.public as { supportUserId: string }).supportUserId);
  const searchQuery = ref('');
  const activeFilter = ref<ChatType | 'all'>('all');
  const filtersScrollRef = ref<HTMLElement | null>(null);
  const showFilterLeftFade = ref(false);
  const showFilterRightFade = ref(false);

  const isStudentLikeRole = computed<boolean>(
    () => auth.role === 'student' || auth.role === 'pre_student',
  );
  const hasSupportDialog = computed<boolean>(() =>
    chatStore.chats.some(chat => chat.type === 'support'),
  );
  const hasSupportFallback = computed<boolean>(
    () => isStudentLikeRole.value && !hasSupportDialog.value,
  );

  const AVATAR_COLOR_COUNT = 16;

  function updateFilterScrollMask() {
    const element = filtersScrollRef.value;
    if (!element) return;

    const maxScrollLeft = element.scrollWidth - element.clientWidth;
    showFilterLeftFade.value = element.scrollLeft > 2;
    showFilterRightFade.value = maxScrollLeft - element.scrollLeft > 2;
  }

  async function centerActiveFilter() {
    await nextTick();
    const element = filtersScrollRef.value;
    if (!element) return;

    const target = element.querySelector<HTMLElement>(`[data-filter-key="${activeFilter.value}"]`);
    if (!target) return;

    target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    requestAnimationFrame(() => {
      updateFilterScrollMask();
    });
  }

  const filters = computed(() => {
    const counts = chatStore.getChatCounts();

    const allCount = hasSupportFallback.value ? counts.all + 1 : counts.all;
    const supportCount = hasSupportFallback.value ? counts.support + 1 : counts.support;

    return [
      { key: 'all', label: 'Все', count: allCount },
      { key: 'support', label: 'Поддержка', count: supportCount },
      { key: 'teacher', label: 'Преподаватели', count: counts.teacher },
    ];
  });

  function getFilterCountStyle(count: number): Record<string, string> {
    const len = String(count).length;
    if (len <= 2) return { fontSize: '10px' };
    if (len === 3) return { fontSize: '8px', letterSpacing: '-0.2px', transform: 'scaleX(0.9)' };
    if (len === 4) return { fontSize: '7px', letterSpacing: '-0.35px', transform: 'scaleX(0.82)' };

    return { fontSize: '6px', letterSpacing: '-0.4px', transform: 'scaleX(0.72)' };
  }

  const filteredChats = computed(() => {
    let result = chatStore.getFilteredChats(activeFilter.value);

    // Для student/pre_student добавляем fallback-плитку поддержки только в релевантных фильтрах
    if (
      hasSupportFallback.value &&
      (activeFilter.value === 'all' || activeFilter.value === 'support')
    ) {
      const supportPlaceholder: import('~/stores/chat').Chat = {
        id: 'support',
        type: 'support',
        user: {
          id: supportUserId,
          name: 'Техническая поддержка',
          avatar: undefined,
        },
        lastMessage: {
          id: 'support-placeholder-last',
          chatId: 'support',
          senderId: supportUserId,
          text: 'Напишите нам, если нужна помощь',
          timestamp: toApiDateTimeLocal(new Date()),
          status: 'read',
        },
        unreadCount: 0,
        createdAt: toApiDateTimeLocal(new Date()),
      };

      result = [...result, supportPlaceholder];
    }

    if (searchQuery.value.trim()) {
      const query = searchQuery.value.toLowerCase();
      result = result.filter(
        chat =>
          formatUserSearchName(chat.user).includes(query) ||
          chat.lastMessage.text.toLowerCase().includes(query),
      );
    }

    const sorted = [...result].sort((a, b) => {
      const aDate = parseApiDateTime(a.lastMessage.timestamp);
      const bDate = parseApiDateTime(b.lastMessage.timestamp);

      const aTime = aDate ? aDate.getTime() : 0;
      const bTime = bDate ? bDate.getTime() : 0;

      return bTime - aTime;
    });

    return sorted;
  });

  const avatarColorIndexMap = computed<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    let previousIndex: number | null = null;

    filteredChats.value.forEach(chat => {
      if (chat.user.avatar) return;

      const seed = hashAvatarSeed(chat.user.name ?? '');
      const nextIndex = getAvatarColorIndex(seed, AVATAR_COLOR_COUNT, previousIndex);
      map[chat.id] = nextIndex;
      previousIndex = nextIndex;
    });

    return map;
  });

  function hashAvatarSeed(value: string): number {
    const cleaned = value.trim();
    if (!cleaned) return 0;

    let hash = 0;
    for (let i = 0; i < cleaned.length; i += 1) {
      hash = (hash * 31 + cleaned.charCodeAt(i)) % 2147483647;
    }
    return Math.abs(hash);
  }

  function getAvatarColorIndex(
    seed: number,
    colorCount: number,
    previousIndex?: number | null,
  ): number {
    if (colorCount <= 0) return 0;
    const safeSeed = Number.isFinite(seed) ? Math.abs(seed) : 0;
    const baseIndex = safeSeed % colorCount;

    if (previousIndex === undefined || previousIndex === null) return baseIndex;

    const normalizedPrev = Math.abs(previousIndex) % colorCount;
    if (baseIndex !== normalizedPrev) return baseIndex;

    return (baseIndex + 1) % colorCount;
  }

  const activeFilterLabel = computed(() => {
    const map: Record<ChatType | 'all', string> = {
      all: 'Все',
      support: 'Поддержка',
      teacher: 'Преподаватели',
    };

    return map[activeFilter.value];
  });

  const currentChatIdFromRoute = computed<string | null>(() => {
    const id = route.params.id;
    if (typeof id !== 'string') return null;
    return id;
  });

  const emptyStateContent = computed(() => {
    const query = searchQuery.value.trim();
    if (query) {
      return {
        title: 'Ничего не найдено',
        description: `По запросу «${query}» чаты не найдены`,
      };
    }

    if (activeFilter.value !== 'all') {
      return {
        title: `В разделе «${activeFilterLabel.value}» пока пусто`,
        description: 'Переключите фильтр или начните новый диалог',
      };
    }

    return {
      title: 'Чатов пока нет',
      description: 'Как только появятся диалоги, они отобразятся здесь',
    };
  });

  function selectChat(chatId: string) {
    // Плитка техподдержки открывает спец-страницу /chats/support
    if (chatId === 'support') {
      router.push('/chats/support');
      return;
    }
    router.push(`/chats/${chatId}`);
  }

  watch(activeFilter, () => {
    centerActiveFilter();
  });

  onMounted(() => {
    nextTick(() => {
      updateFilterScrollMask();
    });
    window.addEventListener('resize', updateFilterScrollMask);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('resize', updateFilterScrollMask);
  });
  // Запрашиваем список диалогов при подключении Socket.IO
  watch(
    () => isConnected.value,
    connected => {
      if (connected) {
        updateDialogList();
      }
    },
    { immediate: true },
  );
</script>

<style scoped>
  .chat-list-scroll {
    scrollbar-width: thin;
    scrollbar-color: rgba(123, 132, 153, 0.18) transparent;
  }

  .chat-list-scroll::-webkit-scrollbar {
    width: 7px;
  }

  .chat-list-scroll::-webkit-scrollbar-track {
    background: transparent;
  }

  .chat-list-scroll::-webkit-scrollbar-thumb {
    border-radius: 9999px;
    background: rgba(123, 132, 153, 0.18);
    border: 2px solid transparent;
    background-clip: padding-box;
    transition: background-color 160ms ease;
  }

  .chat-list-scroll::-webkit-scrollbar-thumb:hover {
    background: rgba(123, 132, 153, 0.36);
    background-clip: padding-box;
  }

  @media (max-width: 767px) {
    .chat-list-scroll {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }

    .chat-list-scroll::-webkit-scrollbar {
      width: 0;
      height: 0;
      display: none;
    }
  }
</style>

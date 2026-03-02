/**
 * @file stores/chat.ts
 * @description
 * Pinia store для управления состоянием чатов.
 *
 * Задачи:
 * - Хранение списка чатов и сообщений
 * - Управление активным чатом
 * - Оптимистичные обновления при отправке сообщений
 * - Поддержка WebSocket для реального времени
 *
 * Безопасность:
 * - Данные только авторизованного пользователя
 */

import { defineStore } from 'pinia';

import { useChatApi } from '#imports';
import { parseApiDateTime, toApiDateTimeLocal } from '~/utils/dateTime';

export type ChatType = 'support' | 'teacher';

export interface User {
  id: number;
  name: string;
  avatar?: string;
  lastSeen?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: number;
  text: string;
  timestamp: string;
  status: 'sending' | 'delivered' | 'read' | 'failed';
  attachments?: Array<{
    name: string;
    url: string;
    type: string;
  }>;
}

export interface Chat {
  id: string;
  type: ChatType;
  user: User;
  lastMessage: Message;
  unreadCount: number;
  createdAt: string;
}

type UnreadBadgeState = 'idle' | 'loading' | 'ready' | 'error';

// TODO: Remove mock data when backend is ready
const mockChats: Chat[] = [
  {
    id: '1',
    type: 'support',
    user: {
      id: 100,
      name: 'Служба поддержки',
      avatar: undefined,
      lastSeen: 'сейчас',
    },
    lastMessage: {
      id: 'm1',
      chatId: '1',
      senderId: 100,
      text: 'Здравствуйте! Чем могу помочь?',
      timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      status: 'read',
    },
    unreadCount: 1,
    createdAt: new Date('2025-01-15T10:00:00Z').toISOString(),
  },
  {
    id: '2',
    type: 'teacher',
    user: {
      id: 200,
      name: 'Анна Петрова',
      avatar: undefined,
      lastSeen: '2 часа назад',
    },
    lastMessage: {
      id: 'm2',
      chatId: '2',
      senderId: 0,
      text: 'Спасибо за домашнее задание!',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      status: 'read',
    },
    unreadCount: 0,
    createdAt: new Date('2025-01-10T14:00:00Z').toISOString(),
  },
  {
    id: '3',
    type: 'teacher',
    user: {
      id: 201,
      name: 'Иван Сидоров',
      avatar: undefined,
      lastSeen: 'сейчас',
    },
    lastMessage: {
      id: 'm3',
      chatId: '3',
      senderId: 201,
      text: 'Давайте запланируем урок на завтра в 15:00',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      status: 'read',
    },
    unreadCount: 2,
    createdAt: new Date('2025-01-12T09:00:00Z').toISOString(),
  },
];

// TODO: Remove mock messages when backend is ready
const mockMessages: Record<string, Message[]> = {
  '1': [
    {
      id: 'm1',
      chatId: '1',
      senderId: 100,
      text: 'Здравствуйте! Добро пожаловать в службу поддержки.',
      timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      status: 'read',
    },
    {
      id: 'm2',
      chatId: '1',
      senderId: 100,
      text: 'Чем могу помочь вам сегодня?',
      timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      status: 'read',
    },
  ],
  '2': [
    {
      id: 'm3',
      chatId: '2',
      senderId: 0,
      text: 'Здравствуйте, Анна! Отправил домашнее задание',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      status: 'read',
    },
    {
      id: 'm4',
      chatId: '2',
      senderId: 200,
      text: 'Спасибо! Проверю его до вечера',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      status: 'read',
    },
  ],
  '3': [
    {
      id: 'm5',
      chatId: '3',
      senderId: 201,
      text: 'Привет! Как у тебя успехи с грамматикой?',
      timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      status: 'read',
    },
    {
      id: 'm6',
      chatId: '3',
      senderId: 0,
      text: 'Всё получается, спасибо за помощь!',
      timestamp: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
      status: 'read',
    },
    {
      id: 'm7',
      chatId: '3',
      senderId: 201,
      text: 'Отлично! Давайте запланируем урок на завтра в 15:00',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      status: 'read',
    },
  ],
};

export const useChatStore = defineStore('chat', {
  state: () => ({
    chats: [] as Chat[],
    messages: {} as Record<string, Message[]>,
    activeChatId: null as string | null,
    isLoading: false,
    error: null as string | null,
    unreadBadgeState: 'idle' as UnreadBadgeState,
    unreadContextKey: null as string | null,
    unreadRequestSeq: 0,
  }),

  getters: {
    activeChat: (state): Chat | null => {
      if (!state.activeChatId) return null;
      return state.chats.find(c => c.id === state.activeChatId) || null;
    },

    activeMessages: (state): Message[] => {
      if (!state.activeChatId) return [];
      return state.messages[state.activeChatId] || [];
    },

    totalUnread: (state): number => {
      return state.chats.reduce((sum, chat) => sum + chat.unreadCount, 0);
    },

    filteredChats: (state): Chat[] => {
      return state.chats.sort(
        (a, b) =>
          (parseApiDateTime(b.lastMessage.timestamp)?.getTime() ?? 0) -
          (parseApiDateTime(a.lastMessage.timestamp)?.getTime() ?? 0),
      );
    },
  },

  actions: {
    resetSessionState() {
      this.chats = [];
      this.messages = {};
      this.activeChatId = null;
      this.isLoading = false;
      this.error = null;
      this.unreadBadgeState = 'idle';
      this.unreadContextKey = null;
      this.unreadRequestSeq += 1;
    },

    setChats(chats: Chat[]) {
      this.chats = chats;
      this.unreadBadgeState = 'ready';
    },

    handleAuthContextChange(nextContextKey: string | null) {
      if (!nextContextKey) {
        this.resetSessionState();
        return;
      }

      const isSameContext = this.unreadContextKey === nextContextKey;
      if (
        isSameContext &&
        (this.unreadBadgeState === 'loading' || this.unreadBadgeState === 'ready')
      ) {
        return;
      }

      const requestSeq = this.unreadRequestSeq + 1;
      this.unreadRequestSeq = requestSeq;
      this.unreadContextKey = nextContextKey;
      this.unreadBadgeState = 'loading';
      this.error = null;

      // Сразу очищаем старые данные, чтобы в сайдбаре не мигало значение от прошлого профиля.
      this.chats = [];
      this.messages = {};
      this.activeChatId = null;

      // Если новые данные чатов не приехали (например, пользователь не на /chats),
      // убираем loader, но не показываем устаревший счетчик.
      globalThis.setTimeout(() => {
        if (this.unreadRequestSeq !== requestSeq) return;
        if (this.unreadContextKey !== nextContextKey) return;
        if (this.unreadBadgeState !== 'loading') return;

        this.unreadBadgeState = 'idle';
      }, 1500);
    },

    getChatCounts() {
      // Используем только реальные данные из store, без fallback на моки
      return {
        all: this.chats.length,
        support: this.chats.filter(c => c.type === 'support').length,
        teacher: this.chats.filter(c => c.type === 'teacher').length,
      };
    },

    getFilteredChats(filter: ChatType | 'all') {
      // Используем только реальные данные из store, без fallback на моки
      if (filter === 'all') return this.chats;
      return this.chats.filter(chat => chat.type === filter);
    },

    async fetchChats() {
      const api = useChatApi();
      this.isLoading = true;
      this.error = null;
      try {
        const response = await api.getChats();
        if (response.length === 0) {
          this.setChats(mockChats);
        } else {
          this.setChats(response);
        }
      } catch (e) {
        this.error = e instanceof Error ? e.message : 'Не удалось загрузить чаты';
        this.setChats(mockChats);
      } finally {
        this.isLoading = false;
      }
    },

    async fetchMessages(chatId: string) {
      const api = useChatApi();
      this.isLoading = true;
      this.error = null;
      try {
        const response = await api.getMessages(chatId);
        this.messages[chatId] = response;
      } catch (e) {
        this.error = e instanceof Error ? e.message : 'Не удалось загрузить сообщения';
        this.messages[chatId] = mockMessages[chatId] || [];
      } finally {
        this.isLoading = false;
      }
    },

    async sendMessage(chatId: string, text: string) {
      const auth = useAuthStore();
      const tempId = `temp-${Date.now()}`;
      const tempMessage: Message = {
        id: tempId,
        chatId,
        senderId: auth.user?.id ?? 0,
        text,
        timestamp: toApiDateTimeLocal(new Date()),
        status: 'sending',
      };

      // Оптимистичное обновление UI
      this.messages[chatId] = [...(this.messages[chatId] || []), tempMessage];
      this.updateLastMessage(chatId, tempMessage);

      // Отправка через Socket.IO будет обработана в composable
      // Сообщение будет заменено реальным когда придет событие newMessage от сервера
      // (composable проверяет дубликаты по id)
    },

    updateLastMessage(chatId: string, message: Message) {
      const chatIndex = this.chats.findIndex(c => c.id === chatId);
      if (chatIndex !== -1) {
        const updatedChats = [...this.chats];
        updatedChats[chatIndex] = {
          ...updatedChats[chatIndex],
          lastMessage: message,
        };
        this.chats = updatedChats;
      }
    },

    markAsRead(chatId: string) {
      const chatIndex = this.chats.findIndex(c => c.id === chatId);
      if (chatIndex !== -1) {
        const updatedChats = [...this.chats];
        updatedChats[chatIndex] = {
          ...updatedChats[chatIndex],
          unreadCount: 0,
        };
        this.chats = updatedChats;
      }
    },

    setActiveChat(chatId: string | null) {
      this.activeChatId = chatId;
    },

    addNewMessage(message: Message) {
      const { chatId } = message;
      this.messages[chatId] = [...(this.messages[chatId] || []), message];
      this.updateLastMessage(chatId, message);

      const chatIndex = this.chats.findIndex(c => c.id === chatId);
      if (chatIndex !== -1) {
        const updatedChats = [...this.chats];
        updatedChats[chatIndex] = {
          ...updatedChats[chatIndex],
          unreadCount: updatedChats[chatIndex].unreadCount + 1,
        };
        this.chats = updatedChats;
      }
    },

    updateMessageStatus(chatId: string, messageId: string, status: 'delivered' | 'read') {
      if (this.messages[chatId]) {
        this.messages[chatId] = this.messages[chatId].map(m =>
          m.id === messageId ? { ...m, status } : m,
        );
      }
    },
  },
  persist: true,
});

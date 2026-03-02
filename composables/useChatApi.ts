/**
 * @file composables/useChatApi.ts
 * @description
 * Composable для работы с API чатов.
 *
 * Задачи:
 * - Выполняет HTTP запросы к API чатов
 * - Обрабатывает ошибки запросов
 * - Предоставляет типизированные функции для всех операций чата
 *
 * Безопасность:
 * - Использует авторизацию через токен (хранится в auth store)
 * - Обрабатывает ошибки сервера
 */

import { ref } from 'vue';

import { useAxios } from '#imports';
import type { Chat, Message } from '~/stores/chat';

export function useChatApi() {
  const { makeRequestAxios } = useAxios();
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  async function getChats(): Promise<Chat[]> {
    const result = await makeRequestAxios('GET', 'chats');
    if (result.error) throw new Error(result.error);
    return result.data as Chat[];
  }

  async function getChat(chatId: string): Promise<Chat> {
    const result = await makeRequestAxios('GET', `chats/${chatId}`);
    if (result.error) throw new Error(result.error);
    return result.data as Chat;
  }

  async function getMessages(chatId: string, page = 1, limit = 50): Promise<Message[]> {
    const result = await makeRequestAxios('GET', `chats/${chatId}/messages`, { page, limit });
    if (result.error) throw new Error(result.error);
    return result.data as Message[];
  }

  async function sendMessage(
    chatId: string,
    payload: { text: string; attachments?: Array<{ name: string; url: string }> },
  ): Promise<Message> {
    const result = await makeRequestAxios('POST', `chats/${chatId}/messages`, payload);
    if (result.error) throw new Error(result.error);
    return result.data as Message;
  }

  async function markAsRead(chatId: string): Promise<void> {
    const result = await makeRequestAxios('POST', `chats/${chatId}/read`);
    if (result.error) throw new Error(result.error);
  }

  async function createSupportChat(subject?: string): Promise<Chat> {
    const result = await makeRequestAxios('POST', 'chats/support', { subject });
    if (result.error) throw new Error(result.error);
    return result.data as Chat;
  }

  return {
    isLoading,
    error,
    getChats,
    getChat,
    getMessages,
    sendMessage,
    markAsRead,
    createSupportChat,
  };
}

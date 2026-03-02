/**
 * @file composables/useChatWebSocket.ts
 * @description
 * Composable для Socket.IO соединения с чатом.
 *
 * Задачи:
 * - Устанавливает Socket.IO соединение
 * - Подключается только при нахождении на странице /chats
 * - Отключается при уходе со страницы /chats
 * - Подписывается на события чата
 * - Обновляет store при получении новых сообщений
 * - Обрабатывает переподключение
 */

import { io, type Socket } from 'socket.io-client';
import { computed, onUnmounted, ref, unref, watch } from 'vue';

import { parseApiDateTime, toApiDateTimeLocal } from '~/utils/dateTime';
import { formatUserDisplayName } from '~/utils/formatUserName';

// Типы данных от бекенда
interface BackendMessage {
  messageId: number;
  fullName: string;
  senderId: number;
  content: string;
  created_at: string;
  isRead: boolean;
}

interface BackendNewMessage {
  id: number;
  dialogId: number;
  senderId: number;
  content: string;
  createdAt: Date | string;
}

interface BackendDialog {
  dialogId: number;
  type: string;
  unReadCount: number;
  lastMessage: string | null;
  lastMessageAt: string | null;
  fullName: string | null;
  participantId: number | null;
}

interface MessageCreatedData {
  dialogId: number;
  isNewDialog: boolean;
}

type UseChatWebSocketOptions = {
  persistent?: boolean | Readonly<import('vue').Ref<boolean>>;
};

let socketInstance: Socket | null = null;
let isConnecting = false;
let onNewMessageCallbacks: Array<(data: BackendNewMessage) => void> = [];
let onMessageCreatedCallbacks: Array<(data: MessageCreatedData) => void> = [];
let activeConnectionDemandCount = 0;

export function useChatWebSocket(options: UseChatWebSocketOptions = {}) {
  const chatStore = useChatStore();
  const auth = useAuthStore();
  const route = useRoute();
  const config = useRuntimeConfig();

  const isConnected = ref(false);
  const socket = ref<Socket | null>(null);
  const hasConnectionError = ref(false);

  // Проверка, находимся ли мы на странице чатов
  const isOnChatsPage = computed(() => {
    return route.path.startsWith('/chats');
  });

  const isPersistentConnection = computed<boolean>(() => {
    return Boolean(unref(options.persistent ?? false));
  });

  const hasConnectionDemand = computed<boolean>(() => {
    return isOnChatsPage.value || isPersistentConnection.value;
  });

  let thisInstanceHasDemand = false;

  function setConnectionDemand(next: boolean): void {
    if (next === thisInstanceHasDemand) return;

    thisInstanceHasDemand = next;
    activeConnectionDemandCount += next ? 1 : -1;
    if (activeConnectionDemandCount < 0) activeConnectionDemandCount = 0;

    if (activeConnectionDemandCount > 0) {
      if (auth.token) connect();
      return;
    }

    disconnect();
  }

  // URL для подключения
  const socketUrl = computed(() => {
    return (config.public as { apiServerUrl: string }).apiServerUrl;
  });

  function normalizeApiTimestamp(input: string | Date | null | undefined): string {
    if (!input) return toApiDateTimeLocal(new Date());

    if (input instanceof Date) {
      return Number.isNaN(input.getTime())
        ? toApiDateTimeLocal(new Date())
        : toApiDateTimeLocal(input);
    }

    const parsed = parseApiDateTime(input);
    if (parsed) return toApiDateTimeLocal(parsed);

    const fallback = new Date(input);
    return Number.isNaN(fallback.getTime())
      ? toApiDateTimeLocal(new Date())
      : toApiDateTimeLocal(fallback);
  }

  /**
   * Преобразование сообщения из формата бекенда в формат фронтенда
   */
  function mapBackendMessageToFrontend(
    backendMsg: BackendMessage,
    dialogId: number,
  ): import('~/stores/chat').Message {
    return {
      id: String(backendMsg.messageId),
      chatId: String(dialogId),
      senderId: backendMsg.senderId,
      text: backendMsg.content,
      timestamp: normalizeApiTimestamp(backendMsg.created_at),
      status: backendMsg.isRead ? 'read' : 'delivered',
    };
  }

  /**
   * Преобразование нового сообщения из формата бекенда в формат фронтенда
   */
  function mapBackendNewMessageToFrontend(
    backendMsg: BackendNewMessage,
  ): import('~/stores/chat').Message {
    const createdAt = normalizeApiTimestamp(backendMsg.createdAt);

    return {
      id: String(backendMsg.id),
      chatId: String(backendMsg.dialogId),
      senderId: backendMsg.senderId,
      text: backendMsg.content,
      timestamp: createdAt,
      status: 'delivered',
    };
  }

  /**
   * Преобразование диалога из формата бекенда в формат фронтенда
   */
  function mapBackendDialogToFrontend(backendDialog: BackendDialog): import('~/stores/chat').Chat {
    const chatId = String(backendDialog.dialogId);

    const config = useRuntimeConfig();
    const supportName = (config.public as { supportChatName: string }).supportChatName;
    const isSupport = backendDialog.fullName?.trim() === supportName;

    const chatType: import('~/stores/chat').ChatType = isSupport ? 'support' : 'teacher';

    // Создаем последнее сообщение
    const lastMessage: import('~/stores/chat').Message = {
      id: `last-${chatId}`,
      chatId,
      senderId: 0, // Неизвестно из данных бекенда
      text: backendDialog.lastMessage || '',
      timestamp: normalizeApiTimestamp(backendDialog.lastMessageAt),
      status: 'read',
    };

    return {
      id: chatId,
      type: chatType,
      user: {
        id: backendDialog.participantId ?? 0,
        name: formatUserDisplayName({ full_name: backendDialog.fullName }, 'Без имени'),
        avatar: undefined,
      },
      lastMessage,
      unreadCount: backendDialog.unReadCount,
      createdAt: normalizeApiTimestamp(backendDialog.lastMessageAt),
    };
  }

  /**
   * Подключение к Socket.IO
   */
  function connect() {
    if (socketInstance && socketInstance.connected) {
      socket.value = socketInstance;
      isConnected.value = true;
      return;
    }

    if (isConnecting) return;
    if (!auth.token) return;

    isConnecting = true;

    try {
      socketInstance = io(socketUrl.value, {
        auth: {
          token: auth.token,
        },
        transports: ['websocket'],
        autoConnect: true,
      });

      socket.value = socketInstance;
      isConnected.value = false;
      hasConnectionError.value = false;

      // Обработчики событий подключения
      socketInstance.on('connect', () => {
        isConnected.value = true;
        isConnecting = false;
        hasConnectionError.value = false;

        // Запрашиваем список диалогов при подключении
        socketInstance?.emit('updateDialogList');
      });

      socketInstance.on('disconnect', reason => {
        isConnected.value = false;

        if (reason === 'io client disconnect') {
          hasConnectionError.value = false;
          return;
        }

        hasConnectionError.value = true;
        // eslint-disable-next-line no-console
        console.warn('[chat-socket] disconnected:', reason);
      });

      socketInstance.on('connect_error', error => {
        isConnecting = false;
        isConnected.value = false;
        hasConnectionError.value = true;
        // eslint-disable-next-line no-console
        console.warn('[chat-socket] connect_error:', error);
      });

      socketInstance.on('dialogHistory', (messages: BackendMessage[]) => {
        if (chatStore.activeChatId) {
          const dialogId = Number(chatStore.activeChatId);
          const frontendMessages = messages.map(msg => mapBackendMessageToFrontend(msg, dialogId));
          chatStore.messages[chatStore.activeChatId] = frontendMessages;
          updateDialogList();
        }
      });

      // Обработчик нового сообщения
      socketInstance.on('newMessage', (message: BackendNewMessage) => {
        onNewMessageCallbacks.forEach(callback => {
          callback(message);
        });
        const frontendMessage = mapBackendNewMessageToFrontend(message);
        const chatId = String(message.dialogId);

        const existingMessages = chatStore.messages[chatId] || [];

        const messageExists = existingMessages.some(m => m.id === frontendMessage.id);

        if (!messageExists) {
          let filteredMessages = existingMessages;
          if (message.senderId === auth.user?.id) {
            filteredMessages = existingMessages.filter(m => {
              if (m.id.startsWith('temp-')) {
                const isSameSender = m.senderId === message.senderId;
                const isSameText = m.text === message.content;
                return !(isSameSender && isSameText);
              }
              return true;
            });
          }

          chatStore.messages[chatId] = [...filteredMessages, frontendMessage];
        } else {
          chatStore.messages[chatId] = existingMessages.map(m =>
            m.id === frontendMessage.id ? frontendMessage : m,
          );
        }

        chatStore.updateLastMessage(chatId, frontendMessage);

        if (message.senderId !== auth.user?.id) {
          updateDialogList();
        }
      });

      socketInstance.on('messageCreated', (data: MessageCreatedData) => {
        onMessageCreatedCallbacks.forEach(callback => {
          callback(data);
        });

        const chatId = String(data.dialogId);
        const existingMessages = chatStore.messages[chatId] || [];
        chatStore.messages[chatId] = existingMessages.map(m => {
          if (m.status === 'sending' && m.senderId === auth.user?.id) {
            return { ...m, status: 'delivered' };
          }
          return m;
        });

        socketInstance?.emit('updateDialogList');
      });

      socketInstance.on('chatList', (dialogs: BackendDialog[]) => {
        const frontendChats = dialogs.map(mapBackendDialogToFrontend);
        chatStore.setChats(frontendChats);
      });

      socketInstance.on('messagesRead', (data: { messageId: number }) => {
        if (chatStore.activeChatId) {
          chatStore.updateMessageStatus(chatStore.activeChatId, String(data.messageId), 'read');
          updateDialogList();
        }
      });

      // Обработчик уведомления о новом сообщении в диалогах
      socketInstance.on('newMessageInDialogs', () => {
        // Обновляем список диалогов
        socketInstance?.emit('updateDialogList');
      });
    } catch {
      isConnecting = false;
      isConnected.value = false;
    }
  }

  /**
   * Отключение от Socket.IO
   */
  function disconnect() {
    if (socketInstance) {
      socketInstance.disconnect();
      socketInstance = null;
      socket.value = null;
      isConnected.value = false;
      isConnecting = false;
      hasConnectionError.value = false;
    }
  }

  /**
   * Получить историю диалога
   */
  function getDialog(dialogId: number) {
    if (socketInstance && socketInstance.connected) {
      socketInstance.emit('getDialog', { dialogId });
    }
  }

  /**
   * Отправить сообщение
   */
  function sendMessage(dialogId: number, content: string) {
    if (socketInstance && socketInstance.connected) {
      socketInstance.emit('createMessage', { dialogId, content });
    }
  }

  /**
   * Отправить сообщение пользователю (создаст новый диалог, если его ещё нет)
   */
  function sendMessageToParticipant(participantId: number, content: string) {
    if (socketInstance && socketInstance.connected) {
      socketInstance.emit('createMessage', { participantId, content });
    }
  }

  /**
   * Отметить сообщение как прочитанное
   */
  function markAsRead(messageId: number, dialogId: number) {
    if (socketInstance && socketInstance.connected) {
      socketInstance.emit('markAsRead', { messageId, dialogId });
    }
  }

  /**
   * Обновить список диалогов
   */
  function updateDialogList() {
    if (socketInstance && socketInstance.connected) {
      socketInstance.emit('updateDialogList');
    }
  }

  // Управление подключением на основе общего спроса (страница /chats и/или persistent-потребитель).
  watch(
    hasConnectionDemand,
    demand => {
      setConnectionDemand(demand);
    },
    { immediate: true },
  );

  // Отслеживание токена для переподключения при активном спросе на socket.
  watch(
    () => auth.token,
    newToken => {
      if (activeConnectionDemandCount <= 0) {
        if (!newToken) disconnect();
        return;
      }

      if (newToken) {
        disconnect();
        connect();
      } else {
        disconnect();
      }
    },
  );

  // Очистка при размонтировании компонента
  onUnmounted(() => {
    setConnectionDemand(false);
  });

  return {
    isConnected: computed(() => isConnected.value),
    hasConnectionError: computed(() => hasConnectionError.value),
    socket: computed(() => socket.value),
    getDialog,
    sendMessage,
    sendMessageToParticipant,
    markAsRead,
    updateDialogList,
    connect,
    disconnect,
    onNewMessage: (callback: (data: BackendNewMessage) => void) => {
      onNewMessageCallbacks.push(callback);
      return () => {
        onNewMessageCallbacks = onNewMessageCallbacks.filter(cb => cb !== callback);
      };
    },
    onMessageCreated: (callback: (data: MessageCreatedData) => void) => {
      onMessageCreatedCallbacks.push(callback);
      return () => {
        onMessageCreatedCallbacks = onMessageCreatedCallbacks.filter(cb => cb !== callback);
      };
    },
  };
}

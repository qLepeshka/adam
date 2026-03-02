/**
 * @file composables/useTextbookWebSocket.ts
 * @description
 * Composable для Socket.IO соединения с синхронизацией учебников.
 *
 * Задачи:
 * - Устанавливает Socket.IO соединение для синхронизации учебников
 * - Подключается к комнате учебника при нажатии кнопки
 * - Отправляет события скролла и синхронизирует у всех подключенных
 * - Отправляет события выбора ответов и синхронизирует у всех подключенных
 * - Принимает события скролла от других пользователей
 * - Принимает события выбора ответов от других пользователей
 */

import { io, type Socket } from 'socket.io-client';
import { computed, onUnmounted, ref, watch } from 'vue';

interface TextbookScrollData {
  userId: number;
  scrollTop: number;
  chapterId?: string;
}

interface TextbookAnswerData {
  userId: number;
  exerciseId: string;
  answer: unknown;
}

let socketInstance: Socket | null = null;
let isConnecting = false;
let onScrollCallbacks: Array<(data: TextbookScrollData) => void> = [];
let onAnswerCallbacks: Array<(data: TextbookAnswerData) => void> = [];
let activeConnectionDemandCount = 0;

export function useTextbookWebSocket() {
  const auth = useAuthStore();
  const config = useRuntimeConfig();

  const isConnected = ref(false);
  const socket = ref<Socket | null>(null);
  const hasConnectionError = ref(false);
  const currentRoomId = ref<string | null>(null);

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

  const socketUrl = computed(() => {
    return (config.public as { apiServerUrl: string }).apiServerUrl;
  });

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

      socketInstance.on('connect', () => {
        isConnected.value = true;
        isConnecting = false;
        hasConnectionError.value = false;

        if (currentRoomId.value) {
          socketInstance?.emit('joinTextbookRoom', { roomId: currentRoomId.value });
        }
      });

      socketInstance.on('disconnect', reason => {
        isConnected.value = false;

        if (reason === 'io client disconnect') {
          hasConnectionError.value = false;
          return;
        }

        hasConnectionError.value = true;
      });

      socketInstance.on('connect_error', _error => {
        isConnecting = false;
        isConnected.value = false;
        hasConnectionError.value = true;
      });

      socketInstance.on('textbookScroll', (data: TextbookScrollData) => {
        onScrollCallbacks.forEach(callback => {
          callback(data);
        });
      });

      socketInstance.on('textbookAnswer', (data: TextbookAnswerData) => {
        onAnswerCallbacks.forEach(callback => {
          callback(data);
        });
      });
    } catch {
      isConnecting = false;
      isConnected.value = false;
    }
  }

  function disconnect() {
    if (socketInstance) {
      if (currentRoomId.value) {
        socketInstance.emit('leaveTextbookRoom', { roomId: currentRoomId.value });
      }
      socketInstance.disconnect();
      socketInstance = null;
      socket.value = null;
      isConnected.value = false;
      isConnecting = false;
      hasConnectionError.value = false;
      currentRoomId.value = null;
    }
  }

  function joinRoom(roomId: string): void {
    currentRoomId.value = roomId;
    if (socketInstance?.connected) {
      socketInstance.emit('joinTextbookRoom', { roomId });
    }
  }

  function leaveRoom(): void {
    if (currentRoomId.value && socketInstance?.connected) {
      socketInstance.emit('leaveTextbookRoom', { roomId: currentRoomId.value });
    }
    currentRoomId.value = null;
  }

  function sendScroll(scrollTop: number, chapterId?: string): void {
    if (!currentRoomId.value || !socketInstance?.connected) return;
    socketInstance.emit('textbookScroll', { roomId: currentRoomId.value, scrollTop, chapterId });
  }

  function sendAnswer(exerciseId: string, answer: unknown): void {
    if (!currentRoomId.value || !socketInstance?.connected) return;
    socketInstance.emit('textbookAnswer', { roomId: currentRoomId.value, exerciseId, answer });
  }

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

  onUnmounted(() => {
    setConnectionDemand(false);
  });

  return {
    isConnected: computed(() => isConnected.value),
    hasConnectionError: computed(() => hasConnectionError.value),
    currentRoomId: computed(() => currentRoomId.value),
    socket: computed(() => socket.value),
    connect: () => {
      setConnectionDemand(true);
    },
    disconnect: () => {
      setConnectionDemand(false);
    },
    joinRoom,
    leaveRoom,
    sendScroll,
    sendAnswer,
    onScroll: (callback: (data: TextbookScrollData) => void) => {
      onScrollCallbacks.push(callback);
      return () => {
        onScrollCallbacks = onScrollCallbacks.filter(cb => cb !== callback);
      };
    },
    onAnswer: (callback: (data: TextbookAnswerData) => void) => {
      onAnswerCallbacks.push(callback);
      return () => {
        onAnswerCallbacks = onAnswerCallbacks.filter(cb => cb !== callback);
      };
    },
  };
}

export type { TextbookAnswerData, TextbookScrollData };

<template>
  <div class="flex h-full min-h-0 w-full flex-col overflow-hidden">
    <pages-chat-conversation
      v-if="chat"
      :chat="chat"
      :messages="messages"
      :current-user="currentUser"
      :on-back="handleBack"
      @send-message="handleSendMessage"
    />

    <div
      v-else
      class="flex h-full min-h-0 items-center justify-center bg-white md:rounded-3xl md:border md:border-[#E6EAF2]"
    >
      <p class="text-[14px] text-[#8B93A7]">Чат не найден</p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, onUnmounted, watch } from 'vue';

  import { useChatWebSocket } from '#imports';
  import { toApiDateTimeLocal } from '~/utils/dateTime';

  definePageMeta({ layout: 'chat', pageTransition: false });

  const route = useRoute();
  const router = useRouter();
  const chatStore = useChatStore();
  const auth = useAuthStore();
  const {
    getDialog,
    sendMessage: socketSendMessage,
    sendMessageToParticipant,
    markAsRead,
    isConnected,
    onMessageCreated,
  } = useChatWebSocket();

  const chatId = computed(() => route.params.id as string);
  const isSupportPlaceholder = computed(() => chatId.value === 'support');

  const chat = computed(() => {
    if (isSupportPlaceholder.value) {
      // Виртуальный чат техподдержки до создания реального диалога
      return {
        id: 'support',
        type: 'support',
        user: {
          id: 21,
          name: 'Техническая поддержка',
          avatar: undefined,
        },
        lastMessage: {
          id: 'support-placeholder-last',
          chatId: 'support',
          senderId: 21,
          text: 'Напишите нам, если нужна помощь',
          timestamp: toApiDateTimeLocal(new Date()),
          status: 'read',
        },
        unreadCount: 0,
        createdAt: toApiDateTimeLocal(new Date()),
      } as import('~/stores/chat').Chat;
    }
    return chatStore.chats.find(c => c.id === chatId.value) || null;
  });

  const messages = computed(() => chatStore.messages[chatId.value] || []);
  const currentUser = computed(() => ({ id: auth.user?.id ?? 0 }));

  function handleBack() {
    router.push('/chats');
  }

  async function handleSendMessage(text: string) {
    if (!chatId.value) return;
    if (!isConnected.value) {
      return;
    }

    try {
      await chatStore.sendMessage(chatId.value, text);

      if (isSupportPlaceholder.value) {
        sendMessageToParticipant(21, text);
      } else {
        socketSendMessage(Number(chatId.value), text);
      }
    } catch {}
  }

  let isRedirecting = false;

  const unsubscribeMessageCreated = onMessageCreated(
    (data: { dialogId: number; isNewDialog: boolean }) => {
      if (isRedirecting || !isSupportPlaceholder.value) return;
      if (!data.isNewDialog) return;

      isRedirecting = true;
      router.replace(`/chats/${data.dialogId}`);
    },
  );

  onUnmounted(() => {
    unsubscribeMessageCreated();
  });

  watch(
    () => chatId.value,
    async newChatId => {
      if (newChatId) {
        chatStore.setActiveChat(newChatId);
        // Запрашиваем историю через Socket.IO
        const numericId = Number(newChatId);
        if (isConnected.value && !Number.isNaN(numericId) && !isSupportPlaceholder.value) {
          getDialog(numericId);
        }
      }
    },
    { immediate: true },
  );

  // Запрашиваем историю при подключении Socket.IO
  watch(
    () => isConnected.value,
    connected => {
      if (connected && chatId.value) {
        const numericId = Number(chatId.value);
        if (!Number.isNaN(numericId) && !isSupportPlaceholder.value) {
          getDialog(numericId);
        }
      }
    },
  );

  const readMessageIds = new Set<number>();

  function markMessagesAsRead(messageIds: number[], dialogId: number) {
    messageIds.forEach(id => {
      if (!readMessageIds.has(id)) {
        markAsRead(id, dialogId);
        readMessageIds.add(id);
      }
    });
  }

  watch(
    () => chatId.value,
    () => {
      readMessageIds.clear();
    },
  );

  watch(
    messages,
    newMessages => {
      if (!chatId.value || isSupportPlaceholder.value) return;
      const numericId = Number(chatId.value);
      if (Number.isNaN(numericId)) return;

      const unreadIds = newMessages
        .filter(msg => msg.senderId !== currentUser.value.id && msg.status !== 'read')
        .map(msg => Number(msg.id));

      markMessagesAsRead(unreadIds, numericId);
    },
    { immediate: true },
  );
</script>

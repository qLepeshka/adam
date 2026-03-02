<template>
  <div
    class="relative flex h-full min-h-0 flex-col overflow-hidden bg-[linear-gradient(180deg,#FCFDFE_0%,#F7F9FC_100%)] md:rounded-3xl md:border md:border-[#E6EAF2]"
  >
    <ChatHeader :user="chat.user" :on-back="onBack" />

    <div
      ref="messagesContainer"
      class="scrollbar-hide min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-2.5 sm:px-3.5 sm:py-3.5 md:px-5 md:py-4"
      :style="messagesContainerStyle"
      @scroll="handleMessagesScroll"
    >
      <div v-if="messages.length === 0" class="flex h-full items-center justify-center">
        <div class="text-center">
          <p class="text-[14px] text-[#8B93A7]">Начните диалог с {{ chatDisplayName }}</p>
        </div>
      </div>

      <div v-else class="space-y-3 sm:space-y-4 md:space-y-5">
        <div v-for="group in groupedMessages" :key="group.date">
          <div class="mb-3 flex items-center justify-center sm:mb-4">
            <span
              class="rounded-full border border-[#DDE4F1] bg-[#F8FAFD] px-2.5 py-0.5 text-[11px] font-medium text-[#7B8499]"
            >
              {{ group.date }}
            </span>
          </div>

          <transition-group name="msg" tag="div">
            <ui-chat-message-bubble
              v-for="message in group.messages"
              :key="message.id"
              :message="message"
              :is-own="message.senderId === currentUser.id"
              :position-in-group="message.positionInGroup"
            />
          </transition-group>
        </div>
      </div>
    </div>

    <button
      v-if="showScrollToBottomButton"
      type="button"
      class="absolute right-3 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE4F2]/80 bg-white/65 text-[#1F2330] shadow-[0_10px_28px_rgba(31,35,48,0.16)] backdrop-blur-sm transition hover:bg-white/75"
      :style="scrollToBottomButtonStyle"
      @click="scrollToBottomByButton"
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M7 10l5 5 5-5"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>

      <span
        v-if="unreadBelowCount > 0"
        class="bg-primary absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] leading-none text-white"
      >
        {{ unreadLabel }}
      </span>
    </button>

    <div
      ref="composerContainer"
      class="shrink-0 border-t border-[#E6EAF2] bg-white px-2 pt-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] sm:px-4 sm:pt-3 sm:pb-[calc(env(safe-area-inset-bottom)+0.75rem)] md:p-4"
      :style="composerStyle"
    >
      <ui-chat-input-area :loading="isSending" @send="handleSendMessage" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useMediaQuery } from '@vueuse/core';
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

  import ChatHeader from './ChatHeader.vue';
  import type { Chat, Message } from './ChatListCard.vue';

  import { parseApiDateTime } from '~/utils/dateTime';
  import { formatUserDisplayName } from '~/utils/formatUserName';

  interface Props {
    chat: Chat;
    messages: Message[];
    currentUser: { id: number };
    onBack?: () => void;
  }

  interface Emits {
    (e: 'sendMessage', text: string): void;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();

  const messagesContainer = ref<HTMLElement | null>(null);
  const composerContainer = ref<HTMLElement | null>(null);
  const isSending = ref(false);
  const chatDisplayName = computed(() => formatUserDisplayName(props.chat.user, 'Без имени'));
  const unreadBelowCount = ref(0);
  const composerHeight = ref(0);
  const keyboardOffset = ref(0);
  const isMobile = useMediaQuery('(max-width: 767px)');
  const AUTO_SCROLL_THRESHOLD = 80;
  const shouldAutoScroll = ref(true);

  const unreadLabel = computed(() =>
    unreadBelowCount.value > 99 ? '99+' : unreadBelowCount.value,
  );
  const showScrollToBottomButton = computed(
    () => !shouldAutoScroll.value || unreadBelowCount.value > 0,
  );
  const composerStyle = computed(() => {
    if (!isMobile.value || keyboardOffset.value <= 0) return undefined;
    return {
      transform: `translateY(-${keyboardOffset.value}px)`,
      transition: 'transform 180ms ease',
    };
  });
  const messagesContainerStyle = computed(() => {
    if (!isMobile.value || keyboardOffset.value <= 0) return undefined;
    return {
      paddingBottom: `${keyboardOffset.value + 12}px`,
    };
  });
  const scrollToBottomButtonStyle = computed(() => {
    const marginFromComposer = 12;
    const totalBottomOffset = composerHeight.value + keyboardOffset.value + marginFromComposer;
    return {
      bottom: `${Math.max(totalBottomOffset, 24)}px`,
    };
  });

  let resizeObserver: ResizeObserver | null = null;

  function updateComposerHeight() {
    const composer = composerContainer.value;
    if (!composer) return;

    const rect = composer.getBoundingClientRect();
    composerHeight.value = Math.max(0, Math.round(rect.height));
  }

  function updateKeyboardOffset() {
    if (!isMobile.value || !window.visualViewport) {
      keyboardOffset.value = 0;
      return;
    }

    const viewportHeight = window.innerHeight;
    const visibleBottom = window.visualViewport.height + window.visualViewport.offsetTop;
    keyboardOffset.value = Math.max(0, Math.round(viewportHeight - visibleBottom));
  }

  function handleMessagesScroll() {
    const container = messagesContainer.value;
    if (!container) return;

    const distanceToBottom = container.scrollHeight - container.scrollTop - container.clientHeight;

    shouldAutoScroll.value = distanceToBottom <= AUTO_SCROLL_THRESHOLD;

    if (shouldAutoScroll.value) unreadBelowCount.value = 0;
  }

  async function scrollToBottomByButton() {
    shouldAutoScroll.value = true;
    unreadBelowCount.value = 0;
    await scrollToBottom(true, true);
  }

  async function scrollToBottom(force: boolean = false, smooth: boolean = false) {
    await nextTick();

    const container = messagesContainer.value;
    if (!container) return;
    if (!force && !shouldAutoScroll.value) return;

    if (smooth) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
      return;
    }

    container.scrollTop = container.scrollHeight;
  }

  onMounted(() => {
    shouldAutoScroll.value = true;
    scrollToBottom(true);

    updateComposerHeight();

    if (window.ResizeObserver) {
      resizeObserver = new ResizeObserver(() => {
        updateComposerHeight();
      });
      if (composerContainer.value) resizeObserver.observe(composerContainer.value);
    }

    updateKeyboardOffset();
    window.visualViewport?.addEventListener('resize', updateKeyboardOffset);
    window.visualViewport?.addEventListener('scroll', updateKeyboardOffset);
    window.addEventListener('resize', updateKeyboardOffset);
    window.addEventListener('orientationchange', updateComposerHeight);
  });

  onBeforeUnmount(() => {
    if (resizeObserver) resizeObserver.disconnect();

    window.visualViewport?.removeEventListener('resize', updateKeyboardOffset);
    window.visualViewport?.removeEventListener('scroll', updateKeyboardOffset);
    window.removeEventListener('resize', updateKeyboardOffset);
    window.removeEventListener('orientationchange', updateComposerHeight);
  });

  watch(isMobile, () => {
    updateKeyboardOffset();
    updateComposerHeight();
  });

  watch(
    () => props.chat?.id,
    () => {
      shouldAutoScroll.value = true;
      unreadBelowCount.value = 0;
      scrollToBottom(true);
    },
    { immediate: true },
  );

  watch(
    () => props.messages.length,
    (newLength, oldLength = 0) => {
      if (newLength <= oldLength) return;

      const appended = props.messages.slice(oldLength, newLength);
      const incomingCount = appended.filter(msg => msg.senderId !== props.currentUser.id).length;

      if (shouldAutoScroll.value) {
        unreadBelowCount.value = 0;
        scrollToBottom();
        return;
      }

      if (incomingCount > 0) unreadBelowCount.value += incomingCount;
    },
  );

  function handleSendMessage(text: string) {
    isSending.value = true;
    emit('sendMessage', text);
  }

  watch(
    () => props.messages,
    messages => {
      const hasSendingMessage = messages.some(m => m.status === 'sending');
      isSending.value = hasSendingMessage;
    },
    { deep: true },
  );

  const groupedMessages = computed(() => {
    const groups: Array<{
      date: string;
      messages: Array<Message & { positionInGroup: 'single' | 'first' | 'middle' | 'last' }>;
    }> = [];
    if (props.messages.length === 0) return groups;

    let currentDate = '';
    let currentGroup: Message[] = [];

    function toTimestamp(value: string): number | null {
      const parsed = parseApiDateTime(value);
      if (parsed) return parsed.getTime();

      const fallback = new Date(value);
      if (Number.isNaN(fallback.getTime())) return null;
      return fallback.getTime();
    }

    function isSameBubbleGroup(prev?: Message, next?: Message): boolean {
      if (!prev || !next) return false;
      if (prev.senderId !== next.senderId) return false;

      const prevTs = toTimestamp(prev.timestamp);
      const nextTs = toTimestamp(next.timestamp);
      if (prevTs === null || nextTs === null) return true;

      const GROUP_BREAK_MS = 5 * 60 * 1000;
      return Math.abs(nextTs - prevTs) <= GROUP_BREAK_MS;
    }

    function withPositions(messages: Message[]) {
      return messages.map((msg, index) => {
        const prev = messages[index - 1];
        const next = messages[index + 1];
        const hasPrev = isSameBubbleGroup(prev, msg);
        const hasNext = isSameBubbleGroup(msg, next);

        let positionInGroup: 'single' | 'first' | 'middle' | 'last' = 'single';

        if (hasPrev && hasNext) positionInGroup = 'middle';
        else if (hasPrev) positionInGroup = 'last';
        else if (hasNext) positionInGroup = 'first';

        return { ...msg, positionInGroup };
      });
    }

    props.messages.forEach(message => {
      const parsedDate = parseApiDateTime(message.timestamp) ?? new Date(message.timestamp);
      if (Number.isNaN(parsedDate.getTime())) return;

      const messageDate = parsedDate.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      if (messageDate !== currentDate) {
        if (currentGroup.length > 0) {
          groups.push({ date: currentDate, messages: withPositions(currentGroup) });
        }
        currentDate = messageDate;
        currentGroup = [message];
      } else {
        currentGroup.push(message);
      }
    });

    if (currentGroup.length > 0) {
      groups.push({ date: currentDate, messages: withPositions(currentGroup) });
    }

    return groups;
  });
</script>

<style scoped>
  .msg-enter-active {
    transition:
      opacity 180ms ease,
      transform 220ms ease;
  }

  .msg-enter-from {
    opacity: 0;
    transform: translateY(6px) scale(0.985);
  }
</style>

<template>
  <div
    class="flex min-w-0 cursor-pointer items-center gap-3 rounded-2xl border border-[#E6EAF2] bg-white p-3 shadow-[0_2px_8px_rgba(31,35,48,0.04)] transition-[background-color,box-shadow,border-color] duration-200 sm:gap-4 sm:p-4 md:hover:border-[#D7DCEE] md:hover:bg-[#FAFBFD] md:hover:shadow-[0_10px_24px_rgba(31,35,48,0.08)]"
    :class="isActive ? 'border-[#CCD7F5] bg-[#F2F6FF]' : ''"
    @click="emit('click')"
  >
    <div class="relative shrink-0">
      <ui-app-avatar
        :src="chat.user.avatar"
        :name="displayName"
        :size="48"
        :color-index="avatarColorIndex"
      />
    </div>

    <div class="min-w-0 flex-1">
      <div class="flex items-center justify-between gap-2">
        <h3 class="truncate text-[16px] font-semibold text-[#211C37] sm:text-[18px]">
          {{ displayName }}
        </h3>
        <span class="shrink-0 text-[11px] leading-none text-[#8F98AD] sm:text-[12px]">
          {{ formattedTime }}
        </span>
      </div>

      <div class="flex items-center justify-between gap-2">
        <p class="truncate text-[13px] leading-[1.35] text-[#7E879B] sm:text-[14px]">
          {{ chat.lastMessage.text }}
        </p>
        <div
          v-if="chat.unreadCount > 0"
          class="bg-primary inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] leading-none font-semibold text-white"
        >
          {{ unreadCountLabel }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  import { parseApiDateTime } from '~/utils/dateTime';
  import { formatUserDisplayName } from '~/utils/formatUserName';

  export type ChatType = 'support' | 'teacher' | 'student';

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
  }

  export interface Chat {
    id: string;
    type: ChatType;
    user: User;
    lastMessage: Message;
    unreadCount: number;
    createdAt: string;
  }

  interface Props {
    chat: Chat;
    isActive?: boolean;
    avatarColorIndex?: number;
  }

  interface Emits {
    (e: 'click'): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    isActive: false,
  });

  const emit = defineEmits<Emits>();

  const displayName = computed(() => formatUserDisplayName(props.chat.user, 'Без имени'));
  const unreadCountLabel = computed(() =>
    props.chat.unreadCount > 99 ? '99+' : props.chat.unreadCount,
  );

  const formattedTime = computed(() => {
    const date = parseApiDateTime(props.chat.lastMessage.timestamp);
    if (!date) return '';

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Сейчас';
    if (diffMins < 60) return `${diffMins} мин`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} ч`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} д`;

    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  });
</script>

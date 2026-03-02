<template>
  <div
    class="sticky top-0 z-20 border-b border-[#DFE6F2] bg-white/95 px-3 py-2.5 backdrop-blur supports-[backdrop-filter]:bg-white/90 sm:px-4 sm:py-3 md:px-6"
  >
    <div class="flex items-center gap-2.5 sm:gap-3">
      <button
        v-if="onBack"
        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E4E9F3] bg-white text-[#1F2330]/75 transition hover:bg-[#F4F7FC] hover:text-[#1F2330] sm:h-10 sm:w-10"
        aria-label="Назад"
        @click="onBack"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M15 18l-6-6 6-6"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>

      <div class="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        <ui-app-avatar :src="user.avatar" :name="displayName" :size="38" />
        <div class="min-w-0">
          <h2
            class="truncate text-[16px] font-semibold text-[#211C37] sm:text-[18px] md:text-[20px]"
          >
            {{ displayName }}
          </h2>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  import type { User } from './ChatListCard.vue';

  import { formatUserDisplayName } from '~/utils/formatUserName';

  interface Props {
    user: User;
    onBack?: () => void;
  }

  const props = defineProps<Props>();

  const displayName = computed(() => formatUserDisplayName(props.user, 'Без имени'));
</script>

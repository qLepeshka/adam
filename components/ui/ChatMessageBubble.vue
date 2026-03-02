<!--<template>-->
<!--  <div-->
<!--    class="flex"-->
<!--    :class="[isOwn ? 'justify-end' : 'justify-start', messageRowSpacingClass]"-->
<!--    :data-group-position="positionInGroup"-->
<!--  >-->
<!--    <div-->
<!--      class="chat-bubble relative max-w-[90%] px-[13px] pt-[8px] pb-[6px] shadow-[0_4px_14px_rgba(31,35,48,0.07)] sm:max-w-[84%] sm:px-[14px] sm:pt-[9px] sm:pb-[7px] md:max-w-[78%] xl:max-w-[74%]"-->
<!--      :class="[-->
<!--        bubbleColorClass,-->
<!--        bubbleGeometryClass,-->
<!--        shouldShowTail ? 'chat-bubble&#45;&#45;tail' : '',-->
<!--        isOwn ? 'chat-bubble&#45;&#45;own' : 'chat-bubble&#45;&#45;incoming',-->
<!--      ]"-->
<!--      :data-own="isOwn ? '1' : '0'"-->
<!--      :data-group-position="positionInGroup"-->
<!--    >-->
<!--      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-1 gap-y-0.5">-->
<!--        <p-->
<!--          class="col-start-1 row-start-1 min-w-0 text-[16px] leading-[1.31] break-words [word-break:break-word] whitespace-pre-wrap"-->
<!--          :class="isOwn ? 'text-white' : 'text-[#211C37]'"-->
<!--        >-->
<!--          {{ message.text }}-->
<!--        </p>-->

<!--        <div-->
<!--          class="col-start-2 row-start-1 inline-flex items-center gap-0.5 self-end pl-1 whitespace-nowrap"-->
<!--        >-->
<!--          <span-->
<!--            class="text-[11px] leading-none"-->
<!--            :class="isOwn ? 'text-white/60' : 'text-[#9AA3B7]'"-->
<!--          >-->
<!--            {{ formattedTime }}-->
<!--          </span>-->

<!--          <span v-if="message.status && isOwn" class="inline-flex h-[13px] w-[14px] items-center">-->
<!--            <svg-->
<!--              v-if="message.status === 'sending'"-->
<!--              width="13"-->
<!--              height="13"-->
<!--              viewBox="0 0 24 24"-->
<!--              class="animate-spin text-white/60"-->
<!--              fill="none"-->
<!--              aria-hidden="true"-->
<!--            >-->
<!--              <circle-->
<!--                cx="12"-->
<!--                cy="12"-->
<!--                r="10"-->
<!--                stroke="currentColor"-->
<!--                stroke-width="2"-->
<!--                opacity="0.25"-->
<!--              />-->
<!--              <path d="M4 12a8 8 0 018-8" stroke="currentColor" stroke-width="2" fill="none" />-->
<!--            </svg>-->

<!--            <svg-->
<!--              v-else-if="message.status === 'failed'"-->
<!--              width="13"-->
<!--              height="13"-->
<!--              viewBox="0 0 24 24"-->
<!--              class="text-rose-200/90"-->
<!--              fill="none"-->
<!--              aria-hidden="true"-->
<!--            >-->
<!--              <path-->
<!--                d="M18 6L6 18M6 6l12 12"-->
<!--                stroke="currentColor"-->
<!--                stroke-width="2"-->
<!--                stroke-linecap="round"-->
<!--              />-->
<!--            </svg>-->

<!--            <svg-->
<!--              v-else-if="message.status === 'delivered'"-->
<!--              width="13"-->
<!--              height="13"-->
<!--              viewBox="0 0 24 24"-->
<!--              class="text-white/60"-->
<!--              aria-hidden="true"-->
<!--            >-->
<!--              <path-->
<!--                d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"-->
<!--                fill="currentColor"-->
<!--              />-->
<!--            </svg>-->

<!--            <span-->
<!--              v-else-if="message.status === 'read'"-->
<!--              class="inline-flex items-center"-->
<!--              aria-hidden="true"-->
<!--            >-->
<!--              <svg width="13" height="13" viewBox="0 0 24 24" class="text-cyan-200/90">-->
<!--                <path-->
<!--                  d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"-->
<!--                  fill="currentColor"-->
<!--                />-->
<!--              </svg>-->
<!--              <svg width="13" height="13" viewBox="0 0 24 24" class="-ml-[8px] text-cyan-200/90">-->
<!--                <path-->
<!--                  d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"-->
<!--                  fill="currentColor"-->
<!--                />-->
<!--              </svg>-->
<!--            </span>-->
<!--          </span>-->
<!--        </div>-->
<!--      </div>-->
<!--    </div>-->
<!--  </div>-->
<!--</template>-->

<!--<script setup lang="ts">-->
<!--  import { computed } from 'vue';-->
<!--  import { formatTimeHHmm, parseApiDateTime } from '~/utils/dateTime';-->

<!--  interface Message {-->
<!--    id: string;-->
<!--    chatId: string;-->
<!--    senderId: number;-->
<!--    text: string;-->
<!--    timestamp: string;-->
<!--    status: 'sending' | 'delivered' | 'read' | 'failed';-->
<!--  }-->

<!--  interface Props {-->
<!--    message: Message;-->
<!--    isOwn: boolean;-->
<!--    positionInGroup?: 'single' | 'first' | 'middle' | 'last';-->
<!--  }-->

<!--  const props = withDefaults(defineProps<Props>(), {-->
<!--    positionInGroup: 'single',-->
<!--  });-->

<!--  const shouldShowTail = computed<boolean>(() => {-->
<!--    return props.positionInGroup === 'single' || props.positionInGroup === 'last';-->
<!--  });-->

<!--  const messageRowSpacingClass = computed<string>(() => {-->
<!--    if (props.positionInGroup === 'middle' || props.positionInGroup === 'last') return 'mt-[4px]';-->
<!--    return 'mt-[10px] sm:mt-[11px]';-->
<!--  });-->

<!--  const bubbleColorClass = computed<string>(() => {-->
<!--    return props.isOwn-->
<!--      ? 'bg-[linear-gradient(145deg,#5C59F5_0%,#4845CC_100%)]'-->
<!--      : 'border border-[#E1E7F2] bg-white/95';-->
<!--  });-->

<!--  const bubbleGeometryClass = computed<string>(() => {-->
<!--    const own = props.isOwn;-->
<!--    const pos = props.positionInGroup;-->

<!--    if (own) {-->
<!--      if (pos === 'middle') return 'tg-own-middle';-->
<!--      if (pos === 'first') return 'tg-own-first';-->
<!--      if (pos === 'last') return 'tg-own-last';-->
<!--      return 'tg-own-single';-->
<!--    }-->

<!--    if (pos === 'middle') return 'tg-in-middle';-->
<!--    if (pos === 'first') return 'tg-in-first';-->
<!--    if (pos === 'last') return 'tg-in-last';-->
<!--    return 'tg-in-single';-->
<!--  });-->

<!--  const formattedTime = computed(() => {-->
<!--    const parsed = parseApiDateTime(props.message.timestamp);-->
<!--    if (parsed) return formatTimeHHmm(parsed);-->

<!--    const fallback = new Date(props.message.timestamp);-->
<!--    if (Number.isNaN(fallback.getTime())) return '&#45;&#45;:&#45;&#45;';-->
<!--    return formatTimeHHmm(fallback);-->
<!--  });-->
<!--</script>-->

<!--<style scoped>-->
<!--  /* &#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;-->
<!-- * Bubble radii (telegram-like)-->
<!-- * &#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45; */-->
<!--  .chat-bubble {-->
<!--    &#45;&#45;incoming-border: #e1e7f2;-->

<!--    /* base radii */-->
<!--    &#45;&#45;tg-tl: 20px;-->
<!--    &#45;&#45;tg-tr: 20px;-->
<!--    &#45;&#45;tg-br: 20px;-->
<!--    &#45;&#45;tg-bl: 20px;-->

<!--    /* tail metrics */-->
<!--    &#45;&#45;tail-w: 14px;-->
<!--    &#45;&#45;tail-h: 18px;-->
<!--    &#45;&#45;tail-bottom: 1px; /* helps avoid 1px seam */-->
<!--    &#45;&#45;tail-offset: 7px;-->

<!--    border-radius: var(&#45;&#45;tg-tl) var(&#45;&#45;tg-tr) var(&#45;&#45;tg-br) var(&#45;&#45;tg-bl);-->
<!--    overflow: visible; /* important: tail must not clip */-->
<!--  }-->

<!--  /* OWN: right side "cut" */-->
<!--  .tg-own-single,-->
<!--  .tg-own-first,-->
<!--  .tg-own-last,-->
<!--  .tg-own-middle {-->
<!--    &#45;&#45;tg-tr: 8px;-->
<!--  }-->
<!--  .tg-own-first,-->
<!--  .tg-own-middle {-->
<!--    &#45;&#45;tg-br: 8px;-->
<!--    &#45;&#45;tg-bl: 14px;-->
<!--  }-->
<!--  .tg-own-middle,-->
<!--  .tg-own-last {-->
<!--    &#45;&#45;tg-tl: 14px;-->
<!--  }-->

<!--  /* INCOMING: left side "cut" */-->
<!--  .tg-in-single,-->
<!--  .tg-in-first,-->
<!--  .tg-in-last,-->
<!--  .tg-in-middle {-->
<!--    &#45;&#45;tg-tl: 8px;-->
<!--  }-->
<!--  .tg-in-first,-->
<!--  .tg-in-middle {-->
<!--    &#45;&#45;tg-bl: 8px;-->
<!--    &#45;&#45;tg-br: 14px;-->
<!--  }-->
<!--  .tg-in-middle,-->
<!--  .tg-in-last {-->
<!--    &#45;&#45;tg-tr: 14px;-->
<!--  }-->

<!--  /* &#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;-->
<!-- * Tail-->
<!-- * - ::after = fill (inherits bubble background incl. gradient)-->
<!-- * - ::before = border only for incoming bubbles (under the fill)-->
<!-- * &#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45;&#45; */-->
<!--  .chat-bubble&#45;&#45;tail::before,-->
<!--  .chat-bubble&#45;&#45;tail::after {-->
<!--    content: '';-->
<!--    position: absolute;-->
<!--    bottom: calc(var(&#45;&#45;tail-bottom) * -1);-->
<!--    width: var(&#45;&#45;tail-w);-->
<!--    height: var(&#45;&#45;tail-h);-->
<!--    pointer-events: none;-->
<!--  }-->

<!--  /* Fill tail: MUST match bubble background (works for gradients too) */-->
<!--  .chat-bubble&#45;&#45;tail::after {-->
<!--    background: inherit; /* inherits bg incl. gradient */-->
<!--    z-index: 2;-->

<!--    -webkit-mask-repeat: no-repeat;-->
<!--    mask-repeat: no-repeat;-->
<!--    -webkit-mask-size: 100% 100%;-->
<!--    mask-size: 100% 100%;-->
<!--  }-->

<!--  /* Right tail shape (OWN) */-->
<!--  .chat-bubble&#45;&#45;own.chat-bubble&#45;&#45;tail::after {-->
<!--    right: calc(var(&#45;&#45;tail-offset) * -1);-->

<!--    /* Telegram-like curved tail (right) */-->
<!--    -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 18'%3E%3Cpath d='M14 18H6.8c-2.2 0-4-1.8-4-4V7.5C2.8 4.2 1.7 2 0 0c3.4 0.3 6.4 2.1 8.4 4.9C10.4 7.6 11 10.8 11 14v4Z' fill='black'/%3E%3C/svg%3E");-->
<!--    mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 18'%3E%3Cpath d='M14 18H6.8c-2.2 0-4-1.8-4-4V7.5C2.8 4.2 1.7 2 0 0c3.4 0.3 6.4 2.1 8.4 4.9C10.4 7.6 11 10.8 11 14v4Z' fill='black'/%3E%3C/svg%3E");-->
<!--  }-->

<!--  /* Left tail shape (INCOMING) — mirrored */-->
<!--  .chat-bubble&#45;&#45;incoming.chat-bubble&#45;&#45;tail::after {-->
<!--    left: calc(var(&#45;&#45;tail-offset) * -1);-->
<!--    transform: scaleX(-1);-->

<!--    -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 18'%3E%3Cpath d='M14 18H6.8c-2.2 0-4-1.8-4-4V7.5C2.8 4.2 1.7 2 0 0c3.4 0.3 6.4 2.1 8.4 4.9C10.4 7.6 11 10.8 11 14v4Z' fill='black'/%3E%3C/svg%3E");-->
<!--    mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 18'%3E%3Cpath d='M14 18H6.8c-2.2 0-4-1.8-4-4V7.5C2.8 4.2 1.7 2 0 0c3.4 0.3 6.4 2.1 8.4 4.9C10.4 7.6 11 10.8 11 14v4Z' fill='black'/%3E%3C/svg%3E");-->
<!--  }-->

<!--  /* Incoming border tail (under fill) */-->
<!--  .chat-bubble&#45;&#45;incoming.chat-bubble&#45;&#45;tail::before {-->
<!--    left: calc((var(&#45;&#45;tail-offset) + 1px) * -1);-->
<!--    transform: scaleX(-1);-->
<!--    background: var(&#45;&#45;incoming-border);-->
<!--    z-index: 1;-->

<!--    -webkit-mask-repeat: no-repeat;-->
<!--    mask-repeat: no-repeat;-->
<!--    -webkit-mask-size: 100% 100%;-->
<!--    mask-size: 100% 100%;-->

<!--    /* slightly bigger mask to simulate border stroke */-->
<!--    -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 18'%3E%3Cpath d='M14 18H6.3C3.4 18 1 15.6 1 12.7V7.4C1 4.1 0.4 1.8 0 0c4 0.3 7.2 2.4 9.3 5.3C11.2 8 12 11 12 14.2V18Z' fill='black'/%3E%3C/svg%3E");-->
<!--    mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 18'%3E%3Cpath d='M14 18H6.3C3.4 18 1 15.6 1 12.7V7.4C1 4.1 0.4 1.8 0 0c4 0.3 7.2 2.4 9.3 5.3C11.2 8 12 11 12 14.2V18Z' fill='black'/%3E%3C/svg%3E");-->
<!--  }-->
<!--</style>-->

<template>
  <div
    class="flex"
    :class="[isOwn ? 'justify-end' : 'justify-start', messageRowSpacingClass]"
    :data-group-position="positionInGroup"
  >
    <div
      class="chat-bubble relative max-w-[90%] px-[13px] pt-[8px] pb-[6px] shadow-[0_4px_14px_rgba(31,35,48,0.07)] sm:max-w-[84%] sm:px-[14px] sm:pt-[9px] sm:pb-[7px] md:max-w-[78%] xl:max-w-[74%]"
      :class="[
        bubbleColorClass,
        bubbleGeometryClass,
        isOwn ? 'chat-bubble--own' : 'chat-bubble--incoming',
      ]"
      :data-own="isOwn ? '1' : '0'"
      :data-group-position="positionInGroup"
    >
      <div class="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-1 gap-y-0.5">
        <p
          class="col-start-1 row-start-1 min-w-0 text-[16px] leading-[1.31] break-words [word-break:break-word] whitespace-pre-wrap"
          :class="isOwn ? 'text-white' : 'text-[#211C37]'"
        >
          {{ message.text }}
        </p>

        <div
          class="col-start-2 row-start-1 inline-flex items-center gap-0.5 self-end pl-1 whitespace-nowrap"
        >
          <span
            class="text-[11px] leading-none"
            :class="isOwn ? 'text-white/60' : 'text-[#9AA3B7]'"
          >
            {{ formattedTime }}
          </span>

          <span v-if="message.status && isOwn" class="inline-flex h-[13px] w-[14px] items-center">
            <svg
              v-if="message.status === 'sending'"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              class="animate-spin text-white/60"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="2"
                opacity="0.25"
              />
              <path d="M4 12a8 8 0 018-8" stroke="currentColor" stroke-width="2" fill="none" />
            </svg>

            <svg
              v-else-if="message.status === 'failed'"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              class="text-rose-200/90"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M18 6L6 18M6 6l12 12"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              />
            </svg>

            <svg
              v-else-if="message.status === 'delivered'"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              class="text-white/60"
              aria-hidden="true"
            >
              <path
                d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"
                fill="currentColor"
              />
            </svg>

            <span
              v-else-if="message.status === 'read'"
              class="inline-flex items-center"
              aria-hidden="true"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" class="text-cyan-200/90">
                <path
                  d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"
                  fill="currentColor"
                />
              </svg>
              <svg width="13" height="13" viewBox="0 0 24 24" class="-ml-[8px] text-cyan-200/90">
                <path
                  d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"
                  fill="currentColor"
                />
              </svg>
            </span>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  import { formatTimeHHmm, parseApiDateTime } from '~/utils/dateTime';

  interface Message {
    id: string;
    chatId: string;
    senderId: number;
    text: string;
    timestamp: string;
    status: 'sending' | 'delivered' | 'read' | 'failed';
  }

  interface Props {
    message: Message;
    isOwn: boolean;
    positionInGroup?: 'single' | 'first' | 'middle' | 'last';
  }

  const props = withDefaults(defineProps<Props>(), {
    positionInGroup: 'single',
  });

  const messageRowSpacingClass = computed<string>(() => {
    if (props.positionInGroup === 'middle' || props.positionInGroup === 'last') return 'mt-[4px]';
    return 'mt-[10px] sm:mt-[11px]';
  });

  const bubbleColorClass = computed<string>(() => {
    return props.isOwn
      ? 'bg-[linear-gradient(145deg,#5C59F5_0%,#4845CC_100%)]'
      : 'border border-[#E1E7F2] bg-white/95';
  });

  const bubbleGeometryClass = computed<string>(() => {
    const own = props.isOwn;
    const pos = props.positionInGroup;

    if (own) {
      if (pos === 'middle') return 'tg-own-middle';
      if (pos === 'first') return 'tg-own-first';
      if (pos === 'last') return 'tg-own-last';
      return 'tg-own-single';
    }

    if (pos === 'middle') return 'tg-in-middle';
    if (pos === 'first') return 'tg-in-first';
    if (pos === 'last') return 'tg-in-last';
    return 'tg-in-single';
  });

  const formattedTime = computed(() => {
    const parsed = parseApiDateTime(props.message.timestamp);
    if (parsed) return formatTimeHHmm(parsed);

    const fallback = new Date(props.message.timestamp);
    if (Number.isNaN(fallback.getTime())) return '--:--';
    return formatTimeHHmm(fallback);
  });
</script>

<style scoped>
  .chat-bubble {
    --tg-tl: 20px;
    --tg-tr: 20px;
    --tg-br: 20px;
    --tg-bl: 20px;

    border-radius: var(--tg-tl) var(--tg-tr) var(--tg-br) var(--tg-bl);
  }

  /* OWN: right side “cut” */
  .tg-own-single,
  .tg-own-first,
  .tg-own-last,
  .tg-own-middle {
    --tg-tr: 8px;
  }
  .tg-own-first,
  .tg-own-middle {
    --tg-br: 8px;
    --tg-bl: 14px;
  }
  .tg-own-middle,
  .tg-own-last {
    --tg-tl: 14px;
  }

  /* INCOMING: left side “cut” */
  .tg-in-single,
  .tg-in-first,
  .tg-in-last,
  .tg-in-middle {
    --tg-tl: 8px;
  }
  .tg-in-first,
  .tg-in-middle {
    --tg-bl: 8px;
    --tg-br: 14px;
  }
  .tg-in-middle,
  .tg-in-last {
    --tg-tr: 14px;
  }
</style>

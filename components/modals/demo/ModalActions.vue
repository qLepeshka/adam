<template>
  <modals-base-modal-base
    :show="show"
    max-width-class="max-w-[420px]"
    rounded-class="rounded-[40px]"
    container-class="overflow-hidden"
    :show-close="false"
    @cancel="emit('cancel')"
  >
    <div class="w-full bg-white">
      <div class="p-6">
        <div class="text-[28px] leading-[1.1] font-bold text-[#1A1A1A]">Пробное занятие</div>

        <div
          class="mt-5 space-y-2 text-[16px] text-[#929292] [&_.icon]:grid [&_.icon]:h-5 [&_.icon]:w-5 [&_.icon]:place-items-center [&_.icon_img]:h-[18px] [&_.icon_img]:w-[18px] [&_.row]:flex [&_.row]:items-center [&_.row]:gap-3 [&_img]:opacity-70 [&_img]:brightness-0"
        >
          <div class="row">
            <span class="icon"><img src="/icons/general/clock.svg" alt="" class="icon_img" /></span>
            <span>{{ durationMinutes }} минут</span>
          </div>

          <div class="row">
            <span class="icon">
              <img src="/icons/general/videoconference.svg" alt="" class="icon_img" />
            </span>
            <span>Веб-конференция</span>
          </div>

          <div class="text-[12px] leading-[1.4]">
            * ссылка на веб-конференцию будет сформирована после подтверждения записи
          </div>

          <div class="row">
            <span class="icon">
              <img src="/icons/general/schedule.svg" alt="" class="icon_img" />
            </span>
            <span>{{ summary }}</span>
          </div>

          <div
            v-if="restrictionText"
            class="rounded-xl bg-black/3 px-3 py-2 text-[12px] leading-[1.35] text-black/55 ring-1 ring-black/10"
          >
            {{ restrictionText }}
          </div>
        </div>

        <div class="mt-10 space-y-4">
          <ui-app-button
            preset="black"
            :disabled="actionsDisabled"
            :height="68"
            full-width
            :font-size="22"
            @click="emit('cancel-lesson')"
          >
            <template #left>
              <img
                src="/icons/general/close.svg"
                alt=""
                class="h-[30px] w-[30px] brightness-0 invert filter"
              />
            </template>
            Отменить занятие
          </ui-app-button>

          <ui-app-button
            preset="black"
            :disabled="actionsDisabled"
            :height="68"
            full-width
            :font-size="22"
            @click="emit('reschedule')"
          >
            <template #left>
              <img
                src="/icons/general/reschedule.svg"
                alt=""
                class="h-[30px] w-[30px] brightness-0 invert filter"
              />
            </template>
            Перенести занятие
          </ui-app-button>
        </div>
      </div>
    </div>
  </modals-base-modal-base>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  const props = defineProps<{
    show: boolean;
    durationMinutes: number;
    summary: string;
    isPastLesson: boolean;
    isRestrictedByRule?: boolean; //  если true — перенос/отмена запрещены (например, < 12 часов до слота)
    restrictionText?: string; // текст правила для UI
  }>();

  const emit = defineEmits<{
    (e: 'cancel' | 'cancel-lesson' | 'reschedule'): void;
  }>();

  const actionsDisabled = computed(() => props.isPastLesson || Boolean(props.isRestrictedByRule));
</script>

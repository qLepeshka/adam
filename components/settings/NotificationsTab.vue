<template>
  <div class="mt-10 max-w-[820px]">
    <div class="space-y-6">
      <div class="flex items-center gap-8">
        <ui-app-toggle v-model="noti.lessons" />
        <div class="text-[20px] font-normal text-[#232323]">Напоминания о занятиях</div>
      </div>

      <div class="flex items-center gap-8">
        <ui-app-toggle v-model="noti.features" />
        <div class="text-[20px] font-normal text-[#232323]">
          Оповещения о новых функциях платформы
        </div>
      </div>

      <div class="flex items-center gap-8">
        <ui-app-toggle v-model="noti.subEnd" />
        <div class="text-[20px] font-normal text-[#232323]">
          Напоминания об окончании действия абонемента
        </div>
      </div>

      <div class="flex items-center gap-8">
        <ui-app-toggle v-model="noti.bonuses" />
        <div class="text-[20px] font-normal text-[#232323]">Оповещения о бонусных программах</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue';

  const noti = ref({ lessons: true, features: false, subEnd: true, bonuses: false });
</script>

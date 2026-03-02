<template>
  <component
    :is="isLink ? linkTag : 'div'"
    :to="isLink ? props.to : undefined"
    class="card-interactive relative flex min-h-[140px] w-full flex-col overflow-hidden rounded-[26px] bg-[linear-gradient(144.48deg,#F4F5F7_20.83%,#D6E7F0_103.84%)] p-5 text-left ring-1 ring-black/5"
    :class="[props.maxWidthClass, isLink ? 'cursor-pointer' : '']"
    :aria-label="isLink ? 'Открыть бонусы' : undefined"
  >
    <div class="card-border" />
    <div
      class="card-glow bg-[radial-gradient(140px_140px_at_20%_10%,rgba(179,214,255,0.35),transparent_65%)]"
    />
    <div class="card-sheen bg-white/35 blur-[1px]" />

    <div class="relative flex h-full flex-col">
      <div class="flex items-center gap-3">
        <img src="/icons/general/gift.svg" alt="Бонусы" class="h-6 w-6" draggable="false" />
        <div class="text-[20px] leading-none font-bold text-[#202020]">Бонусы</div>
      </div>

      <div class="mt-2 text-[15px] leading-none text-[#7E879C]">1 балл = 1 ₽</div>

      <div class="mt-auto pt-6">
        <div class="relative h-[60px]">
          <div
            class="flex items-baseline gap-3 transition-opacity duration-200"
            :class="props.isLoading ? 'opacity-0' : 'opacity-100'"
          >
            <div class="text-[52px] leading-none font-bold text-[#202020]">
              {{ props.balanceLabel }}
            </div>
            <div class="text-[17px] font-bold text-[#202020]">баллов</div>
          </div>

          <div class="absolute inset-0" :class="props.isLoading ? 'opacity-100' : 'opacity-0'">
            <div class="relative overflow-hidden">
              <div class="h-[46px] w-[160px] rounded-[14px] bg-black/10" />
              <div class="mt-2 h-[14px] w-[72px] rounded-full bg-black/10" />
              <div class="pointer-events-none absolute inset-0">
                <div
                  class="absolute inset-0 -translate-x-full animate-[shimmer_1.2s_linear_infinite] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent)]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
  import { computed, resolveComponent } from 'vue';

  const props = withDefaults(
    defineProps<{
      balanceLabel: string;
      isLoading?: boolean;
      to?: string;
      maxWidthClass?: string;
    }>(),
    {
      to: '',
      maxWidthClass: 'max-w-[360px]',
      isLoading: false,
    },
  );

  const isLink = computed(() => Boolean(props.to));
  const linkTag = resolveComponent('NuxtLink');
</script>

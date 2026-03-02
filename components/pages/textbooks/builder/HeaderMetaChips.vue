<template>
  <div class="mt-[2px] hidden h-12 items-center gap-2 sm:flex">
    <span
      class="inline-flex items-center gap-2 rounded-full bg-black/[0.04] px-3 py-1 text-[13px] font-semibold text-[#1F2330]/70 ring-1 ring-black/5"
    >
      <Layers3 class="h-3.5 w-3.5 opacity-70" />
      <span class="text-[#1F2330]/70 tabular-nums">Всего: {{ chaptersCount }}</span>
      <span class="text-[#8B93A7]">
        {{ declOfNum(chaptersCount, ['глава', 'главы', 'глав']) }}
      </span>
    </span>

    <span
      class="inline-flex items-center gap-2 rounded-full bg-black/[0.04] px-3 py-1 text-[13px] font-semibold text-[#1F2330]/70 ring-1 ring-black/5"
    >
      <Blocks class="h-3.5 w-3.5 opacity-70" />
      <span class="text-[#1F2330]/70 tabular-nums">Всего: {{ totalBlocks }}</span>
      <span class="text-[#8B93A7]">
        {{ declOfNum(totalBlocks, ['блок', 'блока', 'блоков']) }}
      </span>
    </span>

    <span
      v-if="isDirty"
      class="inline-flex items-center gap-2 rounded-full bg-[#FFF6E8] px-3 py-1 text-[13px] font-semibold text-[#9A5B00] ring-1 ring-[#F59E0B]/20"
    >
      <span class="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
      не сохранено
    </span>
  </div>
</template>

<script setup lang="ts">
  import { Blocks, Layers3 } from 'lucide-vue-next';

  defineProps<{
    chaptersCount: number;
    totalBlocks: number;
    isDirty: boolean;
  }>();

  function declOfNum(n: number, forms: readonly [string, string, string]) {
    const abs = Math.abs(n) % 100;
    const n1 = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (n1 > 1 && n1 < 5) return forms[1];
    if (n1 === 1) return forms[0];
    return forms[2];
  }
</script>

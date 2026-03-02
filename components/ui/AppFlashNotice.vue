<template>
  <div
    :class="[
      'mt-5 rounded-[18px] border bg-white/70 p-4 text-left shadow-[0_10px_30px_rgba(0,0,0,0.06)] backdrop-blur',
      presetUi.container,
    ]"
    :role="liveRole"
    aria-live="polite"
  >
    <div class="flex items-center gap-3">
      <div
        :class="[
          'mt-[1px] grid h-9 w-9 shrink-0 place-items-center rounded-[12px] border bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(255,255,255,1))]',
          presetUi.iconWrap,
        ]"
        aria-hidden="true"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" :class="presetUi.icon">
          <path
            :d="presetUi.iconPath"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>

      <div class="min-w-0 flex-1">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="text-[13px] font-semibold text-[#1F2330]">{{ title }}</div>
            <div class="mt-1 text-[12px] leading-4 text-black/65">{{ message }}</div>
          </div>

          <button
            v-if="closable"
            type="button"
            class="self-center rounded-[12px] px-3 py-2 text-[12px] font-semibold text-black/60 ring-1 ring-black/10 transition hover:bg-black/[0.04] hover:text-black"
            @click="emit('close')"
          >
            {{ closeLabel }}
          </button>
        </div>

        <div v-if="hint" class="mt-2 text-[12px] leading-4 text-black/45">
          {{ hint }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  type NoticePreset = 'error' | 'success' | 'info' | 'warning';

  const props = withDefaults(
    defineProps<{
      preset?: NoticePreset;
      title: string;
      message: string;
      hint?: string;
      closable?: boolean;
      closeLabel?: string;
    }>(),
    {
      preset: 'info',
      hint: '',
      closable: true,
      closeLabel: 'Закрыть',
    },
  );

  const emit = defineEmits<{ (e: 'close'): void }>();

  const presetUi = computed(() => {
    if (props.preset === 'error') {
      return {
        container: 'border-red-200/70',
        iconWrap:
          'border-red-200 text-red-700 bg-[linear-gradient(180deg,rgba(254,242,242,1),rgba(255,255,255,1))]',
        icon: 'text-red-700',
        iconPath:
          'M12 9v4m0 4h.01M10.3 3.6l-8.2 14.2A2 2 0 0 0 3.8 21h16.4a2 2 0 0 0 1.7-3.2L13.7 3.6a2 2 0 0 0-3.4 0Z',
      };
    }

    if (props.preset === 'success') {
      return {
        container: 'border-emerald-200/70',
        iconWrap:
          'border-emerald-200 text-emerald-700 bg-[linear-gradient(180deg,rgba(236,253,245,1),rgba(255,255,255,1))]',
        icon: 'text-emerald-700',
        iconPath: 'M20 7 10 17l-5-5',
      };
    }

    if (props.preset === 'warning') {
      return {
        container: 'border-amber-200/80',
        iconWrap:
          'border-amber-200 text-amber-700 bg-[linear-gradient(180deg,rgba(255,251,235,1),rgba(255,255,255,1))]',
        icon: 'text-amber-700',
        iconPath:
          'M12 9v4m0 4h.01M10.3 3.6l-8.2 14.2A2 2 0 0 0 3.8 21h16.4a2 2 0 0 0 1.7-3.2L13.7 3.6a2 2 0 0 0-3.4 0Z',
      };
    }

    return {
      container: 'border-sky-200/80',
      iconWrap:
        'border-sky-200 text-sky-700 bg-[linear-gradient(180deg,rgba(240,249,255,1),rgba(255,255,255,1))]',
      icon: 'text-sky-700',
      iconPath: 'M12 16v-4m0-4h.01M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z',
    };
  });

  const liveRole = computed(() =>
    props.preset === 'error' || props.preset === 'warning' ? 'alert' : 'status',
  );
</script>

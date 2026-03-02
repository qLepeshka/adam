<template>
  <div ref="rootRef" class="relative shrink-0">
    <!-- Trigger -->
    <button
      ref="btnRef"
      type="button"
      class="group relative grid h-10 w-10 place-items-center rounded-2xl transition-all duration-150 focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.98]"
      :class="isOpen ? 'bg-black/[0.05]' : 'hover:bg-black/[0.04]'"
      :aria-pressed="isOpen"
      :title="buttonTitle"
      @click="toggle"
    >
      <span
        class="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(18px_18px_at_50%_50%,rgba(0,0,0,0.08),transparent_70%)] opacity-0 transition-opacity duration-150 group-hover:opacity-100"
      />
      <Ellipsis class="relative z-10 h-5 w-5 text-[#0F172A]/70 group-hover:text-[#0F172A]/90" />
    </button>

    <!-- Menu (teleported) -->
    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="menuRef"
        class="fixed z-[9999] w-[220px] origin-top-right"
        :style="menuStyle"
        role="menu"
      >
        <div
          class="relative overflow-hidden rounded-[18px] border border-black/10 bg-white/75 shadow-[0_18px_55px_rgba(15,23,42,0.18)] backdrop-blur-xl"
        >
          <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/70" />

          <div class="py-1.5">
            <button
              v-for="it in items"
              :key="it.key"
              type="button"
              role="menuitem"
              :disabled="it.disabled"
              class="group flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors duration-120 focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:outline-none focus-visible:ring-inset"
              :class="rowClass(it)"
              @click="onItemClick(it)"
            >
              <component
                :is="it.icon"
                v-if="it.icon"
                class="h-[18px] w-[18px] shrink-0"
                :class="iconClass(it)"
                aria-hidden="true"
              />

              <span class="min-w-0 truncate text-[14.5px] font-medium" :class="labelClass(it)">
                {{ it.label }}
              </span>

              <span
                v-if="it.hint"
                class="ml-auto shrink-0 text-[12px] tracking-wide"
                :class="hintClass(it)"
              >
                {{ it.hint }}
              </span>
            </button>
          </div>

          <div
            class="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white/40 to-transparent"
          />
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
  import { useEventListener } from '@vueuse/core';
  import { Ellipsis } from 'lucide-vue-next';
  import type { Component } from 'vue';
  import { computed, nextTick, ref } from 'vue';

  export type MenuItem = {
    key: string;
    label: string;
    danger?: boolean;
    disabled?: boolean;
    icon?: Component;
    hint?: string;
  };

  withDefaults(
    defineProps<{
      items: MenuItem[];
      buttonTitle?: string;
    }>(),
    { buttonTitle: 'Действия' },
  );

  const emit = defineEmits<{
    (e: 'select', key: string): void;
  }>();

  const rootRef = ref<HTMLElement | null>(null);
  const btnRef = ref<HTMLElement | null>(null);
  const menuRef = ref<HTMLElement | null>(null);
  const isOpen = ref(false);

  const pos = ref({ top: 0, left: 0 });

  const menuStyle = computed(() => ({
    top: `${pos.value.top}px`,
    left: `${pos.value.left}px`,
  }));

  function close(): void {
    isOpen.value = false;
  }

  async function updatePosition(): Promise<void> {
    await nextTick();
    const btn = btnRef.value;
    const menu = menuRef.value;
    if (!btn || !menu) return;

    const r = btn.getBoundingClientRect();
    const mw = menu.offsetWidth;

    // align right edge of menu with right edge of button
    let left = r.right - mw;
    const top = r.bottom - 6; // like your -mt-3

    // clamp to viewport a bit
    const pad = 8;
    left = Math.max(pad, Math.min(left, window.innerWidth - mw - pad));

    pos.value = { top, left };
  }

  async function toggle(): Promise<void> {
    isOpen.value = !isOpen.value;
    if (isOpen.value) await updatePosition();
  }

  function onItemClick(it: MenuItem): void {
    if (it.disabled) return;
    emit('select', it.key);
    close();
  }

  function rowClass(it: MenuItem): string {
    if (it.disabled) return 'cursor-not-allowed opacity-45';
    if (it.danger) return 'hover:bg-red-500/10 active:bg-red-500/15';
    return 'hover:bg-black/[0.05] active:bg-black/[0.08]';
  }

  function labelClass(it: MenuItem): string {
    if (it.disabled) return 'text-[#0F172A]/60';
    if (it.danger) return 'text-[#DC2626]';
    return 'text-[#0F172A]/90';
  }

  function iconClass(it: MenuItem): string {
    if (it.disabled) return 'text-[#0F172A]/40';
    if (it.danger) return 'text-[#DC2626]';
    return 'text-[#0F172A]/60 group-hover:text-[#0F172A]/80';
  }

  function hintClass(it: MenuItem): string {
    if (it.disabled) return 'text-[#0F172A]/30';
    return 'text-[#0F172A]/35';
  }

  // close on outside click (works with Teleport)
  useEventListener(window, 'pointerdown', (e: PointerEvent) => {
    if (!isOpen.value) return;
    const t = e.target as Node | null;
    if (!t) return;

    const btn = btnRef.value;
    const menu = menuRef.value;

    if (btn?.contains(t)) return;
    if (menu?.contains(t)) return;

    close();
  });

  useEventListener(window, 'keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  });

  // keep position on scroll/resize
  useEventListener(window, 'resize', () => {
    if (isOpen.value) updatePosition();
  });
  useEventListener(
    window,
    'scroll',
    () => {
      if (isOpen.value) updatePosition();
    },
    { passive: true },
  );
</script>

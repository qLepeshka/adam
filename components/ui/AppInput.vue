<template>
  <div class="w-full">
    <label
      v-if="label"
      class="mb-2 block font-semibold text-[#1F2330]"
      :style="{ fontSize: `${labelSizePx}px` }"
    >
      {{ label }}
    </label>

    <div class="relative" :class="[disabled ? 'opacity-60' : '', mergedContainerClass]">
      <input
        :name="name"
        :autocomplete="autocomplete"
        :value="displayValue"
        :type="resolvedType"
        :placeholder="placeholder"
        :disabled="disabled"
        :inputmode="inputMode"
        :required="required"
        class="focus:ring-primary/10 w-full appearance-none leading-normal transition-all duration-200 outline-none hover:border-[#D7DCEE] focus:ring-4 active:scale-[0.998]"
        :style="{ height: `${heightPx}px` }"
        :class="[
          hasRight ? 'pr-11' : '',
          'focus:border-primary border border-[#E6EAF2]',
          presetInputClass,
          userInputClass,
          mergedError ? 'border-[#FF4D4F] focus:border-[#FF4D4F] focus:ring-[#FF4D4F]/10' : '',
        ]"
        @input="onInput"
        @blur="onBlur"
        @keydown="onKeydown"
        @paste="onPaste"
      />

      <!-- right area -->
      <div v-if="hasRight" class="absolute top-1/2 right-3 -translate-y-1/2">
        <!-- password eye -->
        <button
          v-if="isPassword && (props.showPasswordToggle ?? true)"
          type="button"
          class="grid h-9 w-9 place-items-center rounded-[14px] bg-white/60 ring-1 ring-black/10 backdrop-blur transition hover:bg-white/80 hover:ring-black/15 active:scale-[0.98]"
          aria-label="Показать/скрыть пароль"
          @click="togglePassword"
        >
          <Transition
            enter-active-class="transition duration-150 ease-out"
            enter-from-class="opacity-0 scale-90 rotate-[-8deg]"
            enter-to-class="opacity-100 scale-100 rotate-0"
            leave-active-class="transition duration-120 ease-in"
            leave-from-class="opacity-100 scale-100 rotate-0"
            leave-to-class="opacity-0 scale-90 rotate-[8deg]"
            mode="out-in"
          >
            <Eye
              v-if="passwordVisible"
              key="open"
              :size="18"
              class="text-[#1F2330]/55"
              aria-hidden="true"
            />
            <EyeOff v-else key="closed" :size="18" class="text-[#1F2330]/55" aria-hidden="true" />
          </Transition>
        </button>

        <!-- user right slot -->
        <slot v-else name="right" />
      </div>
    </div>

    <div v-if="mergedError" class="mt-2 text-[12px] text-[#FF4D4F]">
      {{ mergedError }}
    </div>
  </div>
</template>

<script setup lang="ts">
  import { Eye, EyeOff } from 'lucide-vue-next';
  import { computed, ref, useSlots, watch } from 'vue';

  const props = defineProps<{
    label?: string;
    modelValue: string;
    placeholder?: string;
    type?: 'text' | 'email' | 'password' | 'tel';
    disabled?: boolean;
    validateOnBlur?: boolean;

    labelSize?: number;
    height?: number;
    inputClass?: string;
    containerClass?: string;

    preset?: 'default' | 'settings' | 'auth' | 'auth2';

    name?: string;
    autocomplete?: string;
    error?: string;
    required?: boolean;
    showPasswordToggle?: boolean;
  }>();

  const emit = defineEmits<{
    (e: 'update:modelValue', v: string): void;
    (e: 'validity', v: boolean): void;
  }>();

  const slots = useSlots();

  const PRESETS = {
    default: {
      labelSize: 14,
      height: 48,
      inputClass: '',
      containerClass: '',
    },
    settings: {
      labelSize: 18,
      height: 63,
      inputClass: 'px-4 text-[18px] text-[#707070] font-medium rounded-[15px] tracking-[0.02em]',
      containerClass: '',
    },
    auth: {
      labelSize: 14,
      height: 66,
      inputClass:
        'px-6 text-[20px] text-[#111111] font-light rounded-[13px] !border !border-[#111111] !placeholder:text-gray-900',
      containerClass: '',
    },
    auth2: {
      labelSize: 14,
      height: 66,

      // Сам input: мягкая “премиальная” подложка, без жесткого черного бордера
      inputClass: [
        'px-6 text-[20px] font-light tracking-[0.01em]',
        'rounded-[18px]',
        'text-[#111111] placeholder:text-black/35',

        // “карточная” подложка как у requirements
        'bg-[linear-gradient(138.33deg,#FFFFFF_23.55%,#F3F6FA_114.45%)]',

        // ring вместо жирного бордера
        'ring-1 ring-black/5',
        'border border-black/10',

        // hover/focus в том же стиле
        'hover:border-black/20 hover:ring-black/10',
        'focus:border-black/25 focus:ring-black/10',
      ].join(' '),

      containerClass: '',
    },
  } as const;

  const localError = ref('');
  const mergedError = computed(() => props.error ?? localError.value);

  const presetKey = computed(() => props.preset ?? 'default');
  const presetConfig = computed(() => PRESETS[presetKey.value]);

  const labelSizePx = computed(() => props.labelSize ?? presetConfig.value.labelSize);
  const heightPx = computed(() => props.height ?? presetConfig.value.height);

  const presetInputClass = computed(() => presetConfig.value.inputClass);
  const userInputClass = computed(() => props.inputClass ?? '');

  const mergedContainerClass = computed(() =>
    [presetConfig.value.containerClass, props.containerClass].filter(Boolean).join(' '),
  );

  const passwordVisible = ref(false);

  const isPassword = computed(() => props.type === 'password');
  const isTel = computed(() => props.type === 'tel');

  const hasRight = computed(() => isPassword.value || Boolean(slots.right));

  const resolvedType = computed(() => {
    if (!isPassword.value) return props.type ?? 'text';
    return passwordVisible.value ? 'text' : 'password';
  });

  const inputMode = computed(() => (isTel.value ? 'numeric' : undefined));

  function onlyDigits(s: string): string {
    return (s || '').replace(/\D/g, '');
  }

  function formatRuPhone(raw: string): string {
    let d = onlyDigits(raw || '');
    if (d.startsWith('8')) d = `7${d.slice(1)}`;
    if (d.startsWith('9')) d = `7${d}`;
    if (!d) return '';
    d = d.slice(0, 11);
    if (d[0] !== '7') d = `7${d.slice(0, 10)}`;
    const rest = d.slice(1);

    const p1 = rest.slice(0, 3);
    const p2 = rest.slice(3, 6);
    const p3 = rest.slice(6, 8);
    const p4 = rest.slice(8, 10);

    let out = '+7';
    if (p1) out += ` ${p1}`;
    if (p2) out += ` ${p2}`;
    if (p3) out += ` ${p3}`;
    if (p4) out += ` ${p4}`;
    return out;
  }

  const displayValue = computed(() => {
    if (!isTel.value) return props.modelValue;
    return formatRuPhone(props.modelValue);
  });

  function validatePhone(v: string): boolean {
    const d = onlyDigits(v);
    const ok = d.length === 11 && d.startsWith('7');
    localError.value = ok ? '' : 'Введите телефон в формате +7 999 999 99 99';
    emit('validity', ok);
    return ok;
  }

  function onInput(e: Event): void {
    const v = (e.target as HTMLInputElement).value;

    if (isTel.value) {
      const digits = onlyDigits(v);
      let normalized = digits;

      if (normalized.startsWith('8')) normalized = `7${normalized.slice(1)}`;
      if (normalized.startsWith('9')) normalized = `7${normalized}`;

      normalized = normalized.slice(0, 11);
      if (normalized && normalized[0] !== '7') normalized = `7${normalized.slice(0, 10)}`;

      emit('update:modelValue', normalized);

      if (props.validateOnBlur !== true) validatePhone(normalized);
      return;
    }

    emit('update:modelValue', v);
  }

  function onBlur(): void {
    if (isTel.value && props.validateOnBlur === true) {
      validatePhone(props.modelValue);
    }
  }

  function onKeydown(e: KeyboardEvent): void {
    if (!isTel.value) return;

    const allowed = new Set([
      'Backspace',
      'Delete',
      'Tab',
      'Enter',
      'Escape',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Home',
      'End',
    ]);

    if (allowed.has(e.key)) return;
    if (e.ctrlKey || e.metaKey) return;

    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
      return;
    }

    const currentDigits = onlyDigits((e.target as HTMLInputElement).value);
    const el = e.target as HTMLInputElement;
    const hasSelection = (el.selectionStart ?? 0) !== (el.selectionEnd ?? 0);
    if (currentDigits.length >= 11 && !hasSelection) {
      e.preventDefault();
    }
  }

  function onPaste(e: ClipboardEvent): void {
    if (!isTel.value) return;
    const text = e.clipboardData?.getData('text') ?? '';
    const digits = onlyDigits(text);
    e.preventDefault();

    let d = digits;
    if (d.startsWith('8')) d = `7${d.slice(1)}`;
    if (d.startsWith('9')) d = `7${d}`;
    d = d.slice(0, 11);
    if (d && d[0] !== '7') d = `7${d.slice(0, 10)}`;

    emit('update:modelValue', d);
    if (props.validateOnBlur !== true) validatePhone(d);
  }

  function togglePassword(): void {
    passwordVisible.value = !passwordVisible.value;
  }

  watch(
    () => props.type,
    () => {
      localError.value = '';
    },
  );
</script>

<style scoped>
  /* Важно: у Chrome бывает :autofill, у Safari — -webkit-autofill */
  input:-webkit-autofill,
  input:-webkit-autofill:hover,
  input:-webkit-autofill:focus,
  input:autofill,
  input:autofill:hover,
  input:autofill:focus {
    -webkit-text-fill-color: #111111;
    caret-color: #111111;

    /* 1) "фон" как у auth2:
     имитируем bg-[linear-gradient(...)] через inset-слои */
    box-shadow:
      0 0 0px 1000px #ffffff inset,
      0 0 0px 1000px rgba(243, 246, 250, 0.92) inset;

    /* 2) бордер и "ring" как у auth2 (border-black/10 + ring-black/5) */
    border: 1px solid rgba(0, 0, 0, 0.1) !important;
    /* имитация ring-1 ring-black/5 */
    outline: none;
  }

  /* 3) Отдельно добавим ring (как ring-1) через box-shadow наружу.
   Нельзя смешать удобно с 1000px inset, поэтому делаем второй слой правилом ниже. */
  input:-webkit-autofill,
  input:-webkit-autofill:hover,
  input:-webkit-autofill:focus,
  input:autofill,
  input:autofill:hover,
  input:autofill:focus {
    box-shadow:
      0 0 0px 1000px #ffffff inset,
      0 0 0px 1000px rgba(243, 246, 250, 0.92) inset,
      0 0 0 1px rgba(0, 0, 0, 0.05); /* ring-black/5 */
  }

  /* 4) Hover состояние (hover:border-black/20 + hover:ring-black/10) */
  input:-webkit-autofill:hover,
  input:autofill:hover {
    border-color: rgba(0, 0, 0, 0.2) !important;
    box-shadow:
      0 0 0px 1000px #ffffff inset,
      0 0 0px 1000px rgba(243, 246, 250, 0.92) inset,
      0 0 0 1px rgba(0, 0, 0, 0.1); /* ring-black/10 */
  }

  /* 5) Focus состояние (focus:border-black/25 + focus:ring-black/10)
   У тебя ещё есть общий focus:ring-4 — он добавит внешний “ореол”.
   Тут мы добиваем именно тонкий ring/border как у auth2. */
  input:-webkit-autofill:focus,
  input:autofill:focus {
    border-color: rgba(0, 0, 0, 0.25) !important;
    box-shadow:
      0 0 0px 1000px #ffffff inset,
      0 0 0px 1000px rgba(243, 246, 250, 0.92) inset,
      0 0 0 1px rgba(0, 0, 0, 0.1); /* ring-black/10 */
  }

  /* 6) Частый баг: Chrome держит желтизну через transition.
   Гасим его мягко, чтобы не мигало */
  input:-webkit-autofill {
    transition:
      background-color 99999s ease-out,
      color 99999s ease-out;
  }
</style>

<template>
  <div v-if="fields.length" class="space-y-3">
    <div
      v-for="f in fields"
      :key="f.key"
      class="rounded-[15px] border border-[#E6EAF2] bg-white px-4 py-3 transition hover:border-[#D7DCEE]"
      :class="isFieldDisabled(f) ? 'opacity-60' : ''"
    >
      <!-- ROW: default -->
      <div v-if="f.kind !== 'toggle_group'" class="flex items-center justify-between gap-4">
        <!-- text -->
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <div class="text-[13px] font-semibold text-[#202020]">
              {{ f.title }}
            </div>

            <!-- inline disabled hint (no layout jump) -->
            <span
              v-if="showInlineDisabledHint(f)"
              class="inline-flex items-center rounded-full bg-black/[0.04] px-2 py-0.5 text-[11px] font-semibold text-[#8B93A7] ring-1 ring-black/5"
            >
              {{ disabledReasonInline(f) }}
            </span>
          </div>

          <div v-if="f.description" class="mt-1 text-[12px] leading-[1.45] text-[#8B93A7]">
            {{ f.description }}
          </div>
        </div>

        <!-- control -->
        <div :class="['shrink-0', isFieldDisabled(f) ? 'pointer-events-none select-none' : '']">
          <!-- toggle -->
          <ui-app-toggle
            v-if="f.kind === 'toggle'"
            :model-value="getToggleValue(f)"
            preset="compact"
            @update:model-value="v => setFieldValue(f, v)"
          />

          <!-- number -->
          <div v-else-if="f.kind === 'number'" class="flex justify-end">
            <input
              type="number"
              :min="f.min ?? 0"
              :step="f.step ?? 1"
              class="settings-input settings-number"
              :disabled="isFieldDisabled(f)"
              :value="getNumberValue(f)"
              @input="
                e =>
                  setFieldValue(f, toInt((e.target as HTMLInputElement).value, getNumberValue(f)))
              "
            />
          </div>

          <!-- select -->
          <div v-else-if="f.kind === 'select'" class="relative">
            <select
              class="settings-input settings-select pr-9"
              :disabled="isFieldDisabled(f)"
              :value="getSelectValue(f)"
              @change="e => setFieldValue(f, (e.target as HTMLSelectElement).value)"
            >
              <option v-for="o in f.options" :key="o.value" :value="o.value">
                {{ o.label }}
              </option>
            </select>
            <ChevronDown
              class="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#98A2B3]"
            />
          </div>

          <!-- custom -->
          <component
            :is="f.component"
            v-else-if="f.kind === 'custom'"
            :payload="payload"
            @update:payload="emit('update:payload', $event)"
          />
        </div>
      </div>

      <!-- ROW: toggle_group (policy) — styled like обычный toggle row -->
      <div v-else class="space-y-3">
        <!-- header text -->
        <div class="min-w-0">
          <div class="text-[13px] font-semibold text-[#202020]">
            {{ f.title }}
          </div>
          <div v-if="f.description" class="mt-1 text-[12px] leading-[1.45] text-[#8B93A7]">
            {{ f.description }}
          </div>
        </div>

        <!-- list of toggles (like "shuffleOptions") -->
        <!-- previewAspect: pills -->
        <div v-if="isPreviewAspectField(f)" class="flex flex-wrap gap-2">
          <button
            v-for="o in getToggleGroupOptions(f)"
            :key="o.value"
            type="button"
            class="group inline-flex h-9 items-center gap-2 rounded-2xl px-3 text-[12px] font-semibold ring-1 transition active:scale-[0.98]"
            :class="
              getToggleGroupValue(f) === o.value
                ? 'bg-[#EEF1FF] text-[#1F2330] ring-black/10'
                : 'bg-white text-[#202020]/70 ring-black/10 hover:bg-black/[0.03]'
            "
            @click="setFieldValue(f, o.value)"
          >
            <!-- mini preview -->
            <span
              class="grid h-5 w-7 place-items-center overflow-hidden rounded-md bg-black/[0.04] ring-1 ring-black/10"
            >
              <span class="block w-full bg-black/20" :class="aspectMiniClass(o.value)" />
            </span>

            <span>{{ o.label }}</span>
          </button>
        </div>

        <!-- default toggle_group (policy etc.) -->
        <div v-else class="space-y-4">
          <div
            v-for="o in getToggleGroupOptions(f)"
            :key="o.value"
            class="flex items-center justify-between"
            role="radio"
            :aria-checked="getToggleGroupValue(f) === o.value"
            tabindex="0"
            @click="setFieldValue(f, o.value)"
            @keydown.enter.prevent="setFieldValue(f, o.value)"
            @keydown.space.prevent="setFieldValue(f, o.value)"
          >
            <div class="min-w-0">
              <div class="text-[13px] font-semibold text-[#202020]">
                {{ o.label }}
              </div>
            </div>

            <div class="shrink-0" @click.stop>
              <ui-app-toggle
                preset="compact"
                :model-value="getToggleGroupValue(f) === o.value"
                @update:model-value="v => v && setFieldValue(f, o.value)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ChevronDown } from 'lucide-vue-next';
  import { computed } from 'vue';

  import type {
    ExerciseSettingsField,
    ExerciseTypeMeta,
  } from '~/components/exercises/factory/exerciseFactory';
  import type { ExercisePayload } from '~/types/exercises';
  import type { ExerciseTaskType } from '~/types/textbooks/builder';

  type AnyField = ExerciseSettingsField<ExerciseTaskType>;
  type ToggleField = Extract<AnyField, { kind: 'toggle' }>;
  type NumberField = Extract<AnyField, { kind: 'number' }>;
  type SelectField = Extract<AnyField, { kind: 'select' }>;
  type ToggleGroupField = Extract<AnyField, { kind: 'toggle_group' }>;
  type CustomField = Extract<AnyField, { kind: 'custom' }>;

  const props = defineProps<{
    type: ExerciseTaskType;
    meta: ExerciseTypeMeta;
    payload: ExercisePayload<ExerciseTaskType>;
  }>();

  const emit = defineEmits<{
    (e: 'update:payload', v: ExercisePayload<ExerciseTaskType>): void;
  }>();

  function aspectMiniClass(v: string): string {
    // делаем “полоску” с разной высотой внутри фикс. контейнера,
    // чтобы визуально чувствовалось соотношение
    switch (v) {
      case '1/1':
        return 'h-full';
      case '16/9':
        return 'h-[55%]';
      case '3/4':
        return 'h-full w-[70%]';
      case '4/3':
      default:
        return 'h-[80%]';
    }
  }

  const fields = computed(() => (props.meta.settings ?? []) as AnyField[]);

  function isToggleField(field: AnyField): field is ToggleField {
    return field.kind === 'toggle';
  }

  function isNumberField(field: AnyField): field is NumberField {
    return field.kind === 'number';
  }

  function isSelectField(field: AnyField): field is SelectField {
    return field.kind === 'select';
  }

  function isToggleGroupField(field: AnyField): field is ToggleGroupField {
    return field.kind === 'toggle_group';
  }

  function isCustomField(field: AnyField): field is CustomField {
    return field.kind === 'custom';
  }

  function getToggleValue(field: ToggleField): boolean {
    return field.get(props.payload);
  }

  function getNumberValue(field: NumberField): number {
    return field.get(props.payload);
  }

  function getSelectValue(field: SelectField): string {
    return field.get(props.payload);
  }

  function getToggleGroupValue(field: ToggleGroupField): string {
    return field.get(props.payload);
  }

  function getToggleGroupOptions(field: ToggleGroupField): Array<{ value: string; label: string }> {
    return field.options;
  }

  function isPreviewAspectField(field: ToggleGroupField): boolean {
    return field.key === 'previewAspect';
  }

  function toInt(v: string, fallback: number) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : fallback;
  }

  function checkPolicy(payload: ExercisePayload<ExerciseTaskType>): string {
    const record = payload as Record<string, unknown>;
    const settings =
      typeof record.settings === 'object' && record.settings !== null
        ? (record.settings as Record<string, unknown>)
        : null;
    return typeof settings?.checkPolicy === 'string' ? settings.checkPolicy : '';
  }

  function isManualPolicy(payload: ExercisePayload<ExerciseTaskType>): boolean {
    return checkPolicy(payload) === 'manual';
  }

  type FieldUiExt = {
    disabled?: (payload: ExercisePayload<ExerciseTaskType>) => boolean;
    disabledReason?: (payload: ExercisePayload<ExerciseTaskType>) => string;
  };

  function asFieldUiExt(field: AnyField): FieldUiExt {
    return field as FieldUiExt;
  }

  function isFieldDisabled(field: AnyField): boolean {
    const ext = asFieldUiExt(field);

    if (typeof ext.disabled === 'function') {
      return Boolean(ext.disabled(props.payload));
    }

    if (field.kind === 'number' && field.key === 'checkDelayMs') {
      return isManualPolicy(props.payload);
    }

    return false;
  }

  function disabledReason(field: AnyField): string {
    const ext = asFieldUiExt(field);

    if (typeof ext.disabledReason === 'function') {
      return String(ext.disabledReason(props.payload) ?? '');
    }

    if (field.kind === 'number' && field.key === 'checkDelayMs' && isManualPolicy(props.payload)) {
      return 'Недоступно при ручной проверке';
    }

    return '';
  }

  // inline badge only for the delay row, to avoid card height jumping
  function showInlineDisabledHint(field: AnyField): boolean {
    return (
      field.kind === 'number' &&
      field.key === 'checkDelayMs' &&
      isFieldDisabled(field) &&
      Boolean(disabledReason(field))
    );
  }

  function disabledReasonInline(field: AnyField): string {
    return disabledReason(field);
  }

  function setFieldValue(field: AnyField, next: unknown) {
    if (isFieldDisabled(field)) return;

    const updated = (() => {
      if (isToggleField(field)) return field.set(props.payload, Boolean(next));
      if (isNumberField(field))
        return field.set(props.payload, typeof next === 'number' ? next : getNumberValue(field));
      if (isSelectField(field))
        return field.set(props.payload, typeof next === 'string' ? next : getSelectValue(field));
      if (isToggleGroupField(field))
        return field.set(
          props.payload,
          typeof next === 'string' ? next : getToggleGroupValue(field),
        );
      if (isCustomField(field)) return props.payload;
      return props.payload;
    })();

    emit('update:payload', updated);
  }
</script>

<style scoped>
  .settings-input {
    height: 35px;
    min-width: 50px;
    max-width: 100px;
    border-radius: 16px;
    border: 1px solid #e6eaf2;
    background: #fff;
    padding: 0 12px;
    font-size: 13px;
    line-height: 1.2;
    color: #202020;
    outline: none;
    transition:
      border-color 200ms,
      box-shadow 200ms,
      transform 120ms;
  }

  .settings-input:hover {
    border-color: #d7dcee;
  }

  .settings-input:focus {
    border-color: #5a58f6;
    box-shadow: 0 0 0 4px rgba(90, 88, 246, 0.1);
  }

  .settings-input:active {
    transform: scale(0.998);
  }

  /* select look */
  .settings-select {
    appearance: none;
  }

  /* number: убрать стрелки */
  .settings-number {
    appearance: textfield;
  }

  .settings-number::-webkit-outer-spin-button,
  .settings-number::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
</style>

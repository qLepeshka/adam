<template>
  <section
    class="w-[290px] rounded-[24px] border border-black/10 bg-white/90 p-4 shadow-[0_22px_56px_rgba(0,0,0,0.16)] backdrop-blur select-none"
    @pointerdown.stop
    @mousedown.stop
    @touchstart.stop
    @dragstart.prevent
    @selectstart.prevent
  >
    <!-- header -->
    <div class="flex items-center justify-between gap-3">
      <h3 class="font-sans text-[14px] font-semibold text-[#0B1220]">Параметры</h3>

      <!-- tabs -->
      <div
        class="inline-flex items-center rounded-2xl border border-black/10 bg-white/70 p-1 shadow-[0_1px_0_rgba(0,0,0,0.04)]"
      >
        <button
          type="button"
          class="tab"
          :class="activeTab === 'tool' ? tabOn : tabOff"
          :title="toolLabel"
          @click="setTab('tool')"
        >
          {{ toolLabel }}
        </button>
        <button
          type="button"
          class="tab"
          :class="activeTab === 'board' ? tabOn : tabOff"
          title="Доска"
          @click="setTab('board')"
        >
          Доска
        </button>
      </div>
    </div>

    <!-- TOOL TAB -->
    <div v-if="activeTab === 'tool'" class="mt-4 space-y-3">
      <!-- ✅ selection editor -->
      <div v-if="tool === 'select' && selectedCount > 0" class="panel">
        <div class="panel-h">
          <div class="text-[12px] font-semibold text-gray-900">Выделение</div>
          <div class="text-[11px] text-gray-500">{{ selectedCount }} шт.</div>
        </div>

        <div class="panel-b space-y-3">
          <div v-if="selectionStrokeColor" class="row">
            <div class="row-l">
              <div class="lbl">Цвет линии/текста</div>
            </div>
            <div class="row-r">
              <div class="color-swatch" :style="{ background: selectionStrokeColor }">
                <input
                  type="color"
                  class="color-hit"
                  :value="selectionStrokeColor"
                  @input="
                    emitApplySelection({ strokeColor: ($event.target as HTMLInputElement).value })
                  "
                />
              </div>
            </div>
          </div>

          <div v-if="selectionFillColor" class="row">
            <div class="row-l">
              <div class="lbl">Заливка</div>
            </div>
            <div class="row-r">
              <div class="color-swatch" :style="{ background: selectionFillColor }">
                <input
                  type="color"
                  class="color-hit"
                  :value="normalizeFillForPicker(selectionFillColor)"
                  @input="
                    emitApplySelection({ fillColor: ($event.target as HTMLInputElement).value })
                  "
                />
              </div>
            </div>
          </div>

          <div v-if="selectionStrokeWidth !== null" class="space-y-2">
            <div class="row">
              <div class="row-l">
                <div class="lbl">Толщина</div>
              </div>
              <div class="row-r">
                <div class="val">{{ selectionStrokeWidth }}</div>
              </div>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              :value="selectionStrokeWidth"
              class="range"
              @input="
                emitApplySelection({
                  strokeWidth: Number(($event.target as HTMLInputElement).value),
                })
              "
            />
          </div>

          <div v-if="selectionFontSize !== null" class="space-y-2">
            <div class="row">
              <div class="row-l">
                <div class="lbl">Размер текста</div>
              </div>
              <div class="row-r">
                <div class="val">{{ selectionFontSize }}</div>
              </div>
            </div>
            <input
              type="range"
              min="10"
              max="64"
              :value="selectionFontSize"
              class="range"
              @input="
                emitApplySelection({ fontSize: Number(($event.target as HTMLInputElement).value) })
              "
            />
          </div>
        </div>
      </div>

      <!-- tool defaults -->
      <div v-else class="panel">
        <div class="panel-h">
          <div class="text-[12px] font-semibold text-gray-900">Инструмент</div>
          <div class="text-[11px] text-gray-500">{{ toolLabel }}</div>
        </div>

        <div class="panel-b space-y-3">
          <!-- pen kind -->
          <div v-if="tool === 'pen'" class="space-y-2">
            <div class="row">
              <div class="row-l">
                <div class="lbl">Режим</div>
              </div>
              <div class="row-r">
                <div class="hint">1 / 2 / 3</div>
              </div>
            </div>

            <div class="seg">
              <button
                type="button"
                class="seg-btn"
                :class="penKind === 'pen' ? segOn : segOff"
                title="1"
                @click="emit('update:penKind', 'pen')"
              >
                Ручка
              </button>
              <button
                type="button"
                class="seg-btn"
                :class="penKind === 'marker' ? segOn : segOff"
                title="2"
                @click="emit('update:penKind', 'marker')"
              >
                Маркер
              </button>
              <button
                type="button"
                class="seg-btn"
                :class="penKind === 'highlighter' ? segOn : segOff"
                title="3"
                @click="emit('update:penKind', 'highlighter')"
              >
                Выдел.
              </button>
            </div>
          </div>

          <!-- eraser size -->
          <div v-if="tool === 'eraser'" class="space-y-2">
            <div class="space-y-2">
              <div class="row">
                <div class="row-l">
                  <div class="lbl">Режим ластика</div>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  class="seg-btn"
                  :class="eraserMode === 'stroke' ? segOn : segOff"
                  title="Стирание штрихом"
                  @click="emit('update:eraserMode', 'stroke')"
                >
                  Штрих
                </button>
                <button
                  type="button"
                  class="seg-btn"
                  :class="eraserMode === 'object' ? segOn : segOff"
                  title="Стирание объектов целиком"
                  @click="emit('update:eraserMode', 'object')"
                >
                  Объект
                </button>
              </div>
            </div>

            <div class="row">
              <div class="row-l">
                <div class="lbl">Размер ластика</div>
              </div>
              <div class="row-r">
                <div class="val">{{ eraserSize }}</div>
              </div>
            </div>
            <input
              type="range"
              min="8"
              max="80"
              :value="eraserSize"
              class="range"
              @input="emit('update:eraserSize', Number(($event.target as HTMLInputElement).value))"
            />

            <div class="text-[11px] leading-[1.35] text-gray-500">
              {{
                eraserMode === 'object'
                  ? 'Объектный режим удаляет целые объекты при касании.'
                  : 'Режим штриха стирает по траектории ластика.'
              }}
            </div>
          </div>

          <!-- stroke -->
          <div v-if="tool !== 'eraser'" class="space-y-2">
            <div class="row">
              <div class="row-l">
                <div class="lbl">Цвет линии</div>
              </div>
              <div class="row-r">
                <div class="color-swatch" :style="{ background: modelValue.strokeColor }">
                  <input
                    type="color"
                    class="color-hit"
                    :value="modelValue.strokeColor"
                    @input="update({ strokeColor: ($event.target as HTMLInputElement).value })"
                  />
                </div>
              </div>
            </div>

            <div class="palette">
              <button
                v-for="c in quickColors"
                :key="c"
                type="button"
                class="dot"
                :style="{ background: c }"
                :title="c"
                @click="update({ strokeColor: c })"
              />
            </div>
          </div>

          <!-- fill -->
          <div v-if="tool === 'rect' || tool === 'circle'" class="space-y-2">
            <div class="row">
              <div class="row-l">
                <div class="lbl">Заливка</div>
              </div>
              <div class="row-r">
                <div class="color-swatch" :style="{ background: modelValue.fillColor }">
                  <input
                    type="color"
                    class="color-hit"
                    :value="normalizeFillForPicker(modelValue.fillColor)"
                    @input="update({ fillColor: ($event.target as HTMLInputElement).value })"
                  />
                </div>
              </div>
            </div>

            <div class="flex gap-2">
              <button
                type="button"
                class="tile h-8 flex-1 rounded-xl px-3 text-[12px]"
                title="Без заливки"
                @click="update({ fillColor: 'rgba(0,0,0,0)' })"
              >
                Без
              </button>
              <button
                type="button"
                class="tile h-8 flex-1 rounded-xl px-3 text-[12px]"
                title="Лёгкая заливка"
                @click="update({ fillColor: 'rgba(17,24,39,0.08)' })"
              >
                Лёгкая
              </button>
            </div>
          </div>

          <!-- stroke width -->
          <div v-if="tool !== 'eraser' && tool !== 'text'" class="space-y-2">
            <div class="row">
              <div class="row-l">
                <div class="lbl">Толщина</div>
              </div>
              <div class="row-r">
                <div class="val">{{ modelValue.strokeWidth }}</div>
              </div>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              :value="modelValue.strokeWidth"
              class="range"
              @input="update({ strokeWidth: Number(($event.target as HTMLInputElement).value) })"
            />
          </div>

          <!-- text -->
          <div v-if="tool === 'text'" class="space-y-2">
            <div class="row">
              <div class="row-l">
                <div class="lbl">Размер текста</div>
              </div>
              <div class="row-r">
                <div class="val">{{ modelValue.fontSize }}</div>
              </div>
            </div>
            <input
              type="range"
              min="10"
              max="64"
              :value="modelValue.fontSize"
              class="range"
              @input="update({ fontSize: Number(($event.target as HTMLInputElement).value) })"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- BOARD TAB -->
    <div v-else class="mt-4 space-y-3">
      <div class="panel">
        <div class="panel-h">
          <div class="text-[12px] font-semibold text-gray-900">Открыть</div>
          <div class="text-[11px] text-gray-500">Сервер / файл</div>
        </div>

        <div class="panel-b space-y-3">
          <div class="text-[11px] leading-[1.35] text-gray-500">
            Загрузите доску с сервера или откройте файл доски.
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              :disabled="loadingNow"
              :class="[tileBase, loadingNow ? disabled : '']"
              title="Загрузить с сервера"
              @click="emit('loadFromServer')"
            >
              {{ loadingNow ? 'Загрузка…' : 'С сервера' }}
            </button>
            <button
              type="button"
              :disabled="loadingNow"
              :class="[tileBase, loadingNow ? disabled : '']"
              title="Открыть файл доски"
              @click.stop.prevent="emit('requestImport')"
            >
              Из файла
            </button>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-h">
          <div class="text-[12px] font-semibold text-gray-900">Сохранить</div>
          <div
            class="text-[11px] font-medium"
            :class="isDirty ? 'text-amber-700' : 'text-emerald-700'"
            :title="isDirty ? 'Есть несохранённые изменения' : 'Все изменения сохранены'"
          >
            {{ isDirty ? 'Есть изменения' : 'Всё сохранено' }}
          </div>
        </div>

        <div class="panel-b space-y-3">
          <div class="text-[11px] leading-[1.35] text-gray-500">
            Сохранение отправляет текущую доску на сервер. При необходимости попросим название.
          </div>
          <button
            type="button"
            :disabled="savingNow || (!isDirty && !forceAllowSave)"
            :class="[primary, savingNow || (!isDirty && !forceAllowSave) ? disabled : '']"
            title="Сохранить на сервер"
            @click="emit('saveToServer')"
          >
            {{ savingNow ? 'Сохранение…' : 'Сохранить на сервер' }}
          </button>
          <div class="text-[10px] text-gray-400">Автосохранение — скоро.</div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-h">
          <div class="text-[12px] font-semibold text-gray-900">Выгрузить</div>
          <div class="text-[11px] text-gray-500">PNG / SVG / JSON</div>
        </div>

        <div class="panel-b space-y-3">
          <div class="text-[11px] leading-[1.35] text-gray-500">
            Сохраните копию доски как картинку или файл.
          </div>
          <div class="grid grid-cols-3 gap-2">
            <button type="button" :class="tileBase" title="Скачать PNG" @click="emit('exportPng')">
              PNG
            </button>
            <button type="button" :class="tileBase" title="Скачать SVG" @click="emit('exportSvg')">
              SVG
            </button>
            <button
              type="button"
              :class="tileBase"
              title="Скачать файл доски (JSON)"
              @click="emit('exportJson')"
            >
              JSON
            </button>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-h">
          <div class="text-[12px] font-semibold text-gray-900">Фон</div>
          <div class="text-[11px] text-gray-500">Вид</div>
        </div>

        <div class="panel-b">
          <div class="grid grid-cols-3 gap-2">
            <button
              type="button"
              :class="[tileBase, boardBackground === 'grid' ? tileOn : '']"
              title="Клетка"
              @click="emit('update:board-background', 'grid')"
            >
              Клетка
            </button>
            <button
              type="button"
              :class="[tileBase, boardBackground === 'lines' ? tileOn : '']"
              title="Линейка"
              @click="emit('update:board-background', 'lines')"
            >
              Линейка
            </button>
            <button
              type="button"
              :class="[tileBase, boardBackground === 'blank' ? tileOn : '']"
              title="Чистый лист"
              @click="emit('update:board-background', 'blank')"
            >
              Лист
            </button>
          </div>
        </div>
      </div>

      <!-- HOTKEYS -->
      <div ref="helpWrapRef" class="relative">
        <button
          type="button"
          :class="[tileBase, 'flex h-10 items-center justify-between rounded-2xl px-4 text-sm']"
          title="Показать горячие клавиши"
          @click="toggleHelp"
        >
          <span>Горячие клавиши</span>
          <span class="font-medium text-gray-600">Ctrl / ⌘</span>
        </button>

        <Transition name="help-pop">
          <div
            v-if="showHelp"
            class="absolute bottom-[calc(100%+10px)] left-0 z-50 w-[340px] rounded-2xl border border-black/10 bg-white/95 p-4 text-xs text-gray-700 shadow-[0_18px_60px_rgba(0,0,0,0.22)] backdrop-blur"
            style="overscroll-behavior: contain"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <div class="text-sm font-semibold text-gray-900">Горячие клавиши</div>
                <div class="mt-0.5 text-[11px] text-gray-500">
                  Не работают во время ввода текста.
                </div>
              </div>
              <button
                type="button"
                class="h-7 w-7 rounded-xl bg-black/5 transition hover:bg-black/10"
                title="Закрыть"
                @click="emit('update:showHelp', false)"
              >
                ✕
              </button>
            </div>

            <div class="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Выбор</span>
                <kbd class="kbd">V</kbd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Ручка</span>
                <kbd class="kbd">P</kbd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Ластик</span>
                <kbd class="kbd">E</kbd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Прямоугольник</span>
                <kbd class="kbd">R</kbd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Круг</span>
                <kbd class="kbd">O</kbd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Стрелка</span>
                <kbd class="kbd">A</kbd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Текст</span>
                <kbd class="kbd">T</kbd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Дублировать</span>
                <kbd class="kbd">Alt + drag</kbd>
              </div>
            </div>

            <div class="my-3 h-px bg-black/10"></div>

            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Отмена</span>
                <kbd class="kbd">Ctrl/⌘ + Z</kbd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Повтор</span>
                <kbd class="kbd">Ctrl + Y / ⌘ + ⇧ + Z</kbd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Выделить всё</span>
                <kbd class="kbd">Ctrl/⌘ + A</kbd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Панорама</span>
                <kbd class="kbd">Space + drag</kbd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-gray-600">Зум</span>
                <kbd class="kbd">Wheel</kbd>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { onClickOutside } from '@vueuse/core';
  import { computed, ref, watch } from 'vue';

  import type {
    BoardBackground,
    EraserMode,
    PenKind,
    TabKey,
    Tool,
    ToolSettings,
  } from '~/types/board';

  const props = withDefaults(
    defineProps<{
      modelValue: ToolSettings;
      tool: Tool;
      penKind: PenKind;
      eraserMode: EraserMode;
      boardBackground: BoardBackground;
      showHelp: boolean;
      eraserSize: number;
      selectedCount: number;
      selectionStrokeColor: string | null;
      selectionFillColor: string | null;
      selectionStrokeWidth: number | null;
      selectionFontSize: number | null;
      toolNonce?: number;
      loadingNow?: boolean;
      savingNow?: boolean;
      isDirty?: boolean;
      forceAllowSave?: boolean;
    }>(),
    { toolNonce: 0, loadingNow: false, savingNow: false, isDirty: false, forceAllowSave: false },
  );

  const emit = defineEmits<{
    (e: 'update:modelValue', v: ToolSettings): void;
    (e: 'update:penKind', v: PenKind): void;
    (e: 'update:eraserMode', v: EraserMode): void;
    (e: 'update:board-background', v: BoardBackground): void;
    (
      e:
        | 'exportPng'
        | 'loadFromServer'
        | 'requestImport'
        | 'exportSvg'
        | 'exportJson'
        | 'saveToServer',
    ): void;
    (e: 'applySelection', v: Partial<ToolSettings>): void;
    (e: 'update:showHelp', v: boolean): void;
    (e: 'update:eraserSize', v: number): void;
  }>();

  /** =========================
   *  Labels
   *  ========================= */
  const toolLabel = computed(() => {
    const map: Record<Tool, string> = {
      select: 'Выбор',
      pen: 'Ручка',
      eraser: 'Ластик',
      rect: 'Прямоуг.',
      circle: 'Круг',
      arrow: 'Стрелка',
      text: 'Текст',
    };
    return map[props.tool];
  });

  /** =========================
   *  Tabs
   *  ========================= */
  const activeTab = ref<TabKey>('tool');

  function focusToolTab(): void {
    activeTab.value = 'tool';
    if (props.showHelp) emit('update:showHelp', false);
  }

  function setTab(t: TabKey): void {
    if (props.showHelp) emit('update:showHelp', false);
    activeTab.value = t;
  }

  watch(() => props.toolNonce, focusToolTab);
  watch(() => props.tool, focusToolTab);

  /** =========================
   *  Tool settings update
   *  ========================= */
  const quickColors = ['#111827', '#5552EB', '#EF4444', '#10B981', '#F59E0B', '#0EA5E9', '#8B5CF6'];

  function update(partial: Partial<ToolSettings>): void {
    emit('update:modelValue', { ...props.modelValue, ...partial });
  }

  function emitApplySelection(partial: Partial<ToolSettings>): void {
    emit('applySelection', partial);
  }

  function normalizeFillForPicker(fill: string): string {
    if (!fill.startsWith('rgb')) return fill;

    const numbers = fill
      .replace(/rgba?\(/, '')
      .replace(')', '')
      .split(',')
      .map(part => Number(part.trim()));

    const r = Number.isFinite(numbers[0]) ? Math.max(0, Math.min(255, numbers[0])) : 17;
    const g = Number.isFinite(numbers[1]) ? Math.max(0, Math.min(255, numbers[1])) : 24;
    const b = Number.isFinite(numbers[2]) ? Math.max(0, Math.min(255, numbers[2])) : 39;

    const toHex = (v: number): string => v.toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  /** =========================
   *  Help popover
   *  ========================= */
  const helpWrapRef = ref<HTMLElement | null>(null);

  function toggleHelp(): void {
    emit('update:showHelp', !props.showHelp);
  }

  onClickOutside(helpWrapRef, () => {
    if (props.showHelp) emit('update:showHelp', false);
  });

  /** =========================
   *  UI classes
   *  ========================= */
  const pillBase =
    '!h-8 inline-flex items-center justify-center rounded-2xl px-3 text-[12px] font-semibold leading-none transition active:scale-[0.98]';

  const pillOff = '!border border-black/10 bg-white/80 text-gray-700 hover:bg-black/5';

  const pillOn =
    '!bg-black/5 text-gray-900 border-transparent ring-1 ring-black/10 shadow-[0_1px_0_rgba(0,0,0,0.05)]';

  /** tabs */
  const tabOn = pillOn;
  const tabOff = 'text-gray-500 hover:bg-black/5';

  /** tiles (фон/экспорт/т.п.) */
  const tileBase = `${pillBase} ${pillOff}`;
  const tileOn = pillOn;

  const primary =
    'h-10 w-full rounded-2xl bg-primary text-sm text-white shadow-[0_12px_26px_rgba(91,91,255,0.26)] transition hover:translate-y-[-1px] hover:opacity-95 active:scale-[0.98]';
  const disabled = 'opacity-60 cursor-not-allowed';

  const segOn = 'bg-black/5 text-gray-900 border-black/15';
  const segOff = 'bg-white/60 text-gray-700 border-black/10';
</script>

<style scoped>
  section {
    animation: panel-in 170ms ease;
  }

  @keyframes panel-in {
    from {
      opacity: 0;
      transform: translateX(-6px) scale(0.99);
    }
    to {
      opacity: 1;
      transform: translateX(0) scale(1);
    }
  }

  button:focus-visible,
  input:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px rgba(91, 91, 255, 0.45);
  }

  .range {
    cursor: pointer;
  }

  .range::-webkit-slider-runnable-track {
    cursor: pointer;
  }

  .range::-webkit-slider-thumb {
    cursor: grab;
  }

  .range:active::-webkit-slider-thumb {
    cursor: grabbing;
  }

  .range::-moz-range-track {
    cursor: pointer;
  }

  .range::-moz-range-thumb {
    cursor: grab;
  }

  .range:active::-moz-range-thumb {
    cursor: grabbing;
  }

  /* tabs */
  .tab {
    height: 30px;
    border-radius: 14px;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 600;
    transition:
      background-color 140ms ease,
      transform 140ms ease,
      color 140ms ease,
      box-shadow 140ms ease;
  }

  .tab:active {
    transform: scale(0.98);
  }

  /* panels */
  .panel {
    border-radius: 19px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.74));
    box-shadow:
      0 1px 0 rgba(0, 0, 0, 0.04),
      0 10px 24px rgba(0, 0, 0, 0.05);
  }

  .panel-h {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 12px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  }

  .panel-b {
    padding: 12px;
  }

  /* rows */
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .row-l {
    min-width: 0;
  }

  .row-r {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }

  .lbl {
    font-size: 12px;
    color: rgba(75, 85, 99, 1);
  }

  .val {
    font-size: 12px;
    font-weight: 700;
    color: rgba(17, 24, 39, 1);
  }

  .hint {
    font-size: 11px;
    color: rgba(107, 114, 128, 1);
  }

  /* premium color */
  .color-swatch {
    position: relative;
    height: 28px;
    width: 44px;
    border-radius: 14px;
    border: 1px solid rgba(0, 0, 0, 0.12);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.35),
      0 1px 0 rgba(0, 0, 0, 0.04);
    overflow: hidden;
  }

  .color-hit {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }

  /* palette */
  .palette {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .dot {
    height: 22px;
    width: 22px;
    border-radius: 10px;
    border: 1px solid rgba(0, 0, 0, 0.12);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.22),
      0 1px 0 rgba(0, 0, 0, 0.04);
    transition:
      transform 120ms ease,
      box-shadow 120ms ease;
  }

  .dot:hover {
    transform: translateY(-1px) scale(1.05);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.22),
      0 10px 18px rgba(0, 0, 0, 0.1);
  }

  .dot:active {
    transform: translateY(0px) scale(0.98);
  }

  /* segmented */
  .seg {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }

  .seg-btn {
    height: 36px;
    border-radius: 14px;
    border-width: 1px;
    font-size: 12px;
    font-weight: 700;
    transition:
      background-color 140ms ease,
      transform 140ms ease,
      box-shadow 140ms ease,
      border-color 140ms ease;
  }

  .seg-btn:active {
    transform: scale(0.98);
  }

  /* tiles */
  .tile {
    height: 32px;
    border-radius: 12px;
    border: 1px solid rgba(0, 0, 0, 0.1);
    background: rgba(255, 255, 255, 0.65);
    font-size: 12px;
    font-weight: 700;
    color: rgba(17, 24, 39, 1);
    transition:
      background-color 140ms ease,
      transform 140ms ease;
  }

  .tile:hover {
    background: rgba(0, 0, 0, 0.04);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);
  }

  .tile:active {
    transform: scale(0.98);
  }

  /* premium range */
  .range {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 22px;
    background: transparent;
  }

  .range::-webkit-slider-runnable-track {
    height: 6px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.1);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
  }

  .range::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    margin-top: -7px;
    height: 20px;
    width: 20px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(0, 0, 0, 0.12);
    box-shadow:
      0 10px 18px rgba(0, 0, 0, 0.16),
      inset 0 1px 0 rgba(255, 255, 255, 0.35);
  }

  .range:focus-visible::-webkit-slider-thumb {
    box-shadow:
      0 10px 18px rgba(0, 0, 0, 0.16),
      0 0 0 6px rgba(0, 0, 0, 0.06),
      inset 0 1px 0 rgba(255, 255, 255, 0.35);
  }

  .range::-moz-range-track {
    height: 6px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.1);
  }

  .range::-moz-range-thumb {
    height: 20px;
    width: 20px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(0, 0, 0, 0.12);
    box-shadow: 0 10px 18px rgba(0, 0, 0, 0.16);
  }

  /* pop */
  .kbd {
    border-radius: 10px;
    background: rgba(0, 0, 0, 0.05);
    padding: 4px 8px;
    color: rgba(17, 24, 39, 1);
  }

  .help-pop-enter-active,
  .help-pop-leave-active {
    transition:
      opacity 140ms ease,
      transform 140ms ease;
  }

  .help-pop-enter-from,
  .help-pop-leave-to {
    opacity: 0;
    transform: translateY(-6px);
  }
</style>

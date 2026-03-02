<template>
  <div class="relative h-full w-full">
    <!-- fixed top controls (не занимают место доски) -->
    <div class="fixed top-4 right-0 left-0 z-50">
      <div class="mx-auto flex w-full max-w-[980px] items-center justify-between px-4">
        <NuxtLink to="/" class="select-none">
          <img
            src="/icons/general/logo.svg"
            alt="SELFREE"
            class="h-[40px] w-[150px] drop-shadow sm:h-[55px] sm:w-[205px] md:h-[60px] md:w-[225px]"
            draggable="false"
          />
        </NuxtLink>

        <button
          type="button"
          class="bg-primary inline-flex h-11 items-center gap-2 rounded-2xl px-5 text-[15px] text-white shadow-[0_10px_22px_rgba(91,91,255,0.35)] transition hover:opacity-90"
          @click="goHome"
        >
          <span class="text-[20px] leading-none">←</span>
          На главную
        </button>
      </div>
    </div>

    <!-- stage host -->
    <div
      ref="stageContainerRef"
      class="board-surface absolute inset-0 touch-none overflow-hidden bg-white"
      :style="{ cursor: stageCursor }"
      @contextmenu.prevent
    >
      <!-- eraser preview -->
      <div
        v-if="tool === 'eraser' && eraserPreview.visible"
        class="pointer-events-none fixed z-[60] rounded-full border border-black/20"
        :style="eraserPreviewStyle"
      />

      <div
        v-if="rotationOverlay.visible"
        class="pointer-events-none fixed z-[70] rounded-md border border-sky-200 bg-white/95 px-2 py-1 text-xs font-semibold text-sky-700 shadow-sm"
        :style="{
          left: `${rotationOverlay.x}px`,
          top: `${rotationOverlay.y}px`,
          transform: 'translate(12px, -18px)',
        }"
      >
        {{ rotationOverlay.label }}
      </div>

      <ClientOnly>
        <v-stage
          ref="stageRef"
          :config="stageConfig"
          class="h-full w-full"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
          @wheel="onWheel"
        >
          <!-- background layer -->
          <v-layer :config="{ listening: false, visible: boardBackground !== 'blank' }">
            <v-line v-for="g in backgroundLines" :key="g.id" :config="g" />
          </v-layer>

          <!-- content layer -->
          <v-layer>
            <!-- items -->
            <template v-for="item in items" :key="item.id">
              <v-line
                v-if="item.type === 'line'"
                :config="konvaConfigForItem(item)"
                @click="onNodeClick(item.id, $event)"
                @tap="onNodeClick(item.id, $event)"
                @dblclick="onNodeDblClick(item.id, $event)"
                @dbltap="onNodeDblClick(item.id, $event)"
                @mouseenter="onNodeHoverEnter(item.id)"
                @mouseleave="onNodeHoverLeave(item.id)"
                @dragstart="onNodeDragStart($event)"
                @dragmove="onNodeDragMove($event)"
                @dragend="onNodeDragEnd($event)"
              />

              <v-rect
                v-else-if="item.type === 'rect'"
                :config="konvaConfigForItem(item)"
                @click="onNodeClick(item.id, $event)"
                @tap="onNodeClick(item.id, $event)"
                @dblclick="onNodeDblClick(item.id, $event)"
                @dbltap="onNodeDblClick(item.id, $event)"
                @mouseenter="onNodeHoverEnter(item.id)"
                @mouseleave="onNodeHoverLeave(item.id)"
                @dragstart="onNodeDragStart($event)"
                @dragend="onNodeDragEnd($event)"
                @dragmove="onNodeDragMove($event)"
                @transformstart="onNodeTransformStart"
                @transform="onNodeTransform($event)"
                @transformend="onNodeTransformEnd"
              />

              <v-ellipse
                v-else-if="item.type === 'circle'"
                :config="konvaConfigForItem(item)"
                @click="onNodeClick(item.id, $event)"
                @tap="onNodeClick(item.id, $event)"
                @dblclick="onNodeDblClick(item.id, $event)"
                @dbltap="onNodeDblClick(item.id, $event)"
                @mouseenter="onNodeHoverEnter(item.id)"
                @mouseleave="onNodeHoverLeave(item.id)"
                @dragstart="onNodeDragStart($event)"
                @dragend="onNodeDragEnd($event)"
                @transformstart="onNodeTransformStart"
                @transform="onNodeTransform($event)"
                @transformend="onNodeTransformEnd"
                @dragmove="onNodeDragMove($event)"
              />

              <v-arrow
                v-else-if="item.type === 'arrow'"
                :config="konvaConfigForItem(item)"
                @click="onNodeClick(item.id, $event)"
                @tap="onNodeClick(item.id, $event)"
                @dblclick="onNodeDblClick(item.id, $event)"
                @dbltap="onNodeDblClick(item.id, $event)"
                @mouseenter="onNodeHoverEnter(item.id)"
                @mouseleave="onNodeHoverLeave(item.id)"
                @dragstart="onNodeDragStart($event)"
                @dragend="onNodeDragEnd($event)"
                @transformstart="onNodeTransformStart"
                @transform="onNodeTransform($event)"
                @transformend="onNodeTransformEnd"
                @dragmove="onNodeDragMove($event)"
              />

              <v-text
                v-else-if="item.type === 'text'"
                :config="konvaConfigForItem(item)"
                @click="onNodeClick(item.id, $event)"
                @tap="onNodeClick(item.id, $event)"
                @dblclick="onTextNodeDblClick(item.id, $event)"
                @dbltap="onTextNodeDblClick(item.id, $event)"
                @mouseenter="onNodeHoverEnter(item.id)"
                @mouseleave="onNodeHoverLeave(item.id)"
                @dragstart="onNodeDragStart($event)"
                @dragend="onNodeDragEnd($event)"
                @transformstart="onNodeTransformStart"
                @transform="onNodeTransform($event)"
                @transformend="onNodeTransformEnd"
                @dragmove="onNodeDragMove($event)"
              />
            </template>

            <v-group :config="{ listening: false }">
              <v-rect v-for="cfg in selectionOutlineConfigs" :key="cfg.id" :config="cfg" />
            </v-group>

            <v-transformer ref="transformerRef" :config="transformerConfig" />

            <!-- selection rect (marquee) -->
            <v-rect v-if="selectionRect.visible" :config="selectionRectConfig" />
          </v-layer>
        </v-stage>
      </ClientOnly>
    </div>

    <!-- left toolbar -->
    <div class="pointer-events-none fixed top-[92px] left-6 z-50 flex items-start gap-3">
      <div class="pointer-events-auto flex flex-col gap-2">
        <pages-board-toolbar
          :model-value="tool"
          :can-undo="canUndo"
          :can-redo="canRedo"
          :can-clear="items.length > 0"
          :is-options-open="isOptionsOpen"
          @update:model-value="onToolPick"
          @undo="undo"
          @redo="redo"
          @clear="clearAll"
          @toggle-options="toggleOptions"
        />
      </div>

      <!-- ✅ панель параметров справа от колонки -->
      <Transition name="options-slide">
        <pages-board-tool-options-panel
          v-if="isOptionsOpen"
          v-model="toolSettings"
          v-model:board-background="boardBackground"
          class="pointer-events-auto"
          :tool="tool"
          :pen-kind="penKind"
          :eraser-mode="eraserMode"
          :show-help="showHelp"
          :eraser-size="eraserSize"
          :selected-count="selectedIds.length"
          :selection-stroke-color="selectionStrokeColor"
          :selection-fill-color="selectionFillColor"
          :selection-stroke-width="selectionStrokeWidth"
          :selection-font-size="selectionFontSize"
          :tool-nonce="toolClickNonce"
          :loading-now="loadingNow"
          :saving-now="savingNow"
          :is-dirty="isDirty"
          :force-allow-save="true"
          @update:pen-kind="penKind = $event"
          @update:eraser-mode="eraserMode = $event"
          @export-png="exportPng"
          @export-svg="exportSvg"
          @export-json="exportJsonFile"
          @save-to-server="requestSaveToServer"
          @load-from-server="openBoardsPicker"
          @request-import="openImportDialog"
          @update:show-help="showHelp = $event"
          @update:eraser-size="eraserSize = $event"
          @apply-selection="applySelectionStyle"
        />
      </Transition>
    </div>

    <div
      v-if="tool === 'select' && selectedIds.length > 0 && selectInteractionMode === 'move'"
      class="pointer-events-none fixed top-[92px] left-[116px] z-40 rounded-xl border border-emerald-200 bg-emerald-50/95 px-3 py-1.5 text-[12px] font-semibold text-emerald-700 shadow-sm"
    >
      Режим переноса
    </div>

    <!-- context panel -->
    <pages-board-context-panel
      v-if="contextPanel.visible"
      :style="contextPanel.style"
      @delete="deleteSelection"
      @duplicate="duplicateSelection"
      @bring-front="bringSelectionToFront"
      @send-back="sendSelectionToBack"
    />

    <!-- textarea for text edit -->
    <textarea
      v-if="textEditing"
      ref="textareaRef"
      v-model="textEditing.value"
      class="fixed z-[9999] rounded-lg border bg-transparent p-2 outline-none"
      :style="textareaStyle"
      @blur="commitTextEdit"
      @keydown="onTextareaKeydown"
    />

    <input
      ref="importInputRef"
      type="file"
      accept="application/json,.json,.board.json"
      class="hidden"
      @change="onImportFile"
    />

    <!-- view controls -->
    <div class="fixed right-6 bottom-6 z-50">
      <pages-board-view-controls
        :scale-percent="scalePercent"
        :can-zoom-in="canZoomIn"
        :can-zoom-out="canZoomOut"
        @zoom-in="zoomIn()"
        @zoom-out="zoomOut()"
        @set100="setScale100()"
        @reset="resetView()"
      />
    </div>

    <modals-board-modal-save
      :show="showSaveModal"
      :initial-name="boardTitle"
      :loading="savingNow"
      @cancel="onCancelSaveModal"
      @confirm="onConfirmSaveName"
    />

    <modals-board-modal-unsaved-changes
      :show="showLeaveModal"
      @cancel="cancelLeave"
      @discard="discardAndLeave"
      @save="saveAndLeave"
    />

    <modals-board-modal-picker
      :show="showBoardsModal"
      :loading="boardsListLoading || pickingBoardNow"
      :boards="boardsList"
      @cancel="closeBoardsPicker"
      @pick="onPickBoard"
    />
  </div>
</template>

<script setup lang="ts">
  import { useEventListener, useResizeObserver } from '@vueuse/core';
  import type Konva from 'konva';
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';

  import { onBeforeRouteLeave, useRouter } from '#imports';
  import type {
    AnyInputEvent,
    BoardBackground,
    BoardItem,
    BoardListItem,
    ContextPanelState,
    DragGroupState,
    EraserMode,
    EraserPreviewState,
    InteractionMode,
    KonvaStageRef,
    PenKind,
    PinchState,
    PointerXY,
    RectXYWH,
    SelectionOutline,
    SelectionRectState,
    Snapshot,
    StagePos,
    StageSize,
    Tool,
    ToolSettings,
  } from '~/types/board';
  import {
    apiListBoards,
    apiLoadBoard,
    apiSaveBoard,
    type BoardDocV1,
    buildBoardDocV1,
    downloadJsonFile,
    parseBoardDoc,
    readJsonFile,
    stringifyBoardDoc,
  } from '~/utils/boardIo';

  definePageMeta({ layout: 'board' });

  /* ========================================================================
   *  SECTION: Constants
   * ====================================================================== */
  const MIN_SCALE = 0.3;
  const MAX_SCALE = 4;

  /* ========================================================================
   *  SECTION: Board meta / IO / dirty
   * ====================================================================== */
  const showBoardsModal = ref(false);
  const boardsList = ref<BoardListItem[]>([]);
  const boardsListLoading = ref(false);
  let boardsListRequestId = 0;
  let boardLoadRequestId = 0;

  // чтобы красиво блокировать “Открыть” при выборе конкретной доски
  const pickingBoardNow = ref(false);

  const boardId = ref('1'); // позже из route params
  const boardTitle = ref('');
  const boardCreatedAt = ref('');

  const hasLoadedSomething = ref(false);
  const drawToolAtStart = ref<Tool | null>(null);
  const isDirty = ref(false);
  const lastSavedStamp = ref<number>(0);

  const savingNow = ref(false);
  const loadingNow = ref(false);

  const importInputRef = ref<HTMLInputElement | null>(null);

  const showSaveModal = ref(false);
  const showLeaveModal = ref(false);

  // попытка ухода (продолжим после решения “сохранить/не сохранять”)
  const pendingLeave = ref<null | (() => void)>(null);

  // чтобы applyBoardDoc/import/load не ставили dirty
  const isApplyingDoc = ref(false);

  /* ========================================================================
   *  SECTION: Helpers (IDs / type-guards / events)
   * ====================================================================== */
  function uid(prefix: string): string {
    return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
  }

  function isTouchEvent(evt: AnyInputEvent): evt is TouchEvent {
    // Safari/старые браузеры: instanceof TouchEvent может быть недоступен
    return typeof (evt as TouchEvent).touches !== 'undefined';
  }

  function getEventClientPoint(evt: AnyInputEvent): { x: number; y: number } | null {
    if (isTouchEvent(evt)) {
      const t = evt.touches[0] ?? evt.changedTouches[0] ?? null;
      if (!t) return null;
      return { x: t.clientX, y: t.clientY };
    }
    // MouseEvent | PointerEvent
    return { x: (evt as MouseEvent).clientX, y: (evt as MouseEvent).clientY };
  }

  function getPointerLikeId(evt: AnyInputEvent): number | null {
    // PointerEvent
    if ('pointerId' in evt && typeof evt.pointerId === 'number') return evt.pointerId;
    return null;
  }

  function isPrimaryPointerButton(evt: AnyInputEvent): boolean {
    if (isTouchEvent(evt)) return true;
    if ('button' in evt && typeof evt.button === 'number') return evt.button === 0;
    return true;
  }

  function clamp(v: number, a: number, b: number): number {
    return Math.max(a, Math.min(b, v));
  }

  function cloneBoardItemsList(list: BoardItem[]): BoardItem[] {
    if (typeof structuredClone === 'function') {
      try {
        return structuredClone(list);
      } catch {
        // fallback
      }
    }
    return JSON.parse(JSON.stringify(list)) as BoardItem[];
  }

  function getEventFromKonvaOrNative(
    evt?: Konva.KonvaEventObject<AnyInputEvent> | AnyInputEvent,
  ): AnyInputEvent | null {
    if (!evt) return null;
    if ('evt' in evt) return evt.evt;
    return evt;
  }

  /* ========================================================================
   *  SECTION: Stage refs + sizing
   * ====================================================================== */
  const stageContainerRef = ref<HTMLElement | null>(null);
  const stageRef = ref<KonvaStageRef | null>(null);
  const transformerRef = ref<null | { getNode: () => Konva.Transformer }>(null);

  function getStage(): Konva.Stage | null {
    return stageRef.value?.getNode?.() ?? stageRef.value?.getStage?.() ?? null;
  }

  const stageScale = ref(1);
  const stageSize = ref<StageSize>({ width: 800, height: 600 });
  const stagePos = ref<StagePos>({ x: 0, y: 0 });

  function syncStageSizeFromEl(): void {
    const el = stageContainerRef.value;
    if (!el) return;
    stageSize.value = { width: el.clientWidth, height: el.clientHeight };
  }

  useResizeObserver(stageContainerRef, () => {
    syncStageSizeFromEl();
  });

  onMounted(() => {
    syncStageSizeFromEl();
  });

  const stageConfig = computed(() => ({
    width: stageSize.value.width,
    height: stageSize.value.height,
    scaleX: stageScale.value,
    scaleY: stageScale.value,
    x: stagePos.value.x,
    y: stagePos.value.y,
  }));

  /* ========================================================================
   *  SECTION: Tools + settings
   * ====================================================================== */
  const tool = ref<Tool>('pen');

  const toolSettings = ref<ToolSettings>({
    strokeColor: '#111827',
    fillColor: 'rgba(0,0,0,0)',
    strokeWidth: 4,
    fontSize: 22,
    fontFamily: 'Inter, ui-sans-serif, system-ui',
  });

  const penKind = ref<PenKind>('pen');
  const eraserMode = ref<EraserMode>('stroke');
  const eraserSize = ref(28);
  const interactionMode = ref<InteractionMode>('idle');
  const showHelp = ref(false);

  const boardBackground = ref<BoardBackground>('grid');

  const isOptionsOpen = ref(true);
  const toolClickNonce = ref(0);

  function onToolPick(v: Tool): void {
    toolClickNonce.value++;
    tool.value = v;
    isOptionsOpen.value = true;
    interactionMode.value = 'idle';
  }

  function toggleOptions(): void {
    isOptionsOpen.value = !isOptionsOpen.value;
  }

  const isSelectTool = computed(() => tool.value === 'select');

  /* ========================================================================
   *  SECTION: Items model
   * ====================================================================== */
  const items = ref<BoardItem[]>([]);

  /* ========================================================================
   *  SECTION: Dirty tracking
   * ====================================================================== */
  function markDirty(): void {
    if (isApplyingDoc.value) return;
    if (!hasLoadedSomething.value && items.value.length > 0) hasLoadedSomething.value = true;
    if (!isDirty.value) isDirty.value = true;
  }

  let markDirtyRaf: number | null = null;

  function scheduleMarkDirty(): void {
    if (markDirtyRaf !== null) return;

    markDirtyRaf = requestAnimationFrame(() => {
      markDirtyRaf = null;
      markDirty();
    });
  }

  watch(items, scheduleMarkDirty, { deep: true });
  watch([stageScale, stagePos, boardBackground], scheduleMarkDirty);
  watch(toolSettings, scheduleMarkDirty);

  /* ========================================================================
   *  SECTION: IO: build/apply doc
   * ====================================================================== */
  function buildDocForSave(): BoardDocV1 {
    const title = (boardTitle.value.trim() || 'Без названия').trim();

    return buildBoardDocV1({
      id: boardId.value,
      title,
      createdAt: boardCreatedAt.value || undefined,
      items: items.value,
      viewport: { scale: stageScale.value, pos: stagePos.value },
      background: { mode: boardBackground.value, gridStep: gridStep.value },
      toolDefaults: toolSettings.value,
    });
  }

  function applyBoardDoc(doc: BoardDocV1): void {
    isApplyingDoc.value = true;

    if (markDirtyRaf !== null) {
      cancelAnimationFrame(markDirtyRaf);
      markDirtyRaf = null;
    }

    items.value = cloneBoardItemsList(doc.board.items).map(it => ({ ...it, groupId: null }));
    boardBackground.value = doc.board.background.mode;
    gridStep.value = doc.board.background.gridStep;
    stageScale.value = doc.board.viewport.scale;
    stagePos.value = doc.board.viewport.pos;

    if (doc.meta.title) boardTitle.value = doc.meta.title;
    if (doc.meta.createdAt) boardCreatedAt.value = doc.meta.createdAt;

    clearSelection();
    contextPanel.value.visible = false;

    hasLoadedSomething.value = true;
    isDirty.value = false;
    lastSavedStamp.value = Date.now();

    requestAnimationFrame(() => {
      isApplyingDoc.value = false;
    });
  }

  /* ========================================================================
   *  SECTION: IO: server load/save (✅ только через ~/utils/boardIo)
   * ====================================================================== */
  async function saveToServer(): Promise<boolean> {
    if (savingNow.value) return false;

    savingNow.value = true;
    try {
      const doc = buildDocForSave();
      if (!boardCreatedAt.value) boardCreatedAt.value = doc.meta.createdAt;
      const res = await apiSaveBoard(boardId.value, doc);
      if (!res.ok) {
        alert(res.error.message);
        return false;
      }
      isDirty.value = false;
      lastSavedStamp.value = Date.now();
      hasLoadedSomething.value = true;
      return true;
    } finally {
      savingNow.value = false;
    }
  }

  /* ========================================================================
   *  SECTION: Boards picker (list/load)
   * ====================================================================== */
  async function openBoardsPicker(): Promise<void> {
    if (boardsListLoading.value || loadingNow.value || savingNow.value) return;
    if (isDirty.value) {
      pendingLeave.value = () => {
        void openBoardsPicker();
      };
      showLeaveModal.value = true;
      return;
    }

    showBoardsModal.value = true;
    boardsListLoading.value = true;
    const requestId = ++boardsListRequestId;

    try {
      const res = await apiListBoards();
      if (requestId !== boardsListRequestId) return;
      if (!res.ok) {
        alert(res.error.message);
        boardsList.value = [];
        return;
      }

      // сортировка — самые свежие сверху
      boardsList.value = res.boards.slice().sort((a, b) => {
        const da = Date.parse(a.meta.updatedAt);
        const db = Date.parse(b.meta.updatedAt);
        return (Number.isNaN(db) ? 0 : db) - (Number.isNaN(da) ? 0 : da);
      });
    } finally {
      if (requestId === boardsListRequestId) boardsListLoading.value = false;
    }
  }

  function closeBoardsPicker(): void {
    if (boardsListLoading.value || pickingBoardNow.value) return;
    boardsListRequestId += 1;
    showBoardsModal.value = false;
  }

  async function onPickBoard(boardMetaId: string): Promise<void> {
    if (!boardMetaId) return;

    const requestId = ++boardLoadRequestId;
    pickingBoardNow.value = true;
    loadingNow.value = true;

    try {
      // ВАЖНО: apiLoadBoard принимает id выбранной доски, а не текущий boardId.value
      const res = await apiLoadBoard(boardMetaId);
      if (requestId !== boardLoadRequestId) return;
      if (!res.ok) {
        alert(res.error.message);
        return;
      }

      // сохраняем активный id (чтобы дальнейшее "сохранить" работало с этим id)
      boardId.value = boardMetaId;

      applyBoardDoc(res.doc);
      showBoardsModal.value = false;
    } finally {
      if (requestId === boardLoadRequestId) {
        loadingNow.value = false;
        pickingBoardNow.value = false;
      }
    }
  }

  /* ========================================================================
   *  SECTION: Save modal flow
   * ====================================================================== */
  function requestSaveToServer(): void {
    if (savingNow.value) return;
    showSaveModal.value = true;
  }

  function onCancelSaveModal(): void {
    showSaveModal.value = false;
    pendingRoute.value = null;
    pendingLeave.value = null;
  }

  const pendingRoute = ref<null | string>(null);

  async function onConfirmSaveName(name: string): Promise<void> {
    boardTitle.value = name;
    showSaveModal.value = false;

    const saved = await saveToServer();
    if (!saved) return;

    const path = pendingRoute.value;
    pendingRoute.value = null;
    if (path) {
      void router.push(path);
      return;
    }

    if (pendingLeave.value) {
      const next = pendingLeave.value;
      pendingLeave.value = null;
      next();
    }
  }

  /* ========================================================================
   *  SECTION: Export / Import file
   * ====================================================================== */
  function exportJsonFile(): void {
    const doc = buildDocForSave();
    const out = stringifyBoardDoc(doc);
    if (!out.ok) {
      alert(out.error.message);
      return;
    }

    const filename = `${doc.meta.title.replaceAll(' ', '_')}.board.json`;
    downloadJsonFile(filename, out.json);
  }

  function downloadTextFile(filename: string, text: string, mime: string): void {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();

    URL.revokeObjectURL(url);
  }

  function exportSvg(): void {
    const stage = getStage();
    if (!stage) return;

    const maybeToSvg = (stage as unknown as { toSVG?: () => string }).toSVG;
    const safeName = (boardTitle.value || 'board').trim().replaceAll(' ', '_') || 'board';

    if (typeof maybeToSvg === 'function') {
      const svg = maybeToSvg.call(stage);
      downloadTextFile(`${safeName}.svg`, svg, 'image/svg+xml;charset=utf-8');
      return;
    }

    const dataUrl = stage.toDataURL({ pixelRatio: 2 });
    const w = stage.width();
    const h = stage.height();
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <image href="${dataUrl}" width="${w}" height="${h}" />
</svg>`;
    downloadTextFile(`${safeName}.svg`, svg, 'image/svg+xml;charset=utf-8');
  }

  function exportPng(): void {
    const stage = getStage();
    if (!stage) return;

    const dataUrl = stage.toDataURL({ pixelRatio: 2 });
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `board_${Date.now()}.png`;
    a.click();
  }

  let importDialogLockUntil = 0;

  function openImportDialog(): void {
    const now = Date.now();
    if (now < importDialogLockUntil) return;

    if (isDirty.value) {
      pendingLeave.value = () => {
        openImportDialog();
      };
      showLeaveModal.value = true;
      return;
    }

    importDialogLockUntil = now + 800;

    if (importInputRef.value) importInputRef.value.value = '';
    importInputRef.value?.click();
  }

  async function onImportFile(e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const text = await readJsonFile(file);
      const parsed = parseBoardDoc(text);

      if (!parsed.ok) {
        alert(parsed.error.message);
        return;
      }

      if (parsed.doc.meta.id) {
        boardId.value = parsed.doc.meta.id;
      }

      applyBoardDoc(parsed.doc);
    } catch {
      alert('Не удалось прочитать файл доски.');
    } finally {
      input.value = '';
    }
  }

  /* ========================================================================
   *  SECTION: Leave guards
   * ====================================================================== */
  function cancelLeave(): void {
    showLeaveModal.value = false;
    pendingRoute.value = null;
    pendingLeave.value = null;
  }

  function discardAndLeave(): void {
    showLeaveModal.value = false;
    isDirty.value = false;

    const path = pendingRoute.value;
    pendingRoute.value = null;
    if (path) void router.push(path);

    if (pendingLeave.value) {
      const next = pendingLeave.value;
      pendingLeave.value = null;
      next();
    }
  }

  function saveAndLeave(): void {
    showLeaveModal.value = false;
    showSaveModal.value = true;
  }

  function onBeforeUnload(e: BeforeUnloadEvent): void {
    if (!isDirty.value) return;
    e.preventDefault();
    e.returnValue = '';
  }

  /* ========================================================================
   *  SECTION: Selection + transformer
   * ====================================================================== */
  const selectedIds = ref<string[]>([]);
  const selectedPrimaryId = ref<string | null>(null);
  const selectInteractionMode = ref<'move' | 'transform'>('move');
  const hoverSelectionId = ref<string | null>(null);
  const blockDragAfterDoubleClick = ref(false);
  const transformStartRotation = ref<number | null>(null);
  const rotationOverlay = ref<{ visible: boolean; x: number; y: number; label: string }>({
    visible: false,
    x: 0,
    y: 0,
    label: '0deg',
  });

  function setSingleSelection(id: string): void {
    selectedIds.value = [id];
    selectedPrimaryId.value = id;
    selectInteractionMode.value = 'move';
  }

  function clearSelection(): void {
    selectedIds.value = [];
    selectedPrimaryId.value = null;
    selectInteractionMode.value = 'move';
    hoverSelectionId.value = null;
    transformStartRotation.value = null;
    rotationOverlay.value.visible = false;
  }

  function getItemById(id: string): BoardItem | undefined {
    return items.value.find(i => i.id === id);
  }

  const transformerConfig = computed(() => {
    const isTransformMode = selectInteractionMode.value === 'transform';
    const isMoveMode = selectInteractionMode.value === 'move';
    const hoverPrimary =
      hoverSelectionId.value !== null && hoverSelectionId.value === selectedPrimaryId.value;

    return {
      rotateEnabled: isTransformMode,
      resizeEnabled: isTransformMode,
      flipEnabled: false,
      enabledAnchors: isTransformMode
        ? [
            'top-left',
            'top-center',
            'top-right',
            'middle-right',
            'bottom-right',
            'bottom-center',
            'bottom-left',
            'middle-left',
          ]
        : [],
      ignoreStroke: true,
      borderStroke:
        isMoveMode && hoverPrimary ? '#059669' : isMoveMode ? '#10b981' : 'var(--tw-color-primary)',
      borderStrokeWidth: 1,
      borderDash: isMoveMode ? [6, 4] : undefined,
      anchorStroke: 'var(--tw-color-primary)',
      anchorFill: '#ffffff',
      anchorSize: 10,
      rotateAnchorOffset: 24,
      keepRatio: true,
      boundBoxFunc: (
        oldBox: { width: number; height: number },
        newBox: { width: number; height: number },
      ) => {
        if (Math.abs(newBox.width) < 8 || Math.abs(newBox.height) < 8) return oldBox;
        return newBox;
      },
    };
  });

  const selectionOutlines = ref<SelectionOutline[]>([]);

  const selectionOutlineConfigs = computed(() => {
    const s = stageScale.value || 1;
    const sw = 1 / s;

    return selectionOutlines.value.map(o => ({
      id: `outline_${o.id}`,
      x: o.x,
      y: o.y,
      width: o.w,
      height: o.h,
      stroke: 'var(--tw-color-primary)',
      dash: [6, 4],
      strokeWidth: sw,
      fill: 'rgba(91,91,255,0.05)',
      listening: false,
    }));
  });

  async function rebuildSelectionOutlines(primaryId: string | null): Promise<void> {
    await nextTick();

    const stage = getStage();
    if (!stage || !isSelectTool.value) {
      selectionOutlines.value = [];
      return;
    }

    const ids = selectedIds.value.filter(id => id !== primaryId);
    if (ids.length === 0) {
      selectionOutlines.value = [];
      return;
    }

    const inv = stage.getAbsoluteTransform().copy();
    inv.invert();

    const out: SelectionOutline[] = [];

    for (const id of ids) {
      const node = stage.findOne(`#${id}`) as Konva.Node | null;
      if (!node) continue;

      const r = node.getClientRect({ skipStroke: false });
      const p1 = inv.point({ x: r.x, y: r.y });
      const p2 = inv.point({ x: r.x + r.width, y: r.y + r.height });

      out.push({
        id,
        x: Math.min(p1.x, p2.x),
        y: Math.min(p1.y, p2.y),
        w: Math.abs(p2.x - p1.x),
        h: Math.abs(p2.y - p1.y),
      });
    }

    selectionOutlines.value = out;
  }

  watch([selectedIds, selectedPrimaryId, tool, selectInteractionMode], async () => {
    if (interactionUiLocked.value) {
      pendingOutlineRebuild = true;
      return;
    }

    await nextTick();

    const stage = getStage();
    const tr = transformerRef.value?.getNode();
    if (!stage || !tr) return;

    if (!isSelectTool.value || selectedIds.value.length === 0) {
      tr.nodes([]);
      selectionOutlines.value = [];
      return;
    }

    const nodes = selectedIds.value
      .map(id => stage.findOne(`#${id}`))
      .filter(Boolean) as Konva.Node[];
    if (nodes.length === 0) {
      tr.nodes([]);
      selectionOutlines.value = [];
      return;
    }

    if (selectedIds.value.length === 1) {
      tr.nodes(nodes);
      selectionOutlines.value = [];
      return;
    }

    tr.nodes([]);
    await rebuildSelectionOutlines(null);
  });

  watch([stageScale, stagePos], () => {
    if (interactionUiLocked.value) {
      pendingOutlineRebuild = true;
      return;
    }

    if (!isSelectTool.value) return;
    if (selectedIds.value.length <= 1) return;
    void rebuildSelectionOutlines(null);
  });

  /* ========================================================================
   *  SECTION: Hit-testing “пустоты” (важно для marquee)
   * ====================================================================== */
  function isNodeFromItems(nodeId: string | undefined): boolean {
    if (!nodeId) return false;
    return items.value.some(i => i.id === nodeId);
  }

  function isEmptyClickTarget(e: Konva.KonvaEventObject<AnyInputEvent>): boolean {
    const stage = e.target.getStage();
    if (!stage) return false;

    // Если клик по трансформеру/якорям — это НЕ пустота
    let n: unknown = e.target;
    while (n) {
      const anyN = n as { getClassName?: () => string; getParent?: () => unknown };
      const klass = anyN.getClassName?.();
      if (klass === 'Transformer') return false;
      n = anyN.getParent?.();
    }

    const anyTarget = e.target as unknown as { id?: () => string; getClassName?: () => string };
    const id = anyTarget.id?.();
    if (isNodeFromItems(id)) return false;

    const klass = anyTarget.getClassName?.();

    if (e.target === stage) return true;
    if (klass === 'Stage' || klass === 'Layer') return true;
    if (!id) return true;

    return false;
  }

  /* ========================================================================
   *  SECTION: Marquee selection rect
   * ====================================================================== */
  const selectionRectAdditive = ref(false);
  const selectionRectToggle = ref(false);
  const selectionRect = ref<SelectionRectState>({ visible: false, x: 0, y: 0, w: 0, h: 0 });

  function normalizeRect(r: RectXYWH): RectXYWH {
    const x = r.w < 0 ? r.x + r.w : r.x;
    const y = r.h < 0 ? r.y + r.h : r.y;
    const w = Math.abs(r.w);
    const h = Math.abs(r.h);
    return { x, y, w, h };
  }

  function rectIntersects(a: RectXYWH, b: RectXYWH): boolean {
    const an = normalizeRect(a);
    const bn = normalizeRect(b);
    return !(bn.x > an.x + an.w || bn.x + bn.w < an.x || bn.y > an.y + an.h || bn.y + bn.h < an.y);
  }

  const selectionRectConfig = computed(() => {
    const n = normalizeRect({
      x: selectionRect.value.x,
      y: selectionRect.value.y,
      w: selectionRect.value.w,
      h: selectionRect.value.h,
    });
    return {
      x: n.x,
      y: n.y,
      width: n.w,
      height: n.h,
      stroke: 'var(--tw-color-primary)',
      dash: [6, 4],
      strokeWidth: 1 / Math.max(0.5, stageScale.value || 1),
      fill: 'rgba(91,91,255,0.16)',
      listening: false, // важно
    };
  });

  /* ========================================================================
   *  SECTION: Cursor
   * ====================================================================== */
  const isDraggingObject = ref(false);
  const isDraggingSelection = ref(false);
  const spacePanning = ref(false);

  const stageCursor = computed(() => {
    if (isDraggingObject.value || isDraggingSelection.value || isPanning.value) return 'grabbing';
    if (spacePanning.value) return 'grab';
    if (tool.value === 'pen') return 'crosshair';
    if (tool.value === 'eraser') return 'cell';
    if (tool.value === 'text') return 'text';
    if (tool.value === 'select' && selectedIds.value.length > 0) {
      return selectInteractionMode.value === 'move' ? 'grab' : 'default';
    }

    if (tool.value === 'select') return 'default';
    return 'crosshair';
  });

  /* ========================================================================
   *  SECTION: Pointer -> world
   * ====================================================================== */
  function getStagePointFromEvent(evt: AnyInputEvent): { x: number; y: number } | null {
    const stage = getStage();
    const host = stageContainerRef.value;
    const cp = getEventClientPoint(evt);
    if (!stage || !host || !cp) return null;

    const cr = host.getBoundingClientRect();
    return { x: cp.x - cr.left, y: cp.y - cr.top };
  }

  function getPointerWorldPos(evt?: AnyInputEvent): { x: number; y: number } | null {
    const stage = getStage();
    if (!stage) return null;

    const p = evt ? getStagePointFromEvent(evt) : stage.getPointerPosition();
    if (!p) return null;

    const t = stage.getAbsoluteTransform().copy();
    t.invert();

    return t.point(p);
  }

  /* ========================================================================
   *  SECTION: Undo/Redo (✅ добавлен selectedPrimaryId)
   * ====================================================================== */
  const undoStack = ref<Snapshot[]>([]);
  const redoStack = ref<Snapshot[]>([]);
  const undoBytes = ref<number[]>([]);
  const redoBytes = ref<number[]>([]);
  const MAX_UNDO_CHECKPOINTS = 50;
  const MAX_UNDO_TOTAL_BYTES = 12_000_000;

  const canUndo = computed(() => undoStack.value.length > 0);
  const canRedo = computed(() => redoStack.value.length > 0);

  function cloneSnapshot(s: Snapshot): Snapshot {
    if (typeof structuredClone === 'function') {
      try {
        return structuredClone(s);
      } catch {
        // fallback
      }
    }
    return JSON.parse(JSON.stringify(s)) as Snapshot;
  }

  function getSnapshot(): Snapshot {
    return cloneSnapshot({
      items: items.value,
      selectedIds: selectedIds.value,
      selectedPrimaryId: selectedPrimaryId.value,
      stageScale: stageScale.value,
      stagePos: stagePos.value,
    });
  }

  function applySnapshot(s: Snapshot): void {
    const cloned = cloneSnapshot(s);
    items.value = cloned.items;
    selectedIds.value = cloned.selectedIds;
    selectedPrimaryId.value = cloned.selectedPrimaryId ?? cloned.selectedIds.at(-1) ?? null;
    stageScale.value = cloned.stageScale;
    stagePos.value = cloned.stagePos;
  }

  function snapshotByteSize(s: Snapshot): number {
    return new TextEncoder().encode(JSON.stringify(s)).length;
  }

  function clearRedoStack(): void {
    redoStack.value = [];
    redoBytes.value = [];
  }

  function trimUndoStack(): void {
    let total = undoBytes.value.reduce((acc, n) => acc + n, 0);

    while (
      undoStack.value.length > MAX_UNDO_CHECKPOINTS ||
      (undoStack.value.length > 1 && total > MAX_UNDO_TOTAL_BYTES)
    ) {
      const removedSize = undoBytes.value.shift() ?? 0;
      undoStack.value.shift();
      total -= removedSize;
    }
  }

  function pushUndoCheckpoint(): void {
    const snapshot = getSnapshot();
    undoStack.value.push(snapshot);
    undoBytes.value.push(snapshotByteSize(snapshot));

    trimUndoStack();
    clearRedoStack();
  }

  function undo(): void {
    const prev = undoStack.value.pop();
    const prevBytes = undoBytes.value.pop();
    if (!prev) return;

    const current = getSnapshot();
    redoStack.value.push(current);
    redoBytes.value.push(snapshotByteSize(current));

    if (prevBytes === undefined) {
      undoBytes.value = undoStack.value.map(snapshotByteSize);
    }

    applySnapshot(prev);
  }

  function redo(): void {
    const next = redoStack.value.pop();
    redoBytes.value.pop();
    if (!next) return;

    const current = getSnapshot();
    undoStack.value.push(current);
    undoBytes.value.push(snapshotByteSize(current));
    trimUndoStack();

    applySnapshot(next);
  }

  /* ========================================================================
   *  SECTION: Clipboard + delete/duplicate
   * ====================================================================== */
  const clipboard = ref<BoardItem[] | null>(null);

  function clearAll(): void {
    if (items.value.length === 0) return;

    pushUndoCheckpoint();
    items.value = [];
    clearSelection();
    hideContextPanel();
  }

  function getSelectedItems(): BoardItem[] {
    const set = new Set(selectedIds.value);
    return items.value.filter(i => set.has(i.id));
  }

  function commitSelectionNodeStateForClone(): void {
    if (tool.value !== 'select') return;
    if (selectedIds.value.length === 0) return;
    if (isDraggingObject.value || isDraggingSelection.value) return;
    syncSelectionFromNodes();
  }

  function deleteSelection(): void {
    if (selectedIds.value.length === 0) return;
    pushUndoCheckpoint();
    const set = new Set(selectedIds.value);
    items.value = items.value.filter(i => !set.has(i.id));
    clearSelection();
  }

  function duplicateSelection(offset = { x: 12, y: 12 }, withUndo = true): void {
    commitSelectionNodeStateForClone();
    const selected = getSelectedItems();
    if (selected.length === 0) return;
    if (withUndo) pushUndoCheckpoint();

    const clones: BoardItem[] = selected.map(i => {
      const clone = cloneBoardItemsList([i])[0];
      clone.id = uid(i.type);
      clone.groupId = null;

      if ('x' in clone && typeof clone.x === 'number') clone.x += offset.x;
      if ('y' in clone && typeof clone.y === 'number') clone.y += offset.y;

      if (clone.type === 'line' || clone.type === 'arrow') {
        clone.points = clone.points.map((v, idx) => (idx % 2 === 0 ? v + offset.x : v + offset.y));
      }

      return clone;
    });

    items.value = [...items.value, ...clones];
    selectedIds.value = clones.map(c => c.id);
    selectedPrimaryId.value = selectedIds.value.at(-1) ?? null;
  }

  function copySelection(): void {
    commitSelectionNodeStateForClone();
    const selected = getSelectedItems();
    if (selected.length === 0) return;
    clipboard.value = cloneBoardItemsList(selected);
  }

  function pasteClipboard(): void {
    if (!clipboard.value || clipboard.value.length === 0) return;
    pushUndoCheckpoint();

    const off = { x: 14, y: 14 };
    const clones: BoardItem[] = clipboard.value.map(i => {
      const clone = cloneBoardItemsList([i])[0];
      clone.id = uid(i.type);
      clone.groupId = null;

      if ('x' in clone && typeof clone.x === 'number') clone.x += off.x;
      if ('y' in clone && typeof clone.y === 'number') clone.y += off.y;

      if (clone.type === 'line' || clone.type === 'arrow') {
        clone.points = clone.points.map((v, idx) => (idx % 2 === 0 ? v + off.x : v + off.y));
      }

      return clone;
    });

    items.value = [...items.value, ...clones];
    selectedIds.value = clones.map(c => c.id);
    selectedPrimaryId.value = selectedIds.value.at(-1) ?? null;
  }

  /* ========================================================================
   *  SECTION: Ordering
   * ====================================================================== */
  function bringSelectionToFront(): void {
    const sel = getSelectedItems();
    if (sel.length === 0) return;
    pushUndoCheckpoint();
    const selSet = new Set(selectedIds.value);
    const rest = items.value.filter(i => !selSet.has(i.id));
    items.value = [...rest, ...sel];
  }

  function sendSelectionToBack(): void {
    const sel = getSelectedItems();
    if (sel.length === 0) return;
    pushUndoCheckpoint();
    const selSet = new Set(selectedIds.value);
    const rest = items.value.filter(i => !selSet.has(i.id));
    items.value = [...sel, ...rest];
  }

  /* ========================================================================
   *  SECTION: Context panel
   * ====================================================================== */
  const contextPinned = ref(false);
  const contextPanel = ref<ContextPanelState>({ visible: false, style: {} });
  const interactionUiLocked = ref(false);
  let pendingContextUpdate = false;
  let pendingOutlineRebuild = false;

  function lockInteractionUi(): void {
    interactionUiLocked.value = true;
    if (ctxRaf) {
      cancelAnimationFrame(ctxRaf);
      ctxRaf = null;
    }
  }

  function unlockInteractionUi(): void {
    if (!interactionUiLocked.value) return;
    interactionUiLocked.value = false;

    if (pendingOutlineRebuild) {
      pendingOutlineRebuild = false;
      if (selectedIds.value.length > 1) void rebuildSelectionOutlines(null);
    }

    if (pendingContextUpdate) {
      pendingContextUpdate = false;
      requestContextPanelUpdate();
    }
  }

  function hideContextPanel(): void {
    contextPanel.value.visible = false;
    contextPinned.value = false;
  }

  async function updateContextPanel(): Promise<void> {
    if (
      contextPinned.value ||
      isDraggingObject.value ||
      isDraggingSelection.value ||
      isDrawing.value ||
      textEditing.value
    )
      return;

    await nextTick();

    const stage = getStage();
    const el = stageContainerRef.value;
    if (!stage || !el) return;

    if (!isSelectTool.value || selectedIds.value.length === 0) {
      contextPanel.value.visible = false;
      return;
    }

    const nodes = selectedIds.value
      .map(id => stage.findOne(`#${id}`))
      .filter(Boolean) as Konva.Node[];
    if (nodes.length === 0) {
      contextPanel.value.visible = false;
      return;
    }

    const tr = transformerRef.value?.getNode?.();
    let r: { x: number; y: number; width: number; height: number } | null = null;

    if (tr && tr.nodes().length > 0) {
      const trRect = tr.getClientRect();
      r = { x: trRect.x, y: trRect.y, width: trRect.width, height: trRect.height };
    } else {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const node of nodes) {
        const nr = node.getClientRect({ skipStroke: false });
        minX = Math.min(minX, nr.x);
        minY = Math.min(minY, nr.y);
        maxX = Math.max(maxX, nr.x + nr.width);
        maxY = Math.max(maxY, nr.y + nr.height);
      }

      if (
        Number.isFinite(minX) &&
        Number.isFinite(minY) &&
        Number.isFinite(maxX) &&
        Number.isFinite(maxY)
      ) {
        r = { x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
      }
    }

    if (!r) {
      contextPanel.value.visible = false;
      return;
    }

    const cr = el.getBoundingClientRect();

    const PANEL_H = 44;
    const PANEL_W = 220;
    const GAP = 14;
    const SAFE = 10;

    const candidates = [
      { left: cr.left + r.x + r.width / 2 - PANEL_W / 2, top: cr.top + r.y - PANEL_H - GAP },
      { left: cr.left + r.x + r.width / 2 - PANEL_W / 2, top: cr.top + r.y + r.height + GAP },
      { left: cr.left + r.x + r.width + GAP, top: cr.top + r.y + r.height / 2 - PANEL_H / 2 },
      { left: cr.left + r.x - PANEL_W - GAP, top: cr.top + r.y + r.height / 2 - PANEL_H / 2 },
    ];

    const clampPos = (p: { left: number; top: number }) => {
      const left = Math.min(Math.max(SAFE, p.left), window.innerWidth - PANEL_W - SAFE);
      const top = Math.min(Math.max(SAFE, p.top), window.innerHeight - PANEL_H - SAFE);
      return { left, top };
    };

    const intersectsPanel = (p: { left: number; top: number }) => {
      const panelRect = { x: p.left, y: p.top, w: PANEL_W, h: PANEL_H };
      const trRect = {
        x: cr.left + r.x - 8,
        y: cr.top + r.y - 8,
        w: r.width + 16,
        h: r.height + 16,
      };

      return !(
        panelRect.x + panelRect.w < trRect.x ||
        panelRect.x > trRect.x + trRect.w ||
        panelRect.y + panelRect.h < trRect.y ||
        panelRect.y > trRect.y + trRect.h
      );
    };

    let chosen = clampPos(candidates[0]);
    for (const c of candidates) {
      const p = clampPos(c);
      if (!intersectsPanel(p)) {
        chosen = p;
        break;
      }
    }

    contextPanel.value = {
      visible: true,
      style: { left: `${chosen.left}px`, top: `${chosen.top}px` },
    };
  }

  let ctxRaf: number | null = null;

  function requestContextPanelUpdate(): void {
    if (interactionUiLocked.value) {
      pendingContextUpdate = true;
      return;
    }

    if (ctxRaf) cancelAnimationFrame(ctxRaf);
    ctxRaf = requestAnimationFrame(() => {
      ctxRaf = null;
      updateContextPanel();
    });
  }

  watch([selectedIds, tool, stageScale, stagePos], ([ids], [prevIds]) => {
    if (ids !== prevIds) contextPinned.value = false;
    requestContextPanelUpdate();
  });

  watch(tool, async () => {
    selectionRect.value.visible = false;
    clearSelection();
    hideContextPanel();
    await nextTick();
    transformerRef.value?.getNode?.().nodes([]);
  });

  /* ========================================================================
   *  SECTION: Rendering configs (Konva)
   * ====================================================================== */
  const konvaConfigCache = new Map<string, { key: string; config: Record<string, unknown> }>();

  function getKonvaConfigCacheKey(item: BoardItem): string {
    const common = `select:${isSelectTool.value ? 1 : 0}|type:${item.type}`;

    if (item.type === 'line') {
      const firstX = item.points[0] ?? 0;
      const firstY = item.points[1] ?? 0;
      const lastX = item.points.at(-2) ?? 0;
      const lastY = item.points.at(-1) ?? 0;
      return `${common}|r:${item.rotation ?? 0}|pts:${item.points.length}|f:${firstX},${firstY}|l:${lastX},${lastY}|sw:${item.strokeWidth}|st:${item.stroke}|gco:${item.gco}|op:${item.opacity ?? 1}`;
    }

    if (item.type === 'rect') {
      return `${common}|x:${item.x}|y:${item.y}|r:${item.rotation ?? 0}|w:${item.width}|h:${item.height}|sw:${item.strokeWidth}|st:${item.stroke}|f:${item.fill}`;
    }

    if (item.type === 'circle') {
      return `${common}|x:${item.x}|y:${item.y}|r:${item.rotation ?? 0}|rx:${item.radiusX}|ry:${item.radiusY}|sw:${item.strokeWidth}|st:${item.stroke}|f:${item.fill}`;
    }

    if (item.type === 'arrow') {
      const x1 = item.points[0] ?? 0;
      const y1 = item.points[1] ?? 0;
      const x2 = item.points[2] ?? 0;
      const y2 = item.points[3] ?? 0;
      return `${common}|x:${item.x}|y:${item.y}|r:${item.rotation ?? 0}|p:${x1},${y1},${x2},${y2}|sw:${item.strokeWidth}|st:${item.stroke}`;
    }

    return `${common}|x:${item.x}|y:${item.y}|r:${item.rotation ?? 0}|fs:${item.fontSize}|ff:${item.fontFamily}|f:${item.fill}|t:${item.text}`;
  }

  watch(items, nextItems => {
    const alive = new Set(nextItems.map(x => x.id));
    for (const id of konvaConfigCache.keys()) {
      if (!alive.has(id)) konvaConfigCache.delete(id);
    }
  });

  watch(isSelectTool, () => {
    konvaConfigCache.clear();
  });

  function konvaConfigForItem(item: BoardItem): Record<string, unknown> {
    const key = getKonvaConfigCacheKey(item);
    const cached = konvaConfigCache.get(item.id);
    if (cached && cached.key === key) return cached.config;

    const common = {
      id: item.id,
      draggable: isSelectTool.value && item.type !== 'line',
      listening: isSelectTool.value,
    };

    if (item.type === 'line') {
      const config = {
        id: item.id,
        draggable: isSelectTool.value,
        listening: isSelectTool.value,
        x: 0,
        y: 0,
        rotation: item.rotation ?? 0,
        points: item.points,
        stroke: item.stroke,
        strokeWidth: item.strokeWidth,
        lineCap: item.lineCap ?? 'round',
        lineJoin: item.lineJoin ?? 'round',
        tension: item.tension ?? 0.4,
        opacity: item.opacity ?? 1,
        globalCompositeOperation: item.gco,
        hitStrokeWidth: Math.max(14, item.strokeWidth + 8),
      };
      konvaConfigCache.set(item.id, { key, config });
      return config;
    }

    if (item.type === 'rect') {
      const config = {
        ...common,
        x: item.x ?? 0,
        y: item.y ?? 0,
        rotation: item.rotation ?? 0,
        width: item.width,
        height: item.height,
        stroke: item.stroke,
        strokeWidth: item.strokeWidth,
        fill: item.fill,
        cornerRadius: 10,
      };
      konvaConfigCache.set(item.id, { key, config });
      return config;
    }

    if (item.type === 'circle') {
      const config = {
        ...common,
        x: item.x ?? 0,
        y: item.y ?? 0,
        rotation: item.rotation ?? 0,
        radiusX: item.radiusX,
        radiusY: item.radiusY,
        stroke: item.stroke,
        strokeWidth: item.strokeWidth,
        fill: item.fill,
      };
      konvaConfigCache.set(item.id, { key, config });
      return config;
    }

    if (item.type === 'arrow') {
      const config = {
        ...common,
        x: item.x ?? 0,
        y: item.y ?? 0,
        rotation: item.rotation ?? 0,
        points: item.points,
        stroke: item.stroke,
        strokeWidth: item.strokeWidth,
        pointerLength: 12,
        pointerWidth: 12,
        fill: item.stroke,
      };
      konvaConfigCache.set(item.id, { key, config });
      return config;
    }

    // text
    const config = {
      ...common,
      x: item.x ?? 0,
      y: item.y ?? 0,
      rotation: item.rotation ?? 0,
      text: item.text,
      fontSize: item.fontSize,
      fontFamily: item.fontFamily,
      fill: item.fill,
    };
    konvaConfigCache.set(item.id, { key, config });
    return config;
  }

  /* ========================================================================
   *  SECTION: Pen kind -> stroke config
   * ====================================================================== */
  function applyPenKindToStroke(color: string): {
    stroke: string;
    width: number;
    opacity: number;
    gco: 'source-over' | 'multiply';
    lineCap: 'round' | 'square';
    tension: number;
  } {
    const base = toolSettings.value.strokeWidth;

    if (penKind.value === 'pen') {
      return {
        stroke: color,
        width: Math.max(1, base),
        opacity: 1,
        gco: 'source-over',
        lineCap: 'round',
        tension: 0.45,
      };
    }
    if (penKind.value === 'marker') {
      return {
        stroke: color,
        width: Math.max(10, base * 2),
        opacity: 0.88,
        gco: 'source-over',
        lineCap: 'square',
        tension: 0.18,
      };
    }
    return {
      stroke: color,
      width: Math.max(18, base * 3),
      opacity: 0.28,
      gco: 'multiply',
      lineCap: 'round',
      tension: 0.25,
    };
  }

  /* ========================================================================
   *  SECTION: Multi-touch pinch state (используем activePointers)
   * ====================================================================== */
  const activePointers = shallowRef<Map<number, PointerXY>>(new Map());
  const pinchState = ref<PinchState | null>(null);

  function dist(a: PointerXY, b: PointerXY): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function midpoint(a: PointerXY, b: PointerXY): PointerXY {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  /* ========================================================================
   *  SECTION: Drawing / pan / eraser preview state
   * ====================================================================== */
  const isDrawing = ref(false);
  const activeId = ref<string | null>(null);
  const startPoint = ref<{ x: number; y: number } | null>(null);
  let pendingLinePoints: number[] = [];
  let linePointsRaf: number | null = null;

  function flushPendingLinePoints(): void {
    if (pendingLinePoints.length === 0) return;
    const id = activeId.value;
    if (!id) {
      pendingLinePoints = [];
      return;
    }

    const idx = items.value.findIndex(x => x.id === id);
    if (idx === -1) {
      pendingLinePoints = [];
      return;
    }

    const current = items.value[idx];
    if (current.type !== 'line') {
      pendingLinePoints = [];
      return;
    }

    const pointsToAppend = pendingLinePoints;
    pendingLinePoints = [];
    items.value[idx] = { ...current, points: [...current.points, ...pointsToAppend] };
  }

  function scheduleLinePointFlush(): void {
    if (linePointsRaf) return;
    linePointsRaf = requestAnimationFrame(() => {
      linePointsRaf = null;
      flushPendingLinePoints();
    });
  }

  const isPanning = ref(false);
  const panStart = ref<{ x: number; y: number } | null>(null);
  const panStageStart = ref<{ x: number; y: number } | null>(null);

  const eraserPreview = ref<EraserPreviewState>({ visible: false, x: 0, y: 0 });
  let eraserGestureHasCheckpoint = false;
  const erasedObjectIdsInGesture = new Set<string>();

  function getEraserRadiusWorld(): number {
    return Math.max(4, eraserSize.value / Math.max(0.3, stageScale.value));
  }

  function intersectsRectWithCircle(
    rect: { x: number; y: number; w: number; h: number },
    c: { x: number; y: number; r: number },
  ): boolean {
    const cx = clamp(c.x, rect.x, rect.x + rect.w);
    const cy = clamp(c.y, rect.y, rect.y + rect.h);
    const dx = c.x - cx;
    const dy = c.y - cy;
    return dx * dx + dy * dy <= c.r * c.r;
  }

  function getItemWorldRect(it: BoardItem): RectXYWH {
    if (it.type === 'line') {
      if (it.points.length < 2) {
        return { x: 0, y: 0, w: 0, h: 0 };
      }

      const xs: number[] = [];
      const ys: number[] = [];
      for (let i = 0; i < it.points.length; i += 2) {
        xs.push(it.points[i]);
        ys.push(it.points[i + 1]);
      }

      if (xs.length === 0 || ys.length === 0) {
        return { x: 0, y: 0, w: 0, h: 0 };
      }

      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const pad = Math.max(4, it.strokeWidth / 2);
      return { x: minX - pad, y: minY - pad, w: maxX - minX + pad * 2, h: maxY - minY + pad * 2 };
    }

    if (it.type === 'rect') {
      const x = it.x ?? 0;
      const y = it.y ?? 0;
      return {
        x: Math.min(x, x + it.width),
        y: Math.min(y, y + it.height),
        w: Math.abs(it.width),
        h: Math.abs(it.height),
      };
    }

    if (it.type === 'circle') {
      return {
        x: it.x - it.radiusX,
        y: it.y - it.radiusY,
        w: it.radiusX * 2,
        h: it.radiusY * 2,
      };
    }

    if (it.type === 'arrow') {
      const x1 = (it.x ?? 0) + (it.points[0] ?? 0);
      const y1 = (it.y ?? 0) + (it.points[1] ?? 0);
      const x2 = (it.x ?? 0) + (it.points[2] ?? 0);
      const y2 = (it.y ?? 0) + (it.points[3] ?? 0);
      const minX = Math.min(x1, x2);
      const maxX = Math.max(x1, x2);
      const minY = Math.min(y1, y2);
      const maxY = Math.max(y1, y2);
      const pad = Math.max(4, it.strokeWidth / 2 + 6);
      return { x: minX - pad, y: minY - pad, w: maxX - minX + pad * 2, h: maxY - minY + pad * 2 };
    }

    const fs = Math.max(10, it.fontSize);
    const w = Math.max(28, String(it.text ?? '').length * fs * 0.6);
    const h = fs * 1.3;
    return { x: it.x, y: it.y - fs * 0.85, w, h };
  }

  function eraseObjectsAtPoint(pos: { x: number; y: number }): void {
    const radius = getEraserRadiusWorld();
    const hitIds = items.value
      .filter(it => !erasedObjectIdsInGesture.has(it.id))
      .filter(it =>
        intersectsRectWithCircle(getItemWorldRect(it), { x: pos.x, y: pos.y, r: radius }),
      )
      .map(it => it.id);

    if (hitIds.length === 0) return;

    if (!eraserGestureHasCheckpoint) {
      pushUndoCheckpoint();
      eraserGestureHasCheckpoint = true;
    }

    for (const id of hitIds) erasedObjectIdsInGesture.add(id);

    const hitSet = new Set(hitIds);
    items.value = items.value.filter(it => !hitSet.has(it.id));

    if (selectedIds.value.length > 0) {
      selectedIds.value = selectedIds.value.filter(id => !hitSet.has(id));
      if (!selectedIds.value.includes(selectedPrimaryId.value ?? ''))
        selectedPrimaryId.value = selectedIds.value.at(-1) ?? null;
    }
  }

  const eraserPreviewStyle = computed<Record<string, string>>(() => {
    const sizePx = Math.max(6, eraserSize.value * stageScale.value);
    return {
      left: `${eraserPreview.value.x}px`,
      top: `${eraserPreview.value.y}px`,
      width: `${sizePx}px`,
      height: `${sizePx}px`,
      transform: 'translate(-50%, -50%)',
      background: eraserMode.value === 'object' ? 'rgba(239,68,68,0.08)' : 'rgba(0,0,0,0.02)',
    };
  });

  /* ========================================================================
   *  SECTION: Selection style apply
   * ====================================================================== */
  const selectedItems = computed(() => getSelectedItems());

  function pickComparableSelectionValue<K extends keyof ToolSettings>(
    key: K,
    getter: (item: BoardItem) => ToolSettings[K] | null,
  ): ToolSettings[K] | null {
    let value: ToolSettings[K] | null = null;
    let hasValue = false;

    for (const item of selectedItems.value) {
      const next = getter(item);
      if (next === null) continue;
      if (!hasValue) {
        value = next;
        hasValue = true;
        continue;
      }
      if (value !== next) return null;
    }

    return value;
  }

  const selectionStrokeColor = computed<string | null>(() => {
    return pickComparableSelectionValue('strokeColor', it => {
      if (it.type === 'text') return String(it.fill ?? '#111827');
      if (it.type === 'line') return String(it.stroke ?? '#111827');
      if (it.type === 'rect' || it.type === 'circle' || it.type === 'arrow')
        return String(it.stroke ?? '#111827');
      return null;
    });
  });

  const selectionFillColor = computed<string | null>(() => {
    return pickComparableSelectionValue('fillColor', it => {
      if (it.type === 'rect' || it.type === 'circle') return String(it.fill ?? 'rgba(0,0,0,0)');
      return null;
    });
  });

  const selectionStrokeWidth = computed<number | null>(() => {
    return pickComparableSelectionValue('strokeWidth', it => {
      if (it.type === 'line') return Number(it.strokeWidth ?? 1);
      if (it.type === 'rect' || it.type === 'circle' || it.type === 'arrow')
        return Number(it.strokeWidth ?? 1);
      return null;
    });
  });

  const selectionFontSize = computed<number | null>(() => {
    return pickComparableSelectionValue('fontSize', it => {
      if (it.type === 'text') return Number(it.fontSize ?? toolSettings.value.fontSize);
      return null;
    });
  });

  function applySelectionStyle(partial: Partial<ToolSettings>): void {
    if (selectedIds.value.length === 0) return;

    pushUndoCheckpoint();
    const ids = new Set(selectedIds.value);

    items.value = items.value.map(it => {
      if (!ids.has(it.id)) return it;

      let next: BoardItem = it;

      if (partial.strokeColor) {
        if (next.type === 'text') next = { ...next, fill: partial.strokeColor };
        if (next.type === 'line') next = { ...next, stroke: partial.strokeColor };
        if (next.type === 'rect' || next.type === 'circle' || next.type === 'arrow')
          next = { ...next, stroke: partial.strokeColor };
      }

      if (typeof partial.strokeWidth === 'number') {
        if (next.type === 'line') next = { ...next, strokeWidth: Math.max(1, partial.strokeWidth) };
        if (next.type === 'rect' || next.type === 'circle' || next.type === 'arrow')
          next = { ...next, strokeWidth: Math.max(1, partial.strokeWidth) };
      }

      if (partial.fillColor) {
        if (next.type === 'rect' || next.type === 'circle')
          next = { ...next, fill: partial.fillColor };
      }

      if (typeof partial.fontSize === 'number') {
        if (next.type === 'text')
          next = { ...next, fontSize: Math.max(6, Math.round(partial.fontSize)) };
      }

      return next;
    });

    nextTick(() => updateContextPanel());
  }

  /* ========================================================================
   *  SECTION: Grid background
   * ====================================================================== */
  const gridStep = ref(40);
  const MAX_BG_LINES = 900;

  const backgroundLines = computed(() => {
    const bg = boardBackground.value;
    if (bg === 'blank') return [];

    const lines: Array<{ id: string; points: number[]; stroke: string; strokeWidth: number }> = [];

    const step = gridStep.value;
    const s = stageScale.value;
    const w = stageSize.value.width;
    const h = stageSize.value.height;

    const left = -stagePos.value.x / s;
    const top = -stagePos.value.y / s;
    const right = (w - stagePos.value.x) / s;
    const bottom = (h - stagePos.value.y) / s;

    const margin = step * 2;
    const xStart = Math.floor((left - margin) / step) * step;
    const xEnd = Math.ceil((right + margin) / step) * step;
    const yStart = Math.floor((top - margin) / step) * step;
    const yEnd = Math.ceil((bottom + margin) / step) * step;

    const sw = 1 / s;

    const xCount = Math.max(1, Math.floor((xEnd - xStart) / step) + 1);
    const yCount = Math.max(1, Math.floor((yEnd - yStart) / step) + 1);

    const totalLines = bg === 'lines' ? yCount : xCount + yCount;
    const stride = totalLines > MAX_BG_LINES ? Math.ceil(totalLines / MAX_BG_LINES) : 1;

    let drawIndex = 0;

    const shouldDrawLine = (): boolean => {
      const draw = drawIndex % stride === 0;
      drawIndex += 1;
      return draw;
    };

    if (bg === 'lines') {
      for (let y = yStart; y <= yEnd; y += step) {
        if (!shouldDrawLine()) continue;
        lines.push({
          id: `hy_${y}`,
          points: [xStart, y, xEnd, y],
          stroke: 'rgba(0,0,0,0.07)',
          strokeWidth: sw,
        });
      }
      return lines;
    }

    for (let x = xStart; x <= xEnd; x += step) {
      if (!shouldDrawLine()) continue;
      lines.push({
        id: `vx_${x}`,
        points: [x, yStart, x, yEnd],
        stroke: 'rgba(0,0,0,0.06)',
        strokeWidth: sw,
      });
    }
    for (let y = yStart; y <= yEnd; y += step) {
      if (!shouldDrawLine()) continue;
      lines.push({
        id: `hy_${y}`,
        points: [xStart, y, xEnd, y],
        stroke: 'rgba(0,0,0,0.06)',
        strokeWidth: sw,
      });
    }

    return lines;
  });

  /* ========================================================================
   *  SECTION: View controls
   * ====================================================================== */
  const scalePercent = computed(() => Math.round(stageScale.value * 100));
  const canZoomIn = computed(() => stageScale.value < MAX_SCALE - 1e-6);
  const canZoomOut = computed(() => stageScale.value > MIN_SCALE + 1e-6);

  function getStageCenterPoint(): { x: number; y: number } {
    return { x: stageSize.value.width / 2, y: stageSize.value.height / 2 };
  }

  function zoomAroundStagePoint(point: { x: number; y: number }, nextScale: number): void {
    const oldScale = stageScale.value;
    const s = clamp(nextScale, MIN_SCALE, MAX_SCALE);
    if (Math.abs(s - oldScale) < 1e-6) return;

    const worldPos = {
      x: (point.x - stagePos.value.x) / oldScale,
      y: (point.y - stagePos.value.y) / oldScale,
    };

    stageScale.value = s;
    stagePos.value = { x: point.x - worldPos.x * s, y: point.y - worldPos.y * s };
  }

  function zoomIn(): void {
    zoomAroundStagePoint(getStageCenterPoint(), stageScale.value * 1.15);
  }

  function zoomOut(): void {
    zoomAroundStagePoint(getStageCenterPoint(), stageScale.value / 1.15);
  }

  function setScale100(): void {
    zoomAroundStagePoint(getStageCenterPoint(), 1);
  }

  function resetView(): void {
    stageScale.value = 1;
    stagePos.value = { x: 0, y: 0 };
  }

  /* ========================================================================
   *  SECTION: Line normalization (важно для перетаскивания line)
   * ====================================================================== */
  function normalizeLinePositionToPoints(lineId: string): void {
    const stage = getStage();
    if (!stage) return;

    const node = stage.findOne(`#${lineId}`) as Konva.Line | null;
    if (!node) return;

    const dx = node.x();
    const dy = node.y();
    if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return;

    const idx = items.value.findIndex(i => i.id === lineId);
    if (idx === -1) return;

    const it = items.value[idx];
    if (it.type !== 'line') return;

    items.value[idx] = { ...it, points: it.points.map((v, k) => (k % 2 === 0 ? v + dx : v + dy)) };
    node.position({ x: 0, y: 0 });
  }

  /* ========================================================================
   *  SECTION: Modifiers
   * ====================================================================== */
  const eShift = ref(false);

  function isTypingTarget(target: EventTarget | null): boolean {
    const el = target as HTMLElement | null;
    if (!el) return false;
    return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable;
  }

  function isAdditiveModifier(evt: unknown): boolean {
    const e = evt as KeyboardEvent | MouseEvent | PointerEvent | undefined;
    return e?.shiftKey === true;
  }

  function isToggleModifier(evt: unknown): boolean {
    const e = evt as KeyboardEvent | MouseEvent | PointerEvent | undefined;
    return e?.ctrlKey === true || e?.metaKey === true;
  }

  /* ========================================================================
   *  SECTION: Click selection
   * ====================================================================== */
  function onNodeClick(id: string, e: Konva.KonvaEventObject<MouseEvent | TouchEvent>): void {
    if (tool.value !== 'select') return;
    if (!isPrimaryPointerButton(e.evt as AnyInputEvent)) return;

    selectInteractionMode.value = 'move';

    const toggle = isAdditiveModifier(e.evt) || isToggleModifier(e.evt);

    const idsToHandle = [id];

    if (!toggle) {
      selectedIds.value = idsToHandle;
      selectedPrimaryId.value = id;
      requestContextPanelUpdate();
      return;
    }

    const set = new Set(selectedIds.value);
    const anySelected = idsToHandle.some(x => set.has(x));

    if (anySelected) for (const x of idsToHandle) set.delete(x);
    else for (const x of idsToHandle) set.add(x);

    selectedIds.value = Array.from(set);

    if (!selectedIds.value.includes(selectedPrimaryId.value ?? ''))
      selectedPrimaryId.value = selectedIds.value.at(-1) ?? null;
    else if (!anySelected) selectedPrimaryId.value = id;

    requestContextPanelUpdate();
  }

  function onNodeDblClick(
    id: string,
    e: Konva.KonvaEventObject<MouseEvent | TouchEvent | PointerEvent>,
  ): void {
    if (tool.value !== 'select') return;
    if (!isPrimaryPointerButton(e.evt as AnyInputEvent)) return;

    if (selectedPrimaryId.value !== id) {
      selectedIds.value = [id];
      selectedPrimaryId.value = id;
    }

    if (selectInteractionMode.value === 'transform' && selectedPrimaryId.value === id) {
      return;
    }

    blockDragAfterDoubleClick.value = true;
    selectInteractionMode.value = 'transform';
    requestContextPanelUpdate();
  }

  function onNodeHoverEnter(id: string): void {
    if (tool.value !== 'select') return;
    hoverSelectionId.value = id;
  }

  function onNodeHoverLeave(id: string): void {
    if (hoverSelectionId.value !== id) return;
    hoverSelectionId.value = null;
  }

  function onTextNodeDblClick(
    id: string,
    e: Konva.KonvaEventObject<MouseEvent | TouchEvent | PointerEvent>,
  ): void {
    if (tool.value === 'text') {
      startTextEdit(id);
      return;
    }

    onNodeDblClick(id, e);
  }

  function selectAll(): void {
    if (items.value.length === 0) return;

    tool.value = 'select';
    selectedIds.value = items.value.map(i => i.id);
    selectedPrimaryId.value = selectedIds.value.at(-1) ?? null;
    selectInteractionMode.value = 'move';

    nextTick(() => {
      requestContextPanelUpdate();
    });
  }

  /* ========================================================================
   *  SECTION: Drag group move (multi-selection)
   * ====================================================================== */
  const dragGroup = ref<DragGroupState | null>(null);
  let dragDuplicated = false;

  function onNodeDragStart(e: Konva.KonvaEventObject<DragEvent>): void {
    if (!isPrimaryPointerButton(e.evt as AnyInputEvent)) return;

    if (blockDragAfterDoubleClick.value) {
      e.target.stopDrag();
      return;
    }

    isDraggingObject.value = true;
    interactionMode.value = 'move';
    lockInteractionUi();
    contextPanel.value.visible = false;
    contextPinned.value = false;

    if (tool.value !== 'select') return;
    isDraggingSelection.value = true;

    const leaderId = e.target.id();
    if (!leaderId) return;

    const alt = e.evt.altKey === true;
    if (alt && !dragDuplicated) {
      if (!selectedIds.value.includes(leaderId)) setSingleSelection(leaderId);
      duplicateSelection({ x: 0, y: 0 }, false);
      dragDuplicated = true;
    }

    if (!selectedIds.value.includes(leaderId)) setSingleSelection(leaderId);

    // ✅ фикс “странностей”: лидер должен быть primary
    if (selectedPrimaryId.value !== leaderId) selectedPrimaryId.value = leaderId;

    pushUndoCheckpoint();

    for (const id of selectedIds.value) {
      const it = getItemById(id);
      if (it?.type === 'line') normalizeLinePositionToPoints(id);
    }

    const stage = getStage();
    const start: Record<string, { x: number; y: number }> = {};
    for (const id of selectedIds.value) {
      const node = stage?.findOne(`#${id}`) as Konva.Node | null;
      if (node) start[id] = { x: node.x(), y: node.y() };
    }

    dragGroup.value = {
      leaderId,
      leaderStart: { x: e.target.x(), y: e.target.y() },
      itemsStart: start,
    };
  }

  function onNodeDragMove(e: Konva.KonvaEventObject<DragEvent>): void {
    if (tool.value !== 'select') return;
    if (!dragGroup.value) return;

    const node = e.target;
    const leaderId = node.id();
    if (!leaderId || leaderId !== dragGroup.value.leaderId) return;

    const dx = node.x() - dragGroup.value.leaderStart.x;
    const dy = node.y() - dragGroup.value.leaderStart.y;

    const stage = getStage();
    if (!stage) return;

    for (const id of selectedIds.value) {
      if (id === leaderId) continue;

      const start = dragGroup.value.itemsStart[id];
      if (!start) continue;

      const other = stage.findOne(`#${id}`);
      if (other) other.position({ x: start.x + dx, y: start.y + dy });
    }
  }

  function onNodeDragEnd(_e: Konva.KonvaEventObject<DragEvent>): void {
    dragDuplicated = false;
    isDraggingSelection.value = false;

    const stage = getStage();
    if (!stage) {
      isDraggingObject.value = false;
      dragGroup.value = null;
      interactionMode.value = 'idle';
      unlockInteractionUi();
      return;
    }

    const group = dragGroup.value;
    const leaderNode = group ? (stage.findOne(`#${group.leaderId}`) as Konva.Node | null) : null;
    const delta =
      group && leaderNode
        ? {
            x: leaderNode.x() - group.leaderStart.x,
            y: leaderNode.y() - group.leaderStart.y,
          }
        : null;

    const next = items.value.map(it => {
      if (!selectedIds.value.includes(it.id)) return it;

      const n = stage.findOne(`#${it.id}`);
      if (!n) return it;

      const useDelta = delta && group?.itemsStart[it.id];
      const dx = useDelta ? delta.x : n.x();
      const dy = useDelta ? delta.y : n.y();

      if (it.type === 'line') {
        if (Math.abs(dx) > 1e-6 || Math.abs(dy) > 1e-6) {
          const moved = it.points.map((v, idx) => (idx % 2 === 0 ? v + dx : v + dy));
          n.position({ x: 0, y: 0 });
          return { ...it, points: moved };
        }

        n.position({ x: 0, y: 0 });
        return it;
      }

      if (useDelta && 'x' in it && 'y' in it) {
        const start = group.itemsStart[it.id];
        return { ...it, x: start.x + delta.x, y: start.y + delta.y };
      }

      return { ...it, x: n.x(), y: n.y() };
    });

    items.value = next;
    dragGroup.value = null;
    isDraggingObject.value = false;
    interactionMode.value = 'idle';

    if (selectedIds.value.length > 1) {
      void rebuildSelectionOutlines(null);
    }

    requestContextPanelUpdate();
    unlockInteractionUi();
  }

  /* ========================================================================
   *  SECTION: Transform sync
   * ====================================================================== */
  function syncSelectionFromNodes(): void {
    const stage = getStage();
    if (!stage) return;

    items.value = items.value.map(it => {
      if (!selectedIds.value.includes(it.id)) return it;

      const node = stage.findOne(`#${it.id}`);
      if (!node) return it;

      if (it.type === 'line') {
        const t = node.getTransform().copy();
        const nextPoints: number[] = [];

        for (let i = 0; i < it.points.length; i += 2) {
          const p = t.point({ x: it.points[i], y: it.points[i + 1] });
          nextPoints.push(p.x, p.y);
        }

        node.position({ x: 0, y: 0 });
        node.scale({ x: 1, y: 1 });
        node.rotation(0);

        return { ...it, points: nextPoints, rotation: 0 };
      }

      const scaleX = node.scaleX();
      const scaleY = node.scaleY();
      const rotation = node.rotation();

      if (it.type === 'rect') {
        const rawWidth = node.width() * scaleX;
        const rawHeight = node.height() * scaleY;
        const nextWidth = Math.max(1, Math.abs(rawWidth));
        const nextHeight = Math.max(1, Math.abs(rawHeight));
        const nextX = node.x() + Math.min(0, rawWidth);
        const nextY = node.y() + Math.min(0, rawHeight);

        node.scaleX(1);
        node.scaleY(1);

        return {
          ...it,
          x: nextX,
          y: nextY,
          rotation,
          width: nextWidth,
          height: nextHeight,
        };
      }

      if (it.type === 'circle') {
        const ellipse = node as unknown as Konva.Ellipse;
        const nextRadiusX = Math.max(1, Math.abs(ellipse.radiusX() * scaleX));
        const nextRadiusY = Math.max(1, Math.abs(ellipse.radiusY() * scaleY));

        node.scaleX(1);
        node.scaleY(1);

        return {
          ...it,
          x: node.x(),
          y: node.y(),
          rotation,
          radiusX: nextRadiusX,
          radiusY: nextRadiusY,
        };
      }

      if (it.type === 'text') {
        const uniformScale = Math.max(Math.abs(scaleX), Math.abs(scaleY));
        const nextFont = Math.max(6, Math.round(it.fontSize * uniformScale));

        node.scaleX(1);
        node.scaleY(1);

        return { ...it, x: node.x(), y: node.y(), rotation, fontSize: nextFont };
      }

      if (it.type === 'arrow') {
        const sx = Math.abs(scaleX);
        const sy = Math.abs(scaleY);
        const pts = it.points.slice();
        const nextPoints = [pts[0] * sx, pts[1] * sy, pts[2] * sx, pts[3] * sy];

        node.scaleX(1);
        node.scaleY(1);

        return { ...it, x: node.x(), y: node.y(), rotation, points: nextPoints };
      }

      return it;
    });
  }

  function normalizeRotationDeg(v: number): number {
    const n = v % 360;
    if (n < 0) return n + 360;
    return n;
  }

  function shortestAngleDeltaDeg(a: number, b: number): number {
    const diff = Math.abs(a - b) % 360;
    return diff > 180 ? 360 - diff : diff;
  }

  function isCornerAnchor(anchor: string | null): boolean {
    return (
      anchor === 'top-left' ||
      anchor === 'top-right' ||
      anchor === 'bottom-left' ||
      anchor === 'bottom-right'
    );
  }

  function onNodeTransformStart(e: Konva.KonvaEventObject<Event>): void {
    if (tool.value !== 'select') return;

    transformStartRotation.value = normalizeRotationDeg(e.target.rotation());
    rotationOverlay.value.visible = false;

    pushUndoCheckpoint();
    isDraggingObject.value = true;
    interactionMode.value = 'transform';
    selectInteractionMode.value = 'transform';
    lockInteractionUi();
    contextPanel.value.visible = false;
    contextPinned.value = false;
  }

  function onNodeTransform(e: Konva.KonvaEventObject<Event>): void {
    if (tool.value !== 'select') return;

    const tr = transformerRef.value?.getNode?.();
    const activeAnchor = tr?.getActiveAnchor?.() ?? null;

    if (isCornerAnchor(activeAnchor)) {
      const sx = e.target.scaleX();
      const sy = e.target.scaleY();
      const uniform = Math.max(Math.abs(sx), Math.abs(sy));

      e.target.scaleX(sx < 0 ? -uniform : uniform);
      e.target.scaleY(sy < 0 ? -uniform : uniform);
    }

    const stage = getStage();
    const host = stageContainerRef.value;
    if (!stage || !host) return;

    const currentRotation = normalizeRotationDeg(e.target.rotation());
    const startRotation = transformStartRotation.value;
    const rotationDelta =
      startRotation === null
        ? Math.abs(currentRotation)
        : shortestAngleDeltaDeg(currentRotation, startRotation);

    if (rotationDelta < 0.2) {
      rotationOverlay.value.visible = false;
      return;
    }

    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const hostRect = host.getBoundingClientRect();
    rotationOverlay.value = {
      visible: true,
      x: hostRect.left + pointer.x,
      y: hostRect.top + pointer.y,
      label: `${Math.round(currentRotation)}deg`,
    };
  }

  function onNodeTransformEnd(): void {
    if (tool.value !== 'select') return;

    transformStartRotation.value = null;
    rotationOverlay.value.visible = false;

    syncSelectionFromNodes();
    isDraggingObject.value = false;
    interactionMode.value = 'idle';

    if (selectedIds.value.length > 1) {
      void rebuildSelectionOutlines(null);
    }

    requestContextPanelUpdate();
    unlockInteractionUi();
  }

  /* ========================================================================
   *  SECTION: Text edit overlay
   * ====================================================================== */
  const textareaRef = ref<HTMLTextAreaElement | null>(null);
  const textEditing = ref<null | { id: string; value: string; x: number; y: number }>(null);

  const textareaStyle = computed<Record<string, string>>(() => {
    const style: Record<string, string> = {};
    if (!textEditing.value) return style;

    const it = items.value.find(x => x.id === textEditing.value?.id);

    const fontSize = it && it.type === 'text' ? it.fontSize : toolSettings.value.fontSize;
    const fontFamily = it && it.type === 'text' ? it.fontFamily : toolSettings.value.fontFamily;
    const color = it && it.type === 'text' ? it.fill : toolSettings.value.strokeColor;

    style.left = `${textEditing.value.x}px`;
    style.top = `${textEditing.value.y}px`;
    style.width = '280px';
    style.height = '60px';
    style.fontSize = `${fontSize}px`;
    style.fontFamily = `${fontFamily}`;
    style.color = `${color}`;
    style.lineHeight = '1.2';
    return style;
  });

  function startTextEdit(id: string, forceEmpty = false): void {
    const stage = getStage();
    const host = stageContainerRef.value;
    if (!stage || !host) return;

    const node = stage.findOne(`#${id}`) as Konva.Text | null;
    if (!node) return;

    const hostRect = host.getBoundingClientRect();
    const abs = node.getAbsolutePosition();
    const w = Math.max(220, node.width() + 24);

    textEditing.value = {
      id,
      value: forceEmpty ? '' : (node.text?.() ?? '').trimEnd(),
      x: hostRect.left + abs.x,
      y: hostRect.top + abs.y,
    };

    nextTick(() => {
      if (!textareaRef.value) return;
      textareaRef.value.style.width = `${w}px`;
      textareaRef.value.focus();
      textareaRef.value.select();
    });
  }

  function commitTextEdit(): void {
    if (!textEditing.value) return;

    const { id, value } = textEditing.value;
    const v = (value ?? '').trim();

    const idx = items.value.findIndex(x => x.id === id);
    if (idx !== -1) {
      const it = items.value[idx];
      if (it.type === 'text') {
        const currentText = String(it.text ?? '').trim();
        if (currentText === v) {
          textEditing.value = null;
          requestContextPanelUpdate();
          return;
        }

        pushUndoCheckpoint();

        if (v === '') {
          items.value.splice(idx, 1);
          clearSelection();
        } else {
          items.value[idx] = { ...it, text: v };
        }
      }
    }

    textEditing.value = null;
    requestContextPanelUpdate();
  }

  function onTextareaKeydown(e: KeyboardEvent): void {
    if (!textEditing.value) return;

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      commitTextEdit();
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      const id = textEditing.value.id;
      textEditing.value = null;

      const idx = items.value.findIndex(x => x.id === id);
      if (idx !== -1) {
        const it = items.value[idx];
        if (it.type === 'text' && (it.text ?? '') === '') items.value.splice(idx, 1);
      }

      requestContextPanelUpdate();
    }
  }

  /* ========================================================================
   *  SECTION: Wheel zoom (mouse)
   * ====================================================================== */
  function onWheel(e: Konva.KonvaEventObject<WheelEvent>): void {
    contextPanel.value.visible = false;
    contextPinned.value = false;

    e.evt.preventDefault();

    const stage = getStage();
    if (!stage) return;

    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const oldScale = stageScale.value;
    const dir = e.evt.deltaY > 0 ? -1 : 1;
    const factor = 1.06;

    const newScale = clamp(oldScale * (dir > 0 ? factor : 1 / factor), MIN_SCALE, MAX_SCALE);
    const worldPos = {
      x: (pointer.x - stagePos.value.x) / oldScale,
      y: (pointer.y - stagePos.value.y) / oldScale,
    };

    stageScale.value = newScale;
    stagePos.value = { x: pointer.x - worldPos.x * newScale, y: pointer.y - worldPos.y * newScale };
  }

  /* ========================================================================
   *  SECTION: Pointer actions (главное)
   *  ✅ фиксы:
   *    - не полагаемся на pointerId для mouse events
   *    - не ломаем marquee глобальным pointerup
   *    - корректно выставляем selectedPrimaryId после marquee
   * ====================================================================== */
  function onPointerDown(e: Konva.KonvaEventObject<AnyInputEvent>) {
    if (showHelp.value) showHelp.value = false;

    contextPanel.value.visible = false;
    contextPinned.value = false;

    const stage = getStage();
    const pos = getPointerWorldPos(e.evt);
    if (!stage || !pos) return;

    const evt = e.evt;

    if (!isPrimaryPointerButton(evt)) return;

    if (
      tool.value === 'select' &&
      !isTouchEvent(evt) &&
      !isEmptyClickTarget(e) &&
      !spacePanning.value
    ) {
      return;
    }

    // 1) pointer capture + pointers map — только для PointerEvent
    const pointerId = getPointerLikeId(evt);
    if (pointerId !== null) {
      const domTarget = (evt.target as HTMLElement | null) ?? null;
      try {
        domTarget?.setPointerCapture?.(pointerId);
      } catch {
        /* empty */
      }

      const cp = getEventClientPoint(evt);
      if (cp) activePointers.value.set(pointerId, { x: cp.x, y: cp.y });
    } else if (isTouchEvent(evt)) {
      // Touch: кладём все активные touch в activePointers по identifier
      for (const t of Array.from(evt.touches))
        activePointers.value.set(t.identifier, { x: t.clientX, y: t.clientY });
    }

    // 2) pinch start (в select и при двух касаниях)
    if (tool.value === 'select' && activePointers.value.size === 2) {
      const pts = Array.from(activePointers.value.values());
      const m = midpoint(pts[0], pts[1]);

      pinchState.value = {
        startDist: Math.max(1, dist(pts[0], pts[1])),
        startScale: stageScale.value,
        startPos: { ...stagePos.value },
        stageCenterAtStart: { x: m.x, y: m.y },
      };

      drawToolAtStart.value = null;
      isDrawing.value = false;
      activeId.value = null;
      startPoint.value = null;
      selectionRect.value.visible = false;
      return;
    }

    // eraser preview (client coords)
    const cp = getEventClientPoint(evt);
    if (tool.value === 'eraser' && cp) eraserPreview.value = { visible: true, x: cp.x, y: cp.y };
    else eraserPreview.value.visible = false;

    // Space+drag => pan
    if (spacePanning.value) {
      isPanning.value = true;
      interactionMode.value = 'pan';

      const p = getStagePointFromEvent(evt);
      if (!p) return;

      panStart.value = { x: p.x, y: p.y };
      panStageStart.value = { x: stagePos.value.x, y: stagePos.value.y };
      return;
    }

    // SELECT tool => marquee start only on empty
    if (tool.value === 'select') {
      const clickedOnEmpty = isEmptyClickTarget(e);

      if (clickedOnEmpty) {
        const additive = isAdditiveModifier(evt);
        const toggle = isToggleModifier(evt);

        if (!additive && !toggle) clearSelection();

        selectionRectAdditive.value = additive;
        selectionRectToggle.value = toggle;

        selectionRect.value = { visible: true, x: pos.x, y: pos.y, w: 0, h: 0 };

        isDrawing.value = true;
        interactionMode.value = 'marquee';
        drawToolAtStart.value = 'select';
        startPoint.value = pos;
      }

      return;
    }

    // ERASER (object mode)
    if (tool.value === 'eraser' && eraserMode.value === 'object') {
      isDrawing.value = true;
      interactionMode.value = 'draw';
      drawToolAtStart.value = 'eraser';
      eraserGestureHasCheckpoint = false;
      erasedObjectIdsInGesture.clear();
      eraseObjectsAtPoint(pos);
      return;
    }

    // PEN / ERASER (stroke mode)
    if (tool.value === 'pen' || (tool.value === 'eraser' && eraserMode.value === 'stroke')) {
      pushUndoCheckpoint();

      isDrawing.value = true;
      interactionMode.value = 'draw';
      drawToolAtStart.value = tool.value;

      const id = uid('line');
      activeId.value = id;
      pendingLinePoints = [];

      const isEraser = tool.value === 'eraser';
      const pen = applyPenKindToStroke(toolSettings.value.strokeColor);

      items.value = [
        ...items.value,
        {
          id,
          type: 'line',
          points: [pos.x, pos.y],
          stroke: isEraser ? '#000000' : pen.stroke,
          strokeWidth: isEraser ? eraserSize.value : pen.width,
          gco: isEraser ? 'destination-out' : pen.gco,
          opacity: isEraser ? 1 : pen.opacity,
          lineCap: isEraser ? 'round' : pen.lineCap,
          lineJoin: 'round',
          tension: isEraser ? 0.4 : pen.tension,
        },
      ];
      return;
    }

    // RECT
    if (tool.value === 'rect') {
      pushUndoCheckpoint();

      isDrawing.value = true;
      interactionMode.value = 'draw';
      drawToolAtStart.value = 'rect';

      const id = uid('rect');
      activeId.value = id;
      startPoint.value = pos;

      items.value = [
        ...items.value,
        {
          id,
          type: 'rect',
          x: pos.x,
          y: pos.y,
          width: 0,
          height: 0,
          stroke: toolSettings.value.strokeColor,
          strokeWidth: Math.max(1, toolSettings.value.strokeWidth),
          fill: toolSettings.value.fillColor,
        },
      ];
      return;
    }

    // CIRCLE
    if (tool.value === 'circle') {
      pushUndoCheckpoint();

      isDrawing.value = true;
      interactionMode.value = 'draw';
      drawToolAtStart.value = 'circle';

      const id = uid('circle');
      activeId.value = id;
      startPoint.value = pos;

      items.value = [
        ...items.value,
        {
          id,
          type: 'circle',
          x: pos.x,
          y: pos.y,
          radiusX: 0,
          radiusY: 0,
          stroke: toolSettings.value.strokeColor,
          strokeWidth: Math.max(1, toolSettings.value.strokeWidth),
          fill: toolSettings.value.fillColor,
        },
      ];
      return;
    }

    // ARROW
    if (tool.value === 'arrow') {
      pushUndoCheckpoint();

      isDrawing.value = true;
      interactionMode.value = 'draw';
      drawToolAtStart.value = 'arrow';

      const id = uid('arrow');
      activeId.value = id;
      startPoint.value = pos;

      items.value = [
        ...items.value,
        {
          id,
          type: 'arrow',
          x: 0,
          y: 0,
          points: [pos.x, pos.y, pos.x, pos.y],
          stroke: toolSettings.value.strokeColor,
          strokeWidth: Math.max(1, toolSettings.value.strokeWidth),
        },
      ];
      return;
    }

    // TEXT
    if (tool.value === 'text') {
      pushUndoCheckpoint();

      drawToolAtStart.value = 'text';

      const id = uid('text');
      items.value = [
        ...items.value,
        {
          id,
          type: 'text',
          x: pos.x,
          y: pos.y,
          text: ' ',
          fontSize: toolSettings.value.fontSize,
          fontFamily: toolSettings.value.fontFamily,
          fill: toolSettings.value.strokeColor,
        },
      ];

      setSingleSelection(id);

      nextTick(() =>
        requestAnimationFrame(() => {
          startTextEdit(id, true);
        }),
      );
    }
  }

  function onPointerMove(e: Konva.KonvaEventObject<AnyInputEvent>) {
    if (isDraggingSelection.value || isDraggingObject.value) return;

    const stage = getStage();
    const pos = getPointerWorldPos(e.evt);
    if (!stage || !pos) return;

    const evt = e.evt;
    // update pointers for pinch
    const pointerId = getPointerLikeId(evt);
    if (pointerId !== null) {
      const cp = getEventClientPoint(evt);
      if (cp && activePointers.value.has(pointerId))
        activePointers.value.set(pointerId, { x: cp.x, y: cp.y });
    } else if (isTouchEvent(evt)) {
      // Touch: обновляем все touches
      for (const t of Array.from(evt.touches))
        activePointers.value.set(t.identifier, { x: t.clientX, y: t.clientY });
    }

    // pinch zoom
    if (tool.value === 'select' && activePointers.value.size === 2 && pinchState.value) {
      const pts = Array.from(activePointers.value.values());
      const m = midpoint(pts[0], pts[1]);
      const d = Math.max(1, dist(pts[0], pts[1]));

      const k = d / pinchState.value.startDist;
      const nextScale = clamp(pinchState.value.startScale * k, MIN_SCALE, MAX_SCALE);

      const host = stageContainerRef.value;
      if (!host) return;

      const cr = host.getBoundingClientRect();
      const stagePoint = { x: m.x - cr.left, y: m.y - cr.top };

      const oldScale = stageScale.value;
      const worldPos = {
        x: (stagePoint.x - stagePos.value.x) / oldScale,
        y: (stagePoint.y - stagePos.value.y) / oldScale,
      };

      stageScale.value = nextScale;
      stagePos.value = {
        x: stagePoint.x - worldPos.x * nextScale,
        y: stagePoint.y - worldPos.y * nextScale,
      };
      return;
    }

    // eraser preview
    if (tool.value === 'eraser') {
      const cp = getEventClientPoint(evt);
      if (cp) eraserPreview.value = { visible: true, x: cp.x, y: cp.y };
    }

    // pan
    if (isPanning.value && panStart.value && panStageStart.value) {
      const p = getStagePointFromEvent(evt);
      if (!p) return;

      stagePos.value = {
        x: panStageStart.value.x + (p.x - panStart.value.x),
        y: panStageStart.value.y + (p.y - panStart.value.y),
      };
      return;
    }

    if (!isDrawing.value) return;

    if (tool.value === 'eraser' && eraserMode.value === 'object') {
      eraseObjectsAtPoint(pos);
      return;
    }

    // marquee selection rect
    if (tool.value === 'select' && selectionRect.value.visible && startPoint.value) {
      selectionRect.value.w = pos.x - startPoint.value.x;
      selectionRect.value.h = pos.y - startPoint.value.y;
      return;
    }

    const id = activeId.value;
    if (!id) return;

    const idx = items.value.findIndex(x => x.id === id);
    if (idx === -1) return;

    const current = items.value[idx];

    // pen/eraser: append points
    if (
      current.type === 'line' &&
      (tool.value === 'pen' || (tool.value === 'eraser' && eraserMode.value === 'stroke'))
    ) {
      pendingLinePoints.push(pos.x, pos.y);
      scheduleLinePointFlush();
      return;
    }

    // rect resizing
    if (startPoint.value && current.type === 'rect' && tool.value === 'rect') {
      const dx = pos.x - startPoint.value.x;
      const dy = pos.y - startPoint.value.y;
      const w = eShift.value ? Math.sign(dx) * Math.min(Math.abs(dx), Math.abs(dy)) : dx;
      const h = eShift.value ? Math.sign(dy) * Math.min(Math.abs(dx), Math.abs(dy)) : dy;
      items.value[idx] = { ...current, width: w, height: h };
      return;
    }

    // circle resizing
    if (startPoint.value && current.type === 'circle' && tool.value === 'circle') {
      const x1 = startPoint.value.x;
      const y1 = startPoint.value.y;
      const x2 = pos.x;
      const y2 = pos.y;

      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2;

      let rx = Math.abs(x2 - x1) / 2;
      let ry = Math.abs(y2 - y1) / 2;

      if (eShift.value) {
        const r = Math.max(rx, ry);
        rx = r;
        ry = r;
      }

      items.value[idx] = { ...current, x: cx, y: cy, radiusX: rx, radiusY: ry };
      return;
    }

    // arrow resizing
    if (startPoint.value && current.type === 'arrow' && tool.value === 'arrow') {
      let x2 = pos.x;
      let y2 = pos.y;

      if (eShift.value) {
        const dx = pos.x - startPoint.value.x;
        const dy = pos.y - startPoint.value.y;
        if (Math.abs(dx) > Math.abs(dy)) y2 = startPoint.value.y;
        else x2 = startPoint.value.x;
      }

      items.value[idx] = { ...current, points: [startPoint.value.x, startPoint.value.y, x2, y2] };
    }
  }

  function onPointerUp(e?: Konva.KonvaEventObject<AnyInputEvent> | AnyInputEvent) {
    blockDragAfterDoubleClick.value = false;

    // release pointer capture + pointers cleanup
    const evt = getEventFromKonvaOrNative(e);
    if (evt) {
      const pointerId = getPointerLikeId(evt);

      if (pointerId !== null) {
        const domTarget = (evt.target as HTMLElement | null) ?? null;
        try {
          domTarget?.releasePointerCapture?.(pointerId);
        } catch {
          /* empty */
        }
        activePointers.value.delete(pointerId);
      } else if (isTouchEvent(evt)) {
        // Touch end: убираем changedTouches
        for (const t of Array.from(evt.changedTouches)) activePointers.value.delete(t.identifier);
      }

      if (activePointers.value.size < 2) pinchState.value = null;
    } else {
      activePointers.value.clear();
      pinchState.value = null;
    }

    if (isDraggingObject.value || isDraggingSelection.value) {
      return;
    }

    // finish pan
    isPanning.value = false;
    panStart.value = null;
    panStageStart.value = null;

    // hide eraser preview
    eraserPreview.value.visible = false;
    if (linePointsRaf) {
      cancelAnimationFrame(linePointsRaf);
      linePointsRaf = null;
    }
    flushPendingLinePoints();

    // finish marquee selection
    if (drawToolAtStart.value === 'select' && selectionRect.value.visible) {
      const sr = normalizeRect({
        x: selectionRect.value.x,
        y: selectionRect.value.y,
        w: selectionRect.value.w,
        h: selectionRect.value.h,
      });

      // маленькое движение считаем кликом (marquee не делаем)
      if (sr.w < 3 && sr.h < 3) {
        selectionRect.value = { visible: false, x: 0, y: 0, w: 0, h: 0 };
        selectionRectAdditive.value = false;
        selectionRectToggle.value = false;

        isDrawing.value = false;
        activeId.value = null;
        startPoint.value = null;
        drawToolAtStart.value = null;

        requestContextPanelUpdate();
        return;
      }

      const st = getStage();
      if (st) {
        const newlySelected: string[] = [];

        const t = st.getAbsoluteTransform().copy(); // world -> client
        const p1 = t.point({ x: sr.x, y: sr.y });
        const p2 = t.point({ x: sr.x + sr.w, y: sr.y + sr.h });

        const srClient: RectXYWH = {
          x: Math.min(p1.x, p2.x),
          y: Math.min(p1.y, p2.y),
          w: Math.abs(p2.x - p1.x),
          h: Math.abs(p2.y - p1.y),
        };

        for (const it of items.value) {
          const node = st.findOne(`#${it.id}`);
          if (!node) continue;

          const r = node.getClientRect({ skipStroke: false });
          if (rectIntersects(srClient, { x: r.x, y: r.y, w: r.width, h: r.height }))
            newlySelected.push(it.id);
        }

        if (selectionRectToggle.value) {
          const set = new Set(selectedIds.value);
          for (const id of newlySelected) {
            if (set.has(id)) set.delete(id);
            else set.add(id);
          }
          selectedIds.value = Array.from(set);
        } else if (selectionRectAdditive.value) {
          const set = new Set(selectedIds.value);
          for (const id of newlySelected) set.add(id);
          selectedIds.value = Array.from(set);
        } else {
          selectedIds.value = newlySelected;
        }

        // ✅ критичный фикс: primary обязателен, иначе transformer/outlines “плывут”
        selectedPrimaryId.value = selectedIds.value.at(-1) ?? null;
        selectInteractionMode.value = 'move';
      }

      selectionRect.value = { visible: false, x: 0, y: 0, w: 0, h: 0 };
      selectionRectAdditive.value = false;
      selectionRectToggle.value = false;
    }

    const finishedId = activeId.value;
    const finishedItem = finishedId ? items.value.find(i => i.id === finishedId) : null;

    if (
      finishedId &&
      finishedItem?.type === 'line' &&
      (drawToolAtStart.value === 'pen' ||
        (drawToolAtStart.value === 'eraser' && eraserMode.value === 'stroke'))
    ) {
      nextTick(() => {
        normalizeLinePositionToPoints(finishedId);
      });
    }

    eraserGestureHasCheckpoint = false;
    erasedObjectIdsInGesture.clear();

    isDrawing.value = false;
    activeId.value = null;
    startPoint.value = null;
    drawToolAtStart.value = null;
    interactionMode.value = 'idle';

    requestContextPanelUpdate();
  }

  /* ========================================================================
   *  SECTION: Global hotkeys
   * ====================================================================== */
  function onKeyDown(e: KeyboardEvent): void {
    if (textEditing.value) return;
    if (showSaveModal.value || showLeaveModal.value || showBoardsModal.value) return;

    eShift.value = e.shiftKey;
    if (e.code === 'Space') spacePanning.value = true;

    const isCtrlOrMeta = e.ctrlKey || e.metaKey;

    if (e.key === 'Escape') {
      e.preventDefault();

      if (isDrawing.value || selectionRect.value.visible || isPanning.value) {
        onPointerUp();
        return;
      }

      if (selectInteractionMode.value === 'transform' && selectedIds.value.length > 0) {
        selectInteractionMode.value = 'move';
        transformStartRotation.value = null;
        rotationOverlay.value.visible = false;
        requestContextPanelUpdate();
        return;
      }

      if (selectedIds.value.length > 0) {
        clearSelection();
        hideContextPanel();
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      isOptionsOpen.value = !isOptionsOpen.value;
      return;
    }

    if (isTypingTarget(e.target)) return;

    if (isCtrlOrMeta && !e.altKey && !e.shiftKey && e.code === 'KeyA') {
      e.preventDefault();
      selectAll();
      return;
    }

    if (isCtrlOrMeta && !e.altKey && !e.shiftKey && e.code === 'KeyZ') {
      e.preventDefault();
      undo();
      return;
    }

    if (
      (isCtrlOrMeta && !e.altKey && !e.shiftKey && e.code === 'KeyY') ||
      (isCtrlOrMeta && e.shiftKey && !e.altKey && e.code === 'KeyZ')
    ) {
      e.preventDefault();
      redo();
      return;
    }

    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      deleteSelection();
      return;
    }

    if (isCtrlOrMeta && !e.altKey && !e.shiftKey && e.code === 'KeyC') {
      e.preventDefault();
      copySelection();
      return;
    }

    if (isCtrlOrMeta && !e.altKey && !e.shiftKey && e.code === 'KeyV') {
      e.preventDefault();
      pasteClipboard();
      return;
    }

    if (isCtrlOrMeta && !e.altKey && !e.shiftKey && e.code === 'KeyD') {
      e.preventDefault();
      duplicateSelection();
      return;
    }

    switch (e.code) {
      case 'KeyV':
        tool.value = 'select';
        break;
      case 'KeyP':
        tool.value = 'pen';
        break;
      case 'KeyE':
        tool.value = 'eraser';
        break;
      case 'KeyR':
        tool.value = 'rect';
        break;
      case 'KeyO':
        tool.value = 'circle';
        break;
      case 'KeyA':
        tool.value = 'arrow';
        break;
      case 'KeyT':
        tool.value = 'text';
        break;
      case 'Digit1':
        penKind.value = 'pen';
        break;
      case 'Digit2':
        penKind.value = 'marker';
        break;
      case 'Digit3':
        penKind.value = 'highlighter';
        break;
    }
  }

  function onKeyUp(e: KeyboardEvent): void {
    eShift.value = e.shiftKey;
    if (e.code === 'Space') spacePanning.value = false;
  }

  /* ========================================================================
   *  SECTION: Global pointer up/cancel
   *  ✅ фикс marquee: НЕ стопаем, если selectionRect активен
   * ====================================================================== */
  function onGlobalPointerUp(e: PointerEvent): void {
    const hasActiveInteraction =
      isDrawing.value ||
      isPanning.value ||
      isDraggingObject.value ||
      isDraggingSelection.value ||
      selectionRect.value.visible ||
      activePointers.value.size > 0 ||
      pinchState.value !== null;
    if (!hasActiveInteraction) return;

    onPointerUp(e);
  }

  /* ========================================================================
   *  SECTION: Window listeners (vueuse)
   * ====================================================================== */
  function onWindowBlur(): void {
    spacePanning.value = false;
    eShift.value = false;
    interactionMode.value = 'idle';
    transformStartRotation.value = null;
    rotationOverlay.value.visible = false;

    isDraggingObject.value = false;
    isDraggingSelection.value = false;
    dragGroup.value = null;
    unlockInteractionUi();

    onPointerUp();
  }

  onMounted(() => {
    useEventListener(window, 'beforeunload', onBeforeUnload);
    useEventListener(window, 'pointerup', onGlobalPointerUp, { capture: true });
    useEventListener(window, 'pointercancel', onGlobalPointerUp, { capture: true });
    useEventListener(window, 'blur', onWindowBlur);
    useEventListener(window, 'keydown', onKeyDown);
    useEventListener(window, 'keyup', onKeyUp);
  });

  onBeforeUnmount(() => {
    boardsListRequestId += 1;
    boardLoadRequestId += 1;

    if (ctxRaf) {
      cancelAnimationFrame(ctxRaf);
      ctxRaf = null;
    }

    if (linePointsRaf) {
      cancelAnimationFrame(linePointsRaf);
      linePointsRaf = null;
    }

    if (markDirtyRaf) {
      cancelAnimationFrame(markDirtyRaf);
      markDirtyRaf = null;
    }

    konvaConfigCache.clear();
  });

  /* ========================================================================
   *  SECTION: Router
   * ====================================================================== */
  const router = useRouter();

  function goHome(): void {
    router.push('/');
  }

  /* ========================================================================
   *  SECTION: Route leave guard
   * ====================================================================== */
  onBeforeRouteLeave(to => {
    if (!isDirty.value) return true;

    pendingRoute.value = to.fullPath;
    showLeaveModal.value = true;
    return false;
  });
</script>

<style scoped>
  :global(canvas) {
    touch-action: none;
  }

  .board-surface {
    background-image:
      radial-gradient(1200px 600px at 110% -10%, rgba(91, 91, 255, 0.08), transparent 60%),
      radial-gradient(900px 500px at -10% 110%, rgba(14, 165, 233, 0.06), transparent 58%),
      linear-gradient(180deg, #fbfcfe, #ffffff 25%);
  }

  .options-slide-enter-active,
  .options-slide-leave-active {
    transition:
      opacity 180ms ease,
      transform 180ms ease;
  }

  .options-slide-enter-from,
  .options-slide-leave-to {
    opacity: 0;
    transform: translateX(-8px);
  }
</style>

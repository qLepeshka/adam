import type Konva from 'konva';

/* =========================================================================
 * Core board domain types
 * ========================================================================= */
export type Tool = 'select' | 'pen' | 'eraser' | 'rect' | 'circle' | 'arrow' | 'text';

export type ToolSettings = {
  strokeColor: string;
  fillColor: string;
  strokeWidth: number;
  fontSize: number;
  fontFamily: string;
};

export type BoardItemBase = {
  id: string;
  rotation?: number;
  groupId?:
    | string
    | null; /** Идентификатор группы. Если задан — объект считается частью группы. null/undefined = не в группе. */
};

export type BoardLineItem = BoardItemBase & {
  type: 'line';
  points: number[];
  stroke: string;
  strokeWidth: number;
  /**
   * Например:
   * - 'source-over' (обычная линия)
   * - 'destination-out' (ластик)
   * - 'multiply' (маркер/выделитель)
   */
  gco: GlobalCompositeOperation;
  opacity?: number;
  lineCap?: 'round' | 'square' | 'butt';
  lineJoin?: 'round' | 'bevel' | 'miter';
  tension?: number;
};

export type BoardRectItem = BoardItemBase & {
  type: 'rect';
  x: number;
  y: number;
  width: number;
  height: number;

  stroke: string;
  strokeWidth: number;
  fill: string;

  cornerRadius?: number;
};

export type BoardCircleItem = BoardItemBase & {
  type: 'circle';
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;

  stroke: string;
  strokeWidth: number;
  fill: string;
};

export type BoardArrowItem = BoardItemBase & {
  type: 'arrow';
  x: number;
  y: number;
  points: number[]; // [x1, y1, x2, y2] (в мировых координатах)

  stroke: string;
  strokeWidth: number;
};

export type BoardTextItem = BoardItemBase & {
  type: 'text';
  x: number;
  y: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  fill: string;
};

export type BoardItem =
  | BoardLineItem
  | BoardRectItem
  | BoardCircleItem
  | BoardArrowItem
  | BoardTextItem;

/* =========================================================================
 * Types that were declared inside pages/board/index.vue (moved out)
 * ========================================================================= */

// meta/doc pieces (используются в boardIo и в страницах)
export type BoardBackground = 'grid' | 'lines' | 'blank';

export type BoardMeta = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type BoardListItem = { meta: BoardMeta };

// local helper types
export type TabKey = 'tool' | 'board';

export type PenKind = 'pen' | 'marker' | 'highlighter';

export type EraserMode = 'stroke' | 'object';

export type InteractionMode = 'idle' | 'move' | 'transform' | 'draw' | 'marquee' | 'pan';

export type AnyInputEvent = MouseEvent | PointerEvent | TouchEvent;

export type PointerXY = { x: number; y: number };

export type StageSize = { width: number; height: number };
export type StagePos = { x: number; y: number };
export type RectXYWH = { x: number; y: number; w: number; h: number };

export type KonvaStageRef = { getNode?: () => Konva.Stage; getStage?: () => Konva.Stage };

export type Snapshot = {
  items: BoardItem[];
  selectedIds: string[];
  selectedPrimaryId: string | null;
  stageScale: number;
  stagePos: StagePos;
};

export type SelectionOutline = { id: string; x: number; y: number; w: number; h: number };

export type SelectionRectState = { visible: boolean; x: number; y: number; w: number; h: number };

export type EraserPreviewState = { visible: boolean; x: number; y: number };

export type PinchState = {
  startDist: number;
  startScale: number;
  startPos: StagePos;
  stageCenterAtStart: PointerXY;
};

export type DragGroupState = {
  leaderId: string;
  leaderStart: StagePos;
  itemsStart: Record<string, StagePos>;
};

export type ContextPanelState = { visible: boolean; style: Record<string, string> };

export type PendingLeave = null | (() => void);
export type PendingRoute = null | string;

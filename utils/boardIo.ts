import type {
  BoardBackground,
  BoardItem,
  BoardListItem,
  BoardMeta,
  ToolSettings,
} from '~/types/board';

export type BoardDocV1 = {
  schemaVersion: 1;
  meta: BoardMeta;
  board: {
    background: { mode: BoardBackground; gridStep: number };
    viewport: { scale: number; pos: { x: number; y: number } };
    items: BoardItem[];
    toolDefaults?: ToolSettings;
  };
};

export const BOARD_LIMITS = {
  maxItems: 3000,
  maxJsonBytes: 2_000_000, // ~2MB
  maxLinePoints: 20_000, // чисел (x,y,x,y...) на одну линию
  maxTextLen: 10_000,
} as const;

export type BoardIoErrorCode =
  | 'invalid_doc'
  | 'too_many_items'
  | 'json_too_large'
  | 'line_points_too_large'
  | 'text_too_long'
  | 'api_error';

export type BoardIoError = { code: BoardIoErrorCode; message: string };

function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

export function buildBoardDocV1(params: {
  id: string;
  title: string;
  createdAt?: string;
  updatedAt?: string;
  items: BoardItem[];
  viewport: { scale: number; pos: { x: number; y: number } };
  background: { mode: BoardBackground; gridStep: number };
  toolDefaults?: ToolSettings;
}): BoardDocV1 {
  const now = new Date().toISOString();
  const createdAt = params.createdAt || now;
  const updatedAt = params.updatedAt || now;
  return {
    schemaVersion: 1,
    meta: {
      id: params.id,
      title: params.title.trim(),
      createdAt,
      updatedAt,
    },
    board: {
      background: params.background,
      viewport: params.viewport,
      items: params.items,
      toolDefaults: params.toolDefaults,
    },
  };
}

function isBoardDocV1(v: unknown): v is BoardDocV1 {
  if (typeof v !== 'object' || v === null) return false;
  const doc = v as Record<string, unknown>;
  if (doc.schemaVersion !== 1) return false;

  const meta = doc.meta;
  const board = doc.board;
  if (typeof meta !== 'object' || meta === null) return false;
  if (typeof board !== 'object' || board === null) return false;

  const items = (board as Record<string, unknown>).items;
  return Array.isArray(items);
}

export function validateBoardDocForSave(
  doc: BoardDocV1,
): { ok: true } | { ok: false; error: BoardIoError } {
  if (!isNonEmptyString(doc.meta.id)) {
    return {
      ok: false,
      error: { code: 'invalid_doc', message: 'Некорректный ID доски.' },
    };
  }

  if (!isNonEmptyString(doc.meta.title)) {
    return {
      ok: false,
      error: { code: 'invalid_doc', message: 'Название доски не задано.' },
    };
  }

  if (!isNonEmptyString(doc.meta.createdAt) || Number.isNaN(Date.parse(doc.meta.createdAt))) {
    return {
      ok: false,
      error: { code: 'invalid_doc', message: 'Некорректная дата создания доски.' },
    };
  }

  if (!isNonEmptyString(doc.meta.updatedAt) || Number.isNaN(Date.parse(doc.meta.updatedAt))) {
    return {
      ok: false,
      error: { code: 'invalid_doc', message: 'Некорректная дата обновления доски.' },
    };
  }

  if (
    doc.board.background.mode !== 'grid' &&
    doc.board.background.mode !== 'lines' &&
    doc.board.background.mode !== 'blank'
  ) {
    return {
      ok: false,
      error: { code: 'invalid_doc', message: 'Некорректный режим фона доски.' },
    };
  }

  if (!isFiniteNumber(doc.board.background.gridStep) || doc.board.background.gridStep <= 0) {
    return {
      ok: false,
      error: { code: 'invalid_doc', message: 'Некорректный шаг сетки доски.' },
    };
  }

  if (!isFiniteNumber(doc.board.viewport.scale) || doc.board.viewport.scale <= 0) {
    return {
      ok: false,
      error: { code: 'invalid_doc', message: 'Некорректный масштаб доски.' },
    };
  }

  if (!isFiniteNumber(doc.board.viewport.pos.x) || !isFiniteNumber(doc.board.viewport.pos.y)) {
    return {
      ok: false,
      error: { code: 'invalid_doc', message: 'Некорректная позиция viewport.' },
    };
  }

  const items = doc.board.items;

  if (items.length > BOARD_LIMITS.maxItems) {
    return {
      ok: false,
      error: {
        code: 'too_many_items',
        message: `Слишком много объектов: ${items.length} (лимит ${BOARD_LIMITS.maxItems}).`,
      },
    };
  }

  for (const it of items) {
    if (!isNonEmptyString(it.id)) {
      return {
        ok: false,
        error: { code: 'invalid_doc', message: 'Обнаружен объект без корректного ID.' },
      };
    }

    if (it.rotation !== undefined && !isFiniteNumber(it.rotation)) {
      return {
        ok: false,
        error: { code: 'invalid_doc', message: `Некорректный rotation у объекта ${it.id}.` },
      };
    }

    if (
      it.type !== 'line' &&
      it.type !== 'rect' &&
      it.type !== 'circle' &&
      it.type !== 'arrow' &&
      it.type !== 'text'
    ) {
      return {
        ok: false,
        error: {
          code: 'invalid_doc',
          message: `Неизвестный тип объекта: ${String((it as { type?: unknown }).type)}.`,
        },
      };
    }

    if (it.type === 'line') {
      const pts = it.points ?? [];
      if (!Array.isArray(pts) || pts.length < 2 || pts.length % 2 !== 0) {
        return {
          ok: false,
          error: {
            code: 'invalid_doc',
            message: `Некорректные точки линии у объекта ${it.id}.`,
          },
        };
      }

      if (pts.some(p => !isFiniteNumber(p))) {
        return {
          ok: false,
          error: {
            code: 'invalid_doc',
            message: `Линия ${it.id} содержит нечисловые координаты.`,
          },
        };
      }

      if (pts.length > BOARD_LIMITS.maxLinePoints) {
        return {
          ok: false,
          error: {
            code: 'line_points_too_large',
            message: `Слишком тяжёлая линия: ${pts.length} точек (лимит ${BOARD_LIMITS.maxLinePoints}).`,
          },
        };
      }
    }

    if (it.type === 'rect') {
      if (
        !isFiniteNumber(it.x) ||
        !isFiniteNumber(it.y) ||
        !isFiniteNumber(it.width) ||
        !isFiniteNumber(it.height) ||
        !isFiniteNumber(it.strokeWidth)
      ) {
        return {
          ok: false,
          error: {
            code: 'invalid_doc',
            message: `Некорректные геометрические параметры прямоугольника ${it.id}.`,
          },
        };
      }
    }

    if (it.type === 'circle') {
      if (
        !isFiniteNumber(it.x) ||
        !isFiniteNumber(it.y) ||
        !isFiniteNumber(it.radiusX) ||
        !isFiniteNumber(it.radiusY) ||
        !isFiniteNumber(it.strokeWidth)
      ) {
        return {
          ok: false,
          error: {
            code: 'invalid_doc',
            message: `Некорректные параметры окружности ${it.id}.`,
          },
        };
      }

      if (it.radiusX < 0 || it.radiusY < 0) {
        return {
          ok: false,
          error: {
            code: 'invalid_doc',
            message: `Отрицательный радиус у объекта ${it.id}.`,
          },
        };
      }
    }

    if (it.type === 'arrow') {
      if (
        !isFiniteNumber(it.x) ||
        !isFiniteNumber(it.y) ||
        !Array.isArray(it.points) ||
        it.points.length !== 4 ||
        it.points.some(p => !isFiniteNumber(p)) ||
        !isFiniteNumber(it.strokeWidth)
      ) {
        return {
          ok: false,
          error: { code: 'invalid_doc', message: `Некорректные параметры стрелки ${it.id}.` },
        };
      }
    }

    if (it.type === 'text') {
      if (
        !isFiniteNumber(it.x) ||
        !isFiniteNumber(it.y) ||
        !isFiniteNumber(it.fontSize) ||
        !isNonEmptyString(it.fontFamily)
      ) {
        return {
          ok: false,
          error: { code: 'invalid_doc', message: `Некорректные параметры текста ${it.id}.` },
        };
      }

      const t = String(it.text ?? '');
      if (t.length > BOARD_LIMITS.maxTextLen) {
        return {
          ok: false,
          error: {
            code: 'text_too_long',
            message: `Слишком длинный текст: ${t.length} символов (лимит ${BOARD_LIMITS.maxTextLen}).`,
          },
        };
      }
    }
  }

  const json = JSON.stringify(doc);
  const bytes = utf8ByteLength(json);
  if (bytes > BOARD_LIMITS.maxJsonBytes) {
    return {
      ok: false,
      error: {
        code: 'json_too_large',
        message: `Слишком большой файл доски: ${(bytes / 1024).toFixed(0)} KB (лимит ${(BOARD_LIMITS.maxJsonBytes / 1024).toFixed(0)} KB).`,
      },
    };
  }

  return { ok: true };
}

export function stringifyBoardDoc(
  doc: BoardDocV1,
): { ok: true; json: string } | { ok: false; error: BoardIoError } {
  const vr = validateBoardDocForSave(doc);
  if (!vr.ok) return vr;
  return { ok: true, json: JSON.stringify(doc, null, 2) };
}

export function parseBoardDoc(
  text: string,
): { ok: true; doc: BoardDocV1 } | { ok: false; error: BoardIoError } {
  try {
    const raw: unknown = JSON.parse(text);
    if (!isBoardDocV1(raw)) {
      return {
        ok: false,
        error: {
          code: 'invalid_doc',
          message: 'Файл не похож на доску или версия не поддерживается.',
        },
      };
    }
    const doc = raw;
    const vr = validateBoardDocForSave(doc);
    if (!vr.ok) return vr;
    return { ok: true, doc };
  } catch {
    return { ok: false, error: { code: 'invalid_doc', message: 'Не удалось прочитать JSON.' } };
  }
}

export function downloadJsonFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function readJsonFile(file: File): Promise<string> {
  return await file.text();
}

/**
 * API: список досок
 * (каркас под реальный сервер)
 */
export async function apiListBoards(): Promise<
  { ok: true; boards: BoardListItem[] } | { ok: false; error: BoardIoError }
> {
  try {
    const payload = await $fetch<unknown>('/api/boards', { method: 'GET' });
    if (!Array.isArray(payload)) {
      return {
        ok: false,
        error: { code: 'invalid_doc', message: 'Сервер вернул некорректный список досок.' },
      };
    }

    const boards: BoardListItem[] = [];
    for (const row of payload) {
      if (typeof row !== 'object' || row === null) continue;
      const candidate = row as Partial<BoardListItem>;

      const id = candidate.meta?.id;
      const title = candidate.meta?.title;
      const createdAt = candidate.meta?.createdAt;
      const updatedAt = candidate.meta?.updatedAt;

      if (
        !isNonEmptyString(id) ||
        typeof title !== 'string' ||
        !isNonEmptyString(createdAt) ||
        !isNonEmptyString(updatedAt)
      ) {
        continue;
      }

      boards.push({
        meta: {
          id,
          title,
          createdAt,
          updatedAt,
        },
      });
    }

    return { ok: true, boards };
  } catch {
    return {
      ok: false,
      error: { code: 'api_error', message: 'Не удалось получить список досок.' },
    };
  }
}

/**
 * API: загрузка доски
 */
export async function apiLoadBoard(
  boardId: string,
): Promise<{ ok: true; doc: BoardDocV1 } | { ok: false; error: BoardIoError }> {
  try {
    const doc = await $fetch<unknown>(`/api/boards/${encodeURIComponent(boardId)}`, {
      method: 'GET',
    });

    if (!isBoardDocV1(doc)) {
      return {
        ok: false,
        error: { code: 'invalid_doc', message: 'Сервер вернул некорректный документ доски.' },
      };
    }

    const vr = validateBoardDocForSave(doc);
    if (!vr.ok) return vr;

    return { ok: true, doc };
  } catch {
    return {
      ok: false,
      error: { code: 'api_error', message: 'Не удалось загрузить доску с сервера.' },
    };
  }
}

/**
 * API: сохранение доски
 */
export async function apiSaveBoard(
  boardId: string,
  doc: BoardDocV1,
): Promise<{ ok: true } | { ok: false; error: BoardIoError }> {
  const vr = validateBoardDocForSave(doc);
  if (!vr.ok) return vr;

  try {
    await $fetch(`/api/boards/${encodeURIComponent(boardId)}`, { method: 'PUT', body: doc });
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: { code: 'api_error', message: 'Не удалось сохранить доску на сервер.' },
    };
  }
}

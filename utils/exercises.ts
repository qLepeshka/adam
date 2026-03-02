/**
 * Утилиты для работы с упражнениями (упражнения с пропусками, уникальные идентификаторы, склонения).
 * @module utils/exercises
 */

/**
 * Внутренний счётчик для `uid()`.
 * Нужен как дополнительная "соль", чтобы уменьшить шанс коллизий,
 * когда `uid()` вызывается несколько раз в одну миллисекунду.
 * Не предназначен для прямого использования.
 */
import type { FileAsset } from '~/types/textbooks/builder';

let __uidSeq = 0;

/**
 * Генерирует уникальный идентификатор для элементов UI/черновиков.
 *
 * ⚠️ Важно:
 * - Подходит для фронтенда (временные id в редакторе/драфте), но **не** как
 *   глобальный/серверный идентификатор.
 * - Идентификатор не стабилен между перезагрузками страницы.
 *
 * Формат: `prefix-<timestamp>-<seq>-<random>`
 *
 * @param prefix - Префикс для визуального обозначения типа сущности
 *                 (например: `s` - предложение, `g` - пропуск, `o` - опция, `w` - слово, `d` - черновик)
 * @returns Строковый id, удобный для `key`, локальных ссылок и черновых сущностей
 *
 * @example
 * uid('s') // "s-1700000000000-12-k3f9a1bz"
 * uid('o') // "o-1700000000001-13-2m8xq0la"
 */
export function uid(prefix = 'id'): string {
  __uidSeq = (__uidSeq + 1) % 1_000_000;
  return `${prefix}-${Date.now()}-${__uidSeq}-${Math.random().toString(36).slice(2, 10)}`;
}

export function deepClone<T>(v: T): T {
  /** Глубокое клонирование через JSON (ограничения) */
  return JSON.parse(JSON.stringify(v)) as T;
}

export function assetToSrc(a: FileAsset | null | undefined): string {
  if (!a) return '';
  return a.kind === 'url' ? a.url : `data:${a.mime};base64,${a.base64}`;
}

export function normalizeAsset(a: unknown): FileAsset | null {
  if (typeof a === 'string') {
    const url = a.trim();
    return url ? { kind: 'url', url } : null;
  }
  if (!a || typeof a !== 'object') return null;

  const kind = (a as any).kind;
  const maybeUrl = String((a as any).url ?? (a as any).src ?? (a as any).value ?? '').trim();

  if (kind === 'url') {
    const url = String((a as any).url ?? '').trim();
    return url ? { kind: 'url', url } : null;
  }
  if (!kind && maybeUrl) return { kind: 'url', url: maybeUrl };

  if (kind === 'base64') {
    const base64 = String((a as any).base64 ?? '').trim();
    const mime = String((a as any).mime ?? '').trim();
    if (!base64 || !mime) return null;

    const name = (a as any).name ? String((a as any).name) : undefined;
    const size =
      typeof (a as any).size === 'number' && Number.isFinite((a as any).size)
        ? (a as any).size
        : undefined;

    return { kind: 'base64', base64, mime, name, size };
  }

  return null;
}

/**
 * Возвращает правильную форму слова по числу для русского языка.
 *
 * Используется для подписей вида:
 * - `1 пропуск`
 * - `2 пропуска`
 * - `5 пропусков`
 *
 * @param n - Число (может быть отрицательным — берётся модуль)
 * @param forms - Три формы слова: `[форма для 1, форма для 2-4, форма для 5-0]`
 * @returns Одна из форм в зависимости от `n`
 *
 * @example
 * declOfNum(1, ['слово', 'слова', 'слов'])   // "слово"
 * declOfNum(2, ['слово', 'слова', 'слов'])   // "слова"
 * declOfNum(5, ['слово', 'слова', 'слов'])   // "слов"
 * declOfNum(21, ['пропуск', 'пропуска', 'пропусков']) // "пропуск"
 */
export function declOfNum(n: number, forms: readonly [string, string, string]) {
  const abs = Math.abs(n) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (n1 > 1 && n1 < 5) return forms[1];
  if (n1 === 1) return forms[0];
  return forms[2];
}

/**
 * Детерминированно перемешивает массив по seed.
 *
 * Гарантия:
 * - При одинаковых `arr` и `seed` результат будет одинаковым,
 *   что удобно для UI (чтобы порядок не "скакал" при ререндерах)
 *
 * ⚠️ Важно:
 * - Функция **не** мутирует исходный массив — возвращает новый
 * - Это не криптографически стойкая случайность (для UI более чем достаточно)
 *
 * @typeParam T - Тип элементов массива
 * @param arr - Исходный массив
 * @param seed - Seed-строка, которая фиксирует порядок перемешивания
 *               (например: `"wtd:words:<ids>"`)
 * @returns Новый массив с теми же элементами в перемешанном порядке
 *
 * @example
 * const a = [1,2,3,4];
 * seededShuffle(a, 'seed') // например: [3,1,4,2]
 * seededShuffle(a, 'seed') // снова: [3,1,4,2]
 * // исходный массив не изменился
 * a // [1,2,3,4]
 */
export function seededShuffle<T>(arr: T[], seed: string): T[] {
  const out = arr.slice();
  let h = 0;

  // Хэшируем seed в 32-битное число
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;

  // Fisher–Yates + простой LCG для детерминированных псевдослучайных индексов
  for (let i = out.length - 1; i > 0; i -= 1) {
    h = (h * 1664525 + 1013904223) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }

  return out;
}

// ======================================================
// Gap tokens helpers (shared between exercises)
// ======================================================

/**
 * Регулярное выражение для поиска токенов пропусков в сыром тексте.
 * Формат токена: `{{gap:<id>}}`
 *
 * @example
 * const match = "{{gap:g1}}".match(GAP_TOKEN_RE_SRC);
 * // match[1] === "g1"
 */
export const GAP_TOKEN_RE_SRC = /\{\{gap:([a-zA-Z0-9_-]+)\}\}/;

/**
 * Тип части текста, который может быть либо обычным текстом, либо пропуском
 */
export type GapTextPart = { type: 'text'; value: string } | { type: 'gap'; gapId: string };

/**
 * Создаёт новое глобальное регулярное выражение для поиска токенов пропусков.
 * Создание нового экземпляра при каждом вызове предотвращает проблемы с `lastIndex`.
 *
 * @returns Новое регулярное выражение с флагом 'g'
 */
export function gapReGlobal(): RegExp {
  // fresh regexp each call => no lastIndex surprises
  return new RegExp(GAP_TOKEN_RE_SRC.source, 'g');
}

/**
 * Извлекает все идентификаторы пропусков из текста.
 *
 * @param text - Текст для анализа
 * @returns Массив идентификаторов пропусков в порядке их появления
 *
 * @example
 * gapIdsFromText("{{gap:g1}} text {{gap:g2}}") // ["g1", "g2"]
 */
export function gapIdsFromText(text: string): string[] {
  const ids: string[] = [];
  const re = gapReGlobal();
  let m: RegExpExecArray | null;
  while ((m = re.exec(text ?? ''))) ids.push(m[1]);
  return ids;
}

/**
 * Извлекает уникальные идентификаторы пропусков из текста, сохраняя порядок первого вхождения.
 *
 * @param text - Текст для анализа
 * @returns Массив уникальных идентификаторов пропусков в порядке первого появления
 *
 * @example
 * uniqueGapIdsInText("{{gap:g1}} {{gap:g2}} {{gap:g1}}") // ["g1", "g2"]
 */
export function uniqueGapIdsInText(text: string): string[] {
  const ids = gapIdsFromText(text ?? '');
  const seen = new Set<string>();
  const out: string[] = [];
  for (const gid of ids) {
    if (seen.has(gid)) continue;
    seen.add(gid);
    out.push(gid);
  }
  return out;
}

/**
 * Преобразует сырой текст с токенами пропусков в отображаемый текст,
 * заменяя токены на визуальное представление пропуска.
 *
 * @param raw - Сырой текст с токенами `{{gap:<id>}}`
 * @param gapVisible - Строка для визуального представления пропуска (по умолчанию '___')
 * @returns Текст с заменёнными токенами на визуальное представление
 *
 * @example
 * toDisplayTextWithGaps("{{gap:g1}} text {{gap:g2}}") // "___ text ___"
 */
export function toDisplayTextWithGaps(raw: string, gapVisible = '___'): string {
  return String(raw ?? '').replace(gapReGlobal(), gapVisible);
}

/**
 * Генерирует новый свободный идентификатор пропуска.
 *
 * @param used - Set уже используемых идентификаторов
 * @param prefix - Префикс для идентификатора (по умолчанию 'g')
 * @returns Новый уникальный идентификатор пропуска, добавленный в Set `used`
 *
 * @example
 * const used = new Set(['g1', 'g2']);
 * nextFreeGid(used) // "g3" (и добавляет его в used)
 */
export function nextFreeGid(used: Set<string>, prefix = 'g'): string {
  let i = 1;
  while (used.has(`${prefix}${i}`)) i += 1;
  const id = `${prefix}${i}`;
  used.add(id);
  return id;
}

/**
 * Преобразует отображаемый текст (с `___`) в сырой текст (с `{{gap:<id>}}`),
 * сохраняя порядок идентификаторов из предыдущего сырого текста.
 *
 * @param display - Отображаемый текст с визуальными пропусками
 * @param prevRaw - Предыдущий сырой текст для извлечения порядка идентификаторов
 * @param gapVisible - Строка визуального представления пропуска (по умолчанию '___')
 * @returns Сырой текст с токенами пропусков
 *
 * @example
 * toRawTextWithGaps("___ text ___", "{{gap:g1}} text {{gap:g2}}")
 * // "{{gap:g1}} text {{gap:g2}}"
 */
export function toRawTextWithGaps(display: string, prevRaw: string, gapVisible = '___'): string {
  const ids = gapIdsFromText(prevRaw ?? '');
  const used = new Set(ids);
  let i = 0;

  return String(display ?? '').replaceAll(gapVisible, () => {
    const existing = ids[i];
    const gid = existing ?? nextFreeGid(used, 'g');
    i += 1;
    return `{{gap:${gid}}}`;
  });
}

/**
 * Создаёт сырой текст из массива идентификаторов пропусков.
 *
 * @param ids - Массив идентификаторов пропусков
 * @returns Сырой текст с токенами пропусков
 *
 * @example
 * buildPrevRawFromGapIds(['g1', 'g2', 'g3'])
 * // "{{gap:g1}}{{gap:g2}}{{gap:g3}}"
 */
export function buildPrevRawFromGapIds(ids: string[]): string {
  return ids.map(id => `{{gap:${id}}}`).join('');
}

/**
 * Подсчитывает количество вхождений подстроки в строку.
 *
 * @param haystack - Строка для поиска
 * @param needle - Подстрока для подсчёта
 * @returns Количество вхождений `needle` в `haystack`
 *
 * @example
 * countOccurrences("hello hello world", "hello") // 2
 */
export function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  let count = 0;
  let i = 0;
  while (true) {
    const p = haystack.indexOf(needle, i);
    if (p === -1) break;
    count += 1;
    i = p + needle.length;
  }
  return count;
}

/**
 * Обнаруживает единичное изменение количества пропусков (+1 или -1) между двумя отображаемыми текстами.
 * Используется в MatchWordsToGaps для сохранения стабильного соответствия идентификаторов.
 *
 * @param prevDisplay - Предыдущий отображаемый текст
 * @param nextDisplay - Следующий отображаемый текст
 * @param gapVisible - Строка визуального представления пропуска (по умолчанию '___')
 * @returns Информация о типе изменения и позиции, или `null` если изменение не единичное
 *
 * @example
 * findSingleGapEditIndex("text ___", "text ___ ___", "___")
 * // { kind: 'insert', index: 1 }
 */
export function findSingleGapEditIndex(
  prevDisplay: string,
  nextDisplay: string,
  gapVisible = '___',
): { kind: 'insert' | 'remove'; index: number } | null {
  const prevParts = String(prevDisplay ?? '').split(gapVisible);
  const nextParts = String(nextDisplay ?? '').split(gapVisible);

  const prevGaps = Math.max(0, prevParts.length - 1);
  const nextGaps = Math.max(0, nextParts.length - 1);

  if (nextGaps === prevGaps + 1) {
    let left = 0;
    while (left < prevParts.length && prevParts[left] === nextParts[left]) left += 1;

    let rightPrev = prevParts.length - 1;
    let rightNext = nextParts.length - 1;
    while (
      rightPrev >= left &&
      rightNext >= left &&
      prevParts[rightPrev] === nextParts[rightNext]
    ) {
      rightPrev -= 1;
      rightNext -= 1;
    }

    return { kind: 'insert', index: left };
  }

  if (nextGaps === prevGaps - 1) {
    let left = 0;
    while (left < nextParts.length && prevParts[left] === nextParts[left]) left += 1;

    let rightPrev = prevParts.length - 1;
    let rightNext = nextParts.length - 1;
    while (
      rightNext >= left &&
      rightPrev >= left &&
      prevParts[rightPrev] === nextParts[rightNext]
    ) {
      rightPrev -= 1;
      rightNext -= 1;
    }

    return { kind: 'remove', index: left };
  }

  return null;
}

/**
 * Разбивает текст на части: обычный текст и пропуски.
 *
 * @param text - Текст для разбора
 * @returns Массив частей текста с указанием типа
 *
 * @example
 * splitTextByGapTokens("text {{gap:g1}} more text")
 * // [
 * //   { type: 'text', value: 'text ' },
 * //   { type: 'gap', gapId: 'g1' },
 * //   { type: 'text', value: ' more text' }
 * // ]
 */
export function splitTextByGapTokens(text: string): GapTextPart[] {
  const parts: GapTextPart[] = [];
  const re = gapReGlobal();
  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = re.exec(text ?? ''))) {
    const start = m.index;
    const end = re.lastIndex;
    if (start > last) parts.push({ type: 'text', value: (text ?? '').slice(last, start) });
    parts.push({ type: 'gap', gapId: m[1] });
    last = end;
  }

  if (last < (text ?? '').length) parts.push({ type: 'text', value: (text ?? '').slice(last) });
  return parts;
}

/**
 * Очищает отображаемый текст, заменяя любые токены пропусков на визуальное представление.
 * Полезно, если в текст вставили реальные токены.
 *
 * @param display - Текст для очистки
 * @param gapVisible - Строка визуального представления пропуска (по умолчанию '___')
 * @returns Очищенный текст
 *
 * @example
 * sanitizeGapDisplay("text {{gap:g1}} here", "___")
 * // "text ___ here"
 */
export function sanitizeGapDisplay(display: string, gapVisible = '___'): string {
  return String(display ?? '').replace(gapReGlobal(), gapVisible);
}

/**
 * Алиас для `sanitizeGapDisplay`, специфичный для обработки ввода.
 *
 * @param display - Текст ввода для очистки
 * @param gapVisible - Строка визуального представления пропуска (по умолчанию '___')
 * @returns Очищенный текст
 */
export function sanitizeGapDisplayInput(display: string, gapVisible = '___'): string {
  return String(display ?? '').replace(gapReGlobal(), gapVisible);
}

/**
 * Удаляет дубликаты идентификаторов из массива, сохраняя порядок первого вхождения.
 *
 * @param ids - Массив идентификаторов (могут быть дубликаты)
 * @returns Массив уникальных идентификаторов в порядке первого появления
 *
 * @example
 * uniqueGapIdsPreserveOrder(['g1', 'g2', 'g1', 'g3', 'g2'])
 * // ['g1', 'g2', 'g3']
 */
export function uniqueGapIdsPreserveOrder(ids: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

/**
 * Результат преобразования отображаемого текста в сырой с сохранением стабильности идентификаторов
 */
export type StableGapTextResult = {
  /** Сырой текст с токенами пропусков */
  raw: string;
  /** Уникальные идентификаторы пропусков в порядке появления в тексте */
  orderedGapIds: string[];
  /** Идентификатор вставленного пропуска (если был) */
  insertedGid?: string;
  /** Идентификатор удалённого пропуска (если был) */
  removedGid?: string;
};

/**
 * Преобразует предыдущий сырой текст и следующий отображаемый текст в следующий сырой текст,
 * сохраняя стабильность идентификаторов пропусков (распознаёт ровно +1 / -1 изменение пропусков).
 *
 * @param prevRaw - Предыдущий сырой текст с токенами пропусков
 * @param nextDisplayInput - Следующий отображаемый текст (может содержать визуальные пропуски или токены)
 * @param gapVisible - Строка визуального представления пропуска (по умолчанию '___')
 * @returns Результат преобразования со стабильными идентификаторами
 */
export function stableRawFromDisplayEdit(
  prevRaw: string,
  nextDisplayInput: string,
  gapVisible = '___',
): StableGapTextResult {
  const prev = String(prevRaw ?? '');
  const prevDisplay = toDisplayTextWithGaps(prev, gapVisible);

  const nextDisplay = sanitizeGapDisplayInput(nextDisplayInput, gapVisible);

  const prevIds = gapIdsFromText(prev);
  const edit = findSingleGapEditIndex(prevDisplay, nextDisplay);

  let prevRawForMapping = prev;
  let insertedGid: string | undefined;
  let removedGid: string | undefined;

  if (edit?.kind === 'insert') {
    const used = new Set(prevIds);
    const newGid = nextFreeGid(used);
    insertedGid = newGid;

    const idsWithInsert = [...prevIds.slice(0, edit.index), newGid, ...prevIds.slice(edit.index)];

    prevRawForMapping = buildPrevRawFromGapIds(idsWithInsert);
  } else if (edit?.kind === 'remove') {
    const removeIndex = edit.index;
    removedGid = prevIds[removeIndex] ?? undefined;

    const idsAfterRemoval = prevIds.slice();
    if (removeIndex >= 0 && removeIndex < idsAfterRemoval.length) {
      idsAfterRemoval.splice(removeIndex, 1);
      prevRawForMapping = buildPrevRawFromGapIds(idsAfterRemoval);
    }
  }

  const raw = toRawTextWithGaps(nextDisplay, prevRawForMapping, gapVisible);
  const orderedGapIds = uniqueGapIdsPreserveOrder(gapIdsFromText(raw));

  return { raw, orderedGapIds, insertedGid, removedGid };
}

/**
 * Вставляет пропуск в позицию курсора, сохраняя стабильность идентификаторов.
 * Аналогично `MatchWordsToGaps.insertGapToken`.
 *
 * @param prevRaw - Предыдущий сырой текст
 * @param cursorStart - Начальная позиция курсора в отображаемом тексте
 * @param cursorEnd - Конечная позиция курсора в отображаемом тексте
 * @param gapVisible - Строка визуального представления пропуска (по умолчанию '___')
 * @returns Результат вставки с информацией для обновления UI
 */
export function stableInsertGapAtCursor(
  prevRaw: string,
  cursorStart: number,
  cursorEnd: number,
  gapVisible = '___',
): {
  raw: string;
  orderedGapIds: string[];
  insertedGid: string;
  nextCursorPos: number;
  nextDisplay: string;
} {
  const rawPrev = String(prevRaw ?? '');
  const displayPrev = toDisplayTextWithGaps(rawPrev, gapVisible);

  const start = Math.max(0, Math.min(cursorStart ?? displayPrev.length, displayPrev.length));
  const end = Math.max(start, Math.min(cursorEnd ?? start, displayPrev.length));

  const nextDisplay = displayPrev.slice(0, start) + gapVisible + displayPrev.slice(end);
  const gapsBefore = countOccurrences(displayPrev.slice(0, start), gapVisible);

  const prevIds = gapIdsFromText(rawPrev);
  const insertedGid = nextFreeGid(new Set(prevIds));

  const idsWithInsert = [
    ...prevIds.slice(0, gapsBefore),
    insertedGid,
    ...prevIds.slice(gapsBefore),
  ];

  const prevRawForMapping = buildPrevRawFromGapIds(idsWithInsert);
  const raw = toRawTextWithGaps(nextDisplay, prevRawForMapping, gapVisible);

  const orderedGapIds = uniqueGapIdsPreserveOrder(gapIdsFromText(raw));
  const nextCursorPos = start + gapVisible.length;

  return { raw, orderedGapIds, insertedGid, nextCursorPos, nextDisplay };
}

/**
 * Синхронизирует объекты пропусков с упорядоченным списком идентификаторов.
 * Удаляет устаревшие пропуски, добавляет новые и сохраняет существующие в правильном порядке.
 *
 * @typeParam TGap - Тип объекта пропуска
 * @param orderedGapIds - Упорядоченные идентификаторы пропусков (в порядке появления в тексте)
 * @param currentGaps - Текущие объекты пропусков
 * @param getId - Функция получения идентификатора из объекта пропуска
 * @param makeDefault - Функция создания объекта пропуска по умолчанию для нового идентификатора
 * @param repair - Опциональная функция "ремонта" существующего объекта пропуска
 * @returns Упорядоченный массив объектов пропусков, соответствующий `orderedGapIds`
 */
export function syncGapsByTextOrder<TGap>(
  orderedGapIds: string[],
  currentGaps: TGap[],
  getId: (g: TGap) => string,
  makeDefault: (gid: string) => TGap,
  repair?: (g: TGap) => TGap,
): TGap[] {
  const byId = new Map<string, TGap>();
  for (const g of currentGaps ?? []) byId.set(getId(g), g);

  const next: TGap[] = [];
  for (const gid of orderedGapIds) {
    const ex = byId.get(gid);
    next.push(ex ? (repair ? repair(ex) : ex) : makeDefault(gid));
  }
  return next;
}

/**
 * Определяет следующий активный идентификатор пропуска после редактирования.
 *
 * @param orderedGapIds - Упорядоченные идентификаторы пропусков после редактирования
 * @param current - Текущий активный идентификатор пропуска
 * @param insertedGid - Идентификатор вставленного пропуска (если был)
 * @param removedGid - Идентификатор удалённого пропуска (если был)
 * @returns Идентификатор следующего активного пропуска
 */
export function nextActiveGapId(
  orderedGapIds: string[],
  current: string,
  insertedGid?: string,
  removedGid?: string,
): string {
  const first = orderedGapIds[0] ?? '';

  if (removedGid && current === removedGid) return first;
  if (insertedGid) return insertedGid;
  if (!current || !orderedGapIds.includes(current)) return first;

  return current;
}

/**
 * Удаляет токен пропуска из сырого текста.
 *
 * @param raw - Сырой текст с токенами пропусков
 * @param gapId - Идентификатор пропуска для удаления
 * @returns Сырой текст без указанного токена пропуска
 *
 * @example
 * removeGapToken("text {{gap:g1}} more {{gap:g2}}", "g1")
 * // "text  more {{gap:g2}}"
 */
export function removeGapToken(raw: string, gapId: string): string {
  const escaped = String(gapId ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tokenRe = new RegExp(`\\{\\{gap:${escaped}\\}\\}`, 'g');
  return String(raw ?? '').replace(tokenRe, '');
}

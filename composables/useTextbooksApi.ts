/**
 * @file composables/useTextbooksApi.ts
 * @description
 * Composable для работы с API учебников и глав.
 *
 * Источник истины (бек):
 * - /textbooks
 * - /textbook-chapters
 *
 * Что делает:
 * - Типизированные запросы к API.
 * - Нормализация блоков и упражнений под UI.
 */
import {
  createExerciseEntity,
  isExerciseTaskType,
} from '~/components/exercises/factory/exerciseFactory';
import type {
  ChapterByIdResponseDto,
  CreateChapterRequestDto,
  CreateChapterResponseDto,
  CreateTextbookRequestDto,
  CreateTextbookResponseDto,
  DeleteTextbookResponseDto,
  PaginationDto,
  SaveChapterBlockDto,
  SyncTextbookResult,
  TextbookBlockDto,
  TextbookByIdResponseDto,
  TextbookDetails,
  TextbookListAuthorDto,
  TextbooksListQuery,
  TextbooksListResponseDto,
  UpdateChapterRequestDto,
  UpdateTextbookRequestDto,
  UpdateTextbookResponseDto,
} from '~/types/textbooks/api';
import type { ExercisePayload } from '~/types/exercises';
import type {
  Block,
  Chapter,
  ExerciseEntity,
  ExerciseTaskType,
  TextBlockData,
  VocabularyBlockData,
  VocabularyItem,
} from '~/types/textbooks/builder';
import type { TextbookListItem } from '~/types/textbooks/textbooks';

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null) return null;
  return value as Record<string, unknown>;
}

function toStringId(value: string | number): string {
  return String(value);
}

function toNumberId(value: string | number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function parseAuthor(author: unknown): TextbookListAuthorDto | undefined {
  if (!author) return undefined;

  if (typeof author === 'string') {
    try {
      const parsed = JSON.parse(author) as unknown;
      const rec = asRecord(parsed);
      if (!rec) return undefined;
      if (
        (typeof rec.id === 'string' || typeof rec.id === 'number') &&
        typeof rec.name === 'string'
      ) {
        return { id: rec.id, name: rec.name };
      }
      return undefined;
    } catch {
      return undefined;
    }
  }

  const rec = asRecord(author);
  if (!rec) return undefined;
  if ((typeof rec.id === 'string' || typeof rec.id === 'number') && typeof rec.name === 'string') {
    return { id: rec.id, name: rec.name };
  }

  return undefined;
}

function toVocabularyItem(item: unknown, fallbackId: string): VocabularyItem {
  const rec = asRecord(item);
  if (!rec) {
    return { id: fallbackId, word: '', translation: '' };
  }

  return {
    id: typeof rec.id === 'string' ? rec.id : fallbackId,
    word: asString(rec.word),
    translation: asString(rec.translation),
    transcription: typeof rec.transcription === 'string' ? rec.transcription : undefined,
    example: typeof rec.example === 'string' ? rec.example : undefined,
  };
}

function toTextPayload(data: unknown): TextBlockData {
  const rec = asRecord(data);
  return { content: asString(rec?.content) };
}

function toVocabularyPayload(data: unknown, blockId: string): VocabularyBlockData {
  const rec = asRecord(data);
  const itemsRaw = Array.isArray(rec?.items) ? rec.items : [];

  return {
    title: typeof rec?.title === 'string' ? rec.title : undefined,
    items: itemsRaw.map((item, index) => toVocabularyItem(item, `${blockId}_v_${index + 1}`)),
  };
}

function toExerciseEntityByBlockType(
  data: unknown,
  blockId: string,
  blockType: string,
): ExerciseEntity<ExercisePayload<ExerciseTaskType>> {
  const fallbackType = isExerciseTaskType(blockType) ? blockType : 'audio_listening_choice';
  const fallback = createExerciseEntity(fallbackType);
  const rec = asRecord(data);
  if (!rec) return fallback;

  const typeFromPayload = rec.exerciseType;
  const resolvedType =
    typeof typeFromPayload === 'string' && isExerciseTaskType(typeFromPayload)
      ? typeFromPayload
      : isExerciseTaskType(blockType)
        ? blockType
        : null;

  if (!resolvedType) return fallback;

  const payload =
    'payload' in rec && asRecord(rec.payload)
      ? rec.payload
      : (('payload' in rec ? rec.payload : data) ?? fallback.payload);

  return {
    id: typeof rec.id === 'string' && rec.id.trim() ? rec.id : `ex_${blockId}`,
    exerciseType: resolvedType,
    schemaVersion: typeof rec.schemaVersion === 'number' ? rec.schemaVersion : 1,
    payload: payload as ExercisePayload<ExerciseTaskType>,
  };
}

function mapBlock(dto: TextbookBlockDto): Block {
  const blockId = toStringId(dto.id);

  if (dto.type === 'text') {
    return {
      id: blockId,
      type: 'text',
      data: toTextPayload(dto.data),
    };
  }

  if (dto.type === 'vocabulary') {
    return {
      id: blockId,
      type: 'vocabulary',
      data: toVocabularyPayload(dto.data, blockId),
    };
  }

  const exercise = toExerciseEntityByBlockType(dto.data, blockId, dto.type);
  return {
    id: blockId,
    type: 'exercise',
    exerciseId: exercise.id,
    exercise,
  };
}

function mapChapter(dto: ChapterByIdResponseDto): Chapter {
  const sortedBlocks = [...dto.blocks].sort((a, b) => a.order - b.order);
  return {
    id: toStringId(dto.id),
    title: dto.title,
    order: dto.order,
    blocks: sortedBlocks.map(mapBlock),
  };
}

function mapListItem(item: TextbooksListResponseDto['textbooks'][number]): TextbookListItem {
  const author = parseAuthor(item.author);

  return {
    id: toStringId(item.id),
    title: item.title,
    description: item.description ?? undefined,
    chaptersCount: Number(item.chaptersCount ?? 0),
    created_at: item.created_at as TextbookListItem['created_at'],
    updated_at: item.updated_at as TextbookListItem['updated_at'],
    language: item.language,
    difficulty: item.difficulty as TextbookListItem['difficulty'],
    type: item.type as TextbookListItem['type'],
    author: author ? { id: toStringId(author.id), name: author.name } : undefined,
  };
}

function mapPagination(p: PaginationDto): PaginationDto {
  return {
    page: Number(p.page ?? 1),
    limit: Number(p.limit ?? 20),
    total: Number(p.total ?? 0),
    total_pages: Number(p.total_pages ?? 0),
    has_next: Boolean(p.has_next),
    has_prev: Boolean(p.has_prev),
  };
}

function toChapterBlocksPayload(blocks: Block[]): SaveChapterBlockDto[] {
  return blocks.map<SaveChapterBlockDto>(block => {
    if (block.type === 'exercise') {
      return {
        blockType: block.exercise.exerciseType,
        payload: block.exercise.payload,
      };
    }

    return {
      blockType: block.type,
      payload: block.data,
    };
  });
}

export function useTextbooksApi() {
  const { makeRequestAxios } = useAxios();

  async function getTextbooksPage(query: TextbooksListQuery = {}): Promise<{
    textbooks: TextbookListItem[];
    pagination: PaginationDto;
  }> {
    const { data, error } = await makeRequestAxios<TextbooksListResponseDto>(
      'GET',
      'textbooks',
      query,
    );
    if (error || !data) throw new Error(error || 'Не удалось загрузить список учебников');

    return {
      textbooks: data.textbooks.map(mapListItem),
      pagination: mapPagination(data.pagination),
    };
  }

  async function getAllTextbooks(
    query: Omit<TextbooksListQuery, 'page'> = {},
  ): Promise<TextbookListItem[]> {
    const limit = query.limit ?? 20;
    let page = 1;
    let hasNext = true;
    const list: TextbookListItem[] = [];

    while (hasNext) {
      const { textbooks, pagination } = await getTextbooksPage({ ...query, limit, page });
      list.push(...textbooks);
      hasNext = pagination.has_next;
      page = pagination.page + 1;
    }

    return list;
  }

  async function getChapterById(chapterId: string): Promise<Chapter> {
    const { data, error } = await makeRequestAxios<ChapterByIdResponseDto>(
      'GET',
      `textbook-chapters/${chapterId}`,
    );

    if (error || !data) throw new Error(error || 'Не удалось загрузить главу');
    return mapChapter(data);
  }

  async function getTextbookById(textbookId: string): Promise<TextbookDetails> {
    const { data, error } = await makeRequestAxios<TextbookByIdResponseDto>(
      'GET',
      `textbooks/${textbookId}`,
    );
    if (error || !data) throw new Error(error || 'Не удалось загрузить учебник');

    const chapterIds = [...data.chapters]
      .sort((a, b) => a.order - b.order)
      .map(ch => toStringId(ch.id));
    const chapters = await Promise.all(chapterIds.map(getChapterById));

    return {
      id: toStringId(data.id),
      title: data.title,
      description: data.description ?? undefined,
      chapters: chapters.sort((a, b) => a.order - b.order),
    };
  }

  async function createTextbook(payload: CreateTextbookRequestDto): Promise<string> {
    const { data, error } = await makeRequestAxios<CreateTextbookResponseDto>(
      'POST',
      'textbooks',
      payload,
    );
    if (error || !data) throw new Error(error || 'Не удалось создать учебник');
    return toStringId(data.id);
  }

  async function deleteTextbook(textbookId: string): Promise<void> {
    const { data, error } = await makeRequestAxios<DeleteTextbookResponseDto>(
      'DELETE',
      `textbooks/${textbookId}`,
    );
    if (error) throw new Error(error);
    if (data && data.success === false) {
      throw new Error(data.message || 'Не удалось удалить учебник');
    }
  }

  async function createChapter(payload: CreateChapterRequestDto): Promise<string> {
    const { data, error } = await makeRequestAxios<CreateChapterResponseDto>(
      'POST',
      'textbook-chapters',
      payload,
    );
    if (error || !data) throw new Error(error || 'Не удалось создать главу');
    return toStringId(data.id);
  }

  async function updateTextbook(
    textbookId: string,
    payload: UpdateTextbookRequestDto,
  ): Promise<UpdateTextbookResponseDto> {
    const { data, error } = await makeRequestAxios<UpdateTextbookResponseDto>(
      'PATCH',
      `textbooks/${textbookId}`,
      payload,
    );
    if (error || !data) throw new Error(error || 'Не удалось сохранить учебник');
    return data;
  }

  async function updateChapter(chapterId: string, payload: UpdateChapterRequestDto): Promise<void> {
    const { error } = await makeRequestAxios('PUT', `textbook-chapters/${chapterId}`, payload);
    if (error) throw new Error(error);
  }

  async function deleteChapter(chapterId: string): Promise<void> {
    const { error } = await makeRequestAxios('DELETE', `textbook-chapters/${chapterId}`);
    if (error) throw new Error(error);
  }

  async function syncTextbookChapters(
    textbookId: string,
    chapters: Chapter[],
  ): Promise<SyncTextbookResult> {
    const current = await getTextbookById(textbookId);
    const existingIds = new Set(current.chapters.map(ch => ch.id));

    const sortedLocal = [...chapters].sort((a, b) => a.order - b.order);
    const persistedLocalIds = new Set(
      sortedLocal.map(ch => ch.id).filter(id => existingIds.has(id)),
    );

    for (const serverChapter of current.chapters) {
      if (!persistedLocalIds.has(serverChapter.id)) {
        await deleteChapter(serverChapter.id);
      }
    }

    const chapterIdMap: Record<string, string> = {};

    for (const chapter of sortedLocal) {
      const existingId = existingIds.has(chapter.id) ? chapter.id : null;

      const targetId =
        existingId ??
        (await createChapter({
          textbook_id: toNumberId(textbookId),
          title: chapter.title,
          order: chapter.order,
        }));

      if (!existingId) {
        chapterIdMap[chapter.id] = targetId;
      }

      await updateChapter(targetId, {
        title: chapter.title,
        order: chapter.order,
        blocks: toChapterBlocksPayload(chapter.blocks),
      });
    }

    return { chapterIdMap };
  }

  return {
    getTextbooksPage,
    getAllTextbooks,
    getTextbookById,
    createTextbook,
    createChapter,
    updateTextbook,
    updateChapter,
    deleteChapter,
    deleteTextbook,
    syncTextbookChapters,
  };
}

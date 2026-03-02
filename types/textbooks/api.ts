import type { BlockType, Chapter, ExerciseTaskType } from '~/types/textbooks/builder';

export type ApiTextbookBlockType = BlockType | ExerciseTaskType;

export type TextbooksListQuery = {
  language?: string;
  difficulty?: string;
  type?: string;
  page?: number;
  limit?: number;
};

export type TextbookListAuthorDto = {
  id: number | string;
  name: string;
};

export type TextbookListItemDto = {
  id: number;
  title: string;
  description: string | null;
  language?: string;
  difficulty?: string;
  type?: string;
  created_at: string;
  updated_at: string;
  chaptersCount: number | string;
  author?: TextbookListAuthorDto | string | null;
};

export type PaginationDto = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
};

export type TextbooksListResponseDto = {
  textbooks: TextbookListItemDto[];
  pagination: PaginationDto;
};

export type TextbookChapterSummaryDto = {
  id: number;
  title: string;
  order: number;
};

export type TextbookBlockDto = {
  id: number;
  type: ApiTextbookBlockType;
  order: number;
  data: unknown;
};

export type TextbookByIdResponseDto = {
  id: number;
  title: string;
  description: string | null;
  language: string;
  difficulty: string;
  type: string;
  author: {
    id: number | string;
    name: string;
  };
  created_at: string;
  updated_at: string;
  chapters: TextbookChapterSummaryDto[];
  first_chapter: {
    id: number;
    title: string;
    order: number;
    blocks: TextbookBlockDto[];
  } | null;
};

export type ChapterByIdResponseDto = {
  id: number;
  title: string;
  order: number;
  textbook_id: number;
  textbook_title: string;
  blocks: TextbookBlockDto[];
};

export type CreateTextbookRequestDto = {
  title: string;
  description?: string;
  language?: string;
  difficulty?: string;
  type?: string;
};

export type CreateTextbookResponseDto = {
  id: number;
  message?: string;
};

export type DeleteTextbookResponseDto = {
  success: boolean;
  message?: string;
};

export type UpdateTextbookRequestDto = {
  title?: string;
  description?: string;
  language?: string;
  difficulty?: string;
  type?: string;
};

export type UpdateTextbookResponseDto = {
  id: number;
  updated_at: string;
  message?: string;
};

export type CreateChapterRequestDto = {
  textbook_id: number;
  title: string;
  order?: number;
};

export type CreateChapterResponseDto = {
  id: number;
  textbook_id: number;
  title: string;
  order: number;
  message?: string;
};

export type SaveChapterBlockDto = {
  blockType: ApiTextbookBlockType;
  payload: unknown;
};

export type UpdateChapterRequestDto = {
  title?: string;
  order?: number;
  blocks?: SaveChapterBlockDto[];
};

export type SyncTextbookResult = {
  chapterIdMap: Record<string, string>;
};

export type TextbookDetails = {
  id: string;
  title: string;
  description?: string;
  chapters: Chapter[];
};

/**
 * Textbook Builder types
 *
 * Важно:
 * - Block = text | vocabulary | exercise (exercise содержит hydrated ExerciseEntity).
 * - ExerciseEntity хранит payload по типу упражнения (см. types/exercises/*).
 * - ExerciseUiMode используется только в UI (edit/preview), в контрактах упражнений не хранится.
 */

import type { ExercisePayload } from '~/types/exercises';

export type BlockType = 'text' | 'exercise' | 'vocabulary';

export type ExerciseTaskType =
  | 'audio_listening_choice'
  | 'fill_gaps_from_word_bank'
  | 'match_words_to_definitions'
  | 'match_words_to_gaps'
  | 'match_words_to_images'
  | 'picture_speaking_prompt';

export type TextBlockData = {
  /** Контент текста */
  content: string;
};

export type VocabularyItem = {
  id: string;
  word: string;
  translation: string;
  transcription?: string;
  example?: string;
};

export type VocabularyBlockData = {
  /** Заголовок словаря (опционально) */
  title?: string;
  /** Список слов */
  items: VocabularyItem[];
};

export type ExerciseEntity<TPayload = unknown> = {
  /** Id упражнения */
  id: string;
  /** Тип упражнения */
  exerciseType: ExerciseTaskType;
  /** Версия схемы сущности (не путать с payload.version) */
  schemaVersion: number;
  /** Payload упражнения */
  payload: TPayload;
};

export type VocabItemKey = 'word' | 'translation' | 'transcription' | 'example';

export type TextBlockT = {
  id: string; /** Id блока */
  type: 'text'; /** Тип блока */
  data: TextBlockData; /** Данные */
};

export type VocabularyBlockT = {
  id: string; /** Id блока */
  type: 'vocabulary'; /** Тип блока */
  data: VocabularyBlockData; /** Данные */
};

export type ExerciseBlockT = {
  id: string; /** Id блока */
  type: 'exercise'; /** Тип блока */
  exerciseId: string; /** Id упражнения (для связи/ссылки) */
  exercise: ExerciseEntity<ExercisePayload<ExerciseTaskType>>; /** Hydrated ExerciseEntity */
};

export type Block = TextBlockT | VocabularyBlockT | ExerciseBlockT;

export type Chapter = {
  id: string; /** Id главы */
  title: string; /** Заголовок */
  order: number; /** Порядок главы (1..N) */
  blocks: Block[]; /** Блоки */
};

/** Asset в виде base64 (храним "чистый" base64 без префикса data:...;base64,) */
export type Base64Asset = {
  kind: 'base64'; /** Тип ассета */
  base64: string; /** Чистый base64 (без префикса) */
  mime: string; /** MIME, например audio/mpeg, image/png */
  name?: string; /** Оригинальное имя файла (опционально) */
  size?: number; /** Размер в байтах (опционально) */
};

/** Asset по ссылке (public/CDN/server url) */
export type UrlAsset = { kind: 'url'; /** Тип ассета */ url: string /** URL до файла */ };

/** Унифицированный тип ассета */
export type FileAsset = Base64Asset | UrlAsset;

export type ExerciseUiMode = 'edit' | 'preview';

export type ExerciseModalMode = 'add' | 'switch';

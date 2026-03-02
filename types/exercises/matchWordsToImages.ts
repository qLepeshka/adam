/**
 * Упражнение: "Соотнеси слово и картинку"
 * Контракт V1 (фронт)
 *
 * Важно:
 * - В режиме редактирования изображения загружаем через AppFileInput -> base64 и сохраняем в payload.
 * - FileAsset может быть url/base64 (чистый base64 без префикса data:...;base64,).
 * - Ответ ученика хранится отдельно: slots[promptId] = выбранный wordId или null.
 * - Одно слово можно использовать только один раз (в UI обычно запрещаем дубли).
 */

import type { FileAsset } from '~/types/textbooks/builder';

export type MatchWordsToImagesCheckPolicy = 'after_all_answered' | 'after_each_answer' | 'manual';

export type MatchWordsToImagesWordId = string;
export type MatchWordsToImagesPromptId = string;

/** Слово (одна карточка/кнопка выбора) */
export type MatchWordsToImagesWord = {
  id: MatchWordsToImagesWordId;
  /** Id слова */ text: string; /** Текст слова */
};

/** Карточка-картинка (слот) */
export type MatchWordsToImagesPrompt = {
  id: MatchWordsToImagesPromptId; /** Id карточки */
  image: FileAsset | null; /** Картинка (null допустим в редакторе) */
  correctWordId: MatchWordsToImagesWordId | null; /** Правильное слово (null допустим в редакторе; если не null — обязано существовать в words[].id) */
};

/** Настройки проверки */
export type MatchWordsToImagesSettingsV1 = {
  checkPolicy: MatchWordsToImagesCheckPolicy; /** Политика проверки */
  checkDelayMs: number; /** Задержка перед проверкой (мс) */
  shuffleWords: boolean; /** Перемешивать банк слов (true/false) */
  shufflePrompts: boolean; /** Перемешивать карточки (true/false) */
  previewAspect?: '4/3' | '1/1' | '16/9' | '3/4'; /** Соотношение сторон в превью (опционально) */
};

/** Payload упражнения V1 */
export type MatchWordsToImagesPayloadV1 = {
  version: 1; /** Версия схемы payload */
  instructions: string; /** Инструкция для ученика */
  words: MatchWordsToImagesWord[]; /** Банк слов */
  prompts: MatchWordsToImagesPrompt[]; /** Набор картинок (слоты) */
  settings: MatchWordsToImagesSettingsV1; /** Настройки проверки */
};

/** Ответ ученика: slots[promptId] = wordId или null */
export type MatchWordsToImagesAnswerV1 = {
  slots: Record<
    MatchWordsToImagesPromptId,
    MatchWordsToImagesWordId | null
  >; /** Ответы по карточкам */
};

export const MATCH_WTI_DEFAULT_SETTINGS_V1: MatchWordsToImagesSettingsV1 = {
  checkPolicy: 'after_all_answered',
  checkDelayMs: 650,
  shuffleWords: true,
  shufflePrompts: true,
  previewAspect: '4/3',
};

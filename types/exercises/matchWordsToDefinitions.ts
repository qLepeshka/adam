/**
 * Упражнение: "Соедини слова с определениями"
 * Контракт V1 (фронт)
 *
 * Важно:
 * - Упражнение хранит пары "слово ↔ определение" через pairs[].
 * - Ответ ученика хранится как mapping: definitionId -> выбранный wordId (или null).
 * - Слова используются один раз (одно слово нельзя вставить в два определения).
 */

export type MatchWordsToDefinitionsCheckPolicy =
  | 'after_all_answered'
  | 'after_each_answer'
  | 'manual';

export type MatchWordsToDefinitionsWordId = string;
export type MatchWordsToDefinitionsDefinitionId = string;
export type MatchWordsToDefinitionsPairId = string;

/** Слово (одна карточка/кнопка выбора) */
export type MatchWordsToDefinitionsWord = {
  id: MatchWordsToDefinitionsWordId; /** Id слова */
  text: string; /** Текст слова */
};

/** Определение (строка с описанием) */
export type MatchWordsToDefinitionsDefinition = {
  id: MatchWordsToDefinitionsDefinitionId; /** Id определения */
  text: string; /** Текст определения */
};

/** Одна пара "слово ↔ определение" */
export type MatchWordsToDefinitionsPair = {
  id: MatchWordsToDefinitionsPairId; /** Id пары */
  word: MatchWordsToDefinitionsWord; /** Слово */
  definition: MatchWordsToDefinitionsDefinition; /** Определение */
};

/** Настройки проверки */
export type MatchWordsToDefinitionsSettingsV1 = {
  checkPolicy: MatchWordsToDefinitionsCheckPolicy; /** Политика проверки */
  checkDelayMs: number; /** Задержка перед проверкой (мс) после заполнения всех слотов */
  shuffleWords: boolean; /** Перемешивать список слов (true/false) */
  shuffleDefinitions: boolean; /** Перемешивать список определений (true/false) */
};

/** Payload упражнения V1 */
export type MatchWordsToDefinitionsPayloadV1 = {
  version: 1; /** Версия схемы payload */
  instructions: string; /** Инструкция для ученика */
  pairs: MatchWordsToDefinitionsPair[]; /** Список пар */
  settings: MatchWordsToDefinitionsSettingsV1; /** Настройки проверки */
};

/** Ответ ученика: definitionId -> wordId или null */
export type MatchWordsToDefinitionsAnswerV1 = {
  answers: Record<
    MatchWordsToDefinitionsDefinitionId,
    MatchWordsToDefinitionsWordId | null
  >; /** Ответы по определениям */
};

/** Утилита: тип для partial-обновления настроек */
export type MatchWordsToDefinitionsSettingsPatch = Partial<MatchWordsToDefinitionsSettingsV1>;

/** Утилита: дефолтные настройки (можно использовать в normalize) */
export const MATCH_WTD_DEFAULT_SETTINGS_V1: MatchWordsToDefinitionsSettingsV1 = {
  checkPolicy: 'after_all_answered',
  checkDelayMs: 650,
  shuffleWords: true,
  shuffleDefinitions: false,
};

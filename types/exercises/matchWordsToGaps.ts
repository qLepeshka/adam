/**
 * Упражнение: "Соедините слова с пропусками в тексте"
 * Контракт V1 (фронт)
 *
 * Важно:
 * - Упражнение хранит общий банк слов words[]
 * - Текст содержит пропуски как токены: {{gap:<gapId>}}
 * - Список gaps[] хранит правильный ответ для каждого gapId (correctWordId)
 * - Ответ ученика хранится как mapping: gapId -> выбранный wordId (или null)
 * - Слова используются один раз (одно слово нельзя вставить в два пропуска)
 */

export type MatchWordsToGapsCheckPolicy = 'after_all_answered' | 'after_each_answer' | 'manual';

export type MatchWordsToGapsWordId = string;
export type MatchWordsToGapsGapId = string;

/** Слово (одна карточка/кнопка выбора) */
export type MatchWordsToGapsWord = {
  id: MatchWordsToGapsWordId;
  /** Id слова */ text: string; /** Текст слова */
};

/** Пропуск в тексте (слот). id должен соответствовать токену {{gap:id}} в text */
export type MatchWordsToGapsGap = {
  id: MatchWordsToGapsGapId; /** Id пропуска */
  correctWordId: MatchWordsToGapsWordId | null; /** Правильное слово из words[].id (null допустим в редакторе) */
};

/** Настройки проверки */
export type MatchWordsToGapsSettingsV1 = {
  checkPolicy: MatchWordsToGapsCheckPolicy; /** Политика проверки */
  checkDelayMs: number; /** Задержка перед проверкой (мс) после заполнения всех слотов */
  shuffleWords: boolean; /** Перемешивать банк слов (true/false) */
};

/** Payload упражнения V1 */
export type MatchWordsToGapsPayloadV1 = {
  version: 1; /** Версия схемы payload */
  instructions: string; /** Инструкция для ученика */
  text: string; /** Текст целиком, пропуски как токены: {{gap:<gapId>}}; абзацы: '\n\n' */
  words: MatchWordsToGapsWord[]; /** Общий банк слов */
  gaps: MatchWordsToGapsGap[]; /** Список пропусков; id уникальны и соответствуют токенам в text */
  settings: MatchWordsToGapsSettingsV1; /** Настройки проверки */
};

/**
 * Ответ ученика:
 * answers: gapId -> выбранный wordId или null
 */
export type MatchWordsToGapsAnswerV1 = {
  answers: Record<MatchWordsToGapsGapId, MatchWordsToGapsWordId | null>; /** Ответы по пропускам */
};

/** Утилита: тип для partial-обновления настроек */
export type MatchWordsToGapsSettingsPatch = Partial<MatchWordsToGapsSettingsV1>;

/** Утилита: дефолтные настройки (можно использовать в normalize) */
export const MATCH_WTG_DEFAULT_SETTINGS_V1: MatchWordsToGapsSettingsV1 = {
  checkPolicy: 'after_all_answered',
  checkDelayMs: 650,
  shuffleWords: true,
};

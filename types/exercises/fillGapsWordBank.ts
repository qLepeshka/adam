/**
 * Упражнение: "Заполни пропуски (банк слов)"
 * Контракт V1 (фронт)
 *
 * Важно:
 * - Пропуски в тексте обозначаются токеном: {{gap:<gapId>}}
 * - Упражнение хранит список предложений items[] (сколько угодно).
 * - Для каждого предложения хранится список gaps[] с вариантами options[] и правильным correctOptionId.
 * - Ответ ученика хранится как mapping: sentenceId -> gapId -> выбранный optionId (или null).
 */

export type FillGapsWordBankCheckPolicy = 'after_all_answered' | 'after_each_answer' | 'manual';

export type FillGapsWordBankOptionId = string;
export type FillGapsWordBankGapId = string;
export type FillGapsWordBankSentenceId = string;

/** Вариант ответа (один пункт в банке слов) */
export type WordBankOption = {
  id: FillGapsWordBankOptionId; /** Id варианта */
  label: string; /** Текст варианта */
};

/** Один пропуск внутри предложения */
export type FillGapsWordBankGap = {
  id: FillGapsWordBankGapId; /** Id пропуска */
  options: WordBankOption[]; /** Варианты ответа */
  correctOptionId: FillGapsWordBankOptionId | null; /** Id правильного варианта (null допустим в редакторе) */
};

/** Одно предложение (строка текста + список пропусков для него) */
export type FillGapsWordBankItem = {
  id: FillGapsWordBankSentenceId; /** Id предложения */
  text: string; /** Текст с токенами: {{gap:<gapId>}} */
  gaps: FillGapsWordBankGap[]; /** Пропуски (обычно соответствуют токенам в text) */
};

/** Настройки проверки */
export type FillGapsWordBankSettingsV1 = {
  checkPolicy: FillGapsWordBankCheckPolicy; /** Политика проверки */
  checkDelayMs: number; /** Задержка перед проверкой (мс) после заполнения пропусков в предложении */
  shuffleOptions: boolean; /** Перемешивать варианты ответов (true/false) */
};

/** Payload упражнения V1 */
export type FillGapsWordBankPayloadV1 = {
  version: 1; /** Версия схемы payload */
  instructions: string; /** Инструкция для ученика */
  items: FillGapsWordBankItem[]; /** Список предложений */
  settings: FillGapsWordBankSettingsV1; /** Настройки проверки */
};

/** Ответ ученика: sentenceId -> gapId -> optionId или null */
export type FillGapsWordBankAnswerV1 = {
  answers: Record<
    FillGapsWordBankSentenceId,
    Record<FillGapsWordBankGapId, FillGapsWordBankOptionId | null>
  >; /** Ответы по предложениям */
};

/** Утилита: тип для partial-обновления настроек */
export type FillGapsWordBankSettingsPatch = Partial<FillGapsWordBankSettingsV1>;

/** Утилита: дефолтные настройки (можно использовать в normalize) */
export const FILL_GAPS_WB_DEFAULT_SETTINGS_V1: FillGapsWordBankSettingsV1 = {
  checkPolicy: 'after_all_answered',
  checkDelayMs: 650,
  shuffleOptions: true,
};

/**
 * Упражнение: "Аудирование + выбор"
 * Контракт V1 (фронт)
 *
 * Важно:
 * - В режиме редактирования загруженные файлы переводим в base64 и сохраняем в payload.
 * - FileAsset может быть url/base64 (чистый base64 без префикса data:...;base64,).
 * - coverImage опциональна: если передана — показываем превью над плеером.
 * - video опционально: если задано — показываем видео-плеер/превью (coverImage не используем).
 * - Ответ ученика хранится отдельно от payload.
 */
import type { FileAsset } from '~/types/textbooks/builder';

export type AudioListeningChoiceCheckPolicy = 'after_each_answer' | 'manual';

export type AudioListeningChoiceOptionId = string;

/** Вариант ответа (один пункт выбора) */
export type AudioListeningChoiceOption = {
  id: AudioListeningChoiceOptionId; /** Id варианта */
  label: string; /** Текст варианта */
};

/** Настройки проверки */
export type AudioListeningChoiceSettingsV1 = {
  checkPolicy: AudioListeningChoiceCheckPolicy; /** Политика проверки */
  checkDelayMs: number; /** Задержка перед подсветкой (мс) */
  shuffleOptions: boolean; /** Перемешивать варианты (true/false) */
};

/** Payload упражнения V1 */
export type AudioListeningChoicePayloadV1 = {
  version: 1; /** Версия схемы payload */
  instructions: string; /** Инструкция для ученика */
  audio: FileAsset | null; /** Аудио (null допустим в редакторе) */
  coverImage?: FileAsset | null; /** Обложка (опционально, только для аудио) */
  video?: FileAsset | null; /** Видео (опционально) */
  options: AudioListeningChoiceOption[]; /** Варианты ответа */
  correctOptionId: AudioListeningChoiceOptionId | null; /** Id правильного варианта (null допустим в редакторе) */
  settings: AudioListeningChoiceSettingsV1; /** Настройки проверки */
};

/** Ответ ученика: выбранный optionId или null */
export type AudioListeningChoiceAnswerV1 = {
  selectedId: AudioListeningChoiceOptionId | null; /** Выбранный вариант */
};

/** Утилита: тип для partial-обновления настроек */
export type AudioListeningChoiceSettingsPatch = Partial<AudioListeningChoiceSettingsV1>;

/** Утилита: дефолтные настройки (можно использовать в normalize) */
export const AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1: AudioListeningChoiceSettingsV1 = {
  checkPolicy: 'after_each_answer',
  checkDelayMs: 650,
  shuffleOptions: true,
};

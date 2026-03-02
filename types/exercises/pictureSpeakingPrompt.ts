/**
 * Упражнение: "Говорение по картинкам" (PictureSpeakingPrompt)
 * Контракт V1 (фронт)
 *
 * Важно:
 * - В режиме редактирования изображения загружаем через AppFileInput -> base64 и сохраняем в payload.
 * - FileAsset может быть url/base64 (чистый base64 без префикса data:...;base64,).
 * - Упражнение устное: пока нет проверки и нет ответов ученика.
 * - label опционален по смыслу (может быть пустой строкой).
 */
import type { FileAsset } from '~/types/textbooks/builder';

export type PictureSpeakingPromptItemId = string;

export type PictureSpeakingPromptPreviewAspect = '4/3' | '1/1' | '16/9' | '3/4';

/** Карточка-картинка */
export type PictureSpeakingPromptItemV1 = {
  id: PictureSpeakingPromptItemId; /** Id карточки */
  image: FileAsset | null; /** Картинка (null допустим в редакторе) */
  label: string; /** Подпись под картинкой (может быть пустой) */
};

/** Payload упражнения V1 */
export type PictureSpeakingPromptPayloadV1 = {
  version: 1; /** Версия схемы payload */
  instructions: string; /** Инструкция для ученика */
  previewAspect: PictureSpeakingPromptPreviewAspect; /** Соотношение сторон карточек в превью */
  items: PictureSpeakingPromptItemV1[]; /** Набор карточек-картинок */
};

/** Ответ ученика (UI-only): пока отсутствует */
export type PictureSpeakingPromptAnswerV1 = Record<string, never>;

export const PICTURE_SPEAKING_PROMPT_DEFAULT_PREVIEW_ASPECT: PictureSpeakingPromptPreviewAspect =
  '4/3';

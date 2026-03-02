import {
  Image as ImageIcon,
  Languages,
  LayoutGrid,
  ListChecks,
  Mic,
  Music2,
} from 'lucide-vue-next';
import type { Component } from 'vue';

import type { ExercisePayload, ExercisePayloadByType } from '~/types/exercises';
import type { AudioListeningChoicePayloadV1 } from '~/types/exercises/audioListeningChoice';
import { AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1 } from '~/types/exercises/audioListeningChoice';
import type { FillGapsWordBankPayloadV1 } from '~/types/exercises/fillGapsWordBank';
import { FILL_GAPS_WB_DEFAULT_SETTINGS_V1 } from '~/types/exercises/fillGapsWordBank';
import type { MatchWordsToDefinitionsPayloadV1 } from '~/types/exercises/matchWordsToDefinitions';
import { MATCH_WTD_DEFAULT_SETTINGS_V1 } from '~/types/exercises/matchWordsToDefinitions';
import type { MatchWordsToGapsPayloadV1 } from '~/types/exercises/matchWordsToGaps';
import { MATCH_WTG_DEFAULT_SETTINGS_V1 } from '~/types/exercises/matchWordsToGaps';
import type { MatchWordsToImagesPayloadV1 } from '~/types/exercises/matchWordsToImages';
import { MATCH_WTI_DEFAULT_SETTINGS_V1 } from '~/types/exercises/matchWordsToImages';
import type { PictureSpeakingPromptPayloadV1 } from '~/types/exercises/pictureSpeakingPrompt';
import { PICTURE_SPEAKING_PROMPT_DEFAULT_PREVIEW_ASPECT } from '~/types/exercises/pictureSpeakingPrompt';
import type {
  Block,
  ExerciseBlockT,
  ExerciseEntity,
  ExerciseModalMode,
  ExerciseTaskType,
  ExerciseUiMode,
  TextBlockData,
  TextBlockT,
  VocabItemKey,
  VocabularyBlockData,
  VocabularyBlockT,
} from '~/types/textbooks/builder';
import { deepClone, uid } from '~/utils/exercises';

/**
 * ============================================================
 * Exercise Factory
 * ============================================================
 *
 * Назначение:
 * - Единая точка создания/клонирования ExerciseEntity
 * - Единый реестр UI-meta (title/hint/icon + настройки редактора)
 * - Единые дефолты payload для каждого ExerciseTaskType
 * - Типобезопасные аксессоры для “instructions” (studentTitle)
 * - Генерация примерных блоков (Text/Exercise/Vocab) для “быстрого наполнения”
 *
 * Важно:
 * - Контрактные типы payload лежат в `~/types/exercises/*` и агрегируются в `~/types/exercises/index.ts`
 * - Дефолтные settings берём из контрактов (DEFAULT_SETTINGS_V1), не задаём руками
 */

/** =========================
 * Shared UI helpers
 * ========================= */

type Option = { value: string; label: string };

/** Общий формат опций для UI-переключателей/селектов */

function oneOf<const T extends readonly string[]>(values: T, fallback: T[number]) {
  /** Безопасный нормализатор строкового значения в allow-list */
  return (v: unknown): T[number] =>
    typeof v === 'string' && (values as readonly string[]).includes(v)
      ? (v as T[number])
      : fallback;
}

function mergeSettings<T extends Record<string, unknown>>(
  defaults: T,
  current: Partial<T> | undefined,
  patch: Partial<T>,
): T {
  return { ...defaults, ...(current ?? {}), ...patch };
}

/** =========================
 * Options (single source of truth)
 * ========================= */

const CHECK_POLICY_VALUES = ['after_all_answered', 'after_each_answer', 'manual'] as const;
/** allow-list для универсальной политики проверки */

const AUDIO_CHECK_POLICY_VALUES = ['after_each_answer', 'manual'] as const;
/** allow-list политики проверки для аудио (нет after_all_answered) */

const toCheckPolicy = oneOf(CHECK_POLICY_VALUES, 'after_all_answered');
/** нормализатор checkPolicy для универсальных упражнений */

const toAudioCheckPolicy = oneOf(AUDIO_CHECK_POLICY_VALUES, 'after_each_answer');
/** нормализатор checkPolicy для audio_listening_choice */

const CHECK_POLICY_OPTIONS: Option[] = [
  { value: 'after_all_answered', label: 'После заполнения всех' },
  { value: 'after_each_answer', label: 'После каждого ответа' },
  { value: 'manual', label: 'Вручную (кнопка “Проверить”)' },
];
/** UI-лейблы для универсальной политики проверки */

const AUDIO_CHECK_POLICY_OPTIONS: Option[] = [
  { value: 'after_each_answer', label: 'После каждого ответа' },
  { value: 'manual', label: 'Вручную (кнопка “Проверить”)' },
];
/** UI-лейблы политики проверки для аудио */

const PREVIEW_ASPECT_VALUES = ['4/3', '1/1', '16/9', '3/4'] as const;
/** allow-list соотношений сторон для превью (картинки) */

const toPreviewAspect = oneOf(PREVIEW_ASPECT_VALUES, '4/3');
/** нормализатор previewAspect */

const PREVIEW_ASPECT_OPTIONS: Option[] = [
  { value: '4/3', label: '4:3' },
  { value: '1/1', label: '1:1' },
  { value: '16/9', label: '16:9' },
  { value: '3/4', label: '3:4' },
];
/** UI-лейблы соотношения сторон */

/** =========================
 * Meta + labels
 * ========================= */

export type ExerciseTypeItem = {
  key: ExerciseTaskType;
  title: string;
  hint: string;
  icon: Component;
};
/** Элемент для модалки выбора типа упражнения */

export type ExerciseSettingsField<T extends ExerciseTaskType = ExerciseTaskType> =
  | {
      kind: 'toggle';
      key: string;
      title: string;
      description?: string;
      get: (payload: ExercisePayload<T>) => boolean;
      set: (payload: ExercisePayload<T>, next: boolean) => ExercisePayload<T>;
    }
  | {
      kind: 'toggle_group';
      key: string;
      title: string;
      description?: string;
      options: Option[];
      get: (payload: ExercisePayload<T>) => string;
      set: (payload: ExercisePayload<T>, next: string) => ExercisePayload<T>;
    }
  | {
      kind: 'number';
      key: string;
      title: string;
      description?: string;
      min?: number;
      step?: number;
      get: (payload: ExercisePayload<T>) => number;
      set: (payload: ExercisePayload<T>, next: number) => ExercisePayload<T>;
    }
  | {
      kind: 'select';
      key: string;
      title: string;
      description?: string;
      options: Option[];
      get: (payload: ExercisePayload<T>) => string;
      set: (payload: ExercisePayload<T>, next: string) => ExercisePayload<T>;
    }
  | {
      kind: 'custom';
      key: string;
      title: string;
      description?: string;
      component: Component;
    };
/** Описание одного поля панели настроек упражнения (UI) */

export type ExerciseTypeMeta<T extends ExerciseTaskType = ExerciseTaskType> = {
  titleRu: string; /** Название на русском */
  hint: string; /** Короткое описание */
  icon: Component; /** Иконка типа */

  editorTitle?: string; /** Заголовок в шапке редактора */
  editorSubtitle?: string; /** Подзаголовок/описание в редакторе */

  showEditorIntro?: boolean; /** Показывать вводный блок оболочки */
  showStudentInstructions?: boolean; /** Показывать поле instructions */
  studentTitlePlaceholder?: string; /** Placeholder для instructions */

  settings?: ExerciseSettingsField<T>[]; /** Настройки (панель) — ВАЖНО: привязка к T */
};
/** UI-мета типа упражнения: как показывать его в редакторе/списке */

type ExerciseTypeMetaMap = { [K in ExerciseTaskType]: ExerciseTypeMeta<K> };

export const EXERCISE_TYPE_META: ExerciseTypeMetaMap = {
  audio_listening_choice: {
    titleRu: 'Аудирование + выбор',
    hint: 'Прослушивание и выбор правильного ответа',
    icon: Music2,
    editorTitle: 'Редактор упражнения «Аудирование + выбор»',
    editorSubtitle: 'Загрузите аудио, добавьте варианты ответа и отметьте правильный',
    showEditorIntro: true,
    showStudentInstructions: true,
    studentTitlePlaceholder: 'Например: Прослушай аудио и выбери правильный ответ',
    settings: [
      {
        kind: 'toggle_group',
        key: 'checkPolicy',
        title: 'Политика проверки',
        description: 'Когда подсвечивать результат: после каждого ответа или вручную',
        options: AUDIO_CHECK_POLICY_OPTIONS,
        get: (p: AudioListeningChoicePayloadV1) =>
          String(p.settings?.checkPolicy ?? AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1.checkPolicy),
        set: (p: AudioListeningChoicePayloadV1, next: string) => ({
          ...p,
          settings: mergeSettings(AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1, p.settings, {
            checkPolicy: toAudioCheckPolicy(next),
          }),
        }),
      },
      {
        kind: 'number',
        key: 'checkDelayMs',
        title: 'Задержка проверки (мс)',
        description: 'Через сколько миллисекунд после выбора варианта показать “верно/неверно”',
        min: 0,
        step: 50,
        get: (p: AudioListeningChoicePayloadV1) =>
          p.settings?.checkDelayMs ?? AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1.checkDelayMs,
        set: (p: AudioListeningChoicePayloadV1, next: number) => ({
          ...p,
          settings: mergeSettings(AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1, p.settings, {
            checkDelayMs: next,
          }),
        }),
      },
      {
        kind: 'toggle',
        key: 'shuffleOptions',
        title: 'Перемешивать варианты ответов',
        description: 'Порядок вариантов будет случайным',
        get: (p: AudioListeningChoicePayloadV1) =>
          Boolean(
            p.settings?.shuffleOptions ?? AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1.shuffleOptions,
          ),
        set: (p: AudioListeningChoicePayloadV1, next: boolean) => ({
          ...p,
          settings: mergeSettings(AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1, p.settings, {
            shuffleOptions: next,
          }),
        }),
      },
    ],
  },

  fill_gaps_from_word_bank: {
    titleRu: 'Заполни пропуски (банк слов)',
    hint: 'Выбор слов для пропусков',
    icon: ListChecks,
    editorSubtitle: 'Добавляйте предложения, вставляйте пропуски и задавайте варианты ответов',
    showEditorIntro: true,
    showStudentInstructions: true,
    studentTitlePlaceholder: '',
    settings: [
      {
        kind: 'toggle_group',
        key: 'checkPolicy',
        title: 'Политика проверки',
        description:
          'Когда подсвечивать результат: после заполнения, после каждого ответа или вручную',
        options: CHECK_POLICY_OPTIONS,
        get: (p: FillGapsWordBankPayloadV1) =>
          String(p.settings?.checkPolicy ?? FILL_GAPS_WB_DEFAULT_SETTINGS_V1.checkPolicy),
        set: (p: FillGapsWordBankPayloadV1, next: string) => ({
          ...p,
          settings: mergeSettings(FILL_GAPS_WB_DEFAULT_SETTINGS_V1, p.settings, {
            checkPolicy: toCheckPolicy(next),
          }),
        }),
      },
      {
        kind: 'number',
        key: 'checkDelayMs',
        title: 'Задержка проверки (мс)',
        description:
          'Сколько ждать после заполнения всех пропусков в предложении, прежде чем подсветить результат',
        min: 0,
        step: 50,
        get: (p: FillGapsWordBankPayloadV1) =>
          p.settings?.checkDelayMs ?? FILL_GAPS_WB_DEFAULT_SETTINGS_V1.checkDelayMs,
        set: (p: FillGapsWordBankPayloadV1, next: number) => ({
          ...p,
          settings: mergeSettings(FILL_GAPS_WB_DEFAULT_SETTINGS_V1, p.settings, {
            checkDelayMs: next,
          }),
        }),
      },
      {
        kind: 'toggle',
        key: 'shuffleOptions',
        title: 'Перемешивать варианты ответов',
        description: 'Порядок вариантов будет случайным для каждого пропуска',
        get: (p: FillGapsWordBankPayloadV1) =>
          Boolean(p.settings?.shuffleOptions ?? FILL_GAPS_WB_DEFAULT_SETTINGS_V1.shuffleOptions),
        set: (p: FillGapsWordBankPayloadV1, next: boolean) => ({
          ...p,
          settings: mergeSettings(FILL_GAPS_WB_DEFAULT_SETTINGS_V1, p.settings, {
            shuffleOptions: next,
          }),
        }),
      },
    ],
  },

  match_words_to_definitions: {
    titleRu: 'Соедини слова с определениями',
    hint: 'Матчинг терминов и определений',
    icon: Languages,
    editorSubtitle: 'Добавьте пары “слово — определение”, затем ученик сопоставит их',
    showEditorIntro: true,
    showStudentInstructions: true,
    studentTitlePlaceholder: 'Например: Соедини слова с определениями',
    settings: [
      {
        kind: 'toggle_group',
        key: 'checkPolicy',
        title: 'Политика проверки',
        description:
          'Когда подсвечивать результат: после заполнения, после каждого ответа или вручную',
        options: CHECK_POLICY_OPTIONS,
        get: (p: MatchWordsToDefinitionsPayloadV1) =>
          String(p.settings?.checkPolicy ?? MATCH_WTD_DEFAULT_SETTINGS_V1.checkPolicy),
        set: (p: MatchWordsToDefinitionsPayloadV1, next: string) => ({
          ...p,
          settings: mergeSettings(MATCH_WTD_DEFAULT_SETTINGS_V1, p.settings, {
            checkPolicy: toCheckPolicy(next),
          }),
        }),
      },
      {
        kind: 'number',
        key: 'checkDelayMs',
        title: 'Задержка проверки (мс)',
        description:
          'Сколько ждать после заполнения всех определений, прежде чем подсветить результат',
        min: 0,
        step: 50,
        get: (p: MatchWordsToDefinitionsPayloadV1) =>
          p.settings?.checkDelayMs ?? MATCH_WTD_DEFAULT_SETTINGS_V1.checkDelayMs,
        set: (p: MatchWordsToDefinitionsPayloadV1, next: number) => ({
          ...p,
          settings: mergeSettings(MATCH_WTD_DEFAULT_SETTINGS_V1, p.settings, {
            checkDelayMs: next,
          }),
        }),
      },
      {
        kind: 'toggle',
        key: 'shuffleWords',
        title: 'Перемешивать слова',
        description: 'Список слов будет в случайном порядке',
        get: (p: MatchWordsToDefinitionsPayloadV1) =>
          Boolean(p.settings?.shuffleWords ?? MATCH_WTD_DEFAULT_SETTINGS_V1.shuffleWords),
        set: (p: MatchWordsToDefinitionsPayloadV1, next: boolean) => ({
          ...p,
          settings: mergeSettings(MATCH_WTD_DEFAULT_SETTINGS_V1, p.settings, {
            shuffleWords: next,
          }),
        }),
      },
      {
        kind: 'toggle',
        key: 'shuffleDefinitions',
        title: 'Перемешивать определения',
        description: 'Список определений будет в случайном порядке',
        get: (p: MatchWordsToDefinitionsPayloadV1) =>
          Boolean(
            p.settings?.shuffleDefinitions ?? MATCH_WTD_DEFAULT_SETTINGS_V1.shuffleDefinitions,
          ),
        set: (p: MatchWordsToDefinitionsPayloadV1, next: boolean) => ({
          ...p,
          settings: mergeSettings(MATCH_WTD_DEFAULT_SETTINGS_V1, p.settings, {
            shuffleDefinitions: next,
          }),
        }),
      },
    ],
  },

  match_words_to_gaps: {
    titleRu: 'Соотнеси слова и пропуски',
    hint: 'Подбор слов к пропускам в тексте.',
    icon: LayoutGrid,
    editorSubtitle: 'Добавьте текст с пропусками и банк слов для выбора.',
    showEditorIntro: true,
    showStudentInstructions: true,
    studentTitlePlaceholder: 'Например: Подбери слова к пропускам в тексте.',
    settings: [
      {
        kind: 'toggle_group',
        key: 'checkPolicy',
        title: 'Политика проверки',
        description:
          'Когда подсвечивать результат: после заполнения, после каждого ответа или вручную',
        options: CHECK_POLICY_OPTIONS,
        get: (p: MatchWordsToGapsPayloadV1) =>
          String(p.settings?.checkPolicy ?? MATCH_WTG_DEFAULT_SETTINGS_V1.checkPolicy),
        set: (p: MatchWordsToGapsPayloadV1, next: string) => ({
          ...p,
          settings: mergeSettings(MATCH_WTG_DEFAULT_SETTINGS_V1, p.settings, {
            checkPolicy: toCheckPolicy(next),
          }),
        }),
      },
      {
        kind: 'number',
        key: 'checkDelayMs',
        title: 'Задержка проверки (мс)',
        description:
          'Сколько ждать после заполнения всех пропусков, прежде чем подсветить результат',
        min: 0,
        step: 50,
        get: (p: MatchWordsToGapsPayloadV1) =>
          p.settings?.checkDelayMs ?? MATCH_WTG_DEFAULT_SETTINGS_V1.checkDelayMs,
        set: (p: MatchWordsToGapsPayloadV1, next: number) => ({
          ...p,
          settings: mergeSettings(MATCH_WTG_DEFAULT_SETTINGS_V1, p.settings, {
            checkDelayMs: next,
          }),
        }),
      },
      {
        kind: 'toggle',
        key: 'shuffleWords',
        title: 'Перемешивать слова',
        description: 'Банк слов будет в случайном порядке',
        get: (p: MatchWordsToGapsPayloadV1) =>
          Boolean(p.settings?.shuffleWords ?? MATCH_WTG_DEFAULT_SETTINGS_V1.shuffleWords),
        set: (p: MatchWordsToGapsPayloadV1, next: boolean) => ({
          ...p,
          settings: mergeSettings(MATCH_WTG_DEFAULT_SETTINGS_V1, p.settings, {
            shuffleWords: next,
          }),
        }),
      },
    ],
  },

  match_words_to_images: {
    titleRu: 'Соотнеси слово и картинку',
    hint: 'Матчинг слов с изображениями',
    icon: ImageIcon,
    editorSubtitle: 'Добавьте слова и изображения, затем ученик сопоставит их',
    showEditorIntro: true,
    showStudentInstructions: true,
    studentTitlePlaceholder: 'Например: Соотнеси слово с подходящей картинкой',
    settings: [
      {
        kind: 'toggle_group',
        key: 'checkPolicy',
        title: 'Политика проверки',
        description:
          'Когда подсвечивать результат: после заполнения, после каждого ответа или вручную',
        options: CHECK_POLICY_OPTIONS,
        get: (p: MatchWordsToImagesPayloadV1) =>
          String(p.settings?.checkPolicy ?? MATCH_WTI_DEFAULT_SETTINGS_V1.checkPolicy),
        set: (p: MatchWordsToImagesPayloadV1, next: string) => ({
          ...p,
          settings: mergeSettings(MATCH_WTI_DEFAULT_SETTINGS_V1, p.settings, {
            checkPolicy: toCheckPolicy(next),
          }),
        }),
      },
      {
        kind: 'toggle_group',
        key: 'previewAspect',
        title: 'Соотношение картинки',
        description: 'Как отображать изображения в превью',
        options: PREVIEW_ASPECT_OPTIONS,
        get: (p: MatchWordsToImagesPayloadV1) =>
          String(p.settings?.previewAspect ?? MATCH_WTI_DEFAULT_SETTINGS_V1.previewAspect),
        set: (p: MatchWordsToImagesPayloadV1, next: string) => ({
          ...p,
          settings: mergeSettings(MATCH_WTI_DEFAULT_SETTINGS_V1, p.settings, {
            previewAspect: toPreviewAspect(next),
          }),
        }),
      },
      {
        kind: 'number',
        key: 'checkDelayMs',
        title: 'Задержка проверки (мс)',
        description: 'Сколько ждать после ответа/заполнения, прежде чем подсветить результат',
        min: 0,
        step: 50,
        get: (p: MatchWordsToImagesPayloadV1) =>
          p.settings?.checkDelayMs ?? MATCH_WTI_DEFAULT_SETTINGS_V1.checkDelayMs,
        set: (p: MatchWordsToImagesPayloadV1, next: number) => ({
          ...p,
          settings: mergeSettings(MATCH_WTI_DEFAULT_SETTINGS_V1, p.settings, {
            checkDelayMs: next,
          }),
        }),
      },
      {
        kind: 'toggle',
        key: 'shuffleWords',
        title: 'Перемешивать слова',
        description: 'Банк слов будет в случайном порядке',
        get: (p: MatchWordsToImagesPayloadV1) =>
          Boolean(p.settings?.shuffleWords ?? MATCH_WTI_DEFAULT_SETTINGS_V1.shuffleWords),
        set: (p: MatchWordsToImagesPayloadV1, next: boolean) => ({
          ...p,
          settings: mergeSettings(MATCH_WTI_DEFAULT_SETTINGS_V1, p.settings, {
            shuffleWords: next,
          }),
        }),
      },
      {
        kind: 'toggle',
        key: 'shufflePrompts',
        title: 'Перемешивать изображения',
        description: 'Карточки изображений будут в случайном порядке',
        get: (p: MatchWordsToImagesPayloadV1) =>
          Boolean(p.settings?.shufflePrompts ?? MATCH_WTI_DEFAULT_SETTINGS_V1.shufflePrompts),
        set: (p: MatchWordsToImagesPayloadV1, next: boolean) => ({
          ...p,
          settings: mergeSettings(MATCH_WTI_DEFAULT_SETTINGS_V1, p.settings, {
            shufflePrompts: next,
          }),
        }),
      },
    ],
  },

  picture_speaking_prompt: {
    titleRu: 'Говорение по картинкам',
    hint: 'Устное задание: ученик описывает/обсуждает изображения',
    icon: Mic,
    editorSubtitle: 'Загрузите изображения (base64) и при необходимости подписи',
    showEditorIntro: true,
    showStudentInstructions: true,
    studentTitlePlaceholder: 'Например: Посмотри на картинки и расскажи, что тебе нравится',
    settings: [
      {
        kind: 'toggle_group',
        key: 'previewAspect',
        title: 'Соотношение картинки',
        description: 'Как отображать изображения в превью',
        options: PREVIEW_ASPECT_OPTIONS,
        get: (p: PictureSpeakingPromptPayloadV1) =>
          String(p.previewAspect ?? PICTURE_SPEAKING_PROMPT_DEFAULT_PREVIEW_ASPECT),
        set: (p: PictureSpeakingPromptPayloadV1, next: string) => ({
          ...p,
          previewAspect: toPreviewAspect(next),
        }),
      },
    ],
  },
};

/** Единый реестр UI-meta для всех типов упражнений */
export function exerciseTypeLabel(type: ExerciseTaskType): string {
  /** Читабельный лейбл типа упражнения */
  return EXERCISE_TYPE_META[type]?.titleRu ?? 'Упражнение';
}

export function getExerciseTypeItems(): ExerciseTypeItem[] {
  /** Список типов для модального селектора упражнения */
  return (Object.keys(EXERCISE_TYPE_META) as ExerciseTaskType[]).map(key => ({
    key,
    title: EXERCISE_TYPE_META[key].titleRu,
    hint: EXERCISE_TYPE_META[key].hint,
    icon: EXERCISE_TYPE_META[key].icon,
  }));
}

/**
 * Meta для конкретного типа с безопасными дефолтами.
 * Удобно: всегда есть `editorTitle` (даже если в meta не прописали).
 */
export function getExerciseTypeMeta<T extends ExerciseTaskType>(
  type: T,
): ExerciseTypeMeta<T> & { editorTitle: string } {
  const m = EXERCISE_TYPE_META[type];

  return {
    ...m,
    editorTitle: m.editorTitle ?? `Редактор упражнения «${m.titleRu}»`,
    editorSubtitle: m.editorSubtitle ?? '',
    showEditorIntro: m.showEditorIntro ?? true,
    showStudentInstructions: m.showStudentInstructions ?? true,
    studentTitlePlaceholder: m.studentTitlePlaceholder ?? '',
  };
}

/** =========================
 * Student title accessors
 * ========================= */

/**
 * Аксессор “инструкция ученику” (studentTitle) для конкретного типа упражнения.
 * Нужен, чтобы оболочка редактора могла единообразно работать с разными payload.
 */
export type StudentTitleAccessor<T extends ExerciseTaskType> = {
  /** есть ли у типа поле "инструкция ученику" в payload */
  hasStudentTitle: boolean;
  /** прочитать instruction/title из payload */
  readStudentTitle: (payload: ExercisePayload<T>) => string;
  /** записать instruction/title в payload (immutable) */
  writeStudentTitle: (payload: ExercisePayload<T>, next: string) => ExercisePayload<T>;
};
/** Типобезопасный доступ к instructions (studentTitle) */

type PayloadWithInstructions = { instructions?: string };

/** Минимальный контракт для “payload с instructions” */

function makeInstructionsAccessor<T extends ExerciseTaskType>(): StudentTitleAccessor<T> {
  return {
    hasStudentTitle: true,
    readStudentTitle: p =>
      String((p as ExercisePayload<T> & PayloadWithInstructions).instructions ?? ''),
    writeStudentTitle: (p, next) =>
      ({
        ...(p as ExercisePayload<T> & PayloadWithInstructions),
        instructions: next,
      }) as ExercisePayload<T>,
  };
}

const STUDENT_TITLE_ACCESSORS: { [K in ExerciseTaskType]: StudentTitleAccessor<K> } = {
  audio_listening_choice: makeInstructionsAccessor(),
  fill_gaps_from_word_bank: makeInstructionsAccessor(),
  match_words_to_definitions: makeInstructionsAccessor(),
  match_words_to_gaps: makeInstructionsAccessor(),
  match_words_to_images: makeInstructionsAccessor(),
  picture_speaking_prompt: makeInstructionsAccessor(),
};

/** Реестр аксессоров studentTitle по типам */

export function hasStudentTitle(type: ExerciseTaskType): boolean {
  /** Есть ли у упражнения поле instructions */
  return STUDENT_TITLE_ACCESSORS[type].hasStudentTitle;
}

export function readStudentTitle<T extends ExerciseTaskType>(
  type: T,
  payload: ExercisePayload<T>,
): string {
  /** Прочитать instructions из payload */
  return STUDENT_TITLE_ACCESSORS[type].readStudentTitle(payload);
}

export function writeStudentTitle<T extends ExerciseTaskType>(
  type: T,
  payload: ExercisePayload<T>,
  next: string,
): ExercisePayload<T> {
  /** Записать instructions в payload (immutable) */
  return STUDENT_TITLE_ACCESSORS[type].writeStudentTitle(payload, next);
}

/** =========================
 * Defaults (payload V1)
 * ========================= */

export const exerciseDefaults: { [K in ExerciseTaskType]: ExercisePayloadByType[K] } = {
  audio_listening_choice: {
    version: 1,
    instructions: 'Прослушай подкаст и выбери правильный ответ',
    audio: null,
    coverImage: null,
    video: null,
    options: [
      { id: uid('o'), label: 'Вариант A' },
      { id: uid('o'), label: 'Вариант B' },
    ],
    correctOptionId: null,
    settings: { ...AUDIO_LISTENING_CHOICE_DEFAULT_SETTINGS_V1 },
  } satisfies AudioListeningChoicePayloadV1,

  fill_gaps_from_word_bank: {
    version: 1,
    instructions:
      'Заполни пропуски, выбрав подходящее слово из списка. Обрати внимание на форму слова',
    items: [
      {
        id: uid('s'),
        text: 'I want to {{gap:g1}} my English.',
        gaps: [
          {
            id: 'g1',
            options: [
              { id: uid('o'), label: 'improve' },
              { id: uid('o'), label: 'improves' },
            ],
            correctOptionId: null,
          },
        ],
      },
    ],
    settings: { ...FILL_GAPS_WB_DEFAULT_SETTINGS_V1 },
  } satisfies FillGapsWordBankPayloadV1,

  match_words_to_definitions: {
    version: 1,
    instructions: 'Соедините слова с их значениями',
    pairs: [
      {
        id: uid('p'),
        word: { id: uid('w'), text: 'improve' },
        definition: { id: uid('d'), text: 'to make something better' },
      },
      {
        id: uid('p'),
        word: { id: uid('w'), text: 'borrow' },
        definition: { id: uid('d'), text: 'to take something and return it later' },
      },
      {
        id: uid('p'),
        word: { id: uid('w'), text: 'arrive' },
        definition: { id: uid('d'), text: 'to get to a place' },
      },
    ],
    settings: { ...MATCH_WTD_DEFAULT_SETTINGS_V1 },
  } satisfies MatchWordsToDefinitionsPayloadV1,

  match_words_to_gaps: {
    version: 1,
    instructions: 'Соедини слова с пропусками в тексте',
    text:
      'Last summer, I decided to go on a trip. First, I had to {{gap:g1}} my suitcase with light clothes and a camera.\n\n' +
      'I chose Italy as my main {{gap:g2}} because I love Italian food and history.\n\n' +
      'When I arrived, I wanted to {{gap:g3}} every small street in Rome. I visited many museums and met some friendly {{gap:g4}} people.\n\n' +
      'I took a lot of photos to keep these happy {{gap:g5}} forever.',
    words: [
      { id: uid('w'), text: 'destination' },
      { id: uid('w'), text: 'memories' },
      { id: uid('w'), text: 'explore' },
      { id: uid('w'), text: 'local' },
      { id: uid('w'), text: 'pack' },
    ],
    gaps: [
      { id: 'g1', correctWordId: null },
      { id: 'g2', correctWordId: null },
      { id: 'g3', correctWordId: null },
      { id: 'g4', correctWordId: null },
      { id: 'g5', correctWordId: null },
    ],
    settings: { ...MATCH_WTG_DEFAULT_SETTINGS_V1 },
  } satisfies MatchWordsToGapsPayloadV1,

  match_words_to_images: {
    version: 1,
    instructions: 'Соедините слова с изображениями',
    words: [
      { id: uid('w'), text: 'cat' },
      { id: uid('w'), text: 'dog' },
      { id: uid('w'), text: 'bird' },
      { id: uid('w'), text: 'fish' },
    ],
    prompts: [
      { id: uid('p'), image: null, correctWordId: null },
      { id: uid('p'), image: null, correctWordId: null },
      { id: uid('p'), image: null, correctWordId: null },
      { id: uid('p'), image: null, correctWordId: null },
    ],
    settings: { ...MATCH_WTI_DEFAULT_SETTINGS_V1 },
  } satisfies MatchWordsToImagesPayloadV1,

  picture_speaking_prompt: {
    version: 1,
    instructions: 'Посмотрите на картинки и расскажите, что вам нравится',
    previewAspect: PICTURE_SPEAKING_PROMPT_DEFAULT_PREVIEW_ASPECT,
    items: [
      { id: uid('i'), image: null, label: 'Картинка 1' },
      { id: uid('i'), image: null, label: 'Картинка 2' },
      { id: uid('i'), image: null, label: 'Картинка 3' },
    ],
  } satisfies PictureSpeakingPromptPayloadV1,
};

/** Дефолтные payload для каждого типа упражнения (стартовая заготовка) */

/** =========================
 * Guards + entity factories
 * ========================= */

export function isExerciseTaskType(v: string): v is ExerciseTaskType {
  /** Runtime-guard: является ли строка валидным ExerciseTaskType */
  return (Object.keys(exerciseDefaults) as ExerciseTaskType[]).includes(v as ExerciseTaskType);
}

export function createDefaultPayload<T extends ExerciseTaskType>(type: T): ExercisePayload<T> {
  /** Создать дефолтный payload для типа упражнения (deepClone) */
  return deepClone(exerciseDefaults[type]);
}

export function createExerciseEntity<T extends ExerciseTaskType>(
  type: T,
  opts?: { schemaVersion?: number; id?: string },
): ExerciseEntity<ExercisePayload<T>> {
  /** Создать ExerciseEntity для указанного типа */
  const exId = opts?.id ?? uid('ex');
  const schemaVersion = opts?.schemaVersion ?? 1;
  return { id: exId, exerciseType: type, schemaVersion, payload: createDefaultPayload(type) };
}

export function cloneExerciseEntity<T extends ExerciseTaskType>(
  src: ExerciseEntity<ExercisePayload<T>>,
  opts?: { schemaVersion?: number; id?: string },
): ExerciseEntity<ExercisePayload<T>> {
  /** Клонировать ExerciseEntity (id по умолчанию новый) */
  return {
    id: opts?.id ?? uid('ex'),
    exerciseType: src.exerciseType,
    schemaVersion: opts?.schemaVersion ?? src.schemaVersion ?? 1,
    payload: deepClone(src.payload),
  };
}

/** =========================
 * Example blocks
 * ========================= */

function exampleTextBlock(): TextBlockT {
  /** Пример текстового блока (для “Пример наполнения”) */
  const data: TextBlockData = { content: 'Короткое объяснение темы и пример использования.' };
  return { id: uid('blk'), type: 'text', data };
}

function exampleVocabBlock(): VocabularyBlockT {
  /** Пример словарного блока (для “Пример наполнения”) */
  const data: VocabularyBlockData = {
    title: 'Слова к уроку',
    items: [
      {
        id: uid('v'),
        word: 'improve',
        translation: 'улучшать',
        transcription: '/ɪmˈpruːv/',
        example: 'I want to improve my English.',
      },
    ],
  };

  return { id: uid('blk'), type: 'vocabulary', data };
}

function exampleExerciseBlock(): ExerciseBlockT {
  /** Пример exercise-блока (для “Пример наполнения”) */
  const ex = createExerciseEntity('fill_gaps_from_word_bank');

  const sentenceId = uid('s');
  const o1 = uid('o');
  const o2 = uid('o');

  ex.payload = {
    version: 1,
    instructions:
      'Заполни пропуски, выбрав подходящее слово из списка. Обрати внимание на форму слова',
    items: [
      {
        id: sentenceId,
        text: 'I want to {{gap:g1}} my English.',
        gaps: [
          {
            id: 'g1',
            options: [
              { id: o1, label: 'improve' },
              { id: o2, label: 'improves' },
            ],
            correctOptionId: o1,
          },
        ],
      },
    ],
    settings: { ...FILL_GAPS_WB_DEFAULT_SETTINGS_V1 },
  } satisfies FillGapsWordBankPayloadV1;

  return { id: uid('blk'), type: 'exercise', exerciseId: ex.id, exercise: ex };
}

export function createExampleBlocks(): Block[] {
  /** Собрать готовый “пример наполнения” (Text + Exercise + Vocab) */
  return [exampleTextBlock(), exampleExerciseBlock(), exampleVocabBlock()];
}

/** =========================
 * Small helper for strict updaters
 * ========================= */

export function setVocabItemField(
  data: VocabularyBlockData,
  itemId: string,
  key: VocabItemKey,
  value: string,
): VocabularyBlockData {
  return {
    ...data,
    items: data.items.map(it => (it.id === itemId ? { ...it, [key]: value } : it)),
  };
}

/** =========================
 * UI-only state helpers
 * ========================= */

export type ExerciseUiModeMap = Record<string, ExerciseUiMode>;

/** Хранилище UI-режима упражнения по blockId */

export function getExerciseUiMode(map: ExerciseUiModeMap, blockId: string): ExerciseUiMode {
  /** Получить текущий UI-mode упражнения по blockId */
  return map[blockId] ?? 'edit';
}

export function setExerciseUiMode(
  map: ExerciseUiModeMap,
  blockId: string,
  mode: ExerciseUiMode,
): ExerciseUiModeMap {
  /** Установить UI-mode упражнения по blockId (immutable) */
  return { ...map, [blockId]: mode };
}

export function toggleExerciseUiMode(map: ExerciseUiModeMap, blockId: string): ExerciseUiModeMap {
  /** Toggle UI-mode упражнения edit <-> preview (immutable) */
  const cur = getExerciseUiMode(map, blockId);
  return setExerciseUiMode(map, blockId, cur === 'edit' ? 'preview' : 'edit');
}

export type { ExerciseModalMode };
/** Ре-экспорт типа для удобства импортов */

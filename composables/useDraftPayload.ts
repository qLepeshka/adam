/**
 * Vue composable для работы с черновиком данных с поддержкой дебаунса и защиты от циклических обновлений.
 * Предоставляет реактивный черновик, который автоматически синхронизируется с входящими данными
 * и позволяет безопасно отправлять обновления с задержкой.
 *
 * @template TPayload - Тип данных черновика/полезной нагрузки
 * @param payloadRef - Реактивная ссылка на исходные данные (ComputedRef или Ref)
 * @param normalize - Функция нормализации данных, вызываемая при каждом обновлении
 * @param emitUpdate - Функция-коллбэк для отправки обновленных данных наружу
 * @param opts - Дополнительные опции
 * @param opts.debounceMs - Время дебаунса в миллисекундах (по умолчанию 0 - без дебаунса)
 * @param opts.onAfterCommit - Коллбэк, вызываемый после успешного коммита черновика.
 *                            Может использоваться для локальных правок в черновике после отправки.
 *
 * @returns Объект с реактивным черновиком и методами для работы с ним:
 * - `payloadSafe` - Нормализованная копия исходных данных (только для чтения)
 * - `draft` - Реактивная ссылка на черновик (можно изменять)
 * - `commitDraft` - Функция для отправки черновика наружу (с дебаунсом)
 * - `_debug` - Внутренние метрики для отладки
 *
 * @example
 * // Использование в компоненте
 * const { draft, commitDraft } = useDraftPayload(
 *   () => props.payload,
 *   normalizeExercise,
 *   (newPayload) => emit('update:payload', newPayload),
 *   { debounceMs: 300 }
 * );
 *
 * // Редактирование черновика
 * draft.value.title = 'Новое название';
 * // Автоматический дебаунс при вызове commitDraft
 * commitDraft();
 */
import { useDebounceFn } from '@vueuse/core';
import { computed, type ComputedRef, type Ref, ref, watch } from 'vue';

type Options<T> = {
  /** debounce для commit (можно 0 как у тебя сейчас) */
  debounceMs?: number;

  /**
   * Если нужно подправить черновик после коммита (например, привести activeGapId в норму).
   * Важно: этот хук НЕ должен эмитить payload ещё раз — только локальные правки.
   */
  onAfterCommit?: (nextDraft: T) => void;
};

function deepClone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

export function useDraftPayload<TPayload>(
  payloadRef: ComputedRef<TPayload> | Ref<TPayload>,
  normalize: (v: TPayload) => TPayload,
  emitUpdate: (v: TPayload) => void,
  opts: Options<TPayload> = {},
) {
  const debounceMs = opts.debounceMs ?? 0;

  /**
   * Нормализованная копия исходного payload.
   * Используется как отправная точка для черновика.
   */
  const payloadSafe = computed(() => normalize(deepClone(payloadRef.value)));

  /**
   * Реактивный черновик, который можно редактировать.
   * Инициализируется значением из `payloadSafe`.
   */
  const draft = ref<TPayload>(payloadSafe.value) as Ref<TPayload>;

  /**
   * JSON-строка последнего входящего payload.
   * Используется для предотвращения циклических обновлений.
   */
  const lastIncomingJson = ref('');

  /**
   * JSON-строка последнего отправленного payload.
   * Используется для предотвращения дублирующих эмитов.
   */
  const lastEmittedJson = ref('');

  /**
   * Вспомогательная функция для сериализации объекта в JSON.
   */
  const json = (v: TPayload) => JSON.stringify(v);

  /**
   * Следим за изменениями исходного payload и синхронизируем черновик.
   * Защита от циклических обновлений реализована через сравнение JSON-строк.
   */
  watch(
    () => payloadRef.value,
    v => {
      const normalized = normalize(deepClone(v));
      const nextJson = json(normalized);

      // защита от "эхо" наших же эмитов
      if (nextJson === lastIncomingJson.value) return;
      lastIncomingJson.value = nextJson;

      // если черновик уже такой же — не трогаем
      if (json(draft.value) === nextJson) return;

      draft.value = normalized;
    },
    { immediate: true },
  );

  /**
   * Функция для отправки черновика наружу.
   * Автоматически дебаунсится согласно опции `debounceMs`.
   * Выполняет нормализацию, проверки на дублирование и обновление внутреннего состояния.
   */
  const commitDraft = useDebounceFn(() => {
    const normalized = normalize(deepClone(draft.value));
    const nextJson = json(normalized);

    if (nextJson === lastEmittedJson.value) return;

    lastEmittedJson.value = nextJson;
    lastIncomingJson.value = nextJson; // критично: синхронизируемся с тем, что отправили

    emitUpdate(normalized);

    // держим draft в точности как ушло наверх
    draft.value = deepClone(normalized);

    opts.onAfterCommit?.(draft.value);
  }, debounceMs);

  return {
    /** Нормализованная копия исходного payload (только для чтения) */
    payloadSafe,
    /** Реактивный черновик, который можно редактировать */
    draft,
    /** Функция для отправки черновика наружу (с дебаунсом) */
    commitDraft,
    /** Внутренние метрики для отладки (не обязательно использовать в production) */
    _debug: { lastIncomingJson, lastEmittedJson },
  };
}

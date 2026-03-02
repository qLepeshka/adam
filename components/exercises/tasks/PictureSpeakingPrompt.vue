<template>
  <section class="w-full">
    <!-- Edit -->
    <div v-if="uiMode === 'edit'" class="space-y-4">
      <div class="rounded-2xl bg-white ring-1 ring-black/5">
        <div class="flex items-start justify-between gap-3 px-4 py-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <div class="text-[14px] font-semibold text-[#202020]">Карточки</div>
              <span
                class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#EEF1FF] text-[10px] font-extrabold text-[#1F2330] tabular-nums shadow-[0_6px_16px_rgba(0,0,0,0.06)] ring-1 ring-black/10"
                title="Количество карточек"
              >
                <span class="relative top-[0.5px]">{{ draft.items.length }}</span>
              </span>
            </div>
            <div class="mt-1 text-[12px] text-[#8B93A7]">
              Загрузите изображения и подписи (опционально). Упражнение устное — без ответов.
            </div>
          </div>

          <ui-app-button
            preset="primary"
            :height="40"
            :px="12"
            :radius="16"
            font-size="13"
            title="Добавить карточку"
            aria-label="Добавить карточку"
            @click="addItem"
          >
            <template #left>
              <Plus class="h-4 w-4" />
            </template>
            Добавить
          </ui-app-button>
        </div>

        <div class="h-px bg-black/5" />

        <div class="space-y-4 p-4">
          <div v-if="draft.items.length === 0" class="px-2 py-10 text-center">
            <div class="text-[14px] font-semibold text-[#202020]">Нет карточек</div>
            <div class="mt-1 text-[13px] text-[#8B93A7]">
              Нажмите «Добавить», чтобы создать первую карточку.
            </div>
            <button
              type="button"
              class="bg-primary mt-4 inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-[14px] font-semibold text-white shadow-[0_14px_34px_rgba(0,0,0,0.14)] transition hover:brightness-105 active:scale-[0.98]"
              @click="addItem"
            >
              <Plus class="h-4 w-4" />
              Добавить карточку
            </button>
          </div>

          <div v-else class="space-y-4">
            <div
              v-for="(it, idx) in draft.items"
              :id="`psp-item-${it.id}`"
              :key="it.id"
              class="rounded-2xl ring-1 ring-black/5"
              :class="activeItemId === it.id ? 'bg-[#F7F8FF]' : 'bg-white'"
            >
              <div class="flex items-center justify-between gap-3 px-4 py-3">
                <button
                  type="button"
                  class="group flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
                  :aria-expanded="activeItemId === it.id"
                  @click="toggleItem(it.id)"
                >
                  <div class="min-w-0">
                    <div class="truncate text-[15px] font-semibold text-[#202020]">
                      Карточка {{ idx + 1 }}
                    </div>
                    <div class="mt-0.5 truncate text-[12px] text-[#8B93A7]">
                      {{
                        activeItemId === it.id
                          ? 'Свернуть'
                          : it.label?.trim()
                            ? it.label
                            : 'Развернуть для редактирования'
                      }}
                    </div>
                  </div>
                  <ChevronDown
                    class="h-5 w-5 shrink-0 text-[#8B93A7] transition-transform duration-200"
                    :class="activeItemId === it.id ? 'rotate-180' : 'rotate-0'"
                  />
                </button>

                <button
                  type="button"
                  class="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-white text-[#B42318] ring-1 ring-black/10 transition hover:bg-black/[0.03] active:scale-[0.98] disabled:opacity-40 disabled:hover:bg-white"
                  title="Удалить карточку"
                  aria-label="Удалить карточку"
                  :disabled="draft.items.length <= 1"
                  @click="removeItem(it.id)"
                >
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>

              <transition name="acc">
                <div v-if="activeItemId === it.id" class="bg-white">
                  <div class="divide-y divide-black/5">
                    <div class="bg-[#F8FAFF] p-4">
                      <!-- image -->
                      <ui-app-file-input
                        :model-value="itemImageValue(it.id)"
                        title="Изображение"
                        description="Загрузите изображение (сохраним base64) или вставьте ссылку."
                        accept="image/*"
                        :allow-url="true"
                        button-label="Загрузить изображение"
                        @update:model-value="v => setItemImage(it.id, v)"
                      />

                      <!-- label -->
                      <div class="mt-4 rounded-2xl bg-white ring-1 ring-black/5">
                        <div class="flex items-start justify-between gap-3 px-4 py-3">
                          <div class="min-w-0">
                            <div class="text-[13px] font-semibold text-[#202020]">
                              Подпись (опционально)
                            </div>
                            <div class="mt-0.5 text-[12px] text-[#8B93A7]">
                              Покажем под картинкой в превью.
                            </div>
                          </div>

                          <div class="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              class="inline-flex h-9 items-center rounded-2xl bg-black/[0.04] px-3 text-[12px] font-semibold text-[#202020] ring-1 ring-black/5 transition hover:bg-black/[0.06] active:scale-[0.98] disabled:opacity-40 disabled:hover:bg-black/[0.04]"
                              :disabled="!it.label?.trim()"
                              title="Очистить подпись"
                              aria-label="Очистить подпись"
                              @click="setItemLabel(it.id, '')"
                            >
                              Очистить
                            </button>
                            <button
                              v-if="hasNextItem(it.id)"
                              type="button"
                              class="inline-flex h-9 items-center rounded-2xl bg-black/[0.04] px-3 text-[12px] font-semibold text-[#202020] ring-1 ring-black/5 transition hover:bg-black/[0.06] active:scale-[0.98]"
                              title="Следующая карточка"
                              aria-label="Следующая карточка"
                              @click="goToNextItem(it.id)"
                            >
                              Следующий
                            </button>
                          </div>
                        </div>

                        <div class="px-4 pb-4">
                          <input
                            :value="it.label"
                            type="text"
                            class="h-11 w-full rounded-2xl bg-white px-4 text-[14px] text-[#111827] ring-1 ring-black/10 transition outline-none focus:ring-2 focus:ring-black/10"
                            placeholder="Например: I like this place because..."
                            @input="e => setItemLabel(it.id, (e.target as HTMLInputElement).value)"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </transition>
            </div>

            <div class="flex justify-center">
              <button
                type="button"
                class="inline-flex h-11 items-center gap-2 rounded-2xl bg-black/[0.04] px-4 text-[13px] font-semibold text-[#202020] ring-1 ring-black/10 transition hover:bg-black/[0.06] active:scale-[0.98]"
                @click="addItem"
              >
                <Plus class="h-4 w-4" />
                Добавить ещё
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Preview -->
    <div v-else class="mx-auto mt-6 max-w-[1200px] lg:mt-10">
      <div
        class="space-y-8 rounded-[30px] bg-white p-6 shadow-[0_10px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
      >
        <exercises-ui-task-header
          v-if="showHeader"
          :homework-title="homeworkTitle"
          :task-label="taskLabel"
          :task-title="taskTitle"
          :hint="hint"
          :show-menu="showHeaderMenu"
          @add-to-homework="emitAddToHomework"
        />

        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
          <figure v-for="it in itemsVM" :key="it.id" class="w-full">
            <div class="overflow-hidden rounded-[28px] bg-black/5">
              <div class="w-full" :class="previewAspectClass">
                <img
                  v-if="itemSrc(it)"
                  :src="itemSrc(it)"
                  :alt="it.label || ''"
                  class="h-full w-full object-cover"
                  draggable="false"
                  loading="lazy"
                />
                <div
                  v-else
                  class="grid h-full w-full place-items-center text-[12px] text-[#8B93A7]"
                >
                  Нет изображения
                </div>
              </div>
            </div>

            <figcaption
              v-if="it.label?.trim()"
              class="mt-4 text-center text-[16px] leading-tight font-medium text-black/35 italic sm:text-[18px] lg:text-[20px]"
            >
              {{ it.label }}
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { ChevronDown, Plus, Trash2 } from 'lucide-vue-next';
  import { computed, nextTick, ref, watch } from 'vue';

  import { useDraftPayload } from '#imports';
  import type {
    PictureSpeakingPromptItemV1,
    PictureSpeakingPromptPayloadV1,
    PictureSpeakingPromptPreviewAspect,
  } from '~/types/exercises/pictureSpeakingPrompt';
  import { PICTURE_SPEAKING_PROMPT_DEFAULT_PREVIEW_ASPECT } from '~/types/exercises/pictureSpeakingPrompt';
  import type { FileAsset } from '~/types/textbooks/builder';
  import { assetToSrc, normalizeAsset, seededShuffle, uid } from '~/utils/exercises';

  type UiMode = 'edit' | 'preview';

  const props = withDefaults(
    defineProps<{
      mode?: UiMode;
      chrome?: 'full' | 'body';
      payload: PictureSpeakingPromptPayloadV1;
      taskLabel?: string;
      homeworkTitle?: string;
      hint?: string;
      showHeaderMenu?: boolean;
    }>(),
    {
      mode: 'preview',
      chrome: 'full',
      taskLabel: '',
      homeworkTitle: '',
      hint: '',
      showHeaderMenu: true,
    },
  );

  const emit = defineEmits<{
    (e: 'update:payload', value: PictureSpeakingPromptPayloadV1): void;
    (e: 'add-to-homework'): void;
  }>();

  /* Mode / header */
  const uiMode = computed<UiMode>(() => props.mode ?? 'preview');
  const showHeader = computed(() => uiMode.value === 'preview' && props.chrome !== 'body');
  const homeworkTitle = computed(() => props.homeworkTitle ?? '');
  const taskLabel = computed(() => props.taskLabel ?? '');
  const hint = computed(() => props.hint ?? '');

  function emitAddToHomework(): void {
    emit('add-to-homework');
  }

  /* Normalization */
  function asId(v: unknown): string {
    return String(v ?? '').trim();
  }

  function asRecord(v: unknown): Record<string, unknown> {
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  }

  function isAspect(v: unknown): v is PictureSpeakingPromptPreviewAspect {
    return v === '4/3' || v === '1/1' || v === '16/9' || v === '3/4';
  }

  function normalizeItem(input: unknown): PictureSpeakingPromptItemV1 {
    const item = asRecord(input);
    const id = asId(item.id) || uid('i');
    return {
      id,
      image: normalizeAsset(item.image) ?? null,
      label: String(item.label ?? ''),
    };
  }

  function ensureUniqueItemIds(
    items: PictureSpeakingPromptItemV1[],
  ): PictureSpeakingPromptItemV1[] {
    const used = new Set<string>();
    return items.map(it => {
      let id = asId(it.id) || uid('i');
      if (used.has(id)) id = uid('i');
      used.add(id);
      return { ...it, id };
    });
  }

  function normalizePayload(v: PictureSpeakingPromptPayloadV1): PictureSpeakingPromptPayloadV1 {
    const rawPayload = asRecord(v);
    const itemsArr = Array.isArray(rawPayload.items) ? (rawPayload.items as unknown[]) : [];
    let items = ensureUniqueItemIds(itemsArr.map(normalizeItem));
    if (items.length < 1) items = [{ id: uid('i'), image: null, label: '' }];

    const previewAspectRaw = rawPayload.previewAspect;

    return {
      version: 1,
      instructions: String(rawPayload.instructions ?? ''),
      previewAspect: isAspect(previewAspectRaw)
        ? previewAspectRaw
        : PICTURE_SPEAKING_PROMPT_DEFAULT_PREVIEW_ASPECT,
      items,
    };
  }

  /* Draft bridge */
  const { payloadSafe, draft, commitDraft } = useDraftPayload(
    computed(() => props.payload),
    v => normalizePayload(v),
    v => {
      emit('update:payload', v);
    },
    { debounceMs: 0 },
  );

  /* Edit: accordion */
  const activeItemId = ref<string>('');

  watch(
    [() => uiMode.value, () => draft.value.items.map(x => x.id).join('|')],
    ([mode]) => {
      if (mode !== 'edit') return;
      if (!draft.value.items.length) return (activeItemId.value = '');
      if (!activeItemId.value || !draft.value.items.some(x => x.id === activeItemId.value))
        activeItemId.value = draft.value.items[0].id;
    },
    { immediate: true },
  );

  function toggleItem(id: string): void {
    activeItemId.value = activeItemId.value === id ? '' : id;
  }

  function hasNextItem(currentId: string): boolean {
    const ids = draft.value.items.map(x => x.id);
    const i = ids.indexOf(currentId);
    return i !== -1 && i < ids.length - 1;
  }

  async function goToNextItem(currentId: string): Promise<void> {
    const ids = draft.value.items.map(x => x.id);
    const i = ids.indexOf(currentId);
    const nextId = i !== -1 ? ids[i + 1] : '';
    if (!nextId) return;

    activeItemId.value = nextId;
    await nextTick();
    document
      .getElementById(`psp-item-${nextId}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* Edit actions */
  function addItem(): void {
    const id = uid('i');
    draft.value.items.push({ id, image: null, label: '' });
    activeItemId.value = id;
    commitDraft();
  }

  function removeItem(id: string): void {
    if (draft.value.items.length <= 1) return;
    const idx = draft.value.items.findIndex(x => x.id === id);
    if (idx === -1) return;

    draft.value.items.splice(idx, 1);
    if (activeItemId.value === id) activeItemId.value = draft.value.items[0]?.id ?? '';
    commitDraft();
  }

  function itemImageValue(id: string): FileAsset | null {
    return draft.value.items.find(x => x.id === id)?.image ?? null;
  }

  function setItemImage(id: string, v: FileAsset | null): void {
    const it = draft.value.items.find(x => x.id === id);
    if (!it) return;
    it.image = v ?? null;
    commitDraft();
  }

  function setItemLabel(id: string, label: string): void {
    const it = draft.value.items.find(x => x.id === id);
    if (!it) return;
    it.label = label;
    commitDraft();
  }

  /* Preview */
  const taskTitle = computed(() => {
    const t = String(payloadSafe.value.instructions ?? '').trim();
    return t || 'Посмотрите на картинки и расскажите, что вам нравится';
  });

  const previewAspect = computed<PictureSpeakingPromptPreviewAspect>(
    () => payloadSafe.value.previewAspect ?? PICTURE_SPEAKING_PROMPT_DEFAULT_PREVIEW_ASPECT,
  );

  const previewAspectClass = computed(() => {
    switch (previewAspect.value) {
      case '1/1':
        return 'aspect-square';
      case '16/9':
        return 'aspect-video';
      case '3/4':
        return 'aspect-[3/4]';
      case '4/3':
      default:
        return 'aspect-[4/3]';
    }
  });

  const seedBase = computed(() => payloadSafe.value.items.map(x => x.id).join('|'));
  const itemsVM = computed(() => seededShuffle(payloadSafe.value.items, `psp:${seedBase.value}`));

  function itemSrc(it: PictureSpeakingPromptItemV1): string {
    return assetToSrc(it.image ?? null);
  }
</script>

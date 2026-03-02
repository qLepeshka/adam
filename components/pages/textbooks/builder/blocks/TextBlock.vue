<template>
  <div class="w-full">
    <!-- ===================== -->
    <!-- PREVIEW MODE -->
    <!-- ===================== -->
    <div
      v-if="mode === 'preview'"
      class="text-primary mt-6 rounded-[30px] bg-[#F0F1FF] p-16 shadow-[0_10px_24px_rgba(0,0,0,0.06)] ring-1 ring-black/5"
    >
      <div class="flex items-center justify-start gap-3">
        <img src="/icons/general/keep.svg" alt="note" class="h-[33px] w-[33px]" draggable="false" />
        <span class="text-[30px] leading-[1.05] font-semibold">Заметка от учителя</span>
      </div>

      <div class="mt-4">
        <div
          class="prose prose-lg tiptap-preview max-w-none font-medium"
          v-html="safeContent"
        ></div>
      </div>
    </div>

    <!-- ===================== -->
    <!-- EDIT MODE -->
    <!-- ===================== -->
    <ClientOnly v-else>
      <div class="flex flex-col gap-3">
        <!-- Toolbar -->
        <div
          class="flex flex-wrap items-center gap-2 rounded-2xl border border-black/10 bg-white px-3 py-2 shadow-[0_10px_24px_rgba(0,0,0,0.04)]"
        >
          <!-- Headings -->
          <button
            type="button"
            :disabled="!canHeadings"
            class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
            :class="{ 'text-primary bg-black/5': isHeadingActive }"
            title="Сделать выбранный текст заголовком"
            @click="setHeading"
          >
            <Heading class="h-4 w-4" />
          </button>

          <!-- Bullet List -->
          <button
            type="button"
            :disabled="!canBulletList"
            class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
            :class="{ 'text-primary bg-black/5': isBulletListActive }"
            title="Преобразовать в маркированный список"
            @click="toggleBulletList"
          >
            <List class="h-4 w-4" />
          </button>

          <!-- Ordered List -->
          <button
            type="button"
            :disabled="!canOrderedList"
            class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
            :class="{ 'text-primary bg-black/5': isOrderedListActive }"
            title="Преобразовать в нумерованный список"
            @click="toggleOrderedList"
          >
            <ListOrdered class="h-4 w-4" />
          </button>

          <!-- Bold -->
          <button
            type="button"
            :disabled="!canBold"
            class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
            :class="{ 'text-primary bg-black/5': isBoldActive }"
            title="Выделить текст жирным"
            @click="toggleBold"
          >
            <Bold class="h-4 w-4" />
          </button>

          <!-- Italic -->
          <button
            type="button"
            :disabled="!canItalic"
            class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
            :class="{ 'text-primary bg-black/5': isItalicActive }"
            title="Выделить текст курсивом"
            @click="toggleItalic"
          >
            <Italic class="h-4 w-4" />
          </button>

          <!-- Underline -->
          <button
            type="button"
            :disabled="!canUnderline"
            class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
            :class="{ 'text-primary bg-black/5': isUnderlineActive }"
            title="Подчеркнуть выделенный текст"
            @click="toggleUnderline"
          >
            <UnderlineIcon class="h-4 w-4" />
          </button>

          <!-- Strikethrough -->
          <button
            type="button"
            :disabled="!canStrike"
            class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
            :class="{ 'text-primary bg-black/5': isStrikeActive }"
            title="Зачеркнуть выделенный текст"
            @click="toggleStrike"
          >
            <Strikethrough class="h-4 w-4" />
          </button>

          <!-- Inline Code -->
          <button
            type="button"
            :disabled="!canCode"
            class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
            :class="{ 'text-primary bg-black/5': isCodeActive }"
            title="Оформить как встроенный код"
            @click="toggleCode"
          >
            <Code class="h-4 w-4" />
          </button>

          <!-- Alignments -->
          <div class="ml-auto flex items-center gap-1">
            <button
              type="button"
              :disabled="!canAlignLeft"
              class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
              :class="{ 'text-primary bg-black/5': isAlignLeftActive }"
              title="Выровнять текст по левому краю"
              @click="setAlign('left')"
            >
              <AlignLeft class="h-4 w-4" />
            </button>
            <button
              type="button"
              :disabled="!canAlignCenter"
              class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
              :class="{ 'text-primary bg-black/5': isAlignCenterActive }"
              title="Выровнять текст по центру"
              @click="setAlign('center')"
            >
              <AlignCenter class="h-4 w-4" />
            </button>
            <button
              type="button"
              :disabled="!canAlignRight"
              class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
              :class="{ 'text-primary bg-black/5': isAlignRightActive }"
              title="Выровнять текст по правому краю"
              @click="setAlign('right')"
            >
              <AlignRight class="h-4 w-4" />
            </button>
            <button
              type="button"
              :disabled="!canAlignJustify"
              class="rounded-xl p-2 text-black/60 transition hover:bg-black/5 disabled:opacity-40"
              :class="{ 'text-primary bg-black/5': isAlignJustifyActive }"
              title="Выровнять текст по ширине"
              @click="setAlign('justify')"
            >
              <AlignJustify class="h-4 w-4" />
            </button>
          </div>
        </div>

        <!-- Editor -->
        <div class="relative">
          <EditorContent
            v-if="editor"
            :editor="editor"
            class="prose prose-sm sm:prose lg:prose-lg xl:prose-xl focus:ring-primary/20 max-w-none rounded-[15px] border border-[#E6EAF2] bg-white p-8 transition-all duration-200 outline-none hover:border-[#D7DCEE] focus:ring-4"
            :style="{ minHeight: '200px' }"
          />
        </div>

        <!-- Character Count -->
        <div class="flex items-center justify-end gap-3">
          <div class="text-[12px] text-[#8B93A7] tabular-nums">
            {{ charCount }}
          </div>
        </div>
      </div>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
  import CharacterCount from '@tiptap/extension-character-count';
  import TextAlign from '@tiptap/extension-text-align';
  import StarterKit from '@tiptap/starter-kit';
  import { EditorContent, useEditor } from '@tiptap/vue-3';
  import DOMPurify from 'dompurify';
  import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    Bold,
    Code,
    Heading,
    Italic,
    List,
    ListOrdered,
    Strikethrough,
    Underline as UnderlineIcon,
  } from 'lucide-vue-next';
  import { computed, onBeforeUnmount, watch } from 'vue';

  /* =========================
   * Props / Emits
   * ========================= */
  type Mode = 'edit' | 'preview';

  const props = withDefaults(
    defineProps<{
      mode?: Mode;
      content?: string;
    }>(),
    {
      mode: 'edit',
      content: '',
    },
  );

  const emit = defineEmits<{ (e: 'update:content', v: string): void }>();

  /* =========================
   * TipTap: editor
   * ========================= */
  const editorExtensions = [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
    }),
    TextAlign.configure({
      types: ['heading', 'paragraph', 'listItem'],
    }),
    CharacterCount,
  ].filter((ext, index, arr) => arr.findIndex(candidate => candidate.name === ext.name) === index);

  const editor = useEditor({
    extensions: editorExtensions,
    content: props.content,
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl focus:outline-none min-w-0',
      },
    },
    autofocus: false,
    onUpdate: ({ editor: e }) => {
      emit('update:content', e.getHTML());
    },
  });

  onBeforeUnmount(() => {
    editor.value?.destroy();
  });

  watch(
    () => props.content,
    next => {
      const cur = editor.value?.getHTML();
      if (!editor.value || next === cur) return;
      editor.value.commands.setContent(next || '', { emitUpdate: false });
    },
  );

  /* =========================
   * TipTap: commands
   * ========================= */
  function cmdHeading(): void {
    editor.value?.chain().focus().toggleHeading({ level: 2 }).run();
  }
  function cmdBulletList(): void {
    editor.value?.chain().focus().toggleBulletList().run();
  }
  function cmdOrderedList(): void {
    editor.value?.chain().focus().toggleOrderedList().run();
  }
  function cmdBold(): void {
    editor.value?.chain().focus().toggleBold().run();
  }
  function cmdItalic(): void {
    editor.value?.chain().focus().toggleItalic().run();
  }
  function cmdUnderline(): void {
    editor.value?.chain().focus().toggleUnderline().run();
  }
  function cmdStrike(): void {
    editor.value?.chain().focus().toggleStrike().run();
  }
  function cmdCode(): void {
    editor.value?.chain().focus().toggleCode().run();
  }
  function cmdAlign(align: 'left' | 'center' | 'right' | 'justify'): void {
    editor.value?.chain().focus().setTextAlign(align).run();
  }

  /* =========================
   * UI: availability (can*)
   * ========================= */
  const canHeading = computed(
    () => editor.value?.can().chain().focus().toggleHeading({ level: 2 }).run() ?? false,
  );
  const canBulletList = computed(
    () => editor.value?.can().chain().focus().toggleBulletList().run() ?? false,
  );
  const canOrderedList = computed(
    () => editor.value?.can().chain().focus().toggleOrderedList().run() ?? false,
  );
  const canBold = computed(() => editor.value?.can().chain().focus().toggleBold().run() ?? false);
  const canItalic = computed(
    () => editor.value?.can().chain().focus().toggleItalic().run() ?? false,
  );
  const canUnderline = computed(
    () => editor.value?.can().chain().focus().toggleUnderline().run() ?? false,
  );
  const canStrike = computed(
    () => editor.value?.can().chain().focus().toggleStrike().run() ?? false,
  );
  const canCode = computed(() => editor.value?.can().chain().focus().toggleCode().run() ?? false);

  const canAlignLeft = computed(
    () => editor.value?.can().chain().focus().setTextAlign('left').run() ?? false,
  );
  const canAlignCenter = computed(
    () => editor.value?.can().chain().focus().setTextAlign('center').run() ?? false,
  );
  const canAlignRight = computed(
    () => editor.value?.can().chain().focus().setTextAlign('right').run() ?? false,
  );
  const canAlignJustify = computed(
    () => editor.value?.can().chain().focus().setTextAlign('justify').run() ?? false,
  );

  /* =========================
   * UI: active states (is*)
   * ========================= */
  const isHeadingActive = computed(() => editor.value?.isActive('heading', { level: 2 }) ?? false);
  const isBulletListActive = computed(() => editor.value?.isActive('bulletList') ?? false);
  const isOrderedListActive = computed(() => editor.value?.isActive('orderedList') ?? false);
  const isBoldActive = computed(() => editor.value?.isActive('bold') ?? false);
  const isItalicActive = computed(() => editor.value?.isActive('italic') ?? false);
  const isUnderlineActive = computed(() => editor.value?.isActive('underline') ?? false);
  const isStrikeActive = computed(() => editor.value?.isActive('strike') ?? false);
  const isCodeActive = computed(() => editor.value?.isActive('code') ?? false);

  const isAlignLeftActive = computed(() => editor.value?.isActive({ textAlign: 'left' }) ?? false);
  const isAlignCenterActive = computed(
    () => editor.value?.isActive({ textAlign: 'center' }) ?? false,
  );
  const isAlignRightActive = computed(
    () => editor.value?.isActive({ textAlign: 'right' }) ?? false,
  );
  const isAlignJustifyActive = computed(
    () => editor.value?.isActive({ textAlign: 'justify' }) ?? false,
  );

  /* =========================
   * UI: counters
   * ========================= */
  const charCount = computed(() => editor.value?.storage.characterCount.characters() ?? 0);

  /* =========================
   * Preview: sanitize (isolated purifier)
   * ========================= */
  type Purifier = ReturnType<typeof DOMPurify>;
  let purifier: Purifier | null = null;
  let purifierHookInstalled = false;

  function getPurifier(): Purifier | null {
    // SSR-safe: на сервере window нет
    if (typeof window === 'undefined') return null;

    if (!purifier) {
      purifier = DOMPurify(window);
    }

    if (!purifierHookInstalled) {
      purifierHookInstalled = true;

      // Разрешаем style, но оставляем только text-align (и только в допустимых значениях)
      purifier.addHook('uponSanitizeAttribute', (_node, data) => {
        if (data.attrName !== 'style') return;

        const raw = String(data.attrValue || '');
        const match = raw.match(/text-align\s*:\s*(left|center|right|justify)\s*;?/i);

        if (!match) {
          data.keepAttr = false;
          return;
        }

        data.attrValue = `text-align:${match[1].toLowerCase()};`;
      });
    }

    return purifier;
  }

  function sanitizePreview(html: string): string {
    const p = getPurifier();
    if (!p) return '';

    return p.sanitize(html, {
      ADD_ATTR: ['style'],
      KEEP_CONTENT: true,
    });
  }

  const safeContent = computed(() => sanitizePreview(props.content || ''));

  // Экспортим команды под твой template (оставил имена, которые у тебя уже используются)
  const canHeadings = canHeading;
  function setHeading() {
    cmdHeading();
  }
  function toggleBulletList() {
    cmdBulletList();
  }
  function toggleOrderedList() {
    cmdOrderedList();
  }
  function toggleBold() {
    cmdBold();
  }
  function toggleItalic() {
    cmdItalic();
  }
  function toggleUnderline() {
    cmdUnderline();
  }
  function toggleStrike() {
    cmdStrike();
  }
  function toggleCode() {
    cmdCode();
  }
  function setAlign(a: 'left' | 'center' | 'right' | 'justify') {
    cmdAlign(a);
  }
</script>

<style scoped>
  /* =========================
 * EDIT: ProseMirror base
 * ========================= */
  :deep(.ProseMirror) {
    outline: none;
    min-height: 200px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  /* Списки в EDIT должны быть видимыми */
  :deep(.ProseMirror ul) {
    list-style: disc;
    padding-left: 1.25rem;
  }
  :deep(.ProseMirror ol) {
    list-style: decimal;
    padding-left: 1.25rem;
  }
  :deep(.ProseMirror li) {
    margin: 0.25rem 0;
  }

  /* =========================
 * PREVIEW: safety + overflow
 * ========================= */
  :deep(.tiptap-preview) {
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  :deep(.tiptap-preview img) {
    max-width: 100%;
    height: auto;
  }

  :deep(.tiptap-preview pre) {
    max-width: 100%;
    overflow-x: auto;
    white-space: pre;
  }

  :deep(.tiptap-preview code) {
    white-space: pre-wrap;
    word-break: break-word;
  }

  :deep(.tiptap-preview table) {
    display: block;
    max-width: 100%;
    overflow-x: auto;
  }

  /* =========================
 * PREVIEW: align support
 * ========================= */
  /* если TipTap выставляет классы has-text-align-* */
  :deep(.tiptap-preview .has-text-align-left) {
    text-align: left;
  }
  :deep(.tiptap-preview .has-text-align-center) {
    text-align: center;
  }
  :deep(.tiptap-preview .has-text-align-right) {
    text-align: right;
  }
  :deep(.tiptap-preview .has-text-align-justify) {
    text-align: justify;
  }
</style>

<template>
  <div class="w-full">
    <ui-app-page-hero
      title="Учебники"
      emoji="📖"
      description="Выберите учебник из списка и откройте интерактивный просмотр."
    />

    <TextbooksListView
      class="mt-8"
      :textbooks="textbooks"
      :is-loading="isLoading"
      :load-error="loadError"
      :skeleton-cards="skeletonCards"
      :can-manage-textbooks="canManageTextbooks"
      @open="openTextbook"
      @edit="openTextbookInBuilder"
      @remove="onRemoveTextbook"
      @retry="loadTextbooks"
    />

    <modals-base-modal-confirm
      :show="showRemoveConfirm"
      title="Удалить учебник?"
      :description="removeConfirmDescription"
      confirm-text="Удалить"
      cancel-text="Отмена"
      :is-loading="isRemoving"
      @cancel="closeRemoveConfirm"
      @confirm="confirmRemoveTextbook"
    />

    <modals-base-modal-alert
      :show="isAlertOpen"
      :title="alertTitle"
      :subtitle="alertSubtitle"
      :message="alertMessage"
      @close="isAlertOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';
  import { useRouter } from 'vue-router';

  import TextbooksListView from '~/components/pages/textbooks/TextbooksListView.vue';
  import type { TextbookListItem } from '~/types/textbooks/textbooks';

  const router = useRouter();
  const menuStore = useMenuStore();
  const { isAdmin, isTeacher } = useAccess();
  const { getAllTextbooks, deleteTextbook } = useTextbooksApi();

  const textbooks = ref<TextbookListItem[]>([]);
  const isLoading = ref(false);
  const loadError = ref('');
  const skeletonCards = [1, 2, 3];
  const showRemoveConfirm = ref(false);
  const removeTargetId = ref<string | null>(null);
  const isRemoving = ref(false);
  const isAlertOpen = ref(false);
  const alertTitle = ref('Внимание');
  const alertSubtitle = ref('Сообщение системы');
  const alertMessage = ref('');

  const openAlert = (message: string, title = 'Внимание', subtitle = 'Сообщение системы') => {
    alertTitle.value = title;
    alertSubtitle.value = subtitle;
    alertMessage.value = message;
    isAlertOpen.value = true;
  };
  const canManageTextbooks = computed(() => isAdmin.value || isTeacher.value);
  const removeConfirmDescription = computed(() => {
    if (!removeTargetId.value) return 'Это действие нельзя отменить.';
    const target = textbooks.value.find(item => item.id === removeTargetId.value);
    return target
      ? `Учебник «${target.title}» будет удалён без возможности восстановления.`
      : 'Это действие нельзя отменить.';
  });

  async function loadTextbooks(): Promise<void> {
    isLoading.value = true;
    loadError.value = '';
    menuStore.startLoading('Загружаем учебники...');

    try {
      textbooks.value = await getAllTextbooks({ limit: 20 });
    } catch (error: unknown) {
      loadError.value = error instanceof Error ? error.message : 'Не удалось загрузить учебники';
      textbooks.value = [];
    } finally {
      isLoading.value = false;
      menuStore.stopLoading();
    }
  }

  function openTextbook(id: string): void {
    router.push({ path: '/books', query: { id } });
  }

  function openTextbookInBuilder(id: string): void {
    if (!canManageTextbooks.value) return;
    router.push({ path: '/textbooks/builder', query: { id, mode: 'edit' } });
  }

  function onRemoveTextbook(id: string): void {
    if (!canManageTextbooks.value) return;
    removeTargetId.value = id;
    showRemoveConfirm.value = true;
  }

  function closeRemoveConfirm(): void {
    if (isRemoving.value) return;
    showRemoveConfirm.value = false;
    removeTargetId.value = null;
  }

  async function confirmRemoveTextbook(): Promise<void> {
    if (!canManageTextbooks.value || !removeTargetId.value || isRemoving.value) return;

    isRemoving.value = true;
    try {
      await deleteTextbook(removeTargetId.value);
      textbooks.value = textbooks.value.filter(item => item.id !== removeTargetId.value);
      showRemoveConfirm.value = false;
      removeTargetId.value = null;
      loadError.value = '';
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Не удалось удалить учебник';
      openAlert(message, 'Не получилось удалить учебник', 'Попробуйте еще раз чуть позже.');
    } finally {
      isRemoving.value = false;
    }
  }

  onMounted(() => {
    void loadTextbooks();
  });
</script>

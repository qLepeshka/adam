<template>
  <div class="min-h-[calc(100dvh-7rem)]">
    <pages-videoconference-interactive-textbook
      v-if="textbookId"
      :draft-id="textbookId"
      :enabled="true"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';

  definePageMeta({
    hideSidebar: true,
    middleware: to => {
      const rawId = Array.isArray(to.query.id) ? to.query.id[0] : to.query.id;
      const id = typeof rawId === 'string' ? rawId.trim() : '';
      if (!id) {
        return navigateTo('/textbooks');
      }
    },
  });

  const route = useRoute();

  const textbookId = computed(() => {
    const rawId = Array.isArray(route.query.id) ? route.query.id[0] : route.query.id;
    return typeof rawId === 'string' ? rawId.trim() : '';
  });
</script>

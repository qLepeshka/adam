<template>
  <div class="pt-6">
    <p class="text-center text-[18px] text-[#9C9A9A]">
      {{ title }}
    </p>

    <div class="mt-4 flex items-center justify-center gap-6">
      <button
        v-for="item in providers"
        :key="item.key"
        type="button"
        class="grid h-10 w-10 place-items-center rounded-full transition hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]"
        :aria-label="item.ariaLabel"
        :disabled="disabled"
        @click="emit('select', item.key)"
      >
        <img :src="item.iconSrc" :alt="item.alt" class="h-[42px] w-[42px]" draggable="false" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  type SocialProvider = 'google' | 'facebook' | 'vk';

  type ProviderItem = {
    key: SocialProvider;
    iconSrc: string;
    alt: string;
    ariaLabel: string;
  };

  const props = withDefaults(
    defineProps<{
      title?: string;
      disabled?: boolean;
      enabledProviders?: SocialProvider[];
    }>(),
    {
      title: 'другие способы регистрации',
      disabled: false,
      enabledProviders: () => ['google', 'facebook', 'vk'],
    },
  );

  const emit = defineEmits<{
    (e: 'select', provider: SocialProvider): void;
  }>();

  const allProviders: ProviderItem[] = [
    {
      key: 'google',
      iconSrc: '/icons/general/google.svg',
      alt: 'Google',
      ariaLabel: 'Продолжить через Google',
    },
    {
      key: 'facebook',
      iconSrc: '/icons/general/facebook.svg',
      alt: 'Facebook',
      ariaLabel: 'Продолжить через Facebook',
    },
    {
      key: 'vk',
      iconSrc: '/icons/general/vk.svg',
      alt: 'VK',
      ariaLabel: 'Продолжить через VK',
    },
  ];

  const providers = computed<ProviderItem[]>(() => {
    const enabled = new Set(props.enabledProviders);
    return allProviders.filter(p => enabled.has(p.key));
  });
</script>

<template>
  <button
    type="button"
    :title="presetConfig.title"
    :aria-label="presetConfig.title"
    :aria-pressed="isTogglePreset ? active : undefined"
    :class="[
      'group relative flex flex-col items-center justify-center outline-none select-none',
      compact ? 'w-full min-w-0' : 'min-w-[132px]',
      presetConfig.wrapperClass,
      active ? presetConfig.wrapperActiveClass : presetConfig.wrapperInactiveClass,
    ]"
    @click="$emit('click')"
  >
    <!-- Круг с иконкой -->
    <div
      :class="[
        'relative flex items-center justify-center rounded-full transition-all duration-200 ease-out',
        // nice feel
        'shadow-sm will-change-transform',
        'group-hover:-translate-y-0.5 group-hover:scale-[1.05] group-hover:shadow-md',
        'active:translate-y-0 active:scale-[0.98]',
        // size & theme
        presetConfig.circleSizeClass,
        active ? presetConfig.circleActiveClass : presetConfig.circleInactiveClass,
      ]"
      :style="active ? presetConfig.activeStyle : presetConfig.inactiveStyle"
    >
      <!-- Иконка  -->
      <component
        :is="presetConfig.lucideIcon"
        v-if="presetConfig.lucideIcon"
        :class="[
          'relative z-10 transition-all duration-200',
          presetConfig.iconSizeClass,
          active ? presetConfig.iconActiveClass : presetConfig.iconInactiveClass,
        ]"
      />

      <img
        v-else
        :src="presetConfig.icon"
        :alt="presetConfig.title"
        :class="[
          'relative z-10 transition-all duration-200',
          presetConfig.iconSizeClass,
          active ? presetConfig.iconActiveClass : presetConfig.iconInactiveClass,
        ]"
      />

      <!-- Эффект выключения для аудио/видео -->
      <div
        v-if="showMuteSlash"
        class="absolute inset-0 z-20 flex items-center justify-center rounded-full bg-red-500/90"
      >
        <div class="h-0.5 w-8 rotate-45 rounded-full bg-white"></div>
      </div>

      <!-- Индикатор активности для записи/демонстрации -->
      <div
        v-if="showActiveDot"
        class="absolute -top-1 -right-1 z-30 h-3 w-3 animate-pulse rounded-full border-2 border-white bg-red-500"
      ></div>
    </div>

    <!-- Текст -->
    <span
      v-if="!compact"
      :class="[
        'text-[12px] font-medium text-nowrap transition-colors',
        presetConfig.textClass,
        active ? presetConfig.activeTextClass : '',
      ]"
    >
      {{ active ? presetConfig.activeText : presetConfig.text }}
    </span>
  </button>
</template>

<script setup>
  import { BookOpen, MessageCircle, SquareSplitHorizontal } from 'lucide-vue-next';
  import { computed } from 'vue';

  const props = defineProps({
    preset: {
      type: String,
      required: true,
      validator: value =>
        [
          'microphone',
          'camera',
          'screenShare',
          'chat',
          'record',
          'textbooks',
          'endCall',

          // split presets (compact buttons in split view)
          'microphoneSplit',
          'cameraSplit',
          'screenShareSplit',
          'chatSplit',
          'recordSplit',
          'textbooksSplit',
          'endCallSplit',

          // split toggle presets
          'splitToggle',
          'splitToggleSplit',
        ].includes(value),
    },
    active: {
      type: Boolean,
      default: false,
    },
    compact: {
      type: Boolean,
      default: false,
    },
  });

  defineEmits(['click']);

  const isMicPreset = computed(() => ['microphone', 'microphoneSplit'].includes(props.preset));
  const isCamPreset = computed(() => ['camera', 'cameraSplit'].includes(props.preset));
  const isSharePreset = computed(() => ['screenShare', 'screenShareSplit'].includes(props.preset));
  const isRecordPreset = computed(() => ['record', 'recordSplit'].includes(props.preset));
  const isTogglePreset = computed(() =>
    [
      'microphone',
      'microphoneSplit',
      'camera',
      'cameraSplit',
      'screenShare',
      'screenShareSplit',
      'chat',
      'chatSplit',
      'record',
      'recordSplit',
      'splitToggle',
      'splitToggleSplit',
    ].includes(props.preset),
  );

  const showMuteSlash = computed(() => (isMicPreset.value || isCamPreset.value) && props.active);
  const showActiveDot = computed(
    () => (isSharePreset.value || isRecordPreset.value) && props.active,
  );

  // ------------------------
  // Shared style building blocks
  // ------------------------
  const wrapperBase =
    'gap-2 rounded-xl transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60';

  const wrapperNormal = `${wrapperBase} p-3 hover:bg-gray-100/50`;
  const wrapperSplit = `${wrapperBase} p-2 hover:bg-gray-100/50`;

  const circleNormal = 'h-[60px] w-[60px]';
  const circleSplit = 'h-[46px] w-[46px]';

  const iconNormal = 'h-6 w-6';
  const iconSplit = 'h-5 w-5';

  const darkCircle = 'bg-gray-800 group-hover:bg-gray-900';
  const redCircle = 'bg-red-600 group-hover:bg-red-700';

  // Active ring styles (for "expensive" feel)
  const ringRed = 'ring-2 ring-red-500/90 ring-offset-2 ring-offset-white/60';
  const ringBlue = 'ring-2 ring-blue-500/90 ring-offset-2 ring-offset-white/60';

  const presets = {
    // =========================
    // NORMAL MODE (dark circles)
    // =========================
    microphone: {
      title: 'Включить/выключить микрофон',
      icon: '/icons/general/micro.svg',
      text: 'Микрофон',
      activeText: 'Выкл.',
      wrapperClass: wrapperNormal,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleNormal,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringRed}`,
      iconSizeClass: iconNormal,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert opacity-90',
      textClass: 'text-gray-600',
      activeTextClass: 'text-red-600 font-semibold',
      activeStyle: {},
      inactiveStyle: {},
    },

    camera: {
      title: 'Включить/выключить камеру',
      icon: '/icons/general/video.svg',
      text: 'Камера',
      activeText: 'Выкл.',
      wrapperClass: wrapperNormal,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleNormal,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringRed}`,
      iconSizeClass: iconNormal,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert opacity-90',
      textClass: 'text-gray-600',
      activeTextClass: 'text-red-600 font-semibold',
      activeStyle: {},
      inactiveStyle: {},
    },

    screenShare: {
      title: 'Демонстрация экрана',
      icon: '/icons/general/demonstration.svg',
      text: 'Демонстрация',
      activeText: 'Активна',
      wrapperClass: wrapperNormal,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleNormal,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringBlue}`,
      iconSizeClass: iconNormal,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert opacity-95',
      textClass: 'text-gray-600',
      activeTextClass: 'text-blue-600 font-semibold',
      activeStyle: {},
      inactiveStyle: {},
    },

    chat: {
      title: 'Открыть чат конференции',
      lucideIcon: MessageCircle,
      text: 'Чат',
      activeText: 'Чат',
      wrapperClass: wrapperNormal,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleNormal,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringBlue}`,
      iconSizeClass: iconNormal,
      iconInactiveClass: 'text-white',
      iconActiveClass: 'text-white',
      textClass: 'text-gray-600',
      activeTextClass: 'text-gray-600',
      activeStyle: {},
      inactiveStyle: {},
    },

    record: {
      title: 'Запись',
      icon: '/icons/general/recording.svg',
      text: 'Запись',
      activeText: 'Идёт',
      wrapperClass: wrapperNormal,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleNormal,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringRed}`,
      iconSizeClass: iconNormal,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert opacity-95',
      textClass: 'text-gray-600',
      activeTextClass: 'text-red-600 font-semibold',
      activeStyle: {},
      inactiveStyle: {},
    },

    textbooks: {
      title: 'Открыть учебники в новой вкладке',
      lucideIcon: BookOpen,
      text: 'Учебники',
      activeText: 'Учебники',
      wrapperClass: wrapperNormal,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleNormal,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringBlue}`,
      iconSizeClass: iconNormal,
      iconInactiveClass: 'text-white',
      iconActiveClass: 'text-white',
      textClass: 'text-gray-600',
      activeTextClass: 'text-gray-600',
      activeStyle: {},
      inactiveStyle: {},
    },

    endCall: {
      title: 'Завершить звонок',
      icon: '/icons/general/call.svg',
      text: 'Завершить',
      activeText: 'Завершить',
      wrapperClass: wrapperNormal,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleNormal,
      circleInactiveClass: redCircle,
      circleActiveClass: redCircle,
      iconSizeClass: iconNormal,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert',
      textClass: 'text-gray-600',
      activeTextClass: 'text-gray-600',
      activeStyle: {},
      inactiveStyle: {},
    },

    // =========================
    // SPLIT MODE (also dark circles)
    // =========================
    microphoneSplit: {
      title: 'Включить/выключить микрофон',
      icon: '/icons/general/micro.svg',
      text: 'Микрофон',
      activeText: 'Выкл.',
      wrapperClass: wrapperSplit,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleSplit,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringRed}`,
      iconSizeClass: iconSplit,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert opacity-90',
      textClass: 'text-gray-600',
      activeTextClass: 'text-red-600 font-semibold',
      activeStyle: {},
      inactiveStyle: {},
    },

    cameraSplit: {
      title: 'Включить/выключить камеру',
      icon: '/icons/general/video.svg',
      text: 'Камера',
      activeText: 'Выкл.',
      wrapperClass: wrapperSplit,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleSplit,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringRed}`,
      iconSizeClass: iconSplit,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert opacity-90',
      textClass: 'text-gray-600',
      activeTextClass: 'text-red-600 font-semibold',
      activeStyle: {},
      inactiveStyle: {},
    },

    screenShareSplit: {
      title: 'Демонстрация экрана',
      icon: '/icons/general/demonstration.svg',
      text: 'Экран',
      activeText: 'Идёт',
      wrapperClass: wrapperSplit,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleSplit,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringBlue}`,
      iconSizeClass: iconSplit,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert opacity-95',
      textClass: 'text-gray-600',
      activeTextClass: 'text-blue-600 font-semibold',
      activeStyle: {},
      inactiveStyle: {},
    },

    chatSplit: {
      title: 'Открыть чат конференции',
      lucideIcon: MessageCircle,
      text: 'Чат',
      activeText: 'Чат',
      wrapperClass: wrapperSplit,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleSplit,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringBlue}`,
      iconSizeClass: iconSplit,
      iconInactiveClass: 'text-white',
      iconActiveClass: 'text-white',
      textClass: 'text-gray-600',
      activeTextClass: 'text-gray-600',
      activeStyle: {},
      inactiveStyle: {},
    },

    recordSplit: {
      title: 'Запись',
      icon: '/icons/general/recording.svg',
      text: 'Запись',
      activeText: 'Идёт',
      wrapperClass: wrapperSplit,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleSplit,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringRed}`,
      iconSizeClass: iconSplit,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert opacity-95',
      textClass: 'text-gray-600',
      activeTextClass: 'text-red-600 font-semibold',
      activeStyle: {},
      inactiveStyle: {},
    },

    textbooksSplit: {
      title: 'Открыть учебники в новой вкладке',
      lucideIcon: BookOpen,
      text: 'Учебники',
      activeText: 'Учебники',
      wrapperClass: wrapperSplit,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleSplit,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringBlue}`,
      iconSizeClass: iconSplit,
      iconInactiveClass: 'text-white',
      iconActiveClass: 'text-white',
      textClass: 'text-gray-600',
      activeTextClass: 'text-gray-600',
      activeStyle: {},
      inactiveStyle: {},
    },

    endCallSplit: {
      title: 'Завершить звонок',
      icon: '/icons/general/call.svg',
      text: 'Выход',
      activeText: 'Выход',
      wrapperClass: wrapperSplit,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleSplit,
      circleInactiveClass: redCircle,
      circleActiveClass: redCircle,
      iconSizeClass: iconSplit,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert',
      textClass: 'text-gray-600',
      activeTextClass: 'text-gray-600',
      activeStyle: {},
      inactiveStyle: {},
    },

    // =========================
    // SPLIT TOGGLE (normal & split)
    // =========================
    splitToggle: {
      title: 'Переключить режим разделения',
      lucideIcon: SquareSplitHorizontal,
      // icon: '/icons/general/split.svg',
      text: 'Разделение',
      activeText: 'Обычный вид',
      wrapperClass: wrapperNormal,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleNormal,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringBlue}`,
      iconSizeClass: iconNormal,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert opacity-95',
      textClass: 'text-gray-600',
      activeTextClass: 'text-blue-600 font-semibold',
      activeStyle: {},
      inactiveStyle: {},
    },

    splitToggleSplit: {
      title: 'Переключить режим разделения',
      lucideIcon: SquareSplitHorizontal,
      // icon: '/icons/general/split.svg',
      text: 'Сплит',
      activeText: 'Сплит',
      wrapperClass: wrapperSplit,
      wrapperInactiveClass: '',
      wrapperActiveClass: '',
      circleSizeClass: circleSplit,
      circleInactiveClass: darkCircle,
      circleActiveClass: `${darkCircle} ${ringBlue}`,
      iconSizeClass: iconSplit,
      iconInactiveClass: 'filter brightness-0 invert',
      iconActiveClass: 'filter brightness-0 invert opacity-95',
      textClass: 'text-gray-600',
      activeTextClass: 'text-blue-600 font-semibold',
      activeStyle: {},
      inactiveStyle: {},
    },
  };

  const presetConfig = computed(() => presets[props.preset]);
</script>

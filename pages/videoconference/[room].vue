<template>
  <div class="fixed inset-0 m-0 h-[100dvh] w-screen overflow-hidden bg-white p-0">
    <div
      v-if="isLeavingPage"
      class="pointer-events-auto absolute inset-0 z-[80] bg-white/96 backdrop-blur-[1px]"
      aria-hidden="true"
    />

    <modals-base-modal-alert
      :show="isAlertOpen"
      :title="alertTitle"
      :subtitle="alertSubtitle"
      :message="alertMessage"
      @close="isAlertOpen = false"
    />

    <modals-base-modal-confirm
      :show="showLeaveConfirm"
      title="Покинуть конференцию?"
      description="При выходе вы автоматически покинете конференцию."
      confirm-text="Выйти"
      cancel-text="Остаться"
      @cancel="cancelLeaveConference"
      @confirm="confirmLeaveConference"
    />

    <header v-if="!isJoined" class="absolute top-4 left-4 z-50 hidden sm:block">
      <button
        title="Выйти"
        aria-label="Вернуться назад"
        class="group inline-flex items-center gap-2 rounded-2xl border border-[#D5DEEA] bg-[linear-gradient(160deg,#FAFCFF_0%,#F1F5FB_100%)] px-3.5 py-2 text-[#263045] shadow-[0_8px_22px_rgba(15,23,42,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C8D3E1] hover:shadow-[0_12px_26px_rgba(15,23,42,0.12)] active:translate-y-0 active:scale-[0.985]"
        @click="goBack"
      >
        <span
          class="grid h-7 w-7 place-items-center rounded-full bg-[#EAF0F7] transition-colors group-hover:bg-[#E1E9F3]"
        >
          <MoveLeft class="h-4 w-4 text-[#2F3A4F]" />
        </span>
        <span class="pr-1 text-[14px] font-semibold tracking-[0.01em]">Назад</span>
      </button>
    </header>

    <div class="relative h-full w-full overflow-hidden">
      <!-- Форма ввода имени -->
      <pages-videoconference-join-conference-form
        v-if="!isJoined"
        :is-connecting="isConnecting"
        :default-username="conferenceDisplayName"
        @back="goBack"
        @submit="joinConference"
      />

      <!-- Контейнер конференции -->
      <div
        v-if="isJoined"
        class="absolute inset-0 flex overflow-hidden bg-white"
        :class="isSplitView && isNarrowViewport ? 'flex-col' : 'flex-row'"
        @mousemove="handleMouseMove"
      >
        <!-- Левая часть: Jitsi -->
        <div
          ref="leftPaneRef"
          class="relative will-change-[width,height] contain-layout"
          :style="leftPaneStyle"
        >
          <div ref="jitsiContainer" class="absolute inset-0"></div>

          <!-- Спиннер загрузки Jitsi -->
          <div
            v-if="isLoadingJitsi"
            class="absolute inset-0 z-40 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm"
          >
            <div class="flex flex-col items-center gap-4">
              <div
                class="h-12 w-12 animate-spin rounded-full border-4 border-white border-t-transparent"
              ></div>
              <p class="text-lg font-medium text-white">Подключение к конференции...</p>
            </div>
          </div>

          <pages-videoconference-conference-controls-panel
            ref="controlsPanelRef"
            :is-loading="isLoadingJitsi"
            :is-split-view="isSplitView"
            :is-audio-muted="isAudioMuted"
            :is-video-muted="isVideoMuted"
            :is-screen-sharing="isScreenSharing"
            :is-recording="isRecording"
            :is-chat-open="isChatOpen"
            :is-teacher="auth.user?.role === 'teacher'"
            @toggle-audio="toggleAudio"
            @toggle-video="toggleVideo"
            @toggle-screen-share="toggleScreenShare"
            @open-chat="toggleChat"
            @toggle-recording="toggleRecording"
            @open-textbooks="openTextbooks"
            @toggle-split="toggleSplitView"
            @end-call="endCall"
          />
        </div>

        <!-- Правая часть: Контент -->
        <div
          class="overflow-hidden bg-gray-50 transition-[width,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] contain-layout"
          :class="[
            isNarrowViewport && isSplitView
              ? 'h-full border-t border-gray-200'
              : 'h-full border-l border-gray-200',
            !isSplitView ? 'pointer-events-none' : '',
          ]"
          :style="rightPaneStyle"
        >
          <!-- важно: min-h-0 чтобы внутренние скроллы работали во flex -->
          <div class="relative flex h-full min-h-0 flex-col p-3 sm:p-6">
            <!-- Loader overlay: строго по центру правой части -->
            <transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="opacity-0"
              enter-to-class="opacity-100"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="opacity-100"
              leave-to-class="opacity-0"
            >
              <div
                v-if="isTextbookLoading"
                class="absolute inset-0 z-20 flex items-center justify-center rounded-[28px] bg-white/70 backdrop-blur-sm"
              >
                <!--Custom Spinner-->
                <div class="flex flex-col items-center gap-4">
                  <div
                    class="w-[min(520px,92%)] rounded-[24px] border border-black/10 bg-white/70 shadow-[0_20px_80px_rgba(0,0,0,0.10)] backdrop-blur-xl"
                  >
                    <div class="flex items-center gap-3 px-5 py-4">
                      <div class="h-10 w-10 rounded-2xl bg-black/5"></div>
                      <div class="min-w-0 flex-1">
                        <div class="text-sm font-semibold text-[#111827]">Открываем учебник</div>
                        <div class="mt-0.5 text-xs text-black/50">
                          Подгружаем интерактивные блоки…
                        </div>
                      </div>
                    </div>
                    <div class="px-5 pb-5">
                      <div class="h-2 w-full overflow-hidden rounded-full bg-black/5">
                        <div class="textbook-shimmer h-full w-[45%] rounded-full bg-black/70"></div>
                      </div>

                      <div class="mt-4 grid grid-cols-12 gap-3">
                        <div class="col-span-7 h-5 rounded-xl bg-black/5"></div>
                        <div class="col-span-5 h-5 rounded-xl bg-black/5"></div>
                        <div class="col-span-12 h-24 rounded-2xl bg-black/5"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </transition>
            <component
              :is="InteractiveTextbookLazy"
              v-show="isTextbookVisible"
              v-if="isSplitView"
              class="h-full min-h-0"
              :enabled="true"
              :is-split-view="isSplitView"
              :synced-textbook-id="syncedTextbookId"
              :synced-picker-scroll-top="syncedPickerScrollTop"
              :is-teacher="auth.user?.role === 'teacher'"
              title="Интерактивный учебник"
              @add-to-homework="onAddToHomework"
              @select-textbook="onTeacherSelectTextbook"
              @close-textbook="onTeacherCloseTextbook"
              @picker-scroll="onPickerScroll"
            />
            <div
              v-else-if="isSplitView"
              class="flex h-full min-h-0 items-center justify-center text-gray-500"
            >
              Загрузка учебника...
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useMediaQuery, useThrottleFn } from '@vueuse/core';
  import { MoveLeft } from 'lucide-vue-next';
  import {
    computed,
    defineAsyncComponent,
    nextTick,
    onMounted,
    onUnmounted,
    ref,
    shallowRef,
    watch,
  } from 'vue';

  import { useRoute, useRouter, useRuntimeConfig } from '#imports';
  import type { RoomState } from '~/composables/useExerciseSocket.js';
  import { useExerciseSocket } from '~/composables/useExerciseSocket.js';

  declare global {
    interface Window {
      JitsiMeetExternalAPI?: new (domain: string, options: any) => JitsiMeetExternalAPI;
    }
  }

  interface JitsiMeetExternalAPI {
    executeCommand: (command: string, ...args: any[]) => void;
    on: (event: string, handler: (data?: any) => void) => void;
    getSupportedCommands?: () => string[];
    getIFrame?: () => HTMLIFrameElement;
    dispose: () => void;
  }
  // =========================================================
  // Meta
  // =========================================================
  definePageMeta({ layout: 'videoconference' });

  // =========================================================
  // Lazy InteractiveTextbook (chunk) + preload
  // =========================================================
  const loadInteractiveTextbook = () => {
    console.log('[[room]] Loading InteractiveTextbook...');
    return import('~/components/pages/videoconference/InteractiveTextbook.vue');
  };

  const InteractiveTextbookLazy = defineAsyncComponent({
    loader: loadInteractiveTextbook,
    delay: 150,
    timeout: 30000,
    suspensible: true,
    onError(error, retry, fail, onRetry) {
      console.error('[[room]] Error loading InteractiveTextbook:', error);
      fail();
    },
  });

  // UX states for textbook reveal
  const isTextbookVisible = ref(false);
  const isTextbookLoading = ref(false);

  // =========================================================
  // Runtime config
  // =========================================================
  const config = useRuntimeConfig();
  const jitsiDomain = config.public.jitsiDomain;
  const jitsiScriptUrl = config.public.jitsiScriptUrl;

  // =========================================================
  // Router & store
  // =========================================================
  const route = useRoute();
  const router = useRouter();
  const auth = useAuthStore();
  const menuStore = useMenuStore();

  const conferenceDisplayName = computed<string>(() => {
    const user = auth.user;
    if (!user) return 'Гость';

    if (user.full_name?.trim()) return user.full_name.trim();

    const parts = [user.lastName, user.firstName, user.middleName]
      .map(v => (typeof v === 'string' ? v.trim() : ''))
      .filter(Boolean);

    if (parts.length) return parts.join(' ');

    return user.email?.trim() || 'Гость';
  });

  // =========================================================
  // DOM refs
  // =========================================================
  const jitsiContainer = ref<HTMLElement | null>(null);
  const leftPaneRef = ref<HTMLElement | null>(null);
  const controlsPanelRef = ref<{ notifyActivity: () => void; showControls: () => void } | null>(
    null,
  );

  // =========================================================
  // State: join / loading
  // =========================================================
  const isJoined = ref(false);
  const isConnecting = ref(false);
  const isLeavingPage = ref(false);
  const isAlertOpen = ref(false);
  const alertTitle = ref('Внимание');
  const alertSubtitle = ref('Сообщение системы');
  const alertMessage = ref('');
  const showLeaveConfirm = ref(false);
  const isLoadingJitsi = ref(false);
  const isJitsiReady = ref(false);

  const openAlert = (message: string, title = 'Внимание', subtitle = 'Сообщение системы') => {
    alertTitle.value = title;
    alertSubtitle.value = subtitle;
    alertMessage.value = message;
    isAlertOpen.value = true;
  };

  let leaveNextAccept: (() => void) | null = null;
  let leaveNextCancel: (() => void) | null = null;

  const resetLeaveConfirmState = () => {
    leaveNextAccept = null;
    leaveNextCancel = null;
    showLeaveConfirm.value = false;
  };

  const confirmLeaveConference = () => {
    if (!leaveNextAccept) {
      resetLeaveConfirmState();
      return;
    }

    const proceed = leaveNextAccept;
    resetLeaveConfirmState();
    proceed();
  };

  const cancelLeaveConference = () => {
    if (!leaveNextCancel) {
      resetLeaveConfirmState();
      return;
    }

    const cancel = leaveNextCancel;
    resetLeaveConfirmState();
    cancel();
  };

  // =========================================================
  // State: media
  // =========================================================
  const isAudioMuted = ref(false);
  const isVideoMuted = ref(false);
  const isScreenSharing = ref(false);
  const isRecording = ref(false);

  // =========================================================
  // Split + tile view
  // =========================================================
  const isSplitView = ref(false);
  const splitLeftPercent = ref(30);
  const splitRightPercent = computed(() => Math.max(0, 100 - splitLeftPercent.value));
  const isNarrowViewport = useMediaQuery('(max-width: 1023px)');
  const isChatOpen = ref(false);

  const leftPaneStyle = computed<Record<string, string>>(() => {
    if (!isSplitView.value) return { width: '100%', height: '100%' };
    if (isNarrowViewport.value) return { width: '100%', height: '48%' };
    return { width: `${splitLeftPercent.value}%`, height: '100%' };
  });

  const rightPaneStyle = computed<Record<string, string>>(() => {
    if (!isSplitView.value) return { width: '0%', height: '100%' };
    if (isNarrowViewport.value) return { width: '100%', height: '52%' };
    return { width: `${splitRightPercent.value}%`, height: '100%' };
  });

  // tile truth comes ONLY from tileViewChanged event
  const isTileView = ref(false);
  const supportsSetTileView = ref(false);

  // pending split state until exercise socket is created
  const pendingSplitViewOnConnect = ref<boolean | null>(null);

  // Флаг для предотвращения обратной отправки состояния при получении от сервера
  const isUpdatingFromServer = ref(false);

  // =========================================================
  // Jitsi API instance + exercise socket
  // =========================================================
  const jitsiApi = shallowRef<JitsiMeetExternalAPI | null>(null);

  const roomName = String(route.params.room);

  const exerciseSocket = ref<ReturnType<typeof useExerciseSocket> | null>(null);

  /** ID учебника, выбранного учителем и синхронизированного через сокет */
  const syncedTextbookId = computed(() => exerciseSocket.value?.state?.activeTextbook ?? null);

  /** Позиция скролла списка учебников (страница выбора) для синхронизации */
  const syncedPickerScrollTop = computed(() => exerciseSocket.value?.state?.pickerScrollTop ?? 0);

  const ensureExerciseSocket = () => {
    if (!roomName) return;
    if (exerciseSocket.value) return;

    exerciseSocket.value = useExerciseSocket(
      roomName,
      auth.user?.role === 'teacher' ? 'teacher' : 'student',
    );
  };

  // Синхронизация разделения экрана
  const syncSplitView = (enabled: boolean) => {
    if (!exerciseSocket.value) {
      pendingSplitViewOnConnect.value = enabled;
      return;
    }
    exerciseSocket.value.toggleSplitView(enabled);
  };

  // =========================================================
  // Readiness gates for resizeLargeVideo
  // =========================================================
  const isIframeLoaded = ref(false);
  const isLargeVideoReady = ref(false);

  const canResizeLargeVideo = computed(
    () =>
      Boolean(jitsiApi.value) &&
      isJitsiReady.value &&
      isIframeLoaded.value &&
      isLargeVideoReady.value,
  );

  const onAddToHomework = (task: any) => {
    console.log('[InteractiveTextbook] add-to-homework', task);
  };

  const onTeacherSelectTextbook = (textbookId: string) => {
    exerciseSocket.value?.openTextbook(textbookId);
  };

  const onTeacherCloseTextbook = () => {
    exerciseSocket.value?.closeTextbook();
  };

  const onPickerScroll = (scrollTop: number) => {
    exerciseSocket.value?.sendPickerScroll(scrollTop);
  };

  const TARGET_QUALITY = 1080 as const;
  type VideoQ = 180 | 360 | 480 | 720 | 1080;

  const raf2 = () =>
    new Promise<void>(resolve =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          resolve();
        }),
      ),
    );
  const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

  // =========================================================
  // Safe command exec
  // =========================================================
  const execJitsi = (command: string, ...args: any[]) => {
    const api = jitsiApi.value;
    if (!api) return false;
    try {
      api.executeCommand(command, ...args);
      return true;
    } catch (e) {
      console.warn(`[Jitsi cmd failed] ${command}`, e);
      return false;
    }
  };

  // =========================================================
  // Resize large video (throttled)
  // =========================================================
  let resizeScheduled = false;
  let lastResizeAt = 0;

  const resizeLargeVideoNow = () => {
    if (!canResizeLargeVideo.value) return;
    const pane = leftPaneRef.value;
    if (!pane) return;

    const now = performance.now();
    if (now - lastResizeAt < 120) return;
    lastResizeAt = now;

    const r = pane.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    execJitsi('resizeLargeVideo', w, h);
  };

  const scheduleResizeLargeVideo = async () => {
    if (resizeScheduled) return;
    resizeScheduled = true;
    try {
      if (!canResizeLargeVideo.value) return;
      await raf2();
      await raf2();
      resizeLargeVideoNow();
    } finally {
      resizeScheduled = false;
    }
  };

  const scheduleResizeWithRetry = async (tries = 10, stepMs = 150) => {
    for (let i = 0; i < tries; i++) {
      if (canResizeLargeVideo.value) {
        await scheduleResizeLargeVideo();
        return;
      }
      await sleep(stepMs);
    }
  };

  // transition end hook for left pane
  let pendingResize = false;
  let rafA = 0;
  let rafB = 0;

  const onLeftPaneTransitionEnd = (e: TransitionEvent) => {
    if (e.propertyName !== 'width' && e.propertyName !== 'height') return;
    if (!isJitsiReady.value || pendingResize) return;

    pendingResize = true;
    cancelAnimationFrame(rafA);
    cancelAnimationFrame(rafB);

    rafA = requestAnimationFrame(() => {
      rafB = requestAnimationFrame(() => {
        scheduleResizeWithRetry();
        pendingResize = false;
      });
    });
  };

  // =========================================================
  // Tile view helpers (strict in split)
  // =========================================================
  const detectSupportedCommands = () => {
    const cmds = jitsiApi.value?.getSupportedCommands?.() ?? [];
    supportsSetTileView.value = cmds.includes('setTileView');
  };

  const setTileView = async (on: boolean) => {
    if (!jitsiApi.value || !isJitsiReady.value) return;

    if (supportsSetTileView.value) execJitsi('setTileView', on);
    else if (isTileView.value !== on) execJitsi('toggleTileView');

    await raf2();
    scheduleResizeWithRetry();
  };

  const ensureTileInSplit = async () => {
    if (!isSplitView.value || !isJitsiReady.value) return;

    // несколько попыток — на некоторых сборках/моментах Jitsi может “не принять” команду сразу
    for (let i = 0; i < 8; i++) {
      if (!isSplitView.value) return;
      if (isTileView.value) return;

      if (supportsSetTileView.value) execJitsi('setTileView', true);
      else execJitsi('toggleTileView');

      await sleep(220);
    }
  };

  const setFilmStripWidth = (width: number) => {
    if (!jitsiApi.value) return;
    execJitsi('resizeFilmStrip', { width });
  };

  const bindTileEvents = () => {
    const api = jitsiApi.value;
    if (!api) return;

    api.on('tileViewChanged', async (data: any) => {
      const enabled = Boolean(data?.enabled ?? data?.tileViewEnabled ?? data);
      isTileView.value = enabled;

      // split-view => tile MUST be on
      if (isSplitView.value && !enabled) {
        await ensureTileInSplit();
        await raf2();
        scheduleResizeWithRetry();
      }
    });
  };

  // extra guard: whenever split flips ON, enforce tile
  watch(isSplitView, v => {
    if (v) ensureTileInSplit();
  });

  // Синхронизация разделения экрана
  watch(isSplitView, enabled => {
    // Не отправляем обратно на сервер, если обновление пришло от сервера
    if (isUpdatingFromServer.value) {
      return;
    }
    syncSplitView(enabled);
  });

  // Когда exercise-сокет появился, отправляем отложенное состояние splitView, если оно есть
  watch(
    () => exerciseSocket.value,
    socketInstance => {
      if (!socketInstance) return;
      if (pendingSplitViewOnConnect.value === null) return;

      const enabled = pendingSplitViewOnConnect.value;
      pendingSplitViewOnConnect.value = null;
      console.log('[[room]] Flushing pending splitView on connect:', enabled);
      syncSplitView(enabled);
    },
  );

  // Следим за splitView из состояния exercise-сокета и мапим его в локальный isSplitView
  // Создаём функцию для watcher, чтобы она могла быть создана только когда сокет уже инициализирован
  let splitViewWatcherInstalled = false;
  const createSplitViewWatcher = () => {
    if (splitViewWatcherInstalled) {
      return;
    }

    // Используем computed для отслеживания изменений в splitView
    const splitViewGetter = computed(() => {
      const socket = exerciseSocket.value;
      if (!socket || !socket.state) {
        return undefined;
      }
      return socket.state.splitView;
    });

    const stop = watch(splitViewGetter, splitView => {
      if (splitView === null || splitView === undefined) {
        return;
      }

      if (typeof splitView !== 'boolean') {
        return;
      }

      if (isSplitView.value === splitView) {
        return;
      }

      // Устанавливаем флаг, чтобы не отправлять обратно на сервер
      isUpdatingFromServer.value = true;

      isSplitView.value = splitView;

      // Сбрасываем флаг после следующего тика
      nextTick(() => {
        isUpdatingFromServer.value = false;
      });

      // Для учеников splitView приходит только с сервера — нужно триггернуть показы/скрытие учебника
      if (splitView) {
        void showTextbookReveal();
      } else {
        hideTextbook();
      }
    });
    splitViewWatcherInstalled = true;
  };

  // Создаём watcher только когда сокет уже инициализирован
  watch(
    exerciseSocket,
    socketInstance => {
      if (socketInstance) {
        createSplitViewWatcher();
      }
    },
    { immediate: true },
  );

  // Дополнительный watcher для инициализации watcher при первом подключении
  watch(
    () => exerciseSocket.value?.isConnected,
    connected => {
      if (connected && !splitViewWatcherInstalled && exerciseSocket.value) {
        createSplitViewWatcher();
        // Проверяем начальное состояние после создания watcher
        if (exerciseSocket.value && exerciseSocket.value.state) {
          const initialSplitView = exerciseSocket.value.state.splitView;
          if (initialSplitView !== undefined && initialSplitView !== null) {
            if (isSplitView.value !== initialSplitView) {
              // Устанавливаем флаг, чтобы не отправлять обратно на сервер
              isUpdatingFromServer.value = true;

              isSplitView.value = initialSplitView;

              // Сбрасываем флаг после следующего тика
              nextTick(() => {
                isUpdatingFromServer.value = false;
              });

              if (initialSplitView) {
                void showTextbookReveal();
              } else {
                hideTextbook();
              }
            }
          }
        }
      }
    },
  );

  // =========================================================
  // Split toggle + textbook reveal UX
  // =========================================================
  const FILMSTRIP_SPLIT_WIDTH = 0;
  const FILMSTRIP_NORMAL_WIDTH = 240;

  const showTextbookReveal = async () => {
    isTextbookVisible.value = false;
    isTextbookLoading.value = true;

    await raf2();

    await sleep(80);

    const elapsed = performance.now();
    if (elapsed < 380) await sleep(380 - elapsed);

    isTextbookVisible.value = true;
    isTextbookLoading.value = false;
  };

  const hideTextbook = () => {
    isTextbookVisible.value = false;
    isTextbookLoading.value = false;
  };

  const toggleSplitView = async () => {
    const next = !isSplitView.value;

    if (!next) {
      hideTextbook();
      isSplitView.value = false;

      await nextTick();
      await raf2();

      await setTileView(false);
      setFilmStripWidth(FILMSTRIP_NORMAL_WIDTH);

      await raf2();
      resizeLargeVideoNow();
      return;
    }
    isSplitView.value = true;
    void showTextbookReveal();

    await nextTick();
    await raf2();

    setFilmStripWidth(FILMSTRIP_SPLIT_WIDTH);
    await setTileView(true);
    await ensureTileInSplit();

    await raf2();
    resizeLargeVideoNow();
  };

  // =========================================================
  // Video quality
  // =========================================================
  const applyVideoQuality = (q: VideoQ) => {
    if (!jitsiApi.value) return;
    execJitsi('setVideoQuality', q);
  };

  const pickInitialVideoQuality = (): VideoQ => {
    const navAny = navigator as any;
    const conn = navAny.connection || navAny.mozConnection || navAny.webkitConnection;
    const effectiveType: string | undefined = conn?.effectiveType;
    const downlink: number | undefined = conn?.downlink;
    const cores = navigator.hardwareConcurrency ?? 4;
    const mem = navAny.deviceMemory ?? 4;

    if (effectiveType === '4g' && (downlink ?? 0) >= 10 && cores >= 8 && mem >= 8) return 1080;
    if (effectiveType === '4g' && (downlink ?? 0) >= 3) return 720;
    if (effectiveType === '3g') return 360;
    return 480;
  };

  // =========================================================
  // Controls
  // =========================================================
  const toggleAudio = () => execJitsi('toggleAudio');
  const toggleVideo = () => execJitsi('toggleVideo');
  const toggleScreenShare = () => execJitsi('toggleShareScreen');
  const CHAT_TOGGLE_COOLDOWN_MS = 400;
  let lastChatToggleAt = 0;

  const toggleChat = () => {
    const now = Date.now();
    if (now - lastChatToggleAt < CHAT_TOGGLE_COOLDOWN_MS) return;
    lastChatToggleAt = now;

    execJitsi('toggleChat');
  };

  // TODO: recording button is temporarily hidden from toolbar UI; keep state logic for quick re-enable.
  const toggleRecording = () => {
    isRecording.value = !isRecording.value;
  };

  const openTextbooks = () => {
    if (typeof window === 'undefined') return;
    const resolveCandidates: Array<{ name?: string; path?: string }> = [
      { name: 'textbooks' },
      { path: '/textbooks' },
    ];

    let textbooksUrl = '/textbooks';

    for (const target of resolveCandidates) {
      try {
        const href = router.resolve(target).href;
        if (href) {
          textbooksUrl = href;
          break;
        }
      } catch {
        // ignore and try next candidate
      }
    }

    window.open(textbooksUrl, '_blank', 'noopener,noreferrer');
  };

  const endConferenceSession = () => {
    execJitsi('hangup');
    handleConferenceEnd();
  };

  const endCall = () => {
    isLeavingPage.value = true;
    endConferenceSession();
    void router.replace('/').finally(() => {
      isLeavingPage.value = false;
    });
  };

  const goBack = () => {
    if (isJoined.value) endCall();
    else router.back();
  };

  const handleMouseMove = useThrottleFn(() => {
    controlsPanelRef.value?.notifyActivity();
  }, 120);

  // =========================================================
  // Join flow
  // =========================================================
  type JoinPayload = { username: string; enableAudio: boolean; enableVideo: boolean };
  const joinPayload = ref<JoinPayload | null>(null);

  const joinConference = async (payload: JoinPayload) => {
    isConnecting.value = true;

    localStorage.setItem('username', payload.username);
    localStorage.setItem('enableAudio', String(payload.enableAudio));
    localStorage.setItem('enableVideo', String(payload.enableVideo));

    joinPayload.value = payload;

    ensureExerciseSocket();
    exerciseSocket.value?.connect();

    isJoined.value = true;
    await nextTick();
    await raf2();

    await initJitsi();
  };

  // =========================================================
  // Jitsi options
  // =========================================================
  const getJitsiOptions = () => ({
    roomName, // имя комнаты/идентификатор конференции (по нему Jitsi подключается к нужной комнате)
    parentNode: jitsiContainer.value, // DOM-элемент, внутрь которого Jitsi вставит iframe
    width: '100%', // ширина iframe/встраиваемого клиента
    height: '100%', // высота iframe/встраиваемого клиента
    userInfo: { displayName: joinPayload.value?.username ?? 'Участник' }, // отображаемое имя участника в конференции
    noSSL: false, // не отключать SSL (false = нормальный https/wss)
    jwt: auth.tokenJitsi, // JWT токен для авторизации в Jitsi

    configOverwrite: {
      prejoinPageEnabled: false, // выключить prejoin-страницу Jitsi (экран перед входом)
      prejoinConfig: { enabled: false }, // дополнительно выключить prejoin (на случай разных сборок/версий)
      enableWelcomePage: false, // выключить welcome page (стартовую страницу Jitsi)
      enableClosePage: false, // выключить close page (страницу после завершения звонка)
      disableDeepLinking: true, // отключить предложения открыть в приложении/диплинки
      disableChat: false, // чат включен, открывается через кастомную панель
      disableThirdPartyRequests: true, // отключаем внешние avatar/gravatar-запросы
      requireDisplayName: false, // не требовать ввода имени внутри Jitsi UI
      disableSelfView: false, // не скрывать self-view (своё видео) принудительно
      startWithAudioMuted: !(joinPayload.value?.enableAudio ?? true), // старт: микрофон выключен, если пользователь не выбрал аудио
      startWithVideoMuted: !(joinPayload.value?.enableVideo ?? true), // старт: камера выключена, если пользователь не выбрал видео
      disableShortcuts: true, // отключить горячие клавиши Jitsi (чтобы не конфликтовали с вашим UI)
      showJitsiWatermark: false, // скрыть watermark Jitsi (старый параметр, иногда нужен для совместимости)
      showWatermark: false, // скрыть watermark/логотип (если сборка это поддерживает)
      showBrandWatermark: false, // скрыть брендовый watermark

      disableTileView: false, // разрешить tile view (плитку) как режим
      // TODO: re-enable 'recording' in Jitsi toolbarButtons when recording feature returns to product scope.
      toolbarButtons: [], // скрываем встроенный тулбар, используем кастомную панель управления

      hideConferenceSubject: true, // скрыть тему/subject конференции
      disableInviteFunctions: true, // отключить функции инвайта/приглашений
      disableRemoteMute: true, // запретить удалённо мутить других (модераторские действия)
      disableReactions: true, // отключить реакции/эмодзи
      disablePolls: true, // отключить опросы

      resolution: TARGET_QUALITY, // целевая/максимальная “логическая” видеорезолюция (влияет на выбор слоёв)
      constraints: {
        video: {
          width: { ideal: 1920, max: 1920, min: 640 }, // ограничения getUserMedia по ширине кадра (идеал/макс/мин)
          height: { ideal: 1080, max: 1080, min: 360 }, // ограничения getUserMedia по высоте кадра (идеал/макс/мин)
          frameRate: { ideal: 60, max: 60, min: 24 }, // ограничения FPS (идеал/макс/мин) для камеры
          facingMode: 'user', // фронтальная камера (для мобильных), user = селфи
        },
      },

      maxBitratesVideo: { low: 250000, standard: 900000, high: 2500000 }, // целевые битрейты видео по профилям качества
      disableSimulcast: false, // не выключать simulcast (несколько качеств для адаптации под сеть)
      enableLayerSuspension: true, // разрешить “усыплять” слои simulcast при ненадобности (экономит CPU/трафик)

      opusMaxAverageBitrate: 320000, // верхний предел среднего битрейта Opus (аудио)
      enableOpusRed: true, // включить Opus RED (избыточность для устойчивости к потерям)
      enableNoisyMicDetection: true, // детект “шумного” микрофона (UX/подсказки)
      enableNoAudioDetection: true, // детект отсутствия аудио (UX/подсказки)

      p2p: { enabled: false }, // выключить P2P (всегда через JVB, стабильнее для вашей схемы)
      enableIceRestart: true, // разрешить ICE restart при проблемах сети

      channelLastN: -1, // сколько удалённых участников получать в полном качестве аудио/видео (-1 = без лимита)
      lastNLimits: { 5: 20, 10: 12, 15: 8, 20: 6 }, // динамические лимиты lastN по числу участников (оптимизация при росте комнаты)
    },

    interfaceConfigOverwrite: {
      DEFAULT_BACKGROUND: '#ffffff', // дефолтный фон в UI Jitsi
      DEFAULT_LOCAL_DISPLAY_NAME: 'Вы', // как подписывать локального участника в плитках/лейблах
      DEFAULT_REMOTE_DISPLAY_NAME: 'Участник', // дефолтное имя для удалённых, если не передано

      SHOW_WATERMARK: false, // скрыть watermark
      SHOW_BRAND_WATERMARK: false, // скрыть бренд watermark
      SHOW_JITSI_WATERMARK: false, // скрыть jitsi watermark
      SHOW_POWERED_BY: false, // скрыть “powered by”
      SHOW_WATERMARK_FOR_GUESTS: false, // скрыть watermark для гостей

      // TODO: keep recording hidden in interface toolbar until feature is re-enabled.
      TOOLBAR_BUTTONS: [], // скрываем встроенный toolbar, чтобы не дублировать кастомный
      TOOLBAR_ALWAYS_VISIBLE: false, // тулбар не всегда виден (прячется)
      MOBILE_APP_PROMO: false, // не показывать промо мобильного приложения

      VIDEO_QUALITY_LABEL_DISABLED: true, // скрыть/отключить лейбл качества видео
      DISABLE_VIDEO_QUALITY_STATS: true, // отключить отображение статистики качества видео

      filmStripOnly: false, // не ограничивать интерфейс только filmstrip-режимом
      VIDEOQUALITY_ENABLED: true, // включить управление качеством видео (если доступно в сборке)
      VIDEO_LAYOUT_FIT: 'both', // стратегия вписывания видео (both = и по ширине и по высоте)
      SETTINGS_SECTIONS: ['devices', 'language', 'moderator', 'profile', 'calendar', 'sounds'], // какие секции настроек показывать в UI
    },
  });

  // =========================================================
  // Script loader (singleton)
  // =========================================================
  let jitsiScriptPromise: Promise<void> | null = null;

  const loadJitsiScript = () => {
    if (window.JitsiMeetExternalAPI) return Promise.resolve();
    if (jitsiScriptPromise) return jitsiScriptPromise;

    jitsiScriptPromise = new Promise<void>((resolve, reject) => {
      const existing = document.querySelector(`script[src="${jitsiScriptUrl}"]`);
      if (existing) {
        existing.addEventListener(
          'load',
          () => {
            resolve();
          },
          { once: true },
        );
        existing.addEventListener(
          'error',
          e => {
            reject(e);
          },
          { once: true },
        );
        return;
      }

      const s = document.createElement('script');
      s.src = jitsiScriptUrl;
      s.async = true;
      s.defer = true;
      s.onload = () => {
        resolve();
      };
      s.onerror = e => {
        reject(e);
      };
      document.head.appendChild(s);
    });

    return jitsiScriptPromise;
  };

  // =========================================================
  // Init Jitsi
  // =========================================================
  const attachIframeLoadedMarker = () => {
    const iframe = jitsiApi.value?.getIFrame?.();
    if (!iframe) {
      setTimeout(() => (isIframeLoaded.value = true), 0);
      return;
    }

    const markLoaded = () => (isIframeLoaded.value = true);

    try {
      const rs = iframe.contentDocument?.readyState;
      if (rs === 'complete' || rs === 'interactive') {
        markLoaded();
        return;
      }
    } catch {
      // ignore
    }

    iframe.addEventListener('load', markLoaded, { once: true });
    setTimeout(markLoaded, 2000);
  };

  const bindLargeVideoMarker = () => {
    const api = jitsiApi.value;
    if (!api) return;

    api.on('largeVideoChanged', () => {
      isLargeVideoReady.value = true;
    });

    setTimeout(() => {
      if (isJitsiReady.value) isLargeVideoReady.value = true;
    }, 2500);
  };

  const initJitsi = async () => {
    isLoadingJitsi.value = true;
    menuStore.startLoading();

    try {
      if (!jitsiContainer.value) throw new Error('Jitsi container missing');

      await loadJitsiScript();

      const ApiCtor = window.JitsiMeetExternalAPI;
      if (!ApiCtor) throw new Error('JitsiMeetExternalAPI missing after script load');

      jitsiApi.value = new ApiCtor(jitsiDomain, getJitsiOptions());

      attachIframeLoadedMarker();
      bindLargeVideoMarker();

      detectSupportedCommands();
      bindTileEvents();
      bindJitsiEvents();
    } catch (e) {
      openAlert(
        'Не удалось подключиться к конференции',
        'Ошибка подключения',
        'Проверьте интернет-соединение и попробуйте снова',
      );
      handleConferenceEnd();
    } finally {
      isConnecting.value = false;
      if (!isJitsiReady.value) isLoadingJitsi.value = false;
      menuStore.stopLoading();
    }
  };

  // =========================================================
  // Jitsi events
  // =========================================================
  const bindJitsiEvents = () => {
    const api = jitsiApi.value;
    if (!api) return;

    api.on('readyToClose', handleConferenceEnd);
    api.on('videoConferenceLeft', handleConferenceEnd);

    api.on('videoConferenceJoined', async () => {
      isLoadingJitsi.value = false;
      menuStore.stopLoading();

      isJitsiReady.value = true;
      controlsPanelRef.value?.showControls();

      const q = pickInitialVideoQuality();
      applyVideoQuality(q);
      if (q === 720)
        setTimeout(() => {
          applyVideoQuality(1080);
        }, 8000);

      await raf2();
      scheduleResizeWithRetry();

      if (isSplitView.value) await ensureTileInSplit();
    });

    api.on('audioMuteStatusChanged', (d: { muted: boolean }) => (isAudioMuted.value = d.muted));
    api.on('videoMuteStatusChanged', (d: { muted: boolean }) => (isVideoMuted.value = d.muted));
    api.on('screenSharingStatusChanged', (d: { on: boolean }) => (isScreenSharing.value = d.on));
    api.on('chatUpdated', (d: { isOpen?: boolean }) => {
      isChatOpen.value = Boolean(d?.isOpen);
    });

    api.on('errorOccurred', (err: any) => {
      const isFatal =
        Boolean(err?.fatal) || err?.name === 'CONNECTION_ERROR' || err?.name === 'CONFERENCE_ERROR';
      if (isFatal) handleConferenceEnd();
    });
  };

  // =========================================================
  // Cleanup
  // =========================================================
  const cleanupJitsi = () => {
    const api = jitsiApi.value;
    if (!api) return;

    try {
      api.dispose();
    } catch (e) {
      console.warn('dispose error', e);
    } finally {
      jitsiApi.value = null;
    }
  };

  const handleConferenceEnd = () => {
    isJoined.value = false;
    isLoadingJitsi.value = false;
    isJitsiReady.value = false;

    isIframeLoaded.value = false;
    isLargeVideoReady.value = false;

    hideTextbook();
    isSplitView.value = false;
    isChatOpen.value = false;

    menuStore.stopLoading();
    cleanupJitsi();
  };

  // =========================================================
  // Leave guard
  // =========================================================
  let removeGuard: (() => void) | null = null;

  const setupLeaveGuard = () => {
    const unregister = router.beforeEach((to, from, next) => {
      if (!isJoined.value) {
        next();
        return;
      }

      leaveNextAccept = () => {
        endConferenceSession();
        next();
      };
      leaveNextCancel = () => {
        next(false);
      };
      showLeaveConfirm.value = true;
    });

    removeGuard = () => {
      unregister();
    };
  };

  // =========================================================
  // Lifecycle
  // =========================================================
  onMounted(() => {
    // preload textbook chunk early (but still lazy in initial bundle)

    // loadInteractiveTextbook().catch(() => {});

    setupLeaveGuard();

    watch(
      leftPaneRef,
      (el, prev) => {
        if (prev) prev.removeEventListener('transitionend', onLeftPaneTransitionEnd);
        if (el) el.addEventListener('transitionend', onLeftPaneTransitionEnd);
      },
      { immediate: true },
    );
  });

  onUnmounted(() => {
    leftPaneRef.value?.removeEventListener('transitionend', onLeftPaneTransitionEnd);

    cancelAnimationFrame(rafA);
    cancelAnimationFrame(rafB);
    pendingResize = false;

    removeGuard?.();
    removeGuard = null;

    cleanupJitsi();
    menuStore.stopLoading();

    // Явно отключаем exercise-сокет при размонтировании страницы
    exerciseSocket.value?.disconnect();
  });
</script>

<style scoped>
  :deep(iframe) {
    width: 100% !important;
    height: 100% !important;
    border: none;
  }

  .textbook-shimmer {
    animation: shimmer 1.15s ease-in-out infinite;
    transform-origin: left center;
  }

  @keyframes shimmer {
    0% {
      transform: translateX(-60%);
      opacity: 0.55;
    }
    50% {
      transform: translateX(20%);
      opacity: 0.9;
    }
    100% {
      transform: translateX(70%);
      opacity: 0.55;
    }
  }
</style>

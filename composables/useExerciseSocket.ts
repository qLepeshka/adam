import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';
import { ref } from 'vue';

interface ScrollState {
  scrollTop: number;
  scrollHeight: number;
}

export interface RoomState {
  checkboxes: Record<string, boolean>;
  answers: Record<string, string>;
  scroll: ScrollState;
  activeStep: string | null;
  splitView: boolean;
  activeTextbook: string | null;
  pickerScrollTop: number;
  lastUpdate: number;
}

interface SocketSnapshot {
  checkboxes: Record<string, boolean>;
  answers: Record<string, string>;
  scroll: ScrollState;
  activeStep: string | null;
  splitView: boolean;
  activeTextbook: string | null;
  pickerScrollTop: number;
  role: 'teacher' | 'student';
}

const socketInstance = ref<Socket | null>(null);
const isConnected = ref(false);
const currentRoom = ref<string | null>(null);
const localState = ref<RoomState>({
  checkboxes: {},
  answers: {},
  scroll: { scrollTop: 0, scrollHeight: 0 },
  activeStep: null,
  splitView: false,
  activeTextbook: null,
  pickerScrollTop: 0,
  lastUpdate: Date.now(),
});

export function useExerciseSocket(roomId: string, role: 'teacher' | 'student') {
  const connect = () => {
    if (socketInstance.value) {
      console.warn('[useExerciseSocket] Socket already initialized, skipping reconnect');
      return;
    }

    if (!roomId) {
      console.warn('[useExerciseSocket] Room ID is empty, skipping connection');
      return;
    }

    // Берём JWT из auth-store (основной источник) с запасным вариантом из localStorage
    let token: string | null = null;
    try {
      // eslint-disable-next-line no-undef
      const auth = useAuthStore?.();
      token = auth?.token ?? null;
    } catch {
      token = null;
    }

    if (!token) {
      token = localStorage.getItem('token');
    }

    if (!token) {
      console.warn('[useExerciseSocket] No auth token found, skipping connection');
      return;
    }

    // Базовый URL backend-а берём из runtime-конфига, как в useTextbookWebSocket
    const config = useRuntimeConfig();
    const apiUrl = (config.public as { apiServerUrl: string }).apiServerUrl;

    // Подключаемся к корневому namespace (без /exercise в URL), чтобы избежать
    // ошибки "Invalid namespace" на проде при прокси/балансировщике
    console.log('[useExerciseSocket] Connecting to room:', roomId, 'via', apiUrl);

    const socket = io(apiUrl, {
      auth: { token },
      query: { roomId, type: 'exercise' },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      isConnected.value = true;
      currentRoom.value = roomId;
      // Не отправляем начальное состояние - сервер уже отправит snapshot при подключении
      console.log('[useExerciseSocket] Connected, waiting for snapshot from server');
    });

    socket.on('disconnect', reason => {
      console.log('[useExerciseSocket] Disconnected from server, reason:', reason);
      isConnected.value = false;
      currentRoom.value = null;
    });

    socket.on('connect_error', error => {
      console.error('[useExerciseSocket] Connection error:', error);
      isConnected.value = false;
    });

    socket.on('error', error => {
      console.error('[useExerciseSocket] Socket error:', error);
    });

    socket.on('snapshot', (data: SocketSnapshot) => {
      console.log('[useExerciseSocket] Received snapshot:', data);

      if (data.role !== role) {
        console.warn(
          `[useExerciseSocket] Role mismatch. Expected: ${role}, Received: ${data.role}`,
        );
        return;
      }

      localState.value = {
        checkboxes: data.checkboxes || {},
        answers: data.answers || {},
        scroll: data.scroll || { scrollTop: 0, scrollHeight: 0 },
        activeStep: data.activeStep,
        splitView: data.splitView ?? false,
        activeTextbook: data.activeTextbook ?? null,
        pickerScrollTop: Number(data.pickerScrollTop ?? 0),
        lastUpdate: Date.now(),
      };
      console.log(
        '[useExerciseSocket] Updated splitView from snapshot:',
        localState.value.splitView,
      );

      const event = new CustomEvent('exercise-state-update', {
        detail: localState.value,
      });
      window.dispatchEvent(event);
    });

    socket.on('state:update', (data: Partial<RoomState>) => {
      console.log('[useExerciseSocket] state:update received', {
        activeTextbook: data?.activeTextbook,
        splitView: data?.splitView,
        lastUpdate: data?.lastUpdate,
      });
      applyStateUpdate(data);
    });

    socketInstance.value = socket;
  };

  const disconnect = () => {
    if (!socketInstance.value) return;

    console.log('[useExerciseSocket] Disconnecting socket');
    socketInstance.value.disconnect();
    socketInstance.value = null;
  };

  function sendInitialState(socket: Socket) {
    const state: RoomState = {
      checkboxes: {},
      answers: {},
      scroll: { scrollTop: 0, scrollHeight: 0 },
      activeStep: null,
      splitView: false, // Всегда false при начальном подключении, чтобы не перезаписывать состояние комнаты
      activeTextbook: null,
      pickerScrollTop: 0,
      lastUpdate: Date.now(),
    };

    socket.emit('state:update', state);
    console.log('[useExerciseSocket] Sent initial state (splitView will be synced from server)');
  }

  function applyStateUpdate(data: Partial<RoomState>) {
    // Обновляем каждое поле напрямую, чтобы сохранить реактивность
    const newLocalState = { ...localState.value };
    newLocalState.checkboxes = data.checkboxes
      ? { ...localState.value.checkboxes, ...data.checkboxes }
      : localState.value.checkboxes;
    newLocalState.answers = data.answers
      ? { ...localState.value.answers, ...data.answers }
      : localState.value.answers;
    newLocalState.scroll = data.scroll || localState.value.scroll;
    newLocalState.activeStep = data.activeStep ?? localState.value.activeStep;
    newLocalState.splitView = data.splitView ?? localState.value.splitView;
    newLocalState.activeTextbook =
      data && 'activeTextbook' in data
        ? (data.activeTextbook ?? null)
        : localState.value.activeTextbook;
    newLocalState.pickerScrollTop =
      data && 'pickerScrollTop' in data
        ? Number(data.pickerScrollTop ?? 0)
        : localState.value.pickerScrollTop;
    newLocalState.lastUpdate = Date.now();

    // Заменяем весь объект, создавая новую реактивную ссылку
    localState.value = newLocalState;

    const event = new CustomEvent('exercise-state-update', {
      detail: localState.value,
    });
    window.dispatchEvent(event);
  }

  function sendEvent(eventName: string, data: unknown) {
    if (!socketInstance.value) {
      console.warn(`[useExerciseSocket] Cannot send event ${eventName}: socket not connected`);
      return;
    }
    console.log(`[useExerciseSocket] Sending event: ${eventName}`, data);
    socketInstance.value.emit(eventName, data);
  }

  function sendScroll(scrollTop: number, scrollHeight: number) {
    sendEvent('scroll', { scrollTop, scrollHeight });
  }

  function setCheckbox(taskId: string, checked: boolean) {
    sendEvent('checkbox:set', { taskId, checked });
  }

  function setAnswer(taskId: string, value: string) {
    sendEvent('answer:set', { taskId, value });
  }

  function setStep(stepId: string | null) {
    sendEvent('step:set', { stepId });
  }

  function resetExercise(exerciseId: string) {
    sendEvent('reset:set', { exerciseId });
  }

  function toggleSplitView(enabled: boolean) {
    sendEvent('split:toggle', { enabled });
  }

  function openTextbook(textbookId: string) {
    sendEvent('textbook:open', { textbookId });
  }

  function closeTextbook() {
    sendEvent('textbook:close', {});
  }

  function sendPickerScroll(scrollTop: number) {
    sendEvent('picker:scroll', { scrollTop });
  }

  return {
    connect,
    disconnect,
    socket: socketInstance,
    isConnected,
    currentRoom,
    state: localState,
    sendEvent,
    sendScroll,
    setCheckbox,
    setAnswer,
    setStep,
    resetExercise,
    toggleSplitView,
    openTextbook,
    closeTextbook,
    sendPickerScroll,
  };
}

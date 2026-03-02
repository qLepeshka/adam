import axios from 'axios';

export type FriendlyErrorKind =
  | 'network'
  | 'timeout'
  | 'unauthorized'
  | 'forbidden'
  | 'bad_request'
  | 'conflict'
  | 'rate_limited'
  | 'server'
  | 'unknown';

export type FriendlyError = {
  message: string;
  kind: FriendlyErrorKind;
  /** Оригинальное сообщение сервера (для логов/отладки при желании) */
  serverMessage?: string;
};

function normalizeServerMessage(s: string): string {
  return String(s || '')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickServerMessage(data: unknown): string {
  if (data == null) return '';
  if (typeof data === 'string') return data.trim();

  if (typeof data === 'object') {
    const anyData = data as Record<string, unknown>;

    // частые формы: { message }, { error }, { detail }
    const direct =
      (typeof anyData.message === 'string' && anyData.message) ||
      (typeof anyData.error === 'string' && anyData.error) ||
      (typeof anyData.detail === 'string' && anyData.detail) ||
      '';

    if (direct) return String(direct).trim();

    // иногда бывает: { errors: [{ message: "..." }, ...] }
    const errors = anyData.errors;
    if (Array.isArray(errors) && errors.length) {
      const first = errors[0];
      if (typeof first === 'string') return first.trim();
      if (first && typeof first === 'object') {
        const m =
          (typeof first.message === 'string' && first.message) ||
          (typeof first.error === 'string' && first.error) ||
          '';
        if (m) return String(m).trim();
      }
    }
  }

  return '';
}

/**
 * Считаем “техническими” сообщения, которые нельзя показывать пользователю:
 * - ECONNREFUSED / SQL / stack trace / ER_* / knex / и т.п.
 */
function isTechnicalMessage(raw: string): boolean {
  const x = normalizeServerMessage(raw);
  if (!x) return false;

  // сетевые/низкоуровневые
  if (/ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND|EHOSTUNREACH|socket hang up/i.test(x))
    return true;

  // IP:PORT / URL с портом
  if (/\b\d{1,3}(\.\d{1,3}){3}:\d+\b/.test(x)) return true;

  // stack traces / типовые JS-ошибки
  if (/\b(stack trace|at\s+\w+|\w+Error:)\b/i.test(x)) return true;
  if (/\b(TypeError|ReferenceError|SyntaxError|RangeError)\b/i.test(x)) return true;
  if (/Cannot read (properties|property) of|undefined|null\b/i.test(x)) return true;

  // SQL / ORM / драйверы / коды MySQL
  if (/\b(mysql|postgres|sqlstate|sequelize|typeorm|prisma|knex)\b/i.test(x)) return true;
  if (/\bER_[A-Z_]+\b/.test(x)) return true;
  if (
    /Duplicate entry|Data too long|Data truncated|Unknown column|Column .* cannot be null/i.test(x)
  )
    return true;

  // HTML/страницы от прокси/серва (иногда прилетает вместо JSON)
  if (/<html|<!doctype html|<\/(body|head|html)>/i.test(x)) return true;

  // подозрительные “разработческие” маркеры
  if (/[{}<>[\]]/.test(x)) return true;
  if (/\b(select|insert|update|delete)\b/i.test(x)) return true;

  return false;
}

/** Сообщение для UI: пустое, если это “техничка”. */
function safeServerMessage(raw: string): string {
  const s = normalizeServerMessage(raw);
  if (!s) return '';
  if (isTechnicalMessage(s)) return '';
  return s;
}

function makeFallback(kind: FriendlyErrorKind, serverMessageLogs: string): FriendlyError {
  // общий безопасный фолбэк на случай неожиданных статусов/форматов
  const messageByKind: Record<FriendlyErrorKind, string> = {
    network: 'Не удалось подключиться к серверу.',
    timeout: 'Сервер отвечает слишком долго. Попробуйте ещё раз.',
    unauthorized: 'Нужно войти в аккаунт.',
    forbidden: 'Недостаточно прав для этого действия.',
    bad_request: 'Проверьте введённые данные.',
    conflict: 'Пользователь с такими данными уже существует.',
    rate_limited: 'Слишком много запросов. Попробуйте чуть позже.',
    server: 'На сервере временные проблемы. Попробуйте позже.',
    unknown: 'Произошла ошибка. Попробуйте ещё раз.',
  };

  return {
    kind,
    message: messageByKind[kind],
    serverMessage: serverMessageLogs || undefined,
  };
}

export function toFriendlyAuthError(err: unknown): FriendlyError {
  // Не axios — общий фолбэк
  if (!axios.isAxiosError(err)) {
    return { kind: 'unknown', message: 'Произошла ошибка. Попробуйте ещё раз.' };
  }

  // axios cancel (например при уходе со страницы)
  if ((err as any).code === 'ERR_CANCELED') {
    return { kind: 'unknown', message: 'Запрос был отменён. Попробуйте ещё раз.' };
  }

  // Сеть / оффлайн / DNS / CORS
  if (err.code === 'ERR_NETWORK') {
    return makeFallback('network', '');
  }

  // Таймаут (если включён timeout в axios)
  if (err.code === 'ECONNABORTED') {
    return makeFallback('timeout', '');
  }

  const status = err.response?.status;

  const serverMessageRaw = pickServerMessage(err.response?.data);
  const serverMessageLogs = normalizeServerMessage(serverMessageRaw); // ✅ можно логировать
  const serverMessageUi = safeServerMessage(serverMessageRaw); // ✅ показываем пользователю только безопасное

  // ====== Маппинг под твой бек ======
  // CustomError отдаёт { message, status } (по твоим комментам)

  if (status === 401) {
    // login: "Неверный логин или пароль"
    if (/логин|парол/i.test(serverMessageLogs)) {
      return {
        kind: 'unauthorized',
        message: 'Неверный email или пароль.',
        serverMessage: serverMessageLogs || undefined,
      };
    }
    if (/требуется токен|token/i.test(serverMessageLogs)) {
      return {
        kind: 'unauthorized',
        message: 'Нужно войти в аккаунт.',
        serverMessage: serverMessageLogs || undefined,
      };
    }
    if (/неверный токен|invalid token|jwt/i.test(serverMessageLogs)) {
      return {
        kind: 'unauthorized',
        message: 'Сессия устарела. Войдите снова.',
        serverMessage: serverMessageLogs || undefined,
      };
    }

    // если сервер прислал понятное (и безопасное) сообщение — покажем
    return {
      kind: 'unauthorized',
      message: serverMessageUi || 'Нужно войти в аккаунт.',
      serverMessage: serverMessageLogs || undefined,
    };
  }

  if (status === 403) {
    return makeFallback('forbidden', serverMessageLogs);
  }

  if (status === 404) {
    return {
      kind: 'unknown',
      message: serverMessageUi || 'Запрошенные данные не найдены.',
      serverMessage: serverMessageLogs || undefined,
    };
  }

  if (status === 405) {
    return {
      kind: 'unknown',
      message: serverMessageUi || 'Операция недоступна. Попробуйте позже.',
      serverMessage: serverMessageLogs || undefined,
    };
  }

  // 413 бывает на больших payload (например base64-аватар)
  if (status === 413) {
    return {
      kind: 'bad_request',
      message: 'Файл слишком большой. Попробуйте изображение меньшего размера.',
      serverMessage: serverMessageLogs || undefined,
    };
  }

  // 415 — не тот формат (если бек начнет валидировать content-type)
  if (status === 415) {
    return {
      kind: 'bad_request',
      message: 'Неподдерживаемый формат данных. Попробуйте ещё раз.',
      serverMessage: serverMessageLogs || undefined,
    };
  }

  if (status === 408) {
    return {
      kind: 'timeout',
      message: serverMessageUi || 'Сервер не ответил вовремя. Попробуйте ещё раз.',
      serverMessage: serverMessageLogs || undefined,
    };
  }

  // Регистрация у тебя возвращает duplicate как 400
  if (status === 400) {
    // существующий пользователь (бек: "Пользователь с таким логином уже существует")
    if (/уже существует|exists|exist|duplicate/i.test(serverMessageLogs)) {
      // уточнения — если вдруг появятся разные тексты
      if (/phone|телефон/i.test(serverMessageLogs)) {
        return {
          kind: 'conflict',
          message: 'Пользователь с таким телефоном уже существует.',
          serverMessage: serverMessageLogs || undefined,
        };
      }

      return {
        kind: 'conflict',
        message: 'Пользователь с таким email уже существует.',
        serverMessage: serverMessageLogs || undefined,
      };
    }

    // если сервер отдал безопасное и человеческое — покажем
    if (serverMessageUi) {
      // иногда бэк пишет “неверный формат email/телефона” — это ок показать
      if (/email|e-mail|почт/i.test(serverMessageUi)) {
        return {
          kind: 'bad_request',
          message: 'Проверьте e-mail.',
          serverMessage: serverMessageLogs || undefined,
        };
      }
      if (/phone|телефон/i.test(serverMessageUi)) {
        return {
          kind: 'bad_request',
          message: 'Проверьте телефон.',
          serverMessage: serverMessageLogs || undefined,
        };
      }
      if (/парол/i.test(serverMessageUi)) {
        return {
          kind: 'bad_request',
          message: 'Проверьте пароль.',
          serverMessage: serverMessageLogs || undefined,
        };
      }

      return {
        kind: 'bad_request',
        message: serverMessageUi,
        serverMessage: serverMessageLogs || undefined,
      };
    }

    // иначе — гарантированно “человеческий” фолбэк
    return makeFallback('bad_request', serverMessageLogs);
  }

  if (status === 409) {
    // если бек когда-то станет возвращать duplicate как 409
    return {
      kind: 'conflict',
      message: serverMessageUi || 'Пользователь с такими данными уже существует.',
      serverMessage: serverMessageLogs || undefined,
    };
  }

  if (status === 422) {
    // будущая валидация
    return {
      kind: 'bad_request',
      message: serverMessageUi || 'Проверьте введённые данные.',
      serverMessage: serverMessageLogs || undefined,
    };
  }

  if (status === 429) {
    return makeFallback('rate_limited', serverMessageLogs);
  }

  if (status != null && status >= 500) {
    return makeFallback('server', serverMessageLogs);
  }

  // На случай “неожиданных” статусов / сообщений
  return {
    kind: 'unknown',
    message: serverMessageUi || 'Произошла ошибка. Попробуйте ещё раз.',
    serverMessage: serverMessageLogs || undefined,
  };
}

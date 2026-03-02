# Документация по интеграции Socket.IO чата

## Общая информация

- **URL сокета:** `${SERVER_URL}` (тот же адрес, что и API)
- **Путь:** `/socket.io/` (по умолчанию для Socket.IO)
- **Транспорт:** `websocket` (рекомендуется)

## Аутентификация

При подключении к сокету необходимо передать JWT токен:

```javascript
import { io } from 'socket.io-client';

const socket = io('https://your-server.com', {
  auth: {
    token: 'YOUR_JWT_TOKEN', // Тот же токен, что используется для API запросов
  },
  transports: ['websocket'],
});
```

**Важно:** Токен должен быть валидным JWT, выданным сервером авторизации. После успешной аутентификации в `socket.user` будет доступен объект `{ id, email, full_name, role }`.

---

## События от клиента → Сервер

### 1. getDialog - Получить историю сообщений

Получить все сообщения из указанного диалога.

**Отправляем:**

```javascript
socket.emit('getDialog', { dialogId: 123 });
```

**Параметры:**

- `dialogId` (number, required) - ID диалога

**Получаем:**

```javascript
socket.on('dialogHistory', messages => {
  // messages - массив сообщений
});
```

**Структура сообщения:**

```javascript
{
  messageId: 456,
  fullName: "Иван Иванов",
  senderId: 5,
  content: "Привет, как дела?",
  created_at: "2024-02-13 14:30:00",
  isRead: false
}
```

**Ошибки:**

- Если пользователь не является участником диалога - событие не будет вызвано (обрабатывается через error handling)

---

### 2. createMessage - Отправить сообщение

Отправить новое сообщение в существующий диалог или создать новый диалог с участником.

**Вариант A: Сообщение в существующий диалог**

```javascript
socket.emit('createMessage', {
  dialogId: 123,
  content: 'Текст сообщения',
});
```

**Вариант B: Создание нового диалога и отправка сообщения**

```javascript
socket.emit('createMessage', {
  participantId: 45, // ID пользователя, с которым создается диалог
  content: 'Привет! Начинаем диалог',
});
```

**Параметры:**

- `dialogId` (number, optional) - ID существующего диалога
- `participantId` (number, optional) - ID участника для создания нового диалога
- `content` (string, required) - Текст сообщения

**Правила:**

- Либо `dialogId`, либо `participantId` должен быть указан
- Если указан `dialogId` - проверяется доступ пользователя к диалогу
- Если указан `participantId` - создается новый приватный диалог типа "private"
- Пользователь автоматически подключается к комнате `dialog_{dialogId}` при создании нового диалога

**Получаем (в комнате):**

```javascript
socket.on('newMessage', message => {
  // message - новое сообщение
});
```

**Структура сообщения:**

```javascript
{
  id: 789,
  dialogId: 123,
  senderId: 5,
  content: "Текст сообщения",
  createdAt: "2024-02-13T14:30:00.000Z"
}
```

**Также все участники получают:**

```javascript
socket.on('newMessageInDialogs', () => {
  // Уведомление о новом сообщении (для обновления списка диалогов)
  // Тело события пустое
});
```

---

### 3. markAsRead - Отметить сообщение как прочитанное

Отметить конкретное сообщение как прочитанное текущим пользователем.

**Отправляем:**

```javascript
socket.emit('markAsRead', {
  messageId: 456,
  dialogId: 123,
});
```

**Параметры:**

- `messageId` (number, required) - ID сообщения
- `dialogId` (number, required) - ID диалога

**Получаем (все участники диалога):**

```javascript
socket.on('messagesRead', data => {
  // data.messageId - ID прочитанного сообщения
});
```

**Структура ответа:**

```javascript
{
  messageId: 456;
}
```

**Правила:**

- Проверяется доступ пользователя к диалогу
- Если пользователь уже отмечал это сообщение как прочитанное - игнорируется (onConflict().ignore())
- Уведомление получают ВСЕ участники диалога

---

### 4. updateDialogList - Получить/обновить список диалогов

Запросить список всех диалогов текущего пользователя с информацией о непрочитанных сообщениях.

**Отправляем:**

```javascript
socket.emit('updateDialogList');
```

**Параметры:** отсутствуют

**Получаем:**

```javascript
socket.on('chatList', dialogs => {
  // dialogs - массив диалогов
});
```

**Структура диалога:**

```javascript
{
  dialogId: 123,
  type: "private",
  unReadCount: 5,           // Количество непрочитанных сообщений
  lastMessage: "Текст последнего сообщения",
  lastMessageAt: "2024-02-13 14:30:00",
  fullName: "Иван Иванов"   // Имя собеседника (для приватных диалогов)
}
```

**Правила:**

- `unReadCount` - количество сообщений от других участников, которые текущий пользователь еще не читал
- `fullName` - имя другого участника (для приватных диалогов)
- Сортировка по `lastMessageAt` DESC (последний активный диалог первым)

---

## События от сервера → Клиент

### Подключение к диалогам (автоматическое)

При успешном подключении к сокету, сервер автоматически подключает пользователя к комнатам всех его диалогов.

**Комнаты:** `dialog_{dialogId}`

**Логика:**

- Сервер находит все диалоги, где пользователь является участником (таблица `dialog_members`)
- Пользователь автоматически `join()` в каждую комнату
- Все события сообщений (`newMessage`, `messagesRead`) приходят только участникам диалога

### newMessage

Новое сообщение в диалоге. Получают все участники диалога.

```javascript
socket.on('newMessage', message => {
  console.log('Новое сообщение:', message);
});
```

**Структура:**

```javascript
{
  id: 789,
  dialogId: 123,
  senderId: 5,
  content: "Текст сообщения",
  createdAt: "2024-02-13T14:30:00.000Z"
}
```

### newMessageInDialogs

Уведомление о новом сообщении (без данных сообщения). Используется для обновления списка диалогов (показать счетчик непрочитанных).

```javascript
socket.on('newMessageInDialogs', () => {
  // Запросить обновленный список диалогов
  socket.emit('updateDialogList');
});
```

### messagesRead

Уведомление о том, что сообщение отмечено как прочитанное. Получают все участники диалога.

```javascript
socket.on('messagesRead', data => {
  console.log('Сообщение прочитано:', data.messageId);
});
```

**Структура:**

```javascript
{
  messageId: 456;
}
```

---

## Полный пример интеграции на фронтенде

```javascript
import { io } from 'socket.io-client';

// Инициализация сокета
const socket = io('https://your-api-server.com', {
  auth: {
    token: localStorage.getItem('jwtToken'), // или ваше хранилище токена
  },
  transports: ['websocket'],
});

// Обработка ошибок подключения
socket.on('connect_error', error => {
  console.error('Ошибка подключения сокета:', error.message);
});

socket.on('disconnect', () => {
  console.log('Сокет отключен');
});

// ========== Получение истории диалога ==========
function getDialogHistory(dialogId) {
  socket.emit('getDialog', { dialogId });
}

socket.on('dialogHistory', messages => {
  console.log('История диалога:', messages);
  // Отобразить сообщения в UI
});

// ========== Отправка сообщения ==========
function sendMessage(dialogId, content) {
  socket.emit('createMessage', {
    dialogId,
    content,
  });
}

function createNewDialog(participantId, content) {
  socket.emit('createMessage', {
    participantId,
    content,
  });
}

socket.on('newMessage', message => {
  console.log('Новое сообщение:', message);
  // Добавить сообщение в UI, если открыты в этом диалоге
});

socket.on('newMessageInDialogs', () => {
  // Обновить список диалогов или счетчики непрочитанных
  updateDialogList();
});

// ========== Отметить как прочитанное ==========
function markMessageAsRead(messageId, dialogId) {
  socket.emit('markAsRead', {
    messageId,
    dialogId,
  });
}

socket.on('messagesRead', data => {
  console.log('Сообщение прочитано:', data.messageId);
  // Обновить UI - показать сообщение как прочитанное
});

// ========== Список диалогов ==========
function updateDialogList() {
  socket.emit('updateDialogList');
}

socket.on('chatList', dialogs => {
  console.log('Список диалогов:', dialogs);
  // Отобразить список диалогов с счетчиками непрочитанных
});

// ========== Инициализация ==========
socket.on('connect', () => {
  console.log('Сокет подключен');
  // Загрузить список диалогов при подключении
  updateDialogList();
});
```

---

## Пример с React Hook

```javascript
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export function useChat(token) {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [dialogs, setDialogs] = useState([]);

  useEffect(() => {
    const newSocket = io('https://your-api-server.com', {
      auth: { token },
      transports: ['websocket'],
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Подключено к чату');
      newSocket.emit('updateDialogList');
    });

    newSocket.on('dialogHistory', setMessages);
    newSocket.on('chatList', setDialogs);

    newSocket.on('newMessage', message => {
      setMessages(prev => [...prev, message]);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [token]);

  const sendMessage = (dialogId, content) => {
    socket.emit('createMessage', { dialogId, content });
  };

  const getDialog = dialogId => {
    socket.emit('getDialog', { dialogId });
  };

  const markAsRead = (messageId, dialogId) => {
    socket.emit('markAsRead', { messageId, dialogId });
  };

  return {
    messages,
    dialogs,
    sendMessage,
    getDialog,
    markAsRead,
    isConnected: socket?.connected,
  };
}
```

---

## Важные замечания

1. **Автоподключение к диалогам:** При подключении к сокету сервер автоматически добавляет пользователя во все комнаты его диалогов. Не нужно вручную вызывать `socket.join()`.

2. **Проверка доступа:** Сервер проверяет доступ пользователя к каждому диалогу перед выполнением операций.

3. **Формат дат:** `created_at` приходит в формате `'YYYY-MM-DD HH:mm:ss'` из базы, `createdAt` - это объект Date в событии `newMessage`.

4. **Непрочитанные сообщения:** Счетчик `unReadCount` в списке диалогов считает сообщения от ДРУГИХ участников, которые текущий пользователь не читал.

5. **Ошибки:** Используйте `socket.on('error')` для отлова ошибок (но текущая реализация использует `socketErrorHandling`, который может отправлять ошибки другим способом).

6. **Управление соединением:** Для мобильных приложений важно управлять подключением при переключении между foreground/background для сохранения батареи.

---

## Структура данных в базе (для понимания)

### dialogs

```
- id
- type ("private")
```

### dialog_members

```
- dialogId
- userId
```

### messages

```
- id (messageId в ответах)
- dialogId
- senderId
- content
- created_at
```

### message_read

```
- messageId
- userId
```

### users

```
- id
- fullName
```

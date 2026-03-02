# ADAM — Frontend платформа Selfree

![Nuxt](https://img.shields.io/badge/Nuxt-3-00DC82)
![Vue](https://img.shields.io/badge/Vue-3-42b883)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![pnpm](https://img.shields.io/badge/pnpm-required-orange)

ADAM — это современное клиентское веб‑приложение языковой школы **Selfree**, построенное на **Nuxt 3** и **Vue 3**.  
Проект представляет собой личный кабинет ученика с богатым интерактивным интерфейсом и продуманной архитектурой.

Платформа включает в себя:

- расписание занятий,
- домашние задания разных типов,
- словари и учебные материалы,
- интерактивную доску,
- видеоконференции,
- систему абонементов и бонусов,
- модальные сценарии онбординга и взаимодействия с пользователем.

## 🚀 Стек технологий

### Core

- **Nuxt 3** — SSR / SSG фреймворк
- **Vue 3** — Composition API
- **TypeScript** — строгая типизация (strict mode)

### UI / UX

- **Tailwind CSS v4**
- **tailwindcss-animate**
- Кастомные CSS‑токены и темы
- Анимации страниц и layout’ов

### State / Utils

- **Pinia**
- **pinia-plugin-persistedstate**
- **VueUse (@vueuse/core, @vueuse/nuxt)**
- **Axios**

### Feature‑модули

- **V‑Calendar** — календарь занятий
- **Konva + vue‑konva** — интерактивная доска

### Tooling

- **pnpm** (обязателен)
- **ESLint**
- **Prettier**
- **Husky**
- **lint‑staged**
- **vue‑tsc**

---

## 📦 Установка и запуск

### Требования

- **Node.js ≥ 20**
- **pnpm ≥ 10**

Установка pnpm (если не установлен):

```bash
npm install -g pnpm
```

---

### Установка зависимостей

```bash
pnpm install
```

---

### Запуск проекта

#### Development

```bash
pnpm dev
```

#### Production build

```bash
pnpm build
```

#### Preview production‑сборки

```bash
pnpm preview
```

## ▶️ PNPM Scripts

| Скрипт           | Назначение              |
| ---------------- | ----------------------- |
| `pnpm dev`       | Запуск dev-сервера      |
| `pnpm build`     | Production сборка       |
| `pnpm preview`   | Предпросмотр production |
| `pnpm typecheck` | Проверка типов          |
| `pnpm lint`      | ESLint                  |
| `pnpm format`    | Prettier                |
| `pnpm check`     | Полная проверка проекта |

---

## 📁 Структура проекта

```text
.
├── assets/                 # Tailwind, глобальные стили, анимации
│   └── css/
├── components/             # Переиспользуемые Vue‑компоненты
│   ├── layout/             # Header, Sidebar
│   ├── modals/             # Все модальные окна
│   ├── pages/              # Компоненты страниц
│   └── ui/                 # UI‑компоненты (Button, Inputs и т.д.)
├── composables/            # Vue composables
├── pages/                  # Nuxt‑роутинг
├── public/                 # Иконки, изображения, статика
├── stores/                 # Pinia‑stores
├── utils/                  # Утилиты и хелперы
├── app.vue                 # Корневой компонент
├── nuxt.config.ts          # Конфигурация Nuxt
├── tailwind.config.ts      # Конфигурация Tailwind
└── README.md
```

---

## 🧠 Архитектурные принципы

В проекте сознательно введены следующие ограничения:

- Composition API **везде**
- Строгая типизация TypeScript (без `any`)
- Один компонент — одна ответственность
- Максимум переиспользования UI
- Минимум логики в шаблонах
- Явные и читаемые имена сущностей
- Централизованное состояние через Pinia
- Адаптивность mobile / tablet / desktop

---

## 🚫 Ограничения проекта

- Options API не используется
- `any` запрещён
- Логика в шаблонах запрещена
- Прямой доступ к API вне сервисов запрещён

## 🔐 Роли и доступы

Интерфейс учитывает:

- роль пользователя,
- активный тариф,
- доступность функционала.

Недоступные функции:

- визуально блокируются,
- не кликабельны,
- корректно редиректят пользователя.

---

## 🧪 Проверки и форматирование

### TypeScript

```bash
pnpm typecheck
```

### ESLint

```bash
pnpm lint
pnpm lint:fix
```

### Prettier

```bash
pnpm format
pnpm format:check
```

### Полная проверка проекта

```bash
pnpm check
```

---

## 🧷 Git hooks

Используется **Husky + lint‑staged**:

- ESLint и Prettier запускаются перед коммитом
- Невозможно закоммитить невалидный код

---

## 📄 Лицензия

Данный проект является проприетарным программным обеспечением,
разработанным для платформы **Selfree**.

Все исключительные права на программный код, документацию и связанные материалы
принадлежат **Selfree**.

Любое копирование, распространение, модификация или иное использование,
полностью или частично, без предварительного письменного разрешения
правообладателя запрещено.

© Selfree. Все права защищены.

> Репозиторий предназначен для внутренней разработки платформы Selfree.

import eslintConfigPrettier from 'eslint-config-prettier';
import withNuxt from './.nuxt/eslint.config.mjs';
import simpleImportSort from 'eslint-plugin-simple-import-sort';

export default [
  // =========================
  // Global ignores
  // =========================
  {
    ignores: [
      'eslint.config.mjs',
      'node_modules', // зависимости не линтим
      '.nuxt', // артефакты dev/build nuxt
      '.output', // output nitro/nuxt
      'dist', // сборка/выгрузка
      'coverage', // отчёты покрытия (если появятся)
    ],
  },

  // Nuxt конфиг (включает vue, ts, import правила)
  ...(await withNuxt()),

  // =========================
  // Typed linting for TS + Vue (required for type-aware rules)
  // =========================
  {
    files: ['**/*.{ts,tsx,vue}'],
    languageOptions: {
      parserOptions: {
        // важно: даёт type information для @typescript-eslint rules
        project: ['./tsconfig.json'],
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.vue'],
      },
    },
  },
  // =========================
  // Project rules
  // =========================
  {
    plugins: {
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      // ====================
      // ДОПОЛНИТЕЛЬНЫЕ VUE ПРАВИЛА (которых нет в @nuxt/eslint по умолчанию)
      // ====================
      'vue/attributes-order': [
        // Единый порядок атрибутов в шаблонах, чтобы diff были чище и код читался быстрее
        'error',
        {
          order: [
            'DEFINITION',
            'LIST_RENDERING',
            'CONDITIONALS',
            'RENDER_MODIFIERS',
            'GLOBAL',
            'UNIQUE',
            'SLOT',
            'TWO_WAY_BINDING',
            'OTHER_DIRECTIVES',
            'OTHER_ATTR',
            'EVENTS',
            'CONTENT',
          ],
          alphabetical: false,
        },
      ],

      'vue/require-default-prop': 'warn', // Подсвечивает опциональные props без default, чтобы избежать неявного undefined в UI
      // ====================
      // ДОПОЛНИТЕЛЬНЫЕ ОСНОВНЫЕ ПРАВИЛА
      // ====================
      'no-alert': 'warn', // Предупреждает о blocking-диалогах браузера; оставлено warn для постепенной миграции legacy-кода
      'no-console': ['warn'], // Ограничивает случайные логи в прод-коде, но не блокирует сборку на этапе чистки
      'no-constant-binary-expression': 'error', // Ловит бессмысленные/ошибочные бинарные выражения, которые всегда дают один результат
      'no-control-regex': 'error', // Запрещает скрытые control-символы в regex, которые часто являются опечатками
      'no-implicit-coercion': 'error', // Требует явные преобразования типов, чтобы не было неочевидного поведения
      'no-loss-of-precision': 'error', // Предотвращает потерю точности чисел в литералах
      'no-self-compare': 'error', // Ловит сравнения переменной самой с собой как явный bug smell
      'no-template-curly-in-string': 'error', // Не даёт оставлять `${...}` в обычных строках вместо template literals
      'no-throw-literal': 'error', // Требует бросать Error-объекты для корректной обработки и стектрейсов
      'no-unsafe-finally': 'error', // Запрещает return/throw внутри finally, которые ломают поток исключений
      'no-unsafe-negation': 'error', // Предотвращает ошибки при отрицании перед `in`/`instanceof`
      'no-useless-concat': 'error', // Убирает лишние конкатенации строк для более ясного кода
      'no-useless-escape': 'error', // Убирает лишние escape-последовательности, чтобы regex/строки были читаемыми
      'no-useless-return': 'error', // Запрещает пустые return без пользы, уменьшая шум в функциях
      'prefer-promise-reject-errors': 'error', // Требует reject с Error, чтобы не терялась диагностическая информация

      // ====================
      // ИМПОРТЫ (дополняем правила из @nuxt/eslint)
      // ====================
      'simple-import-sort/imports': [
        // Фиксирует единый порядок импортов по группам для стабильных и коротких diff
        'error',
        {
          groups: [
            ['^node:', '^@?\\w'],
            ['^@/'],
            ['^\\u0000'],
            ['^\\.\\.(?!/?$)', '^\\.\\./?$'],
            ['^\\./(?=.*/)(?!/?$)', '^\\.(?!/?$)', '^\\./?$'],
            ['^.+\\.s?css$'],
          ],
        },
      ],
      'simple-import-sort/exports': 'error', // Упорядочивает exports, чтобы сохранить единый стиль в модулях

      'import/no-cycle': 'error', // Предотвращает циклические зависимости, которые ломают инициализацию модулей
      'import/no-useless-path-segments': ['error', { noUselessIndex: true }], // Удаляет избыточные части путей и index-сегменты

      'no-restricted-imports': [
        // Ограничивает хрупкие deep-relative импорты и запрещает полный lodash ради размера и поддержки
        'error',
        {
          patterns: [
            {
              group: ['../../*', '../../../*'],
              message: 'Не используй относительные импорты выше одного уровня. Используй алиасы @/',
            },
          ],
          paths: [
            {
              name: 'lodash',
              message: 'Импортируй точечно (lodash/xxx) или используй native JS.',
            },
          ],
        },
      ],

      // ====================
      // TypeScript ПРАВИЛА (которые не включены по умолчанию)
      // ====================
      '@typescript-eslint/no-empty-interface': 'error', // Запрещает пустые интерфейсы без пользы, чтобы типы были содержательными
      '@typescript-eslint/no-empty-object-type': 'error', // Не допускает слишком общие object-типы без ограничений
      '@typescript-eslint/no-duplicate-type-constituents': 'error', // Убирает дубли в union/intersection, снижая шум в типах
      '@typescript-eslint/no-unnecessary-type-assertion': 'error', // Запрещает лишние `as`, которые маскируют реальные типовые проблемы
      '@typescript-eslint/no-confusing-void-expression': 'error', // Блокирует неочевидные void-выражения в местах, где ожидается значение
      '@typescript-eslint/unified-signatures': 'error', // Требует объединять совместимые overload-сигнатуры для проще поддерживаемого API
      '@typescript-eslint/no-unused-expressions': 'error', // Ловит выражения без эффекта, которые обычно указывают на пропущенный вызов/присваивание
    },
  },
  // Prettier конфиг (всегда последним)
  eslintConfigPrettier,
];

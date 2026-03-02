/**
 * Дата-время в формате: "2025-01-22 16:15:16"
 * (строка; серверный формат без timezone)
 */
export type SqlDateTime = `${number}-${number}-${number} ${number}:${number}:${number}`;

/** На будущее: тип сложности */
export type TextbookDifficulty =
  | 'beginner'
  | 'elementary'
  | 'intermediate'
  | 'upper_intermediate'
  | 'advanced';

/** На будущее: тип учебника */
export type TextbookType =
  | 'general'
  | 'grammar'
  | 'vocabulary'
  | 'speaking'
  | 'listening'
  | 'reading'
  | 'writing'
  | 'exam';

/** На будущее: автор */
export type TextbookAuthor = {
  id: string;
  name: string;
};

/**
 * Учебник (для списка /textbooks)
 */
export type TextbookListItem = {
  id: string;
  title: string;
  description?: string;
  chaptersCount: number;

  created_at: SqlDateTime;
  updated_at: SqlDateTime;

  // future fields
  language?: string; // например: 'en', 'ru', 'de'
  difficulty?: TextbookDifficulty;
  type?: TextbookType;
  author?: TextbookAuthor;
};

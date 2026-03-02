export interface UserNameLike {
  name?: string | null;
  full_name?: string | null;
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
}

const INVALID_TOKENS = new Set(['null', 'undefined', 'nan', '-']);

function cleanPart(value?: string | null): string {
  const raw = String(value ?? '').trim();
  if (!raw) return '';

  const normalized = raw
    .split(/\s+/)
    .map(token => token.trim())
    .filter(token => token.length > 0)
    .filter(token => !INVALID_TOKENS.has(token.toLowerCase()))
    .join(' ')
    .trim();

  return normalized;
}

export function formatUserDisplayName(
  user?: UserNameLike | null,
  fallback: string = 'Пользователь',
): string {
  if (!user) return fallback;

  const directName = cleanPart(user.name);
  if (directName) return directName;

  const fullName = cleanPart(user.full_name);
  if (fullName) return fullName;

  const parts = [
    cleanPart(user.lastName),
    cleanPart(user.firstName),
    cleanPart(user.middleName),
  ].filter(Boolean);

  if (parts.length > 0) return parts.join(' ');

  return fallback;
}

export function formatUserSearchName(user?: UserNameLike | null): string {
  return formatUserDisplayName(user, '').toLowerCase();
}

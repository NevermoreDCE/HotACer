const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;
const ANGLE_BRACKETS_REGEX = /[<>]/g;

export function sanitizeText(input: string): string {
  return input.replace(CONTROL_CHARS_REGEX, '').replace(ANGLE_BRACKETS_REGEX, '').trim();
}

export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const result = {} as T;

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      result[key as keyof T] = sanitizeText(value) as T[keyof T];
      continue;
    }

    if (Array.isArray(value)) {
      result[key as keyof T] = value.map((item) =>
        typeof item === 'string' ? sanitizeText(item) : item
      ) as T[keyof T];
      continue;
    }

    result[key as keyof T] = value as T[keyof T];
  }

  return result;
}

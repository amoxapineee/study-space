/** Проверяет, что строка не пустая, и возвращает её без пробелов по краям. */
export function requireText(value: string, label: string) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) throw new Error(`${label} не может быть пустым`);
  return text;
}

/** Пропускает только два состояния работы; пустое значение превращает в null. */
export function normalizeStatus(
  value: 'in_progress' | 'done' | null | undefined,
): 'in_progress' | 'done' | null {
  if (value == null) return null;
  if (value !== 'in_progress' && value !== 'done') {
    throw new Error('Некорректный статус');
  }
  return value;
}

/** Оценка одной работы: null или целое число от 0 до 100. */
export function normalizeGrade(value: number | null | undefined) {
  if (value == null) return null;
  if (!Number.isInteger(value) || value < 0 || value > 100) {
    throw new Error('Оценка должна быть целым числом от 0 до 100');
  }
  return value;
}

/** Превращает timestamp из renderer в Date для Drizzle; null означает отсутствие срока. */
export function normalizeDeadline(value: number | null | undefined) {
  if (value == null) return null;
  if (!Number.isFinite(value)) throw new Error('Некорректный дедлайн');
  return new Date(value);
}

// Date checks shared by the forms. A date is typed as YYYY-MM-DD.
// The pattern alone lets "2025-02-31" through, so isRealDate also checks the day exists.

const DATE_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

// true for "2025-03-14", false for "2025-02-31", "2025-13-01" or "14/03/2025".
export function isRealDate(text: string): boolean {
  if (!DATE_PATTERN.test(text)) return false;
  const [year, month, day] = text.split('-').map(Number);
  // Date.UTC rolls an impossible day into the next month (Feb 31 -> Mar 3), so compare back.
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

// Today as YYYY-MM-DD, to check that a date is not in the future.
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

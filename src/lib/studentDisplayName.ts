/**
 * Display name for student UI (balance card, cabinet header).
 * Stored full_name format: "Имя родителя (ребёнок: Имя ребёнка)" — показываем ребёнка.
 */
export function getStudentDisplayName(fullName?: string | null): string {
  if (!fullName?.trim()) return 'Ученик';
  const childMatch = fullName.match(/ребёнок:\s*([^)]+)/i);
  if (childMatch?.[1]) {
    return childMatch[1].trim();
  }
  return fullName.replace(/\s*\(.*?\)$/, '').trim() || fullName.trim();
}

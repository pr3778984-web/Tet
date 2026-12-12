import type { TestAttempt } from '../types/tet';

const ATTEMPTS_KEY = 'tet1_gujarat_test_attempts_v1';
const BOOKMARKS_KEY = 'tet1_gujarat_bookmarks_v1';
const PRACTICE_KEY = 'tet1_gujarat_practice_answers_v1';

export function loadAttempts(): TestAttempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAttempt(attempt: TestAttempt): TestAttempt[] {
  const existing = loadAttempts();
  const updated = [attempt, ...existing].slice(0, 50);
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return updated;
}

export function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleBookmarkStorage(questionId: string): string[] {
  const current = new Set(loadBookmarks());
  if (current.has(questionId)) {
    current.delete(questionId);
  } else {
    current.add(questionId);
  }
  const updated = Array.from(current);
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function loadPracticeAnswers(): Record<string, number> {
  try {
    const raw = localStorage.getItem(PRACTICE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function savePracticeAnswer(questionId: string, optionIndex: number): Record<string, number> {
  const current = loadPracticeAnswers();
  const updated = { ...current, [questionId]: optionIndex };
  try {
    localStorage.setItem(PRACTICE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearPracticeAnswers(): Record<string, number> {
  try {
    localStorage.removeItem(PRACTICE_KEY);
  } catch {
    // Ignore
  }
  return {};
}

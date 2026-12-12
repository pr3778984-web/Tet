import type {
  Difficulty,
  McqQuestion,
  SubjectId,
  SubjectScoreBreakdown,
  TestAttempt,
  WeeklyTest,
} from '../types/tet';
import { ALL_QUESTIONS, QUESTION_MAP } from '../data/questions/index';
import { TET1_SYLLABUS } from '../data/syllabus';

export interface QuestionFilterParams {
  subjectId?: SubjectId | 'all';
  topicId?: string | 'all';
  difficulty?: Difficulty | 'all';
  searchQuery?: string;
  onlyBookmarked?: boolean;
  bookmarkedIds?: string[];
}

export function filterQuestions(
  questions: McqQuestion[],
  params: QuestionFilterParams
): McqQuestion[] {
  const query = (params.searchQuery || '').trim().toLowerCase();
  const bookmarkSet = params.onlyBookmarked ? new Set(params.bookmarkedIds || []) : null;

  return questions.filter((q) => {
    if (params.subjectId && params.subjectId !== 'all' && q.subjectId !== params.subjectId) {
      return false;
    }
    if (params.topicId && params.topicId !== 'all' && q.topicId !== params.topicId) {
      return false;
    }
    if (params.difficulty && params.difficulty !== 'all' && q.difficulty !== params.difficulty) {
      return false;
    }
    if (bookmarkSet && !bookmarkSet.has(q.id)) {
      return false;
    }
    if (query) {
      const haystack = `${q.question} ${q.options.join(' ')} ${q.explanation} ${q.textbookRef}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export function getQuestionsByIds(ids: string[]): McqQuestion[] {
  return ids
    .map((id) => QUESTION_MAP[id])
    .filter((q): q is McqQuestion => Boolean(q));
}

export function getTopicQuestionCounts(questions: McqQuestion[] = ALL_QUESTIONS): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const q of questions) {
    counts[q.topicId] = (counts[q.topicId] || 0) + 1;
  }
  return counts;
}

export function getSubjectQuestionCounts(questions: McqQuestion[] = ALL_QUESTIONS): Record<SubjectId, number> {
  const counts: Record<SubjectId, number> = {
    cdp: 0,
    gujarati: 0,
    english: 0,
    maths: 0,
    evs: 0,
  };
  for (const q of questions) {
    counts[q.subjectId] += 1;
  }
  return counts;
}

export function evaluateTestAttempt(params: {
  test: WeeklyTest;
  answers: Record<string, number>;
  timeTakenSeconds: number;
  attemptId?: string;
  completedAt?: string;
}): TestAttempt {
  const { test, answers, timeTakenSeconds } = params;
  const questions = getQuestionsByIds(test.questionIds);

  let attempted = 0;
  let correct = 0;
  let wrong = 0;

  const subjectMap: Record<SubjectId, SubjectScoreBreakdown> = {
    cdp: { subjectId: 'cdp', total: 0, attempted: 0, correct: 0, wrong: 0, accuracy: 0 },
    gujarati: { subjectId: 'gujarati', total: 0, attempted: 0, correct: 0, wrong: 0, accuracy: 0 },
    english: { subjectId: 'english', total: 0, attempted: 0, correct: 0, wrong: 0, accuracy: 0 },
    maths: { subjectId: 'maths', total: 0, attempted: 0, correct: 0, wrong: 0, accuracy: 0 },
    evs: { subjectId: 'evs', total: 0, attempted: 0, correct: 0, wrong: 0, accuracy: 0 },
  };

  for (const q of questions) {
    const bucket = subjectMap[q.subjectId];
    bucket.total += 1;
    const selected = answers[q.id];
    if (typeof selected === 'number') {
      attempted += 1;
      bucket.attempted += 1;
      if (selected === q.correctIndex) {
        correct += 1;
        bucket.correct += 1;
      } else {
        wrong += 1;
        bucket.wrong += 1;
      }
    }
  }

  const subjectBreakdown = TET1_SYLLABUS.map((s) => {
    const b = subjectMap[s.id];
    b.accuracy = b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0;
    return b;
  }).filter((b) => b.total > 0);

  const totalQuestions = questions.length;
  const unanswered = Math.max(0, totalQuestions - attempted);
  const percentage = totalQuestions > 0 ? Number(((correct / totalQuestions) * 100).toFixed(1)) : 0;

  return {
    id: params.attemptId || `attempt-${Date.now()}`,
    testId: test.id,
    testTitle: test.title,
    completedAt: params.completedAt || new Date().toISOString(),
    totalQuestions,
    attempted,
    correct,
    wrong,
    unanswered,
    percentage,
    timeTakenSeconds: Math.max(0, Math.round(timeTakenSeconds)),
    qualifiedGeneral: percentage >= 60,
    qualifiedReserved: percentage >= 55,
    answers: { ...answers },
    subjectBreakdown,
  };
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const OPTION_LABELS_GU = ['(A)', '(B)', '(C)', '(D)'] as const;

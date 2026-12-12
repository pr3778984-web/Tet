export type SubjectId = 'cdp' | 'gujarati' | 'english' | 'maths' | 'evs';

export type Difficulty = 'સરળ' | 'મધ્યમ' | 'કઠિન';

export interface SyllabusTopic {
  id: string;
  subjectId: SubjectId;
  title: string;
  subtitle: string;
  textbookSource: string;
  weightageNote: string;
}

export interface SubjectInfo {
  id: SubjectId;
  code: string;
  nameGu: string;
  nameEn: string;
  examMarks: number;
  textbooks: string;
  description: string;
  topics: SyllabusTopic[];
}

export interface McqQuestion {
  id: string;
  subjectId: SubjectId;
  topicId: string;
  textbookRef: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty: Difficulty;
}

export interface WeeklyTest {
  id: string;
  weekNumber: number;
  title: string;
  subtitle: string;
  syllabusFocus: string;
  durationMinutes: number;
  questionIds: string[];
  isFullMock?: boolean;
}

export interface SubjectScoreBreakdown {
  subjectId: SubjectId;
  total: number;
  attempted: number;
  correct: number;
  wrong: number;
  accuracy: number;
}

export interface TestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  completedAt: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  unanswered: number;
  percentage: number;
  timeTakenSeconds: number;
  qualifiedGeneral: boolean;
  qualifiedReserved: boolean;
  answers: Record<string, number>;
  subjectBreakdown: SubjectScoreBreakdown[];
}

export interface PdfExportConfig {
  title: string;
  subtitle: string;
  paperCode: string;
  durationMinutes: number;
  questions: McqQuestion[];
  includeAnswerKey: boolean;
  includeExplanations: boolean;
  includeOmrSheet: boolean;
  includeTextbookRefs: boolean;
}

export type AppTab = 'syllabus' | 'bank' | 'weekly' | 'pdf';

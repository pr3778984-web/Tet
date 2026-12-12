import { useEffect, useState } from 'react';
import type { AppTab, SubjectId, TestAttempt, WeeklyTest } from './types/tet';
import { WEEKLY_TESTS } from './data/questions/index';
import { TopNav } from './components/TopNav';
import { SyllabusView } from './components/SyllabusView';
import { McqBankView } from './components/McqBankView';
import { WeeklyTestView } from './components/WeeklyTestView';
import { PdfStudioView, type PdfInitialSelection } from './components/PdfStudioView';
import {
  clearPracticeAnswers,
  loadAttempts,
  loadBookmarks,
  loadPracticeAnswers,
  saveAttempt,
  savePracticeAnswer,
  toggleBookmarkStorage,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('syllabus');
  const [bankSubject, setBankSubject] = useState<SubjectId | 'all'>('all');
  const [bankTopic, setBankTopic] = useState<string | 'all'>('all');
  const [activeTestId, setActiveTestId] = useState<string | null>(null);

  const [pdfSelection, setPdfSelection] = useState<PdfInitialSelection>({
    mode: 'weekly',
    weeklyTestId: WEEKLY_TESTS[0].id,
  });

  const [attempts, setAttempts] = useState<TestAttempt[]>(() => loadAttempts());
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>(() =>
    loadPracticeAnswers()
  );

  // Scroll smoothly to top on view changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab, activeTestId]);

  const handleOpenTopicBank = (subjectId: SubjectId, topicId?: string) => {
    setBankSubject(subjectId);
    setBankTopic(topicId || 'all');
    setActiveTestId(null);
    setActiveTab('bank');
  };

  const handleOpenPdfForSubject = (subjectId: SubjectId | 'all', topicId?: string | 'all') => {
    if (topicId && topicId !== 'all') {
      setPdfSelection({ mode: 'topic', topicId });
    } else if (subjectId !== 'all') {
      setPdfSelection({ mode: 'subject', subjectId });
    } else {
      setPdfSelection({ mode: 'complete' });
    }
    setActiveTestId(null);
    setActiveTab('pdf');
  };

  const handleDownloadWeeklyPdf = (test: WeeklyTest) => {
    setPdfSelection({ mode: 'weekly', weeklyTestId: test.id });
    setActiveTestId(null);
    setActiveTab('pdf');
  };

  const handleQuickStartTest = () => {
    setActiveTab('weekly');
    setActiveTestId(WEEKLY_TESTS[0].id);
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab !== 'weekly') {
      setActiveTestId(null);
    }
  };

  const handleToggleBookmark = (questionId: string) => {
    setBookmarks(toggleBookmarkStorage(questionId));
  };

  const handleSelectPracticeAnswer = (questionId: string, optionIndex: number) => {
    setPracticeAnswers(savePracticeAnswer(questionId, optionIndex));
  };

  const handleResetPractice = () => {
    setPracticeAnswers(clearPracticeAnswers());
  };

  const handleCompleteAttempt = (attempt: TestAttempt) => {
    setAttempts(saveAttempt(attempt));
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <TopNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onQuickStartTest={handleQuickStartTest}
      />

      <main className="flex-1">
        {activeTab === 'syllabus' && (
          <SyllabusView
            attempts={attempts}
            practicedCount={Object.keys(practiceAnswers).length}
            onOpenTopicBank={handleOpenTopicBank}
            onOpenWeeklyTests={() => {
              setActiveTestId(null);
              setActiveTab('weekly');
            }}
            onOpenPdfForSubject={handleOpenPdfForSubject}
            onOpenPdfStudio={() => setActiveTab('pdf')}
          />
        )}

        {activeTab === 'bank' && (
          <McqBankView
            selectedSubject={bankSubject}
            selectedTopic={bankTopic}
            onChangeSubject={setBankSubject}
            onChangeTopic={setBankTopic}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            practiceAnswers={practiceAnswers}
            onSelectAnswer={handleSelectPracticeAnswer}
            onResetPractice={handleResetPractice}
            onExportFilteredPdf={handleOpenPdfForSubject}
          />
        )}

        {activeTab === 'weekly' && (
          <WeeklyTestView
            attempts={attempts}
            activeTestId={activeTestId}
            onStartTest={(id) => setActiveTestId(id)}
            onExitTest={() => setActiveTestId(null)}
            onCompleteAttempt={handleCompleteAttempt}
            onDownloadWeeklyPdf={handleDownloadWeeklyPdf}
          />
        )}

        {activeTab === 'pdf' && <PdfStudioView initialSelection={pdfSelection} />}
      </main>

      <footer className="no-print mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>
            TET-1 ગુજરાત અભ્યાસ પોર્ટલ · SEB (ધોરણ 1 થી 5) સિલેબસ અને GCERT પાઠ્યપુસ્તક આધારિત
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleSelectTab('syllabus')}
              className="cursor-pointer hover:text-slate-900"
            >
              અભ્યાસક્રમ
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('bank')}
              className="cursor-pointer hover:text-slate-900"
            >
              325+ MCQ બેંક
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('weekly')}
              className="cursor-pointer hover:text-slate-900"
            >
              અઠવાડિક ટેસ્ટ
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('pdf')}
              className="cursor-pointer hover:text-slate-900"
            >
              PDF ડાઉનલોડ
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

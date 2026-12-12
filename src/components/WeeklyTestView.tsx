import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileDown,
  Flag,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { TestAttempt, WeeklyTest } from '../types/tet';
import { WEEKLY_TESTS } from '../data/questions/index';
import { SUBJECT_MAP } from '../data/syllabus';
import {
  evaluateTestAttempt,
  formatDuration,
  getQuestionsByIds,
  OPTION_LABELS_GU,
} from '../utils/examEngine';

interface WeeklyTestViewProps {
  attempts: TestAttempt[];
  activeTestId: string | null;
  onStartTest: (testId: string) => void;
  onExitTest: () => void;
  onCompleteAttempt: (attempt: TestAttempt) => void;
  onDownloadWeeklyPdf: (test: WeeklyTest) => void;
}

export function WeeklyTestView({
  attempts,
  activeTestId,
  onStartTest,
  onExitTest,
  onCompleteAttempt,
  onDownloadWeeklyPdf,
}: WeeklyTestViewProps) {
  const activeTest = useMemo(
    () => WEEKLY_TESTS.find((t) => t.id === activeTestId) || null,
    [activeTestId]
  );

  const activeQuestions = useMemo(
    () => (activeTest ? getQuestionsByIds(activeTest.questionIds) : []),
    [activeTest]
  );

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [markedReview, setMarkedReview] = useState<Record<string, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(() =>
    activeTest ? activeTest.durationMinutes * 60 : 0
  );
  const [timerArmed, setTimerArmed] = useState(() => Boolean(activeTest));
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [viewingAttempt, setViewingAttempt] = useState<TestAttempt | null>(null);

  // Reset exam state whenever a new test starts
  useEffect(() => {
    if (activeTest) {
      setAnswers({});
      setMarkedReview({});
      setCurrentIdx(0);
      setSecondsLeft(activeTest.durationMinutes * 60);
      setTimerArmed(true);
      setConfirmSubmit(false);
      setViewingAttempt(null);
    } else {
      setTimerArmed(false);
    }
  }, [activeTest?.id]);

  // Countdown timer while exam is active
  useEffect(() => {
    if (!activeTest || viewingAttempt || !timerArmed) return;
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [activeTest?.id, viewingAttempt, timerArmed, secondsLeft === 0]);

  // Auto-submit ONLY when an armed countdown genuinely reaches zero
  useEffect(() => {
    if (
      activeTest &&
      timerArmed &&
      !viewingAttempt &&
      secondsLeft === 0 &&
      activeQuestions.length > 0
    ) {
      handleFinalizeSubmit();
    }
  }, [secondsLeft, timerArmed]);

  const handleFinalizeSubmit = () => {
    if (!activeTest) return;
    const totalSeconds = activeTest.durationMinutes * 60;
    const timeTaken = Math.max(1, totalSeconds - secondsLeft);
    const attempt = evaluateTestAttempt({
      test: activeTest,
      answers,
      timeTakenSeconds: timeTaken,
    });
    onCompleteAttempt(attempt);
    setViewingAttempt(attempt);
    setConfirmSubmit(false);
  };

  // Best score lookup by testId
  const bestScoreByTest = useMemo(() => {
    const map: Record<string, TestAttempt> = {};
    for (const att of attempts) {
      if (!map[att.testId] || att.percentage > map[att.testId].percentage) {
        map[att.testId] = att;
      }
    }
    return map;
  }, [attempts]);

  // 1. RESULT & SOLUTION REVIEW MODE
  if (viewingAttempt) {
    const reviewedTest = WEEKLY_TESTS.find((t) => t.id === viewingAttempt.testId) || activeTest;
    const reviewedQuestions = reviewedTest ? getQuestionsByIds(reviewedTest.questionIds) : [];

    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
          <div>
            <button
              type="button"
              onClick={() => {
                setViewingAttempt(null);
                onExitTest();
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              તમામ અઠવાડિક ટેસ્ટ પર પાછા જાઓ
            </button>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              પરિણામ વિશ્લેષણ — {viewingAttempt.testTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {reviewedTest && (
              <>
                <button
                  type="button"
                  onClick={() => onDownloadWeeklyPdf(reviewedTest)}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  આ પેપરની PDF ડાઉનલોડ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewingAttempt(null);
                    onStartTest(reviewedTest.id);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  ફરી ટેસ્ટ આપો
                </button>
              </>
            )}
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">મેળવેલ ગુણ</p>
            <p className="mt-1 font-mono text-3xl font-bold text-slate-900 tabular-nums">
              {viewingAttempt.correct} / {viewingAttempt.totalQuestions}
            </p>
            <p className="mt-1 text-xs text-slate-600 tabular-nums">
              ટકાવારી: {viewingAttempt.percentage}%
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">SEB TET-1 લાયકાત સ્થિતિ</p>
            <p
              className={`mt-1.5 inline-flex items-center gap-1.5 text-lg font-bold ${
                viewingAttempt.qualifiedGeneral
                  ? 'text-emerald-700'
                  : viewingAttempt.qualifiedReserved
                  ? 'text-amber-700'
                  : 'text-red-700'
              }`}
            >
              {viewingAttempt.qualifiedGeneral ? (
                <>
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  ઉત્તીર્ણ (જનરલ ≥60%)
                </>
              ) : viewingAttempt.qualifiedReserved ? (
                <>
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  ઉત્તીર્ણ (અનામત ≥55%)
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5" aria-hidden="true" />
                  વધુ મહાવરો જરૂરી
                </>
              )}
            </p>
            <p className="mt-1 text-xs text-slate-500">પાસિંગ: 60% જનરલ · 55% અનામત</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">પ્રશ્ન સ્થિતિ</p>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
              સાચા {viewingAttempt.correct} · ખોટા {viewingAttempt.wrong}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              બાકી રાખેલ: {viewingAttempt.unanswered}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">લીધેલ સમય</p>
            <p className="mt-1 font-mono text-3xl font-bold text-slate-900 tabular-nums">
              {formatDuration(viewingAttempt.timeTakenSeconds)}
            </p>
            <p className="mt-1 text-xs text-slate-500">મિનિટ : સેકન્ડ</p>
          </div>
        </div>

        {/* Subject-wise Breakdown Table */}
        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">વિષયવાર પરિણામ વિશ્લેષણ</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-4">વિષય</th>
                  <th className="px-3 py-2.5 text-right">કુલ પ્રશ્નો</th>
                  <th className="px-3 py-2.5 text-right">સાચા</th>
                  <th className="px-3 py-2.5 text-right">ખોટા</th>
                  <th className="pl-3 py-2.5 text-right">ચોકસાઈ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {viewingAttempt.subjectBreakdown.map((row) => {
                  const subj = SUBJECT_MAP[row.subjectId];
                  return (
                    <tr key={row.subjectId}>
                      <td className="py-3 pr-4 font-medium text-slate-900">
                        {subj?.nameGu || row.subjectId}
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-700">
                        {row.total}
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-emerald-700">
                        {row.correct}
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-red-700">
                        {row.wrong}
                      </td>
                      <td className="pl-3 py-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                        {row.accuracy}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Detailed Solution Review */}
        <section className="mt-8">
          <h2 className="text-lg font-bold text-slate-900">તમામ પ્રશ્નોના જવાબ અને સમજૂતી</h2>
          <div className="mt-4 space-y-4">
            {reviewedQuestions.map((q, idx) => {
              const chosen = viewingAttempt.answers[q.id];
              const isCorrect = chosen === q.correctIndex;
              const isSkipped = typeof chosen !== 'number';
              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">
                      પ્રશ્ન <span className="font-mono font-semibold text-slate-800">{idx + 1}</span> ·{' '}
                      {q.textbookRef}
                    </span>
                    <span
                      className={`font-semibold ${
                        isCorrect
                          ? 'text-emerald-700'
                          : isSkipped
                          ? 'text-slate-500'
                          : 'text-red-700'
                      }`}
                    >
                      {isCorrect ? '✓ સાચો જવાબ' : isSkipped ? '— છોડેલ પ્રશ્ન' : '✗ ખોટો જવાબ'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-900 sm:text-base">
                    {q.question}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oi) => {
                      const right = oi === q.correctIndex;
                      const pickedWrong = oi === chosen && !right;
                      return (
                        <div
                          key={oi}
                          className={`rounded-lg border px-3 py-2 text-sm ${
                            right
                              ? 'border-emerald-600 bg-emerald-50 font-medium text-emerald-950'
                              : pickedWrong
                              ? 'border-red-500 bg-red-50 text-red-950'
                              : 'border-slate-200 bg-slate-50/50 text-slate-600'
                          }`}
                        >
                          <span className="mr-1.5 font-mono text-xs font-semibold">
                            {OPTION_LABELS_GU[oi]}
                          </span>
                          {opt}
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">સમજૂતી:</span> {q.explanation}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // 2. LIVE TIMED EXAM ARENA
  if (activeTest && activeQuestions.length > 0) {
    const q = activeQuestions[currentIdx];
    const selectedOpt = answers[q.id];
    const answeredCount = Object.keys(answers).length;
    const reviewCount = Object.values(markedReview).filter(Boolean).length;
    const subjectInfo = SUBJECT_MAP[q.subjectId];

    return (
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Exam Top Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {activeTest.subtitle} · કુલ {activeQuestions.length} પ્રશ્નો
            </p>
            <h1 className="text-xl font-bold text-slate-900">{activeTest.title}</h1>
          </div>

          <div className="flex items-center gap-4">
            <div
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-sm font-semibold tabular-nums ${
                secondsLeft < 120
                  ? 'border-red-300 bg-red-50 text-red-800'
                  : 'border-slate-200 bg-white text-slate-900'
              }`}
              aria-label="બાકી સમય"
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              {formatDuration(secondsLeft)}
            </div>

            <button
              type="button"
              onClick={onExitTest}
              className="cursor-pointer whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              બહાર નીકળો
            </button>
          </div>
        </div>

        {/* Two-Zone Exam Layout */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Zone: Question Workspace */}
          <div className="lg:col-span-8">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs text-slate-500">
                <span>
                  પ્રશ્ન{' '}
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {currentIdx + 1} / {activeQuestions.length}
                  </span>{' '}
                  · {subjectInfo?.nameGu}
                </span>
                <span>{q.textbookRef}</span>
              </div>

              <h2 className="mt-5 text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl">
                {q.question}
              </h2>

              <div className="mt-6 space-y-3" role="radiogroup" aria-label="જવાબના વિકલ્પો">
                {q.options.map((opt, oi) => {
                  const isSelected = selectedOpt === oi;
                  return (
                    <button
                      key={oi}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-lg border px-4 py-3.5 text-left text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:text-base ${
                        isSelected
                          ? 'border-blue-700 bg-blue-50 font-semibold text-blue-950'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-semibold ${
                          isSelected
                            ? 'border-blue-700 bg-blue-700 text-white'
                            : 'border-slate-300 text-slate-600'
                        }`}
                      >
                        {['A', 'B', 'C', 'D'][oi]}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Action Controls */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setMarkedReview((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      markedReview[q.id]
                        ? 'border-amber-400 bg-amber-50 text-amber-900'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    {markedReview[q.id] ? 'રિવ્યુ માટે માર્ક કરેલ' : 'રિવ્યુ માટે રાખો'}
                  </button>

                  {typeof selectedOpt === 'number' && (
                    <button
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => {
                          const next = { ...prev };
                          delete next[q.id];
                          return next;
                        })
                      }
                      className="cursor-pointer whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      જવાબ ભૂંસો
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="cursor-pointer whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    પાછલો પ્રશ્ન
                  </button>
                  {currentIdx < activeQuestions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1))
                      }
                      className="cursor-pointer whitespace-nowrap rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                    >
                      આગલો પ્રશ્ન
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmSubmit(true)}
                      className="cursor-pointer whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                      ટેસ્ટ સબમિટ કરો
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Zone: Question Palette & Submit Deck */}
          <aside className="lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold text-slate-900">પ્રશ્ન પેલેટ (Question Palette)</h2>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                જવાબ આપેલ: {answeredCount} · રિવ્યુ: {reviewCount} · બાકી:{' '}
                {activeQuestions.length - answeredCount}
              </p>

              <div className="mt-4 grid max-h-72 grid-cols-7 gap-1.5 overflow-y-auto p-1.5">
                {activeQuestions.map((item, idx) => {
                  const isCurrent = idx === currentIdx;
                  const isDone = typeof answers[item.id] === 'number';
                  const isFlagged = Boolean(markedReview[item.id]);

                  let btnStyle = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                  if (isFlagged) {
                    btnStyle = 'border-amber-400 bg-amber-50 text-amber-900 font-semibold';
                  } else if (isDone) {
                    btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold';
                  }
                  if (isCurrent) {
                    btnStyle += ' ring-2 ring-blue-700 ring-offset-1';
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      aria-label={`પ્રશ્ન ${idx + 1}`}
                      className={`h-9 cursor-pointer rounded-md border font-mono text-xs tabular-nums transition-colors ${btnStyle}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                {!confirmSubmit ? (
                  <button
                    type="button"
                    onClick={() => setConfirmSubmit(true)}
                    className="w-full cursor-pointer rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                  >
                    ટેસ્ટ સબમિટ કરો
                  </button>
                ) : (
                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                    <p className="text-xs font-semibold text-slate-900">
                      શું તમે ખરેખર ટેસ્ટ સબમિટ કરવા માંગો છો?
                    </p>
                    <p className="mt-1 text-xs text-slate-600 tabular-nums">
                      તમે {activeQuestions.length} માંથી {answeredCount} પ્રશ્નોના જવાબ આપ્યા છે.
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleFinalizeSubmit}
                        className="flex-1 cursor-pointer rounded-md bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                      >
                        હા, પરિણામ જુઓ
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmSubmit(false)}
                        className="flex-1 cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        રદ કરો
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // 3. WEEKLY TEST HUB
  const regularWeekly = WEEKLY_TESTS.filter((t) => !t.isFullMock);
  const fullMocks = WEEKLY_TESTS.filter((t) => t.isFullMock);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          અઠવાડિક ટેસ્ટ સીરીઝ અને સંપૂર્ણ મોક ટેસ્ટ
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          તમામ 325+ GCERT પ્રશ્નોને 10 અઠવાડિક કસોટીઓમાં વહેંચવામાં આવ્યા છે. દરેક ટેસ્ટ ઓનલાઈન ટાઇમર સાથે આપી શકાય છે અથવા A4 PDF ડાઉનલોડ કરી શકાય છે.
        </p>
      </div>

      {/* 10 Weekly Tests Grid */}
      <section aria-labelledby="weekly-series-heading" className="mt-8">
        <h2 id="weekly-series-heading" className="text-lg font-bold text-slate-900">
          10 અઠવાડિક અભ્યાસ કસોટીઓ (સંપૂર્ણ 325 MCQ આવરી લેતી)
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {regularWeekly.map((wt) => {
            const best = bestScoreByTest[wt.id];
            return (
              <article
                key={wt.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500 tabular-nums">
                    અઠવાડિયું {String(wt.weekNumber).padStart(2, '0')} · {wt.questionIds.length} પ્રશ્નો ·{' '}
                    {wt.durationMinutes} મિનિટ
                    {best ? ` · શ્રેષ્ઠ સ્કોર: ${best.percentage}%` : ''}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">{wt.title}</h3>
                  <p className="text-sm font-medium text-slate-700">{wt.subtitle}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">{wt.syllabusFocus}</p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => onStartTest(wt.id)}
                    aria-label={`${wt.title} શરૂ કરો`}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {best ? 'ફરી ટેસ્ટ આપો' : 'ટેસ્ટ શરૂ કરો'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDownloadWeeklyPdf(wt)}
                    aria-label={`${wt.title} PDF ડાઉનલોડ કરો`}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    PDF ડાઉનલોડ
                  </button>

                  {best && (
                    <button
                      type="button"
                      onClick={() => setViewingAttempt(best)}
                      className="ml-auto cursor-pointer whitespace-nowrap text-xs font-semibold text-blue-700 hover:underline"
                    >
                      પરિણામ જુઓ
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Full Length 150-Mark Mock Papers */}
      <section aria-labelledby="full-mock-heading" className="mt-10">
        <h2 id="full-mock-heading" className="text-lg font-bold text-slate-900">
          સંપૂર્ણ SEB TET-1 મોક ટેસ્ટ (150 પ્રશ્નો · 150 ગુણ · 90 મિનિટ)
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {fullMocks.map((mock) => {
            const best = bestScoreByTest[mock.id];
            return (
              <article
                key={mock.id}
                className="flex flex-col justify-between rounded-xl border border-slate-300 bg-white p-6"
              >
                <div>
                  <p className="text-xs font-semibold text-blue-700 tabular-nums">
                    SEB પરીક્ષા પેટર્ન · {mock.questionIds.length} MCQ · {mock.durationMinutes} મિનિટ
                    {best ? ` · શ્રેષ્ઠ: ${best.correct}/150 (${best.percentage}%)` : ''}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">{mock.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{mock.syllabusFocus}</p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => onStartTest(mock.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    150-ગુણ મોક શરૂ કરો
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadWeeklyPdf(mock)}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    150 MCQ PDF ડાઉનલોડ
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Attempt History Table */}
      {attempts.length > 0 && (
        <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">તમારો તાજેતરનો ટેસ્ટ ઇતિહાસ</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2 pr-4">ટેસ્ટનું નામ</th>
                  <th className="px-3 py-2 text-right">ગુણ</th>
                  <th className="px-3 py-2 text-right">ટકાવારી</th>
                  <th className="px-3 py-2 text-right">સમય</th>
                  <th className="pl-3 py-2 text-right">વિગત</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attempts.slice(0, 10).map((att) => (
                  <tr key={att.id}>
                    <td className="py-3 pr-4 font-medium text-slate-900">{att.testTitle}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-700">
                      {att.correct} / {att.totalQuestions}
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-blue-700">
                      {att.percentage}%
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-600">
                      {formatDuration(att.timeTakenSeconds)}
                    </td>
                    <td className="pl-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setViewingAttempt(att)}
                        className="cursor-pointer text-xs font-semibold text-blue-700 hover:underline"
                      >
                        સોલ્યુશન જુઓ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

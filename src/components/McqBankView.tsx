import { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  FileDown,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import type { Difficulty, SubjectId } from '../types/tet';
import { SUBJECT_MAP, TET1_SYLLABUS, TOPIC_MAP } from '../data/syllabus';
import { ALL_QUESTIONS } from '../data/questions/index';
import {
  filterQuestions,
  getSubjectQuestionCounts,
  OPTION_LABELS_GU,
} from '../utils/examEngine';

interface McqBankViewProps {
  selectedSubject: SubjectId | 'all';
  selectedTopic: string | 'all';
  onChangeSubject: (subject: SubjectId | 'all') => void;
  onChangeTopic: (topicId: string | 'all') => void;
  bookmarks: string[];
  onToggleBookmark: (questionId: string) => void;
  practiceAnswers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onResetPractice: () => void;
  onExportFilteredPdf: (subjectId: SubjectId | 'all', topicId: string | 'all') => void;
}

const PAGE_SIZE = 15;

export function McqBankView({
  selectedSubject,
  selectedTopic,
  onChangeSubject,
  onChangeTopic,
  bookmarks,
  onToggleBookmark,
  practiceAnswers,
  onSelectAnswer,
  onResetPractice,
  onExportFilteredPdf,
}: McqBankViewProps) {
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [revealAll, setRevealAll] = useState(false);
  const [page, setPage] = useState(1);

  const subjectCounts = useMemo(() => getSubjectQuestionCounts(ALL_QUESTIONS), []);

  const availableTopics = useMemo(() => {
    if (selectedSubject === 'all') {
      return TET1_SYLLABUS.flatMap((s) => s.topics);
    }
    return SUBJECT_MAP[selectedSubject]?.topics || [];
  }, [selectedSubject]);

  const filteredQuestions = useMemo(
    () =>
      filterQuestions(ALL_QUESTIONS, {
        subjectId: selectedSubject,
        topicId: selectedTopic,
        difficulty,
        searchQuery,
        onlyBookmarked,
        bookmarkedIds: bookmarks,
      }),
    [selectedSubject, selectedTopic, difficulty, searchQuery, onlyBookmarked, bookmarks]
  );

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageQuestions = filteredQuestions.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const handleSubjectClick = (subj: SubjectId | 'all') => {
    onChangeSubject(subj);
    onChangeTopic('all');
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            ટોપિક મુજબ GCERT MCQ પ્રશ્નબેંક
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            કુલ <span className="font-mono font-semibold tabular-nums">{ALL_QUESTIONS.length}</span>{' '}
            પ્રશ્નોમાંથી હાલ{' '}
            <span className="font-mono font-semibold text-blue-700 tabular-nums">
              {filteredQuestions.length}
            </span>{' '}
            પ્રશ્નો દર્શાવેલ છે. સાચા વિકલ્પ પર ક્લિક કરતાં તરત સમજૂતી દેખાશે.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRevealAll((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            {revealAll ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                જવાબો છુપાવો
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                બધા જવાબો બતાવો
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetPractice}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            પ્રેક્ટિસ રીસેટ
          </button>

          <button
            type="button"
            onClick={() => onExportFilteredPdf(selectedSubject, selectedTopic)}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            આ વિષયની PDF બનાવો
          </button>
        </div>
      </div>

      {/* Subject Segmented Filter Bar */}
      <div
        role="tablist"
        aria-label="વિષય પસંદગી"
        className="mt-6 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedSubject === 'all'}
          onClick={() => handleSubjectClick('all')}
          className={`cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
            selectedSubject === 'all'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          બધા વિષયો ({ALL_QUESTIONS.length})
        </button>

        {TET1_SYLLABUS.map((subj) => {
          const shortNames: Record<SubjectId, string> = {
            cdp: 'બાળવિકાસ',
            gujarati: 'ગુજરાતી',
            english: 'અંગ્રેજી',
            maths: 'ગણિત',
            evs: 'પર્યાવરણ (EVS)',
          };
          const active = selectedSubject === subj.id;
          return (
            <button
              key={subj.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSubjectClick(subj.id)}
              className={`cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-white text-blue-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {shortNames[subj.id]} ({subjectCounts[subj.id]})
            </button>
          );
        })}
      </div>

      {/* Topic, Difficulty, Search & Bookmark Controls */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="md:col-span-5">
          <label htmlFor="topic-filter" className="block text-xs font-medium text-slate-600">
            ટોપિક પસંદ કરો
          </label>
          <select
            id="topic-filter"
            value={selectedTopic}
            onChange={(e) => {
              onChangeTopic(e.target.value);
              setPage(1);
            }}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">તમામ ટોપિક્સ ({availableTopics.length})</option>
            {availableTopics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="difficulty-filter" className="block text-xs font-medium text-slate-600">
            કઠિનતા સ્તર
          </label>
          <select
            id="difficulty-filter"
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value as Difficulty | 'all');
              setPage(1);
            }}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">બધા સ્તર</option>
            <option value="સરળ">સરળ</option>
            <option value="મધ્યમ">મધ્યમ</option>
            <option value="કઠિન">કઠિન</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="mcq-search" className="block text-xs font-medium text-slate-600">
            પ્રશ્ન કે પાઠ્યપુસ્તક શોધો
          </label>
          <div className="relative mt-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="mcq-search"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="દા.ત. પિયાજે, કલરવ, સંધિ..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-end md:col-span-2">
          <button
            type="button"
            onClick={() => {
              setOnlyBookmarked((v) => !v);
              setPage(1);
            }}
            aria-pressed={onlyBookmarked}
            className={`inline-flex w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
              onlyBookmarked
                ? 'border-amber-400 bg-amber-50 text-amber-900'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            બુકમાર્ક ({bookmarks.length})
          </button>
        </div>
      </div>

      {/* Empty State */}
      {pageQuestions.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            તમારા ફિલ્ટર મુજબ કોઈ પ્રશ્ન મળ્યો નથી.
          </p>
          <p className="mt-1 text-sm text-slate-600">
            શોધ શબ્દ બદલો અથવા તમામ વિષયો/ટોપિક્સ પસંદ કરો.
          </p>
          <button
            type="button"
            onClick={() => {
              onChangeSubject('all');
              onChangeTopic('all');
              setDifficulty('all');
              setSearchQuery('');
              setOnlyBookmarked(false);
              setPage(1);
            }}
            className="mt-4 cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            ફિલ્ટર સાફ કરો
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-5" data-testid="mcq-list">
          {pageQuestions.map((q, idx) => {
            const globalIndex = (safePage - 1) * PAGE_SIZE + idx + 1;
            const userChoice = practiceAnswers[q.id];
            const isAnswered = typeof userChoice === 'number';
            const showSolution = isAnswered || revealAll;
            const isBookmarked = bookmarkSet.has(q.id);
            const topicInfo = TOPIC_MAP[q.topicId];
            const subjectInfo = SUBJECT_MAP[q.subjectId];

            return (
              <article
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                {/* Clean Unboxed Metadata Header */}
                <div className="flex items-start justify-between gap-4">
                  <p className="text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-700 tabular-nums">
                      #{globalIndex}
                    </span>{' '}
                    · {subjectInfo?.nameGu.split(' (')[0]} · {topicInfo?.title} ·{' '}
                    <span className="text-slate-700">{q.textbookRef}</span> · {q.difficulty}
                  </p>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(q.id)}
                    aria-label={isBookmarked ? `પ્રશ્ન ${globalIndex} બુકમાર્ક દૂર કરો` : `પ્રશ્ન ${globalIndex} બુકમાર્ક કરો`}
                    aria-pressed={isBookmarked}
                    className={`cursor-pointer shrink-0 rounded-md p-1.5 transition-colors ${
                      isBookmarked
                        ? 'text-amber-600 hover:bg-amber-50'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                    }`}
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={isBookmarked ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {/* Question Stem */}
                <h2 className="mt-2.5 text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">
                  {q.question}
                </h2>

                {/* 4 Options Grid */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isCorrectOpt = optIdx === q.correctIndex;
                    const isSelectedOpt = userChoice === optIdx;

                    let stateClasses =
                      'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50/40';
                    let statusText: string | null = null;

                    if (showSolution) {
                      if (isCorrectOpt) {
                        stateClasses = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                        statusText = 'સાચો જવાબ';
                      } else if (isSelectedOpt) {
                        stateClasses = 'border-red-500 bg-red-50 text-red-950';
                        statusText = 'ખોટો જવાબ';
                      } else {
                        stateClasses = 'border-slate-200 bg-slate-50/60 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => onSelectAnswer(q.id, optIdx)}
                        className={`flex cursor-pointer items-start justify-between gap-2 rounded-lg border px-4 py-3 text-left text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${stateClasses}`}
                      >
                        <span className="leading-snug">
                          <span className="mr-2 font-mono text-xs font-semibold">
                            {OPTION_LABELS_GU[optIdx]}{' '}
                          </span>
                          {opt}
                        </span>
                        {statusText === 'સાચો જવાબ' && (
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            સાચો
                          </span>
                        )}
                        {statusText === 'ખોટો જવાબ' && (
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-red-700">
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            ખોટો
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Callout */}
                {showSolution && (
                  <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">
                      સમજૂતી ({OPTION_LABELS_GU[q.correctIndex]}):
                    </span>{' '}
                    {q.explanation}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="પેજ નેવિગેશન"
          className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6"
        >
          <p className="text-sm text-slate-600 tabular-nums">
            પાનું <span className="font-semibold text-slate-900">{safePage}</span> / {totalPages}{' '}
            (કુલ {filteredQuestions.length} MCQ)
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              પાછલું પાનું
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              આગલું પાનું
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}

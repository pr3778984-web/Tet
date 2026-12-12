import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, FileDown, Loader2, Printer } from 'lucide-react';
import type { PdfExportConfig, SubjectId } from '../types/tet';
import { ALL_QUESTIONS, WEEKLY_TESTS } from '../data/questions/index';
import { ALL_TOPICS, SUBJECT_MAP, TET1_SYLLABUS, TOPIC_MAP } from '../data/syllabus';
import { filterQuestions, getQuestionsByIds, OPTION_LABELS_GU } from '../utils/examEngine';
import { generateAndDownloadTetPdf } from '../utils/pdfGenerator';

export type PdfSourceMode = 'weekly' | 'subject' | 'topic' | 'complete';

export interface PdfInitialSelection {
  mode: PdfSourceMode;
  weeklyTestId?: string;
  subjectId?: SubjectId;
  topicId?: string;
}

interface PdfStudioViewProps {
  initialSelection: PdfInitialSelection;
}

export function PdfStudioView({ initialSelection }: PdfStudioViewProps) {
  const [mode, setMode] = useState<PdfSourceMode>(initialSelection.mode);
  const [weeklyTestId, setWeeklyTestId] = useState<string>(
    initialSelection.weeklyTestId || WEEKLY_TESTS[0].id
  );
  const [subjectId, setSubjectId] = useState<SubjectId>(initialSelection.subjectId || 'cdp');
  const [topicId, setTopicId] = useState<string>(initialSelection.topicId || ALL_TOPICS[0].id);

  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);
  const [includeExplanations, setIncludeExplanations] = useState(true);
  const [includeOmrSheet, setIncludeOmrSheet] = useState(true);
  const [includeTextbookRefs, setIncludeTextbookRefs] = useState(true);

  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialSelection.mode);
    if (initialSelection.weeklyTestId) setWeeklyTestId(initialSelection.weeklyTestId);
    if (initialSelection.subjectId) setSubjectId(initialSelection.subjectId);
    if (initialSelection.topicId) setTopicId(initialSelection.topicId);
    setDownloadFeedback(null);
    setDownloadError(null);
  }, [initialSelection]);

  const pdfConfig: PdfExportConfig = useMemo(() => {
    if (mode === 'weekly') {
      const wt = WEEKLY_TESTS.find((t) => t.id === weeklyTestId) || WEEKLY_TESTS[0];
      return {
        title: wt.title,
        subtitle: wt.syllabusFocus,
        paperCode: wt.id.toUpperCase(),
        durationMinutes: wt.durationMinutes,
        questions: getQuestionsByIds(wt.questionIds),
        includeAnswerKey,
        includeExplanations,
        includeOmrSheet,
        includeTextbookRefs,
      };
    }

    if (mode === 'subject') {
      const subj = SUBJECT_MAP[subjectId] || TET1_SYLLABUS[0];
      const qs = filterQuestions(ALL_QUESTIONS, { subjectId: subj.id });
      return {
        title: `${subj.nameGu} — સંપૂર્ણ પ્રશ્નપત્ર`,
        subtitle: subj.textbooks,
        paperCode: `SUBJ-${subj.id.toUpperCase()}`,
        durationMinutes: qs.length,
        questions: qs,
        includeAnswerKey,
        includeExplanations,
        includeOmrSheet,
        includeTextbookRefs,
      };
    }

    if (mode === 'topic') {
      const topic = TOPIC_MAP[topicId] || ALL_TOPICS[0];
      const subj = SUBJECT_MAP[topic.subjectId];
      const qs = filterQuestions(ALL_QUESTIONS, { topicId: topic.id });
      return {
        title: topic.title,
        subtitle: `${subj?.nameGu || ''} · ${topic.textbookSource}`,
        paperCode: `TOPIC-${topic.id.toUpperCase()}`,
        durationMinutes: Math.max(15, qs.length),
        questions: qs,
        includeAnswerKey,
        includeExplanations,
        includeOmrSheet,
        includeTextbookRefs,
      };
    }

    return {
      title: 'ગુજરાત TET-1 સંપૂર્ણ GCERT મેગા પ્રશ્નબેંક (325 MCQ)',
      subtitle: 'તમામ 5 વિષયો અને 25 ટોપિક્સ · SEB TET-1 ધોરણ 1 થી 5 અભ્યાસક્રમ',
      paperCode: 'TET1-ALL-325',
      durationMinutes: 180,
      questions: ALL_QUESTIONS,
      includeAnswerKey,
      includeExplanations,
      includeOmrSheet,
      includeTextbookRefs,
    };
  }, [
    mode,
    weeklyTestId,
    subjectId,
    topicId,
    includeAnswerKey,
    includeExplanations,
    includeOmrSheet,
    includeTextbookRefs,
  ]);

  const handleDownloadPdf = async () => {
    setIsGenerating(true);
    setDownloadFeedback(null);
    setDownloadError(null);
    try {
      const result = await generateAndDownloadTetPdf(pdfConfig);
      setDownloadFeedback(
        `${result.fileName} સફળતાપૂર્વક ડાઉનલોડ થઈ ગઈ છે (${result.pageCount} A4 પાનાં, ${pdfConfig.questions.length} MCQ).`
      );
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? `PDF બનાવવામાં ભૂલ આવી: ${err.message}`
          : 'PDF ડાઉનલોડ કરવામાં ટેકનિકલ ભૂલ આવી. કૃપા કરીને A4 પ્રિન્ટ વિકલ્પ વાપરો.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNativePrint = () => {
    window.print();
  };

  const previewQuestions = pdfConfig.questions.slice(0, 6);

  return (
    <>
      <div className="no-print mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="border-b border-slate-200 pb-6">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            અઠવાડિક ટેસ્ટ અને ટોપિક મુજબ A4 PDF ડાઉનલોડ સ્ટુડિયો
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            કોઈપણ અઠવાડિક ટેસ્ટ, વિષય, ટોપિક અથવા સંપૂર્ણ 325+ MCQ બુકલેટને શુદ્ધ ગુજરાતી ફોન્ટમાં OMR શીટ અને જવાબવહી સાથે સીધી PDF તરીકે ડાઉનલોડ કરો.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Zone: Configuration Controls */}
          <section
            aria-label="PDF સેટિંગ્સ"
            className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5"
          >
            <h2 className="text-base font-bold text-slate-900">1. પેપરનો પ્રકાર પસંદ કરો</h2>

            <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'weekly', label: 'અઠવાડિક ટેસ્ટ' },
                  { id: 'subject', label: 'વિષય મુજબ (65)' },
                  { id: 'topic', label: 'ટોપિક મુજબ (13)' },
                  { id: 'complete', label: 'સંપૂર્ણ 325 MCQ' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMode(item.id);
                    setDownloadFeedback(null);
                  }}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                    mode === item.id
                      ? 'bg-white text-blue-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Dynamic Source Dropdown */}
            <div className="mt-4">
              {mode === 'weekly' && (
                <div>
                  <label htmlFor="pdf-weekly-select" className="block text-xs font-medium text-slate-600">
                    અઠવાડિક ટેસ્ટ અથવા મોક પેપર પસંદ કરો
                  </label>
                  <select
                    id="pdf-weekly-select"
                    value={weeklyTestId}
                    onChange={(e) => setWeeklyTestId(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {WEEKLY_TESTS.map((wt) => (
                      <option key={wt.id} value={wt.id}>
                        {wt.title} ({wt.questionIds.length} MCQ)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {mode === 'subject' && (
                <div>
                  <label htmlFor="pdf-subject-select" className="block text-xs font-medium text-slate-600">
                    વિષય પસંદ કરો
                  </label>
                  <select
                    id="pdf-subject-select"
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value as SubjectId)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {TET1_SYLLABUS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code}: {s.nameGu} (65 MCQ)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {mode === 'topic' && (
                <div>
                  <label htmlFor="pdf-topic-select" className="block text-xs font-medium text-slate-600">
                    GCERT ટોપિક પસંદ કરો (25 ટોપિક્સ)
                  </label>
                  <select
                    id="pdf-topic-select"
                    value={topicId}
                    onChange={(e) => setTopicId(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {TET1_SYLLABUS.map((subj) => (
                      <optgroup key={subj.id} label={subj.nameGu}>
                        {subj.topics.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.title}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              )}

              {mode === 'complete' && (
                <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                  આ મેગા બુકલેટમાં તમામ 5 વિષયો અને 25 GCERT ટોપિક્સના કુલ 325 પ્રમાણિત MCQ સામેલ છે.
                </p>
              )}
            </div>

            {/* PDF Customization Options */}
            <fieldset className="mt-6 border-t border-slate-100 pt-5">
              <legend className="text-base font-bold text-slate-900">
                2. PDF માં શું સામેલ કરવું?
              </legend>

              <div className="mt-3 space-y-3 text-sm text-slate-800">
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={includeAnswerKey}
                    onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span>જવાબવહી (Answer Key) ઉમેરો</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={includeExplanations}
                    disabled={!includeAnswerKey}
                    onChange={(e) => setIncludeExplanations(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 disabled:opacity-40"
                  />
                  <span className={!includeAnswerKey ? 'text-slate-400' : ''}>
                    દરેક પ્રશ્નની વિગતવાર ગુજરાતી સમજૂતી (Explanations)
                  </span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={includeOmrSheet}
                    onChange={(e) => setIncludeOmrSheet(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span>પ્રેક્ટિસ માટે ખાલી OMR જવાબપત્રક ઉમેરો</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={includeTextbookRefs}
                    onChange={(e) => setIncludeTextbookRefs(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span>GCERT પાઠ્યપુસ્તક સ્રોત દર્શાવો</span>
                </label>
              </div>
            </fieldset>

            {/* Download & Print Buttons */}
            <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleDownloadPdf}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-wait disabled:opacity-70"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ગુજરાતી A4 PDF તૈયાર થઈ રહી છે...
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    PDF ડાઉનલોડ કરો ({pdfConfig.questions.length} MCQ)
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleNativePrint}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                સીધું A4 પ્રિન્ટ કરો / Save as PDF
              </button>

              {downloadFeedback && (
                <p
                  role="status"
                  className="mt-2 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <span>{downloadFeedback}</span>
                </p>
              )}

              {downloadError && (
                <p
                  role="alert"
                  className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-900"
                >
                  {downloadError}
                </p>
              )}
            </div>
          </section>

          {/* Right Zone: Live A4 Question Paper Preview */}
          <section aria-label="A4 પ્રશ્નપત્ર પૂર્વાવલોકન" className="lg:col-span-7">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                લાઇવ A4 પ્રશ્નપત્ર પૂર્વાવલોકન (પ્રથમ {previewQuestions.length} પ્રશ્નો)
              </span>
              <span className="font-mono tabular-nums">
                કુલ {pdfConfig.questions.length} પ્રશ્નો · {pdfConfig.paperCode}
              </span>
            </div>

            <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-xs sm:p-8">
              {/* Exam Paper Header Preview */}
              <div className="border-2 border-slate-900 p-4 text-center">
                <p className="text-xs font-semibold text-blue-800">
                  ગુજરાત TET-1 (ધોરણ 1 થી 5) — SEB સિલેબસ અને GCERT પાઠ્યપુસ્તક આધારિત કસોટી
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                  {pdfConfig.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600">{pdfConfig.subtitle}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-xs font-semibold text-slate-800 tabular-nums">
                  <span>કુલ પ્રશ્નો: {pdfConfig.questions.length}</span>
                  <span>કુલ ગુણ: {pdfConfig.questions.length} · સમય: {pdfConfig.durationMinutes} મિનિટ</span>
                  <span className="font-mono">{pdfConfig.paperCode}</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap justify-between gap-2 border-b border-slate-900 pb-2.5 text-xs text-slate-600">
                <span>ઉમેદવારનું નામ: ________________________</span>
                <span>તારીખ: ____________</span>
                <span>ગુણ: ____ / {pdfConfig.questions.length}</span>
              </div>

              {/* Sample Questions */}
              <ol className="mt-5 divide-y divide-slate-100">
                {previewQuestions.map((q, idx) => (
                  <li key={q.id} className="py-3.5">
                    <p className="text-sm font-semibold text-slate-900">
                      <span className="mr-1.5 font-mono">{idx + 1}.</span>
                      {q.question}
                    </p>
                    {includeTextbookRefs && (
                      <p className="mt-0.5 text-[11px] text-slate-500">સ્રોત: {q.textbookRef}</p>
                    )}
                    <div className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1 text-xs text-slate-800 sm:grid-cols-2">
                      {q.options.map((opt, oi) => (
                        <p key={oi}>
                          <span className="mr-1 font-mono font-semibold">{OPTION_LABELS_GU[oi]} </span>
                          {opt}
                        </p>
                      ))}
                    </div>
                  </li>
                ))}
              </ol>

              {pdfConfig.questions.length > previewQuestions.length && (
                <p className="mt-3 border-t border-slate-200 pt-3 text-center text-xs text-slate-500">
                  … ઉપરાંત વધુ {pdfConfig.questions.length - previewQuestions.length} પ્રશ્નો ડાઉનલોડ કરેલી PDF માં સામેલ છે.
                </p>
              )}

              {/* Included Sections Summary */}
              <div className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-600">
                સામેલ વિભાગો: પ્રશ્નપત્ર ({pdfConfig.questions.length} MCQ)
                {includeOmrSheet ? ' · OMR જવાબપત્રક' : ''}
                {includeAnswerKey ? ' · જવાબવહી (Answer Key)' : ''}
                {includeAnswerKey && includeExplanations ? ' · ગુજરાતી સમજૂતી' : ''}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Dedicated Full A4 Native Print Document (visible only during window.print()) */}
      <div className="print-only hidden bg-white text-slate-900">
        <div className="border-2 border-slate-900 p-4 text-center">
          <p className="text-xs font-semibold">
            ગુજરાત TET-1 (ધોરણ 1 થી 5) — SEB સિલેબસ અને GCERT પાઠ્યપુસ્તક આધારિત કસોટી
          </p>
          <h1 className="mt-1 text-xl font-bold">{pdfConfig.title}</h1>
          <p className="mt-1 text-xs">{pdfConfig.subtitle}</p>
          <div className="mt-2 flex justify-between border-t border-slate-300 pt-2 text-xs font-semibold">
            <span>કુલ પ્રશ્નો: {pdfConfig.questions.length}</span>
            <span>કુલ ગુણ: {pdfConfig.questions.length} | સમય: {pdfConfig.durationMinutes} મિનિટ</span>
            <span>કોડ: {pdfConfig.paperCode}</span>
          </div>
        </div>

        <ol className="mt-4 space-y-3">
          {pdfConfig.questions.map((q, idx) => (
            <li key={q.id} className="print-break-inside-avoid border-b border-slate-200 pb-2.5">
              <p className="text-sm font-semibold">
                {idx + 1}. {q.question}
              </p>
              {includeTextbookRefs && (
                <p className="text-[11px] text-slate-600">સ્રોત: {q.textbookRef}</p>
              )}
              <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                {q.options.map((opt, oi) => (
                  <p key={oi}>
                    {OPTION_LABELS_GU[oi]} {opt}
                  </p>
                ))}
              </div>
            </li>
          ))}
        </ol>

        {includeAnswerKey && (
          <div className="print-page-break pt-4">
            <h2 className="border-b-2 border-slate-900 pb-2 text-center text-lg font-bold">
              જવાબવહી (Answer Key) — {pdfConfig.title}
            </h2>
            <div className="mt-4 grid grid-cols-5 gap-2 text-xs">
              {pdfConfig.questions.map((q, idx) => (
                <div key={q.id} className="border border-slate-200 px-2 py-1 font-mono">
                  {idx + 1}. <strong>{OPTION_LABELS_GU[q.correctIndex]}</strong>
                </div>
              ))}
            </div>

            {includeExplanations && (
              <div className="mt-6 space-y-2 text-xs">
                <h3 className="font-bold">વિગતવાર સમજૂતી</h3>
                {pdfConfig.questions.map((q, idx) => (
                  <p key={q.id} className="print-break-inside-avoid">
                    <strong>
                      {idx + 1}. {OPTION_LABELS_GU[q.correctIndex]}:
                    </strong>{' '}
                    {q.explanation}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

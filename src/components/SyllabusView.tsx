import { ArrowRight, BookOpen, FileDown } from 'lucide-react';
import type { SubjectId, TestAttempt } from '../types/tet';
import { TET1_SYLLABUS } from '../data/syllabus';
import { ALL_QUESTIONS, WEEKLY_TESTS } from '../data/questions/index';
import { getSubjectQuestionCounts, getTopicQuestionCounts } from '../utils/examEngine';

interface SyllabusViewProps {
  attempts: TestAttempt[];
  practicedCount: number;
  onOpenTopicBank: (subjectId: SubjectId, topicId?: string) => void;
  onOpenWeeklyTests: () => void;
  onOpenPdfForSubject: (subjectId: SubjectId, topicId?: string) => void;
  onOpenPdfStudio: () => void;
}

export function SyllabusView({
  attempts,
  practicedCount,
  onOpenTopicBank,
  onOpenWeeklyTests,
  onOpenPdfForSubject,
  onOpenPdfStudio,
}: SyllabusViewProps) {
  const subjectCounts = getSubjectQuestionCounts(ALL_QUESTIONS);
  const topicCounts = getTopicQuestionCounts(ALL_QUESTIONS);
  const weeklyCount = WEEKLY_TESTS.filter((t) => !t.isFullMock).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Editorial Hero Section */}
      <section className="grid grid-cols-1 gap-8 border-b border-slate-200 pb-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8">
          <p className="text-sm font-medium text-blue-700">
            રાજ્ય પરીક્ષા બોર્ડ (SEB) ગાંધીનગર · ધોરણ 1 થી 5 · GCERT પાઠ્યપુસ્તક આધારિત
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem]">
            ગુજરાત TET-1 સંપૂર્ણ અભ્યાસક્રમ, 325+ ટોપિક મુજબ MCQ અને અઠવાડિક ટેસ્ટ PDF
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            GCERT ધોરણ 1 થી 5 ના ગુજરાતી (કલરવ થી કેકારવ), ગણિત-ગમ્મત, આસપાસ, અંગ્રેજી અને D.El.Ed. બાળમનોવિજ્ઞાનના દરેક ટોપિક પ્રમાણે તૈયાર કરેલ પ્રશ્નબેંક, ટાઇમર સાથેની 10 અઠવાડિક કસોટીઓ અને પ્રિન્ટ-રેડી A4 PDF જવાબવહી તથા OMR શીટ સાથે.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenWeeklyTests}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              અઠવાડિક ટેસ્ટ આપો
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenPdfStudio}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              A4 PDF ડાઉનલોડ કરો
            </button>
          </div>
        </div>

        {/* SEB Exam Blueprint Summary Card */}
        <aside className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
          <h2 className="text-base font-semibold text-slate-900">SEB TET-1 પરીક્ષા માળખું</h2>
          <p className="mt-1 text-xs text-slate-500">
            કુલ 150 MCQ · 150 ગુણ · 90 મિનિટ · નેગેટિવ માર્કિંગ નથી
          </p>
          <dl className="mt-4 divide-y divide-slate-100 text-sm">
            {TET1_SYLLABUS.map((subj) => (
              <div key={subj.id} className="flex items-center justify-between py-2">
                <dt className="text-slate-700">{subj.nameGu.split(' (')[0]}</dt>
                <dd className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                  {subj.examMarks} ગુણ
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-slate-500">
            પાસ થવા માટે લાયકાત: જનરલ 60% (90 ગુણ) · અનામત 55% (82 ગુણ)
          </p>
        </aside>
      </section>

      {/* Full-width 4-column Key Metrics Strip */}
      <section aria-label="અભ્યાસ સામગ્રીનો સારાંશ" className="grid grid-cols-2 gap-4 py-8 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">કુલ પ્રમાણિત MCQ</p>
          <p className="mt-1 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {ALL_QUESTIONS.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">5 વિષયો · 25 GCERT ટોપિક્સ</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">અઠવાડિક કસોટીઓ</p>
          <p className="mt-1 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {weeklyCount} + 2
          </p>
          <p className="mt-1 text-xs text-slate-600">10 અઠવાડિક + 2 સંપૂર્ણ 150-ગુણ મોક</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">તમારી MCQ પ્રેક્ટિસ</p>
          <p className="mt-1 font-mono text-3xl font-semibold text-blue-700 tabular-nums">
            {practicedCount} / {ALL_QUESTIONS.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">પ્રશ્નબેંકમાં ઉકેલેલા પ્રશ્નો</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">પૂર્ણ કરેલ ટેસ્ટ</p>
          <p className="mt-1 font-mono text-3xl font-semibold text-emerald-700 tabular-nums">
            {attempts.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {attempts.length > 0
              ? `છેલ્લો સ્કોર: ${attempts[0].percentage}%`
              : 'હજુ સુધી કોઈ ટેસ્ટ આપ્યો નથી'}
          </p>
        </div>
      </section>

      {/* Detailed Topic-Wise Syllabus Explorer */}
      <section aria-labelledby="syllabus-heading" className="pt-2">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 id="syllabus-heading" className="text-2xl font-bold text-slate-900">
              વિષય અને ટોપિક મુજબ GCERT અભ્યાસક્રમ
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              કોઈપણ ટોપિક પર ક્લિક કરીને સીધી MCQ પ્રેક્ટિસ શરૂ કરો અથવા તેની A4 PDF તૈયાર કરો.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-6">
          {TET1_SYLLABUS.map((subject, idx) => (
            <article
              key={subject.id}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 md:flex-row md:items-start">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {subject.code} · પરીક્ષા ભારાંક: {subject.examMarks} ગુણ · કુલ{' '}
                    <span className="font-mono tabular-nums">{subjectCounts[subject.id]}</span> MCQ
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">
                    0{idx + 1}. {subject.nameGu}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{subject.description}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">પાઠ્યપુસ્તક આધાર:</span>{' '}
                    {subject.textbooks}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenTopicBank(subject.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    તમામ {subjectCounts[subject.id]} MCQ
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPdfForSubject(subject.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    વિષય PDF
                  </button>
                </div>
              </div>

              {/* Clean divided topic list — no cards inside cards */}
              <ul className="divide-y divide-slate-100 pt-2">
                {subject.topics.map((topic, tIdx) => {
                  const count = topicCounts[topic.id] || 0;
                  return (
                    <li
                      key={topic.id}
                      className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900">
                          {tIdx + 1}. {topic.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {topic.subtitle} · {topic.textbookSource} · {topic.weightageNote}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                          {count} MCQ
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenTopicBank(subject.id, topic.id)}
                          aria-label={`${topic.title} પ્રેક્ટિસ કરો`}
                          className="cursor-pointer whitespace-nowrap rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100"
                        >
                          પ્રેક્ટિસ કરો
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPdfForSubject(subject.id, topic.id)}
                          aria-label={`${topic.title} ની PDF ડાઉનલોડ કરો`}
                          className="cursor-pointer whitespace-nowrap text-xs font-medium text-slate-600 underline-offset-4 hover:text-blue-700 hover:underline"
                        >
                          PDF
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

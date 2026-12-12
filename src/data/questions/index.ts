import type { McqQuestion, WeeklyTest } from '../../types/tet';
import { CDP_QUESTIONS } from './cdp';
import { GUJARATI_QUESTIONS } from './gujarati';
import { ENGLISH_QUESTIONS } from './english';
import { MATHS_QUESTIONS } from './maths';
import { EVS_QUESTIONS } from './evs';

export const ALL_QUESTIONS: McqQuestion[] = [
  ...CDP_QUESTIONS,
  ...GUJARATI_QUESTIONS,
  ...ENGLISH_QUESTIONS,
  ...MATHS_QUESTIONS,
  ...EVS_QUESTIONS,
];

export const QUESTION_MAP: Record<string, McqQuestion> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

const SUBJECT_POOLS: McqQuestion[][] = [
  CDP_QUESTIONS,
  GUJARATI_QUESTIONS,
  ENGLISH_QUESTIONS,
  MATHS_QUESTIONS,
  EVS_QUESTIONS,
];

function sliceAcrossSubjects(startIndex: number, countPerSubject: number): string[] {
  return SUBJECT_POOLS.flatMap((pool) =>
    pool.slice(startIndex, startIndex + countPerSubject).map((q) => q.id)
  );
}

const WEEKLY_META: Array<{
  week: number;
  title: string;
  subtitle: string;
  focus: string;
  start: number;
  perSubject: number;
  minutes: number;
}> = [
  {
    week: 1,
    title: 'અઠવાડિક ટેસ્ટ 01',
    subtitle: 'પાયાનો અભ્યાસક્રમ — ભાગ 1',
    focus: 'બાળવિકાસના સિદ્ધાંતો · GCERT પાઠ્યપુસ્તક · Parts of Speech · સંખ્યા જ્ઞાન · આસપાસ ધો. 5',
    start: 0,
    perSubject: 7,
    minutes: 35,
  },
  {
    week: 2,
    title: 'અઠવાડિક ટેસ્ટ 02',
    subtitle: 'પાયાનો અભ્યાસક્રમ — ભાગ 2',
    focus: 'વિકાસ અવસ્થાઓ · સાહિત્ય સર્જકો · Prepositions · લ.સા.અ.-ગુ.સા.અ. · આસપાસ પ્રયોગો',
    start: 7,
    perSubject: 7,
    minutes: 35,
  },
  {
    week: 3,
    title: 'અઠવાડિક ટેસ્ટ 03',
    subtitle: 'અધ્યયન અને વ્યાકરણ — ભાગ 1',
    focus: 'પિયાજે-વાયગોત્સ્કી · સંજ્ઞા-વિભક્તિ · Tenses & Voice · અપૂર્ણાંક-ટકાવારી · ગુજરાત ભૂગોળ',
    start: 14,
    perSubject: 7,
    minutes: 35,
  },
  {
    week: 4,
    title: 'અઠવાડિક ટેસ્ટ 04',
    subtitle: 'અધ્યયન અને વ્યાકરણ — ભાગ 2',
    focus: 'કોહલબર્ગ-બાંદુરા · કાળ અને પ્રયોગ · Indirect Speech · નફો-ખોટ-વ્યાજ · ગુજરાત વારસો',
    start: 21,
    perSubject: 7,
    minutes: 35,
  },
  {
    week: 5,
    title: 'અઠવાડિક ટેસ્ટ 05',
    subtitle: 'બુદ્ધિ, સંધિ-સમાસ અને ભૂમિતિ',
    focus: 'IQ અને બહુવિધ બુદ્ધિ · સંધિ અને સમાસ · Articles & Plural · ખૂણા-પરિમિતિ · બંધારણ પરિચય',
    start: 28,
    perSubject: 7,
    minutes: 35,
  },
  {
    week: 6,
    title: 'અઠવાડિક ટેસ્ટ 06',
    subtitle: 'પ્રેરણા, અલંકાર અને પંચાયતી રાજ',
    focus: 'સાંવેગિક બુદ્ધિ · અલંકાર-જોડણી · Degrees & Tags · સમઘન-ક્ષેત્રફળ · પંચાયતી રાજ અને ઇતિહાસ',
    start: 35,
    perSubject: 6,
    minutes: 30,
  },
  {
    week: 7,
    title: 'અઠવાડિક ટેસ્ટ 07',
    subtitle: 'RTE-2009, શબ્દભંડોળ અને માપન',
    focus: 'RTE-2009 & NCF-2005 · સમાનાર્થી-વિરુદ્ધાર્થી · Synonyms-Antonyms · માપન એકમો · અવકાશ અને ભૂકંપ',
    start: 41,
    perSubject: 6,
    minutes: 30,
  },
  {
    week: 8,
    title: 'અઠવાડિક ટેસ્ટ 08',
    subtitle: 'NEP-2020, રૂઢિપ્રયોગ અને વિજ્ઞાન',
    focus: 'NEP-2020 & સમાવેશી શિક્ષણ · રૂઢિપ્રયોગ-કહેવતો · Idioms & Spelling · સમય-ઝડપ-પેટર્ન · પર્યાવરણ સંરક્ષણ',
    start: 47,
    perSubject: 6,
    minutes: 30,
  },
  {
    week: 9,
    title: 'અઠવાડિક ટેસ્ટ 09',
    subtitle: 'અધ્યાપન પદ્ધતિઓ — ભાગ 1',
    focus: 'પ્રજ્ઞા અને CCE · LSRW ભાષા શિક્ષણ · Phonetics & Methods · વેન હિલે અને TLM · EVS થીમ્સ અને પ્રવૃત્તિ',
    start: 53,
    perSubject: 6,
    minutes: 30,
  },
  {
    week: 10,
    title: 'અઠવાડિક ટેસ્ટ 10',
    subtitle: 'સંપૂર્ણ શિક્ષણશાસ્ત્ર અને પુનરાવર્તન',
    focus: 'નિદાન-ઉપચાર · બહુભાષિકતા · CLT અને TPR · ગણિત સમસ્યા ઉકેલ · હર્બેરિયમ અને નકશા વાંચન',
    start: 59,
    perSubject: 6,
    minutes: 30,
  },
];

export const WEEKLY_TESTS: WeeklyTest[] = [
  ...WEEKLY_META.map((item) => ({
    id: `weekly-${String(item.week).padStart(2, '0')}`,
    weekNumber: item.week,
    title: item.title,
    subtitle: item.subtitle,
    syllabusFocus: item.focus,
    durationMinutes: item.minutes,
    questionIds: sliceAcrossSubjects(item.start, item.perSubject),
  })),
  {
    id: 'full-mock-01',
    weekNumber: 11,
    title: 'સંપૂર્ણ મોક ટેસ્ટ 01 (SEB પેટર્ન)',
    subtitle: '150 પ્રશ્નો · 150 ગુણ · 90 મિનિટ',
    syllabusFocus: 'તમામ 5 વિષયોના 30-30 પ્રશ્નો — સંપૂર્ણ ગુજરાત TET-1 પરીક્ષા માળખા મુજબ',
    durationMinutes: 90,
    questionIds: sliceAcrossSubjects(0, 30),
    isFullMock: true,
  },
  {
    id: 'full-mock-02',
    weekNumber: 12,
    title: 'સંપૂર્ણ મોક ટેસ્ટ 02 (SEB પેટર્ન)',
    subtitle: '150 પ્રશ્નો · 150 ગુણ · 90 મિનિટ',
    syllabusFocus: 'તમામ 5 વિષયોના અદ્યતન 30-30 પ્રશ્નો — વ્યાકરણ, ગણિત અને શિક્ષણશાસ્ત્ર કેન્દ્રિત',
    durationMinutes: 90,
    questionIds: sliceAcrossSubjects(30, 30),
    isFullMock: true,
  },
];

import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_QUESTIONS, QUESTION_MAP, WEEKLY_TESTS } from '../data/questions/index';
import { ALL_TOPICS, TET1_SYLLABUS } from '../data/syllabus';
import {
  evaluateTestAttempt,
  filterQuestions,
  formatDuration,
  getSubjectQuestionCounts,
  getTopicQuestionCounts,
} from './examEngine';

test('Question bank contains strictly more than 300 unique authentic TET-1 MCQs', () => {
  assert.ok(ALL_QUESTIONS.length > 300, `Expected >300 questions, got ${ALL_QUESTIONS.length}`);
  assert.equal(ALL_QUESTIONS.length, 325);

  const ids = new Set(ALL_QUESTIONS.map((q) => q.id));
  assert.equal(ids.size, ALL_QUESTIONS.length, 'Every MCQ must have a unique ID');

  const validSubjectIds = new Set(TET1_SYLLABUS.map((s) => s.id));
  const validTopicIds = new Set(ALL_TOPICS.map((t) => t.id));

  for (const q of ALL_QUESTIONS) {
    assert.ok(validSubjectIds.has(q.subjectId), `Invalid subjectId on ${q.id}`);
    assert.ok(validTopicIds.has(q.topicId), `Invalid topicId on ${q.id}`);
    assert.ok(q.question.trim().length > 8, `Question too short on ${q.id}`);
    assert.equal(q.options.length, 4, `Expected 4 options on ${q.id}`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3, `Invalid correctIndex on ${q.id}`);
    assert.ok(q.explanation.trim().length > 5, `Explanation missing on ${q.id}`);
    assert.ok(q.textbookRef.trim().length > 3, `Textbook ref missing on ${q.id}`);
  }
});

test('Every syllabus subject has 65 MCQs and every topic has 13 MCQs', () => {
  const subjectCounts = getSubjectQuestionCounts(ALL_QUESTIONS);
  for (const subject of TET1_SYLLABUS) {
    assert.equal(subjectCounts[subject.id], 65, `Subject ${subject.id} should have 65 MCQs`);
  }

  const topicCounts = getTopicQuestionCounts(ALL_QUESTIONS);
  assert.equal(ALL_TOPICS.length, 25);
  for (const topic of ALL_TOPICS) {
    assert.equal(topicCounts[topic.id], 13, `Topic ${topic.id} should have 13 MCQs`);
  }
});

test('10 Weekly Tests cover all 325 MCQs without overlap and 2 full mocks have 150 MCQs each', () => {
  const regularWeekly = WEEKLY_TESTS.filter((t) => !t.isFullMock);
  const fullMocks = WEEKLY_TESTS.filter((t) => t.isFullMock);

  assert.equal(regularWeekly.length, 10);
  assert.equal(fullMocks.length, 2);

  const coveredIds = new Set<string>();
  for (const wt of regularWeekly) {
    assert.ok(wt.questionIds.length >= 30, `Weekly test ${wt.id} should have >=30 MCQs`);
    for (const qId of wt.questionIds) {
      assert.ok(QUESTION_MAP[qId], `Question ${qId} must exist`);
      assert.ok(!coveredIds.has(qId), `Question ${qId} duplicated across weekly tests`);
      coveredIds.add(qId);
    }
  }
  assert.equal(coveredIds.size, 325, 'All 325 MCQs must be covered across Weekly Tests 1-10');

  for (const mock of fullMocks) {
    assert.equal(mock.questionIds.length, 150, `Full mock ${mock.id} must have 150 MCQs`);
    assert.equal(new Set(mock.questionIds).size, 150, `Full mock ${mock.id} must have unique MCQs`);
  }
});

test('filterQuestions accurately filters by subject, topic, difficulty, bookmarks, and search', () => {
  const gujOnly = filterQuestions(ALL_QUESTIONS, { subjectId: 'gujarati' });
  assert.equal(gujOnly.length, 65);

  const topicOnly = filterQuestions(ALL_QUESTIONS, { topicId: 'math-geometry' });
  assert.equal(topicOnly.length, 13);

  const searchResult = filterQuestions(ALL_QUESTIONS, { searchQuery: 'કલરવ' });
  assert.ok(searchResult.length >= 1);
  assert.ok(searchResult.some((q) => q.id === 'guj-001'));

  const bookmarked = filterQuestions(ALL_QUESTIONS, {
    onlyBookmarked: true,
    bookmarkedIds: ['cdp-001', 'evs-001'],
  });
  assert.equal(bookmarked.length, 2);
});

test('evaluateTestAttempt scores correctly and applies SEB TET-1 cutoffs', () => {
  const test1 = WEEKLY_TESTS[0]; // 35 questions
  const answers: Record<string, number> = {};

  // Answer first 21 correctly (21/35 = 60.0%), next 5 wrongly, rest unanswered
  test1.questionIds.forEach((id, idx) => {
    const q = QUESTION_MAP[id];
    if (idx < 21) {
      answers[id] = q.correctIndex;
    } else if (idx < 26) {
      answers[id] = (q.correctIndex + 1) % 4;
    }
  });

  const result = evaluateTestAttempt({
    test: test1,
    answers,
    timeTakenSeconds: 725,
  });

  assert.equal(result.totalQuestions, 35);
  assert.equal(result.attempted, 26);
  assert.equal(result.correct, 21);
  assert.equal(result.wrong, 5);
  assert.equal(result.unanswered, 9);
  assert.equal(result.percentage, 60);
  assert.equal(result.qualifiedGeneral, true);
  assert.equal(result.qualifiedReserved, true);
  assert.equal(result.subjectBreakdown.length, 5);
  assert.equal(formatDuration(result.timeTakenSeconds), '12:05');
});

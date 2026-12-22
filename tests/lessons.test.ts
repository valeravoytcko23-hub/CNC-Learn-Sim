import test from 'node:test'
import assert from 'node:assert/strict'
import { LESSONS } from '../src/next/lessons.ts'

test('academy has a complete, uniquely identified learning route', () => {
  assert.ok(LESSONS.length >= 6)
  const ids = LESSONS.map(lesson => lesson.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const lesson of LESSONS) {
    assert.ok(lesson.title.trim().length > 0)
    assert.ok(lesson.subtitle.trim().length > 0)
    assert.ok(lesson.points.length >= 2)
    assert.ok(lesson.quiz.length >= 2)
  }
})

test('every quiz has valid options and an explainable answer', () => {
  for (const lesson of LESSONS) {
    for (const question of lesson.quiz) {
      assert.ok(question.q.trim().length > 0)
      assert.ok(question.options.length >= 2)
      assert.ok(Number.isInteger(question.answer))
      assert.ok(question.answer >= 0 && question.answer < question.options.length)
      assert.ok(question.why.trim().length > 0)
    }
  }
})

test('starter academy stays conceptual and non-operational', () => {
  const material = LESSONS.flatMap(lesson => [
    ...lesson.points,
    ...lesson.quiz.map(question => question.q + ' ' + question.options.join(' ') + ' ' + question.why),
  ]).join(' ').toLowerCase()

  const prohibitedPatterns = [
    /готов(?:ый|ую|ые)\s+(?:управляющ|g.?code)/,
    /режимы?\s+резания/,
    /скорость\s+шпинделя/,
    /подач[аи]\s+(?:на\s+)?оборот/,
    /экспорт\s+(?:программы|g.?code)/,
    /запуск\s+(?:программы|станка)/,
  ]
  for (const pattern of prohibitedPatterns) assert.doesNotMatch(material, pattern)
})

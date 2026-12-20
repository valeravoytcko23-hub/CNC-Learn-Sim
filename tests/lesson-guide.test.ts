import test from 'node:test'
import assert from 'node:assert/strict'
import { LEARNING_ROUTE } from '../src/learning/catalog.ts'
import { getLessonGuide } from '../src/components/LessonGuide.tsx'

test('every academy route lesson has a complete detailed guide', () => {
  for (const lesson of LEARNING_ROUTE) {
    const guide = getLessonGuide(lesson.id)
    assert.ok(guide, `Missing guide for ${lesson.id}`)
    assert.ok(guide.goal.length > 40, `Learning goal is too short for ${lesson.id}`)
    assert.ok(guide.sections.length >= 3, `Expected at least three sections for ${lesson.id}`)
    assert.ok(guide.sections.every(section => section.paragraphs.length >= 2), `Section content is incomplete for ${lesson.id}`)
    assert.ok(guide.terms.length >= 3, `Expected key terms for ${lesson.id}`)
    assert.ok(guide.pitfalls.length >= 3, `Expected common misconceptions for ${lesson.id}`)
    assert.ok(guide.takeaway.length > 30, `Missing lesson takeaway for ${lesson.id}`)
    assert.ok(guide.reflection.length > 30, `Missing reflection prompt for ${lesson.id}`)
  }
})

test('unknown lesson IDs do not crash guide lookup', () => {
  assert.equal(getLessonGuide('unknown-lesson'), undefined)
})

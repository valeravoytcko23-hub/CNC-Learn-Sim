import test from 'node:test'
import assert from 'node:assert/strict'
import { COURSES, LEARNING_ROUTE } from '../src/learning/catalog.ts'

test('learning route references only declared courses', () => {
  const courseTitles = new Set(COURSES.map(course => course.title))
  assert.ok(LEARNING_ROUTE.every(item => courseTitles.has(item.course)))
})

test('learning route lesson IDs are unique and match the intended two-lesson course structure', () => {
  const ids = LEARNING_ROUTE.map(item => item.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const course of COURSES) {
    assert.equal(LEARNING_ROUTE.filter(item => item.course === course.title).length, 2, course.title)
  }
})

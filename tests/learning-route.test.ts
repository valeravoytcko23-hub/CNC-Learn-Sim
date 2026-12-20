import test from 'node:test'
import assert from 'node:assert/strict'
import { getNextLearningStep } from '../src/learning/route.ts'

const route = [
  { id: 'setup-1', title: 'Роль наладчика', course: 'База', icon: 'A' },
  { id: 'setup-2', title: 'Документация', course: 'База', icon: 'A' },
  { id: 'turn-1', title: 'Оси', course: 'Токарная обработка', icon: 'B' },
  { id: 'turn-2', title: 'Инструмент', course: 'Токарная обработка', icon: 'B' },
]

test('starts with the first lesson', () => {
  assert.equal(getNextLearningStep(route, [], [])?.item.id, 'setup-1')
  assert.equal(getNextLearningStep(route, [], [])?.type, 'lesson')
})

test('finishes remaining lesson before module checkpoint', () => {
  const step = getNextLearningStep(route, ['setup-1'], [])
  assert.equal(step?.item.id, 'setup-2')
  assert.equal(step?.type, 'lesson')
})

test('requires module checkpoint before advancing to next module', () => {
  const step = getNextLearningStep(route, ['setup-1', 'setup-2'], [])
  assert.equal(step?.item.id, 'setup-1')
  assert.equal(step?.type, 'checkpoint')
})

test('advances only after module checkpoint is passed', () => {
  const step = getNextLearningStep(route, ['setup-1', 'setup-2'], ['setup'])
  assert.equal(step?.item.id, 'turn-1')
  assert.equal(step?.type, 'lesson')
})

test('returns null when all lessons and checkpoints are complete', () => {
  assert.equal(getNextLearningStep(route, ['setup-1', 'setup-2', 'turn-1', 'turn-2'], ['setup', 'turn']), null)
})

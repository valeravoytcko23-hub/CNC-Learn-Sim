import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createStudyProject,
  getStudyCursorPosition,
  parseStudyProjects,
  STUDY_STARTER,
  validateStudyDocument,
} from '../src/learning/studyWorkspace.ts'

test('loads a safe starter when stored JSON is invalid or empty', () => {
  assert.equal(parseStudyProjects('{broken', 10)[0].source, STUDY_STARTER)
  assert.equal(parseStudyProjects('[]', 10)[0].updatedAt, 10)
})

test('filters malformed, oversized and duplicate projects', () => {
  const raw = JSON.stringify([
    { id: 'one', name: 'Valid', source: STUDY_STARTER, updatedAt: 1 },
    { id: 'one', name: 'Duplicate', source: STUDY_STARTER, updatedAt: 2 },
    { id: 'bad id', name: 'Invalid id', source: '', updatedAt: 3 },
    { id: 'large', name: 'Large', source: 'x'.repeat(12001), updatedAt: 4 },
  ])
  const projects = parseStudyProjects(raw)
  assert.equal(projects.length, 1)
  assert.equal(projects[0].name, 'Valid')
})

test('creates unique project ids and respects project limit', () => {
  const first = createStudyProject([], 123)
  assert.ok(first)
  const second = createStudyProject([first], 123)
  assert.ok(second)
  assert.notEqual(first.id, second.id)
  assert.equal(createStudyProject(Array.from({ length: 30 }, (_, i) => ({ ...first, id: String(i) })), 1), null)
})

test('validates allowed educational markers and rejects unknown executable-looking lines', () => {
  assert.deepEqual(validateStudyDocument(STUDY_STARTER), [])
  assert.ok(validateStudyDocument('G01 X10\nPROJECT "Demo"').some(error => error.line === 1))
})

test('reports duplicate project headings and excessive document size', () => {
  const duplicate = validateStudyDocument('PROJECT "One"\nPROJECT "Two"')
  assert.ok(duplicate.some(error => /только один маркер PROJECT/.test(error.message)))
  assert.ok(validateStudyDocument('x'.repeat(12001)).some(error => /12 000/.test(error.message)))
})

test('calculates editor cursor line and column with clamped positions', () => {
  assert.deepEqual(getStudyCursorPosition('PROJECT "A"\nPURPOSE "B"', 0), { line: 1, column: 1 })
  assert.deepEqual(getStudyCursorPosition('PROJECT "A"\nPURPOSE "B"', 12), { line: 2, column: 1 })
  assert.deepEqual(getStudyCursorPosition('abc\ndef', 99), { line: 2, column: 4 })
  assert.deepEqual(getStudyCursorPosition('abc', -5), { line: 1, column: 1 })
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { parseGCode } from '../src/cnc/gcode.ts'

test('parses absolute metric rapid and linear moves', () => {
  const result = parseGCode('G21 G90\nG00 X10 Z5\nG01 X8 Z-2 F120')
  assert.deepEqual(result.errors, [])
  assert.equal(result.steps.length, 3)
  assert.deepEqual(
    { x: result.steps[2].state.x, z: result.steps[2].state.z, feed: result.steps[2].state.feed },
    { x: 8, z: -2, feed: 120 },
  )
  assert.equal(result.steps[2].state.motion, 'G01')
})

test('applies incremental coordinates', () => {
  const result = parseGCode('G91\nG01 X2 Z-1\nX3 Z2')
  assert.deepEqual(result.errors, [])
  assert.deepEqual(
    result.steps.slice(1).map(step => [step.state.x, step.state.z]),
    [[2, -1], [5, 1]],
  )
})

test('converts inch coordinates and feed to millimetres', () => {
  const result = parseGCode('G20 G90\nG01 X1 Z-0.5 F2')
  assert.deepEqual(result.errors, [])
  assert.equal(result.steps[1].state.x, 25.4)
  assert.equal(result.steps[1].state.z, -12.7)
  assert.equal(result.steps[1].state.feed, 50.8)
})

test('ignores parenthesized and semicolon comments', () => {
  const result = parseGCode('G21 (metric units)\nG01 X4 Z2 ; finish pass')
  assert.deepEqual(result.errors, [])
  assert.equal(result.steps.length, 2)
  assert.equal(result.steps[1].state.x, 4)
})

test('reports duplicate parameters without adding a step', () => {
  const result = parseGCode('G01 X2 X3')
  assert.equal(result.steps.length, 0)
  assert.match(result.errors[0], /повторяющиеся параметры/)
})

test('rejects negative X and unsupported motion codes', () => {
  const negative = parseGCode('G01 X-1')
  assert.equal(negative.steps.length, 0)
  assert.match(negative.errors[0], /X не может быть отрицательным/)

  const unsupported = parseGCode('G02 X2 Z1')
  assert.equal(unsupported.steps.length, 0)
  assert.match(unsupported.errors[0], /G2 не поддерживается/)
})

test('rejects unclosed comments and non-positive feed', () => {
  const comment = parseGCode('G01 X2 (unfinished')
  assert.match(comment.errors[0], /незакрытый комментарий/)

  const feed = parseGCode('G01 X2 F0')
  assert.match(feed.errors[0], /подача должна быть больше нуля/)
})

test('stops reading commands after M30', () => {
  const result = parseGCode('G01 X2\nM30\nG01 X4')
  assert.equal(result.steps.length, 2)
  assert.equal(result.steps[1].note, 'Конец программы')
  assert.match(result.errors[0], /после конца программы M30/)
})

test('applies modal units and distance mode before coordinates regardless of word order', () => {
  const result = parseGCode('X1 F2 G20 G91\nX1 F2')
  assert.deepEqual(result.errors, [])
  assert.equal(result.steps[0].state.x, 25.4)
  assert.equal(result.steps[0].state.feed, 50.8)
  assert.equal(result.steps[1].state.x, 50.8)
  assert.equal(result.steps[1].state.feed, 50.8)
})


test('ignores standalone N/O labels and validates their values', () => {
  const result = parseGCode('O1000\nN10\nN20 G01 X2 Z1\nN30')
  assert.deepEqual(result.errors, [])
  assert.equal(result.steps.length, 1)
  assert.equal(result.steps[0].line, 3)
  assert.equal(result.steps[0].state.x, 2)

  for (const label of ['N-1', 'N1.5', 'O-2', 'O3.2']) {
    const invalid = parseGCode(`G01 X1 Z1\n${label}`)
    assert.equal(invalid.steps.length, 1)
    assert.match(invalid.errors[0], /номер строки или программы/)
  }
})

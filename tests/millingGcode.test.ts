import test from 'node:test'
import assert from 'node:assert/strict'
import { parseMillingGCode } from '../src/cnc/millingGcode.ts'

test('parses three-axis absolute metric movements', () => {
  const result = parseMillingGCode('G21 G90 G17\nG00 X10 Y-5 Z8\nG01 X20 Y5 Z2 F120')
  assert.deepEqual(result.errors, [])
  assert.equal(result.steps.length, 3)
  assert.deepEqual(
    [result.steps[2].state.x, result.steps[2].state.y, result.steps[2].state.z],
    [20, 5, 2],
  )
  assert.equal(result.steps[2].state.motion, 'G01')
  assert.equal(result.steps[2].state.feed, 120)
})

test('applies incremental coordinates on all axes', () => {
  const result = parseMillingGCode('G91\nG01 X2 Y-1 Z3\nX3 Y2 Z-1')
  assert.deepEqual(result.errors, [])
  assert.deepEqual(
    result.steps.slice(1).map(step => [step.state.x, step.state.y, step.state.z]),
    [[2, -1, 3], [5, 1, 2]],
  )
})

test('converts inch coordinates and feed into millimetres', () => {
  const result = parseMillingGCode('G20 G90\nG01 X1 Y-0.5 Z0.25 F2')
  assert.deepEqual(result.errors, [])
  assert.deepEqual(
    [result.steps[1].state.x, result.steps[1].state.y, result.steps[1].state.z, result.steps[1].state.feed],
    [25.4, -12.7, 6.35, 50.8],
  )
})

test('accepts comments and rejects duplicate or conflicting words', () => {
  const comments = parseMillingGCode('G17 (XY plane)\nG01 X4 Y2 ; pass')
  assert.deepEqual(comments.errors, [])
  assert.equal(comments.steps.length, 2)

  const duplicate = parseMillingGCode('G01 X2 X3')
  assert.equal(duplicate.steps.length, 0)
  assert.match(duplicate.errors[0], /повторяющиеся параметры/)

  const conflict = parseMillingGCode('G00 G01 X2')
  assert.equal(conflict.steps.length, 0)
  assert.match(conflict.errors[0], /конфликтующие G-коды/)
})

test('reports unsupported commands, malformed comments and invalid feed', () => {
  assert.match(parseMillingGCode('G02 X2').errors[0], /G2 не поддерживается/)
  assert.match(parseMillingGCode('G01 X2 (unfinished').errors[0], /незакрытый комментарий/)
  assert.match(parseMillingGCode('G01 X2 F0').errors[0], /подача должна быть больше нуля/)
})

test('stops reading commands after M30', () => {
  const result = parseMillingGCode('G01 X2 Y1\nM30\nG01 X4 Y3')
  assert.equal(result.steps.length, 2)
  assert.equal(result.steps[1].note, 'Конец программы')
  assert.match(result.errors[0], /после конца программы M30/)
})

test('applies modal units and distance mode before coordinates regardless of word order', () => {
  const result = parseMillingGCode('X1 Y-1 Z0.5 F2 G20 G91\nX1 Y-1 Z0.5 F2')
  assert.deepEqual(result.errors, [])
  assert.deepEqual(
    [result.steps[0].state.x, result.steps[0].state.y, result.steps[0].state.z, result.steps[0].state.feed],
    [25.4, -25.4, 12.7, 50.8],
  )
  assert.deepEqual(
    [result.steps[1].state.x, result.steps[1].state.y, result.steps[1].state.z],
    [50.8, -50.8, 25.4],
  )
})


test('ignores standalone N/O labels and validates their values', () => {
  const result = parseMillingGCode('O1000\nN10\nN20 G01 X2 Y1 Z3\nN30')
  assert.deepEqual(result.errors, [])
  assert.equal(result.steps.length, 1)
  assert.equal(result.steps[0].line, 3)
  assert.equal(result.steps[0].state.x, 2)

  for (const label of ['N-1', 'N1.5', 'O-2', 'O3.2']) {
    const invalid = parseMillingGCode(`G01 X1 Y1 Z1\n${label}`)
    assert.equal(invalid.steps.length, 1)
    assert.match(invalid.errors[0], /номер строки или программы/)
  }
})

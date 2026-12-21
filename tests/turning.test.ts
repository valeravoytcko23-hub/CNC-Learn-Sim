import test from 'node:test'
import assert from 'node:assert/strict'
import { cellZ, compile, duration, simulate } from '../src/sim/turning.ts'
import { score, TASKS } from '../src/sim/tasks.ts'

const run = (code: string, stock = { diameter: 40, length: 60 }) => {
  const program = compile(code)
  return { program, ...simulate(program, stock, duration(program)) }
}
const at = (radius: Float32Array, z: number, length = 60) =>
  radius[[...radius.keys()].find(i => Math.abs(cellZ({ diameter: 40, length }, i) - z) <= 0.125)!]

for (const task of TASKS) {
  test(`эталон «${task.title}» без ошибок и на 100%`, () => {
    const program = compile(task.solution, task.tool)
    const done = simulate(program, task.stock, duration(program))
    assert.deepEqual([...program.issues, ...done.issues], [])
    assert.equal(score(task, done.radius), 100)
  })
  test(`пустая программа «${task.title}» — 0%`, () => {
    assert.equal(score(task, simulate(compile(''), task.stock, 0).radius), 0)
  })
}
test('проход снимает материал только на своей длине', () => {
  const { radius } = run('S1000 M03\nG00 X34 Z2\nG01 Z-20 F0.2')
  assert.equal(at(radius, -10), 17)
  assert.equal(at(radius, -30), 20)
})
test('G03 даёт выпуклое скругление', () => {
  const { radius } = run('S1000 M03\nG00 X20 Z2\nG01 Z0 F0.1\nG03 X30 Z-5 R5')
  assert.ok(Math.abs(at(radius, -2.5) - (10 + Math.sqrt(25 - 2.625 ** 2))) < 0.2)
})
test('ловит врезание на G00, стоящий шпиндель и отсутствие F', () => {
  assert.match(run('S1000 M03\nG00 X30 Z-5').issues[0].text, /быстром/)
  assert.match(run('G00 X30 Z2\nG01 Z-5 F0.2').issues[0].text, /Шпиндель/)
  assert.match(run('G01 X30').program.issues[0].text, /подача/)
})

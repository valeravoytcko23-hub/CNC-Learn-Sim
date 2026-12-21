import { CELL, cellZ, compile, duration, simulate, type Stock, type ToolId } from './turning.ts'

export type Task = { id: string; title: string; goal: string; stock: Stock; tool: ToolId; hints: string[]; solution: string }
const head = 'T0101\nG97 S1200 M03\n'
export const TASKS: Task[] = [
  { id: 'face', title: 'Торцовка', goal: 'Сними припуск 1 мм с торца: торец должен оказаться на Z0.', stock: { diameter: 40, length: 60 }, tool: 'rough',
    hints: ['Сначала включи шпиндель: S и M03.', 'Подведи резец чуть выше заготовки: G00 X44 Z0.', 'Иди к центру на рабочей подаче: G01 X0 F0.15.'],
    solution: head + 'G00 X44 Z0\nG01 X0 F0.15\nG00 Z5\nG00 X100 Z50\nM05\nM30' },
  { id: 'shaft', title: 'Обточить диаметр', goal: 'Получи Ø34 на длине 25 мм. Торец на Z0.', stock: { diameter: 40, length: 60 }, tool: 'rough',
    hints: ['X — это диаметр, а не радиус.', 'Снимай по 1,5 мм на сторону: сначала X37, потом X34.', 'После прохода отведи резец по X и только потом возвращайся по Z.'],
    solution: head + 'G00 X44 Z0\nG01 X0 F0.15\nG00 X37 Z2\nG01 Z-25 F0.25\nG01 X42\nG00 Z2\nG00 X34\nG01 Z-25\nG01 X42\nG00 X100 Z50\nM05\nM30' },
  { id: 'step', title: 'Ступенчатый вал с фаской', goal: 'Торец Z0, Ø30 до Z-15 с фаской 2×45°, затем Ø36 до Z-30.', stock: { diameter: 40, length: 60 }, tool: 'rough',
    hints: ['Сначала сделай Ø36 на длину 30.', 'Ø30 снимай двумя проходами: X33 и X30.', 'Фаска 2×45°: начни с X26 Z0 и иди в X30 Z-2.'],
    solution: head + 'G00 X44 Z0\nG01 X0 F0.15\nG00 X36 Z2\nG01 Z-30 F0.25\nG01 X42\nG00 Z2\nG00 X33\nG01 Z-15\nG01 X38\nG00 Z2\nG00 X30\nG01 Z-15\nG01 X38\nG00 Z2\nG00 X26\nG01 Z0 F0.1\nG01 X30 Z-2\nG00 X100 Z50\nM05\nM30' },
  { id: 'radius', title: 'Скругление G03', goal: 'Торец Z0, Ø30 до Z-20 со скруглением R5 на конце.', stock: { diameter: 34, length: 50 }, tool: 'rough',
    hints: ['Сначала обточи Ø30.', 'Дуга начинается в X20 Z0 и кончается в X30 Z-5.', 'Выпуклый угол в сторону патрона — это G03 с R5.'],
    solution: head + 'G00 X38 Z0\nG01 X0 F0.15\nG00 X30 Z2\nG01 Z-20 F0.2\nG01 X36\nG00 Z2\nG00 X26\nG01 Z0\nG01 X30 Z-2\nG00 Z2\nG00 X20\nG01 Z0 F0.1\nG03 X30 Z-5 R5\nG00 X100 Z50\nM05\nM30' },
  { id: 'groove', title: 'Канавка', goal: 'Прорежь канавку шириной 3 мм до Ø24. Левая кромка на Z-15. Торец не трогай.', stock: { diameter: 30, length: 50 }, tool: 'groove',
    hints: ['Выбери канавочный резец: T0303.', 'Подойди: G00 X34 Z-15.', 'Врежься G01 X24 F0.08 и выйди тоже на G01.'],
    solution: 'T0303\nG97 S800 M03\nG00 X34 Z-15\nG01 X24 F0.08\nG01 X34\nG00 X100 Z50\nM05\nM30' },
]

/** Насколько деталь совпала с эталоном, в процентах от объёма, который надо было снять. */
export function score(task: Task, radius: Float32Array) {
  const ideal = compile(task.solution, task.tool)
  const target = simulate(ideal, task.stock, duration(ideal)).radius
  let wrong = 0, total = 0
  for (let i = 0; i < target.length; i++) {
    if (cellZ(task.stock, i) < -task.stock.length + CELL) continue
    total += task.stock.diameter / 2 - target[i]
    wrong += Math.abs(radius[i] - target[i])
  }
  return total ? Math.max(0, Math.round(100 * (1 - wrong / total))) : 0
}

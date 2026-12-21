// Учебная модель токарной обработки: разбор G-кода (стиль Fanuc) и снятие материала.
export type ToolId = 'rough' | 'finish' | 'groove'
export type Tool = { id: ToolId; t: number; name: string; insert: string; width: number; maxDepth: number; about: string }
export const TOOLS: Tool[] = [
  { id: 'rough', t: 1, name: 'Проходной черновой', insert: 'CNMG · ромб 80°', width: 1.5, maxDepth: 3, about: 'Прочный угол. Снимает основной припуск и торцует.' },
  { id: 'finish', t: 2, name: 'Проходной чистовой', insert: 'VNMG · ромб 35°', width: 1.5, maxDepth: 0.8, about: 'Острый угол. Даёт точный размер и чистую поверхность.' },
  { id: 'groove', t: 3, name: 'Канавочный, 3 мм', insert: 'Пластина 3 мм', width: 3, maxDepth: 40, about: 'Канавки и отрезка. Программируется по левой кромке.' },
]
export const MATERIALS = [
  { id: 'steel', name: 'Сталь 45', color: '#aab0b8', speed: '150–220' },
  { id: 'alu', name: 'Алюминий', color: '#dfe3e8', speed: '300–600' },
  { id: 'brass', name: 'Латунь', color: '#d8b35a', speed: '200–300' },
]
export type Stock = { diameter: number; length: number }
export const FACE = 1        // припуск на торце, мм
export const GRIP = 15       // длина в кулачках, мм
export const CELL = 0.25

export type Move = {
  line: number; kind: 'rapid' | 'feed'; tool: ToolId
  points: { x: number; z: number }[] // x — диаметр
  spindle: boolean; seconds: number
}
export type Issue = { line: number; level: 'error' | 'warn'; text: string }
export type Program = { moves: Move[]; issues: Issue[] }

export const HOME = { x: 100, z: 50 }

function arcPoints(from: { x: number; z: number }, to: { x: number; z: number }, r: number, cw: boolean) {
  const a = { z: from.z, r: from.x / 2 }, b = { z: to.z, r: to.x / 2 }
  const dz = b.z - a.z, dr = b.r - a.r, chord = Math.hypot(dz, dr)
  if (chord < 1e-6 || chord / 2 > r + 1e-3) return null
  const h = Math.sqrt(Math.max(0, r * r - (chord / 2) ** 2))
  const side = cw ? -1 : 1 // G03 — против часовой (Z вправо, X вверх)
  const cz = (a.z + b.z) / 2 - side * h * dr / chord
  const cr = (a.r + b.r) / 2 + side * h * dz / chord
  const start = Math.atan2(a.r - cr, a.z - cz)
  let sweep = Math.atan2(b.r - cr, b.z - cz) - start
  if (cw && sweep > 0) sweep -= Math.PI * 2
  if (!cw && sweep < 0) sweep += Math.PI * 2
  const n = Math.max(8, Math.ceil(Math.abs(sweep) * r / CELL))
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = start + sweep * i / n
    return { z: cz + r * Math.cos(t), x: 2 * (cr + r * Math.sin(t)) }
  })
}

export function compile(source: string, startTool: ToolId = 'rough'): Program {
  const moves: Move[] = []
  const issues: Issue[] = []
  let pos = { ...HOME }, motion = 0, absolute = true, feed = 0, speed = 0, spindle = false, ended = false
  let tool = startTool
  const lines = source.split(/\r?\n/)
  for (let i = 0; i < lines.length && !ended; i++) {
    const line = i + 1
    const error = (text: string) => issues.push({ line, level: 'error', text })
    const text = lines[i].replace(/\([^)]*\)/g, '').replace(/;.*/, '').trim().toUpperCase().replace(/,/g, '.')
    if (!text || text === '%') continue
    const word = /([A-Z])\s*([-+]?(?:\d+\.?\d*|\.\d+))/g
    const words = [...text.matchAll(word)].map(m => [m[1], m[2]] as const)
    if (text.replace(word, '').trim()) { error('Не понимаю запись. Пиши так: G01 X30 Z-10 F0.2 (буквы латинские).'); continue }
    const axis: { X?: number; Z?: number; U?: number; W?: number; R?: number } = {}
    let bad = false
    for (const [letter, raw] of words) {
      const v = Number(raw)
      if (letter === 'G') {
        if (v <= 3 && Number.isInteger(v)) motion = v
        else if (v === 90) absolute = true
        else if (v === 91) absolute = false
        else if (![18, 21, 28, 40, 54, 96, 97, 99].includes(v)) { error(`G${raw} в этом тренажёре пока нет.`); bad = true }
      } else if (letter === 'M') {
        if (v === 3 || v === 4) spindle = true
        else if (v === 5) spindle = false
        else if (v === 30 || v === 2) ended = true
        else if (![0, 1, 8, 9].includes(v)) { error(`M${raw} в этом тренажёре пока нет.`); bad = true }
      } else if (letter === 'T') {
        const found = TOOLS.find(t => t.t === Number(raw.length > 2 ? raw.slice(0, -2) : raw))
        if (found) tool = found.id; else { error('Такого инструмента нет: T0101, T0202 или T0303.'); bad = true }
      } else if (letter === 'F') feed = v
      else if (letter === 'S') speed = v
      else if (letter === 'X' || letter === 'Z' || letter === 'U' || letter === 'W' || letter === 'R') axis[letter] = v
      else if (letter !== 'N' && letter !== 'O') { error(`Буква ${letter} здесь не используется.`); bad = true }
    }
    if (bad) continue
    const hasX = axis.X !== undefined || axis.U !== undefined
    const hasZ = axis.Z !== undefined || axis.W !== undefined
    if (!hasX && !hasZ) continue
    const to = { ...pos }
    if (axis.X !== undefined) to.x = absolute ? axis.X : pos.x + axis.X
    if (axis.Z !== undefined) to.z = absolute ? axis.Z : pos.z + axis.Z
    if (axis.U !== undefined) to.x = pos.x + axis.U
    if (axis.W !== undefined) to.z = pos.z + axis.W
    if (to.x < 0) { error('X — это диаметр, в этом тренажёре он не бывает меньше нуля.'); continue }
    let points = [pos, to]
    if (motion >= 2) {
      const arc = axis.R && axis.R > 0 ? arcPoints(pos, to, axis.R, motion === 2) : null
      if (!arc) { error('Для дуги нужен R, не меньше половины расстояния между точками.'); continue }
      points = arc
    }
    if (motion > 0 && feed <= 0) { error('Не задана подача F. Для начала попробуй F0.2.'); continue }
    let length = 0
    for (let k = 1; k < points.length; k++) length += Math.hypot(points[k].z - points[k - 1].z, (points[k].x - points[k - 1].x) / 2)
    const rapid = motion === 0
    moves.push({ line, kind: rapid ? 'rapid' : 'feed', tool, points, spindle: spindle && speed > 0, seconds: Math.max(0.15, length / (rapid ? 90 : 18)) })
    pos = to
  }
  return { moves, issues }
}

export const cells = (stock: Stock) => Math.round((stock.length + FACE) / CELL)
export const cellZ = (stock: Stock, i: number) => -stock.length + (i + 0.5) * CELL

/** Проигрывает программу до момента time и возвращает радиус заготовки по длине. */
export function simulate(program: Program, stock: Stock, time: number) {
  const radius = new Float32Array(cells(stock)).fill(stock.diameter / 2)
  const issues: Issue[] = []
  const seen = new Set<string>()
  const report = (line: number, level: Issue['level'], text: string) => {
    if (!seen.has(line + text)) { seen.add(line + text); issues.push({ line, level, text }) }
  }
  let tip = { ...HOME }, elapsed = 0, line = 0, tool: ToolId = program.moves[0]?.tool ?? 'rough'
  for (const move of program.moves) {
    if (elapsed >= time) break
    const part = Math.min(1, (time - elapsed) / move.seconds)
    elapsed += move.seconds
    line = move.line; tool = move.tool
    const spec = TOOLS.find(t => t.id === tool)!
    const lengths = move.points.slice(1).map((p, k) => Math.hypot(p.z - move.points[k].z, (p.x - move.points[k].x) / 2))
    let left = lengths.reduce((a, b) => a + b, 0) * part
    for (let k = 1; k < move.points.length && left >= 0; k++) {
      const a = move.points[k - 1], b = move.points[k], len = lengths[k - 1]
      const f = len > 0 ? Math.min(1, left / len) : 1
      left -= len
      const end = { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f }
      // Дальше заготовки и припуска резать нечего — отсекаем длинные подводы.
      const steps = Math.min(2000, Math.max(1, Math.ceil(Math.hypot(end.z - a.z, (end.x - a.x) / 2) / (CELL / 2))))
      for (let s = 0; s <= steps; s++) {
        const z = a.z + (end.z - a.z) * s / steps, r = (a.x + (end.x - a.x) * s / steps) / 2
        if (z <= -(stock.length - GRIP) && r < stock.diameter / 2 - 0.01) report(move.line, 'error', 'Резец заехал в зону кулачков. Так ломают патрон!')
        const from = Math.max(0, Math.ceil((z + stock.length) / CELL - 0.5))
        const to = Math.min(radius.length, Math.ceil((z + spec.width + stock.length) / CELL - 0.5))
        for (let c = from; c < to; c++) {
          const depth = radius[c] - r
          if (depth <= 0.001) continue
          if (move.kind === 'rapid') report(move.line, 'error', 'Врезание на быстром ходу G00! Режут только на G01, G02, G03.')
          else if (!move.spindle) report(move.line, 'error', 'Шпиндель не вращается. До резания нужны S и M03.')
          else if (depth > spec.maxDepth + 0.01) report(move.line, 'warn', `Глубина ${depth.toFixed(1)} мм великовата: для этого резца до ${spec.maxDepth} мм за проход.`)
          radius[c] = r
        }
      }
      tip = end
    }
  }
  return { radius, issues, tip, line, tool }
}

export const duration = (program: Program) => program.moves.reduce((sum, m) => sum + m.seconds, 0)

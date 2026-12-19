import { useEffect, useMemo, useState } from 'react'
import { parseGCode } from '../cnc/gcode'
import './LatheTrainer.css'

const example = `%
G21
G90
G00 X30 Z5
G01 Z0 F80
G01 X20
G01 Z-15
G00 X30 Z5
M30
%`

export default function LatheTrainer() {
  const [program, setProgram] = useState(() => {
    try {
      return localStorage.getItem('cnc-learn-sim:lathe-program') ?? example
    } catch {
      return example
    }
  })
  const [current, setCurrent] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('cnc-learn-sim:lathe-step') ?? 0)
      return Number.isFinite(saved) && saved >= 0 ? saved : 0
    } catch {
      return 0
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('cnc-learn-sim:lathe-program', program)
      localStorage.setItem('cnc-learn-sim:lathe-step', String(current))
    } catch {
      // Keep the trainer usable when persistent storage is unavailable.
    }
  }, [program, current])

  const result = useMemo(() => parseGCode(program), [program])
  const total = result.steps.length
  const step = result.steps[current]

  const points = result.steps
    .filter(item => item.movement)
    .slice(0, current + 1)

  const scaleX = (x: number) => 190 + x * 4
  const scaleZ = (z: number) => 160 - z * 4

  const path = points.map(item =>
    `${scaleX(item.state.x)},${scaleZ(item.state.z)}`
  ).join(' ')

  const x = step?.state.x ?? 0
  const z = step?.state.z ?? 0

  return (
    <section className="lathe-trainer">
      <div className="trainer-heading">
        <div>
          <span className="eyebrow">CNC CORE · MODULE 01</span>
          <h2>Токарный станок</h2>
        </div>
        <span className="trainer-status">● ACTIVE</span>
      </div>

      <div className="trainer-machine">
        <div className="machine-label">
          ТРАЕКТОРИЯ ИНСТРУМЕНТА · X / Z
        </div>

        <svg
          className="lathe-canvas"
          viewBox="0 0 400 230"
          role="img"
          aria-label="Схема траектории инструмента"
        >
          <defs>
            <pattern
              id="lathe-grid"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="#304149"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>

          <rect width="400" height="230" fill="url(#lathe-grid)" />

          <line x1="20" y1="160" x2="380" y2="160"
            stroke="#84959c" strokeDasharray="5 4" />

          <rect x="20" y="142" width="350" height="36"
            rx="3" fill="#65737b" opacity="0.35" />

          <line x1="20" y1="142" x2="370" y2="142"
            stroke="#a8b9bd" strokeWidth="1.5" />

          <polyline
            points={path}
            fill="none"
            stroke="#7de4ae"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {points.map((item, index) => (
            <circle
              key={`${item.line}-${index}`}
              cx={scaleX(item.state.x)}
              cy={scaleZ(item.state.z)}
              r="3"
              fill="#7de4ae"
            />
          ))}

          <g transform={`translate(${Math.max(20, Math.min(370, scaleX(x)))},${Math.max(15, Math.min(215, scaleZ(z)))})`}>
            <circle r="8" fill="#f3b75e" opacity="0.25" />
            <circle r="4" fill="#f3b75e" />
          </g>

          <text x="25" y="20" fill="#9aabb0" fontSize="10">Z−</text>
          <text x="360" y="20" fill="#9aabb0" fontSize="10">Z+</text>
          <text x="375" y="155" fill="#9aabb0" fontSize="10">X</text>
        </svg>

        <div className="machine-readout">
          <div><small>X</small><strong>{x.toFixed(2)}</strong></div>
          <div><small>Z</small><strong>{z.toFixed(2)}</strong></div>
          <div><small>ПОДАЧА</small><strong>{step?.state.feed ?? 0}</strong></div>
        </div>

        <div className="machine-readout secondary">
          <span>РЕЖИМ: {step?.state.motion ?? '—'}</span>
          <span>ЕДИНИЦЫ: {step?.state.units ?? '—'}</span>
          <span>{step?.state.absolute ? 'G90' : 'G91'}</span>
        </div>
      </div>

      <div className="editor-heading">
        <strong>Редактор G-кода</strong>
        <span>{total} шагов</span>
      </div>

      <textarea
        className="gcode-editor"
        spellCheck={false}
        value={program}
        onChange={event => {
          setProgram(event.target.value)
          setCurrent(0)
        }}
        aria-label="Редактор G-кода"
      />

      <div className="trainer-controls">
        <button onClick={() => setCurrent(0)}>Сначала</button>
        <button
          disabled={current <= 0}
          onClick={() => setCurrent(value => Math.max(0, value - 1))}
        >
          ← Назад
        </button>
        <button
          className="trainer-next"
          disabled={!total || current >= total - 1}
          onClick={() => setCurrent(value => Math.min(total - 1, value + 1))}
        >
          Далее →
        </button>
      </div>

      <div className="step-info">
        <strong>Шаг {total ? current + 1 : 0} / {total}</strong>
        <span>{step?.note ?? 'Нет выполняемых команд'}</span>
        <code>{step?.source ?? '—'}</code>
        <small>Строка программы: {step?.line ?? '—'}</small>
      </div>

      <div className="diagnostics">
        <strong>
          Диагностика: {result.errors.length
            ? `ошибок: ${result.errors.length}`
            : 'ошибок не обнаружено'}
        </strong>
        {result.errors.length === 0
          ? <p>Команды распознаны в рамках поддерживаемого набора.</p>
          : result.errors.map((error, index) =>
              <p key={index}>{error}</p>
            )}
      </div>

      <div className="notice-card">
        <span>ⓘ</span>
        <p>
          Учебная модель. Поддерживаются G00, G01, G20, G21,
          G90, G91 и M30. Визуализация пока двухмерная.
          Не используй учебный код на реальном оборудовании.
        </p>
      </div>
    </section>
  )
}

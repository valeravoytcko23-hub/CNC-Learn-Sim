import { useMemo, useState } from 'react'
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
  const [program, setProgram] = useState(example)
  const [current, setCurrent] = useState(0)

  const result = useMemo(() => parseGCode(program), [program])
  const step = result.steps[current]
  const total = result.steps.length

  return (
    <section className="lathe-trainer">
      <div className="trainer-heading">
        <div>
          <span className="eyebrow">CNC CORE · PROTOTYPE 01</span>
          <h2>Учебный токарный тренажёр</h2>
        </div>
        <span className="trainer-status">SIMULATION</span>
      </div>

      <div className="trainer-machine">
        <div className="machine-label">ВИЗУАЛИЗАЦИЯ КООРДИНАТ X / Z</div>
        <div className="axis-view">
          <div className="axis-x">X</div>
          <div className="axis-z">Z</div>
          <div className="axis-center" />
          <div
            className="tool-marker"
            style={{
              left: `${Math.max(5, Math.min(90, 50 + (step?.state.x ?? 0)))}%`,
              top: `${Math.max(12, Math.min(88, 50 - (step?.state.z ?? 0)))}%`,
            }}
          />
          <div className="axis-coordinates">
            X: {(step?.state.x ?? 0).toFixed(2)} mm
            <br />
            Z: {(step?.state.z ?? 0).toFixed(2)} mm
          </div>
        </div>
        <div className="machine-readout">
          <span>РЕЖИМ: {step?.state.motion ?? '—'}</span>
          <span>ПОДАЧА: {step?.state.feed ?? 0} mm</span>
          <span>ЕДИНИЦЫ: {step?.state.units ?? '—'}</span>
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
        aria-label="Редактор учебного G-кода"
      />

      <div className="trainer-controls">
        <button onClick={() => setCurrent(0)}>Сначала</button>
        <button
          onClick={() => setCurrent(value => Math.max(0, value - 1))}
          disabled={current === 0}
        >
          ← Назад
        </button>
        <button
          className="trainer-next"
          onClick={() => setCurrent(value => Math.min(total - 1, value + 1))}
          disabled={!total || current >= total - 1}
        >
          Следующий шаг →
        </button>
      </div>

      <div className="step-info">
        <strong>Шаг {total ? current + 1 : 0} / {total}</strong>
        <span>{step?.note ?? 'Нет выполняемых команд'}</span>
        <code>{step?.source ?? '—'}</code>
      </div>

      <div className="diagnostics">
        <strong>Диагностика: {result.errors.length ? 'есть замечания' : 'ошибок не обнаружено'}</strong>
        {result.errors.length === 0
          ? <p>Все команды распознаны в рамках поддерживаемого набора.</p>
          : result.errors.map((error, index) => <p key={index}>{error}</p>)}
      </div>

      <div className="notice-card">
        <span>ⓘ</span>
        <p>
          Учебный прототип. Поддерживаются G00, G01, G20, G21,
          G90, G91 и M30. Это не полноценный эмулятор станка.
          Не используй этот код на реальном оборудовании.
        </p>
      </div>
    </section>
  )
}

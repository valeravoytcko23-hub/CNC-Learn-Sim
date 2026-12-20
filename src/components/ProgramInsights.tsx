import { useMemo, useState } from 'react'
import './ProgramInsights.css'

type InsightStep = {
  line: number
  source: string
  state: {
    x: number
    y?: number
    z?: number
    motion: string
    units?: string
    absolute?: boolean
  }
  movement: boolean
  note: string
}

type Axis = 'x' | 'y' | 'z'

export default function ProgramInsights({
  steps,
  currentIndex,
  errors,
  axes,
}: {
  steps: InsightStep[]
  currentIndex: number
  errors: string[]
  axes: Axis[]
}) {
  const [expanded, setExpanded] = useState(true)
  const metrics = useMemo(() => {
    const moves = steps.filter(step => step.movement)
    const rapid = moves.filter(step => step.state.motion === 'G00').length
    const linear = moves.filter(step => step.state.motion === 'G01').length
    const ranges = axes.map(axis => {
      const values = [0, ...steps.map(step => step.state[axis] ?? 0)]
      const min = Math.min(...values)
      const max = Math.max(...values)
      return { axis: axis.toUpperCase(), min, max, span: max - min }
    })
    return { moves: moves.length, rapid, linear, ranges }
  }, [steps, axes])

  const valid = errors.length === 0
  const current = steps[Math.min(currentIndex, Math.max(0, steps.length - 1))]

  return (
    <section className="program-insights" aria-label="Аналитика учебной программы">
      <button
        type="button"
        className="program-insights-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded(value => !value)}
      >
        <span className="program-insights-mark">Σ</span>
        <span className="program-insights-title">
          <small>РАЗБОР ПРОГРАММЫ</small>
          <strong>Аналитика и контроль</strong>
        </span>
        <span className={valid ? 'program-insights-status valid' : 'program-insights-status issue'}>
          {valid ? 'БЕЗ ОШИБОК' : `${errors.length} ОШИБ.`}
        </span>
        <span className="program-insights-chevron">{expanded ? '−' : '+'}</span>
      </button>

      {expanded && (
        <div className="program-insights-content">
          <div className="program-insights-metrics">
            <div><strong>{steps.length}</strong><span>распознанных блоков</span></div>
            <div><strong>{metrics.moves}</strong><span>перемещений</span></div>
            <div><strong>{metrics.rapid}</strong><span>быстрых ходов</span></div>
            <div><strong>{metrics.linear}</strong><span>линейных ходов</span></div>
          </div>

          <div className="program-insights-section-title">ДИАПАЗОН КООРДИНАТ · УЧЕБНЫЙ РАЗБОР</div>
          <div className="program-insights-ranges">
            {metrics.ranges.map(range => (
              <div className="program-insights-range" key={range.axis}>
                <span>{range.axis}</span>
                <strong>{range.min.toFixed(2)} — {range.max.toFixed(2)}</strong>
                <small>размах {range.span.toFixed(2)} мм</small>
              </div>
            ))}
          </div>

          <div className="program-insights-current">
            <span className="program-insights-pulse" />
            <div>
              <small>ТЕКУЩИЙ БЛОК · СТРОКА {current?.line ?? '—'}</small>
              <strong>{current?.note ?? 'Нет распознанных команд'}</strong>
              <code>{current?.source ?? '—'}</code>
            </div>
          </div>

          <p className="program-insights-footnote">
            Анализ показывает только команды, распознанные учебным симулятором. Это не проверка пригодности программы для реального оборудования.
          </p>
        </div>
      )}
    </section>
  )
}

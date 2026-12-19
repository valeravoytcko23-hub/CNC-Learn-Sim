import './GCodeDiagnostics.css'

type GCodeDiagnosticsProps = {
  errors: string[]
  onJumpToLine: (line: number) => void
  successText: string
}

export default function GCodeDiagnostics({
  errors,
  onJumpToLine,
  successText,
}: GCodeDiagnosticsProps) {
  return (
    <section className="gcode-diagnostics" aria-live="polite">
      <div className="gcode-diagnostics-heading">
        <strong>Диагностика</strong>
        <span className={errors.length ? 'has-errors' : 'no-errors'}>
          {errors.length ? `Ошибок: ${errors.length}` : 'Ошибок не обнаружено'}
        </span>
      </div>
      {errors.length === 0 ? (
        <p className="gcode-diagnostics-success">{successText}</p>
      ) : (
        <ul className="gcode-diagnostics-list">
          {errors.map((error, index) => {
            const match = error.match(/Строка\s+(\d+)/i)
            const line = match ? Number(match[1]) : null
            return (
              <li key={`${line ?? 'unknown'}-${index}`}>
                {line !== null ? (
                  <button type="button" onClick={() => onJumpToLine(line)}>
                    Строка {line}
                  </button>
                ) : (
                  <span className="gcode-diagnostics-location">Проверка</span>
                )}
                <span>{error.replace(/^Строка\s+\d+\s*:\s*/i, '')}</span>
              </li>
            )
          })}
        </ul>
      )}
      <small>Нажми на номер строки, чтобы перейти к ней в редакторе.</small>
    </section>
  )
}

export type Motion = 'G00' | 'G01'

export type CNCState = {
  x: number
  z: number
  motion: Motion
  absolute: boolean
  units: 'mm' | 'inch'
  feed: number
}

export type GCodeStep = {
  line: number
  source: string
  state: CNCState
  movement: boolean
  note: string
}

export type ParseResult = {
  steps: GCodeStep[]
  errors: string[]
}

const initialState = (): CNCState => ({
  x: 0,
  z: 0,
  motion: 'G00',
  absolute: true,
  units: 'mm',
  feed: 0,
})

export function parseGCode(program: string): ParseResult {
  const state = initialState()
  const steps: GCodeStep[] = []
  const errors: string[] = []

  program.split(/\r?\n/).forEach((raw, index) => {
    const lineNumber = index + 1
    const clean = raw
      .replace(/\([^)]*\)/g, '')
      .replace(/;.*/, '')
      .trim()
      .toUpperCase()

    if (!clean) return

    const words = [...clean.matchAll(
      /([A-Z])\s*([-+]?(?:\d+\.?\d*|\.\d+))/g
    )].map(match => ({
      letter: match[1],
      value: Number(match[2]),
    }))

    if (!words.length) {
      errors.push(`Строка ${lineNumber}: не удалось прочитать команду`)
      return
    }

    let movement = false
    const notes: string[] = []
    let failed = false

    for (const word of words) {
      if (word.letter === 'N') continue

      if (word.letter === 'G') {
        const code = word.value

        if (code === 0) {
          state.motion = 'G00'
          notes.push('Быстрое перемещение')
        } else if (code === 1) {
          state.motion = 'G01'
          notes.push('Рабочее перемещение')
        } else if (code === 90) {
          state.absolute = true
          notes.push('Абсолютные координаты')
        } else if (code === 91) {
          state.absolute = false
          notes.push('Относительные координаты')
        } else if (code === 20) {
          state.units = 'inch'
          notes.push('Дюймы')
        } else if (code === 21) {
          state.units = 'mm'
          notes.push('Миллиметры')
        } else {
          errors.push(`Строка ${lineNumber}: G${code} пока не поддерживается`)
          failed = true
        }
      } else if (word.letter === 'M') {
        if (word.value !== 30) {
          errors.push(`Строка ${lineNumber}: M${word.value} не поддерживается`)
          failed = true
        } else {
          notes.push('Конец программы')
        }
      } else if (word.letter === 'F') {
        state.feed = word.value *
          (state.units === 'inch' ? 25.4 : 1)
      } else if (word.letter === 'X' || word.letter === 'Z') {
        const value = word.value *
          (state.units === 'inch' ? 25.4 : 1)
        const axis = word.letter.toLowerCase() as 'x' | 'z'

        state[axis] = state.absolute
          ? value
          : state[axis] + value

        movement = true
      } else if (word.letter !== 'O') {
        errors.push(`Строка ${lineNumber}: параметр ${word.letter} не поддерживается`)
        failed = true
      }
    }

    if (!failed) {
      steps.push({
        line: lineNumber,
        source: clean,
        state: { ...state },
        movement,
        note: notes.join(' · ') || (
          movement ? state.motion : 'Модальная команда'
        ),
      })
    }
  })

  return { steps, errors }
}

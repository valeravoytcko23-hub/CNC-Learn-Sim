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
  let programEnded = false

  program.split(/\r?\n/).forEach((raw, index) => {
    const line = raw
      .replace(/\([^)]*\)/g, '')
      .replace(/;.*/, '')
      .trim()
      .toUpperCase()

    if (!line || line === '%') return
    if (programEnded) {
      errors.push(`Строка ${index + 1}: команда расположена после конца программы M30`)
      return
    }

    if (/[()]/.test(line)) {
      errors.push(`Строка ${index + 1}: незакрытый комментарий`)
      return
    }

    const matches = [...line.matchAll(
      /([A-Z])\s*([-+]?(?:\d+\.?\d*|\.\d+))/g
    )]

    const residue = line.replace(
      /([A-Z])\s*[-+]?(?:\d+\.?\d*|\.\d+)/g, ''
    ).replace(/\s+/g, '')

    if (!matches.length || residue) {
      errors.push(`Строка ${index + 1}: некорректная запись`)
      return
    }

    const words = matches.map(match => ({
      letter: match[1],
      value: Number(match[2]),
    }))

    const letters = words.map(word => word.letter)
    const nonModalLetters = letters.filter(letter => letter !== 'G')
    const uniqueNonModal = new Set(nonModalLetters)

    if (uniqueNonModal.size !== nonModalLetters.length) {
      errors.push(`Строка ${index + 1}: повторяющиеся параметры`)
      return
    }

    const gGroups = new Set<string>()
    for (const word of words.filter(item => item.letter === 'G')) {
      const group = word.value === 0 || word.value === 1
        ? 'motion'
        : word.value === 90 || word.value === 91
          ? 'distance'
          : word.value === 20 || word.value === 21
            ? 'units'
            : `unsupported-${word.value}`

      if (gGroups.has(group)) {
        errors.push(`Строка ${index + 1}: конфликтующие G-коды одной группы`)
        return
      }
      gGroups.add(group)
    }

    const next = { ...state }
    const notes: string[] = []
    let movement = false
    let failed = false

    // G-code words in a block are interpreted together; resolve modal state before coordinates/feed.
    const orderedWords = [...words].sort((a, b) => Number(b.letter === 'G') - Number(a.letter === 'G'))
    for (const word of orderedWords) {
      const { letter, value } = word

      if (!Number.isFinite(value)) {
        failed = true
        break
      }

      if (letter === 'N' || letter === 'O') {
        if (!Number.isInteger(value) || value < 0) {
          errors.push(`Строка ${index + 1}: номер строки или программы должен быть неотрицательным целым числом`)
          failed = true
          break
        }
        continue
      }

      if (letter === 'G') {
        if (value === 0) {
          next.motion = 'G00'
          notes.push('Быстрое перемещение')
        } else if (value === 1) {
          next.motion = 'G01'
          notes.push('Рабочее перемещение')
        } else if (value === 90) {
          next.absolute = true
          notes.push('Абсолютные координаты')
        } else if (value === 91) {
          next.absolute = false
          notes.push('Относительные координаты')
        } else if (value === 20) {
          next.units = 'inch'
          notes.push('Дюймовая система')
        } else if (value === 21) {
          next.units = 'mm'
          notes.push('Метрическая система')
        } else {
          errors.push(`Строка ${index + 1}: G${value} не поддерживается`)
          failed = true
          break
        }
      } else if (letter === 'M') {
        if (value !== 30) {
          errors.push(`Строка ${index + 1}: M${value} не поддерживается`)
          failed = true
          break
        }
        notes.push('Конец программы')
      } else if (letter === 'F') {
        if (value <= 0) {
          errors.push(`Строка ${index + 1}: подача должна быть больше нуля`)
          failed = true
          break
        }
        next.feed = value * (next.units === 'inch' ? 25.4 : 1)
      } else if (letter === 'X' || letter === 'Z') {
        const axis = letter.toLowerCase() as 'x' | 'z'
        const coordinate = value * (
          next.units === 'inch' ? 25.4 : 1
        )

        next[axis] = next.absolute
          ? coordinate
          : next[axis] + coordinate

        movement = true
      } else {
        errors.push(`Строка ${index + 1}: параметр ${letter} не поддерживается`)
        failed = true
        break
      }
    }

    if (failed) return
    // A standalone N/O label is metadata, not a simulation step.
    if (words.every(word => word.letter === 'N' || word.letter === 'O')) return

    if (movement) {
      if (next.x < 0) {
        errors.push(`Строка ${index + 1}: X не может быть отрицательным`)
        return
      }
      notes.push(next.motion === 'G00'
        ? 'Быстрый ход инструмента'
        : 'Линейная подача инструмента')
    }

    Object.assign(state, next)
    if (words.some(word => word.letter === 'M' && word.value === 30)) programEnded = true

    steps.push({
      line: index + 1,
      source: line,
      state: { ...state },
      movement,
      note: notes.join(' · ') || 'Модальная команда',
    })
  })

  return { steps, errors }
}

export type Course = {
  icon: string
  title: string
  subtitle: string
  lessons: string
}

export type LearningRouteItem = {
  id: string
  title: string
  course: string
  icon: string
}

/** Course summaries used by the home dashboard. Full lesson content lives in Academy. */
export const COURSES: readonly Course[] = [
  { icon: '🎛️', title: 'Оператор-наладчик ЧПУ', subtitle: 'Роль специалиста, документация и логика подготовки', lessons: '2 коротких урока' },
  { icon: '⚙️', title: 'Токарная обработка', subtitle: 'Станок, резцы, заготовки и операции', lessons: '2 коротких урока' },
  { icon: '🗜️', title: 'Заготовки и оснастка', subtitle: 'Базирование, закрепление и назначение оснастки', lessons: '2 коротких урока' },
  { icon: '📐', title: 'Чертежи и измерения', subtitle: 'Размеры, допуски и измерительный инструмент', lessons: '2 коротких урока' },
  { icon: '💻', title: 'G-код и M-код', subtitle: 'Основы программирования станков', lessons: '2 коротких урока' },
  { icon: '📏', title: 'Контроль качества', subtitle: 'Допуски, измерения и анализ отклонений', lessons: '2 коротких урока' },
  { icon: '🦺', title: 'Безопасность и рабочее место', subtitle: 'Защита, инструкции и безопасное мышление', lessons: '2 коротких урока' },
  { icon: '🏭', title: 'Введение в ЧПУ', subtitle: 'Устройство станков и основы профессии', lessons: '2 коротких урока' },
  { icon: '🧠', title: 'Технология обработки', subtitle: 'Материалы и технологические процессы', lessons: '2 коротких урока' },
  { icon: '🔩', title: 'Фрезерная обработка', subtitle: 'Оси, инструменты и фрезерные операции', lessons: '2 коротких урока' },
]

/** Ordered route for dashboard progress and next-step calculation. */
export const LEARNING_ROUTE: readonly LearningRouteItem[] = [
  { id: 'setup-1', title: 'Что проверяет наладчик', course: 'Оператор-наладчик ЧПУ', icon: '🎛️' },
  { id: 'setup-2', title: 'Проверка управляющей программы', course: 'Оператор-наладчик ЧПУ', icon: '🎛️' },
  { id: 'turn-1', title: 'Оси токарного станка', course: 'Токарная обработка', icon: '⚙️' },
  { id: 'turn-2', title: 'Назначение резца', course: 'Токарная обработка', icon: '⚙️' },
  { id: 'fixture-1', title: 'Зачем нужна оснастка', course: 'Заготовки и оснастка', icon: '🗜️' },
  { id: 'fixture-2', title: 'Базирование и закрепление', course: 'Заготовки и оснастка', icon: '🗜️' },
  { id: 'draw-1', title: 'Размер и допуск', course: 'Чертежи и измерения', icon: '📐' },
  { id: 'draw-2', title: 'Измерительный инструмент', course: 'Чертежи и измерения', icon: '📐' },
  { id: 'gcode-1', title: 'Подготовительные команды', course: 'G-код и M-код', icon: '💻' },
  { id: 'gcode-2', title: 'Абсолютные и относительные координаты', course: 'G-код и M-код', icon: '💻' },
  { id: 'quality-1', title: 'Контроль размера', course: 'Контроль качества', icon: '📏' },
  { id: 'quality-2', title: 'Если размер вне допуска', course: 'Контроль качества', icon: '📏' },
  { id: 'safe-1', title: 'Безопасность — часть профессии', course: 'Безопасность и рабочее место', icon: '🦺' },
  { id: 'safe-2', title: 'Порядок перед началом задания', course: 'Безопасность и рабочее место', icon: '🦺' },
  { id: 'intro-1', title: 'Что такое ЧПУ', course: 'Введение в ЧПУ', icon: '🏭' },
  { id: 'intro-2', title: 'Основные узлы станка', course: 'Введение в ЧПУ', icon: '🏭' },
  { id: 'tech-1', title: 'Материалы заготовок', course: 'Технология обработки', icon: '🧠' },
  { id: 'tech-2', title: 'Технологический процесс', course: 'Технология обработки', icon: '🧠' },
  { id: 'mill-1', title: 'Оси фрезерного станка', course: 'Фрезерная обработка', icon: '🔩' },
  { id: 'mill-2', title: 'Фреза и заготовка', course: 'Фрезерная обработка', icon: '🔩' },
]

/** Stable module identifiers used by checkpoint progress storage. */
export const LEARNING_MODULE_IDS = [...new Set(LEARNING_ROUTE.map(item => item.id.slice(0, item.id.lastIndexOf('-'))))]

export type GraphicsQuality = 'performance' | 'balanced' | 'detail'

export type GraphicsProfile = {
  dpr: [number, number]
  shadows: boolean
  label: string
  description: string
}

const profiles: Record<GraphicsQuality, GraphicsProfile> = {
  performance: {
    dpr: [0.8, 1],
    shadows: false,
    label: 'Экономный',
    description: 'Меньше нагрузка на графику и расход энергии; тени отключены.',
  },
  balanced: {
    dpr: [1, 1.1],
    shadows: true,
    label: 'Сбалансированный',
    description: 'Чёткая модель и мягкие тени без избыточной детализации.',
  },
  detail: {
    dpr: [1, 1.5],
    shadows: true,
    label: 'Детальный',
    description: 'Повышенная чёткость на подходящих устройствах; выше нагрузка на GPU.',
  },
}

export function getGraphicsProfile(quality: GraphicsQuality): GraphicsProfile {
  return profiles[quality]
}

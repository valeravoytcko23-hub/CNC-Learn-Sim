export type LabPanelInput = {
  guardClosed: boolean
  workLight: boolean
  selectedPart: string
}

export function getLabPanelStatus(input: LabPanelInput) {
  return {
    safetyLabel: input.guardClosed ? 'УСЛОВНО ЗАКРЫТ' : 'ЕСТЬ ЗАМЕЧАНИЕ',
    focusLabel: input.selectedPart,
    message: input.guardClosed
      ? 'Виртуальный датчик отмечает закрытый контур. Это только учебная индикация.'
      : 'Виртуальный датчик отмечает открытый контур. Изучи предупреждение на панели.',
    lightingLabel: input.workLight ? 'Подсветка активна' : 'Подсветка отключена',
    tone: input.guardClosed ? 'ok' as const : 'warning' as const,
  }
}

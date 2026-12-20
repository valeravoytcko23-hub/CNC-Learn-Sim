import test from 'node:test'
import assert from 'node:assert/strict'
import { getLabPanelStatus } from '../src/learning/labPanel.ts'

test('reports a closed virtual guard and active light without implying machine operation', () => {
  const status = getLabPanelStatus({ guardClosed: true, workLight: true, selectedPart: 'Патрон' })
  assert.equal(status.safetyLabel, 'УСЛОВНО ЗАКРЫТ')
  assert.equal(status.focusLabel, 'Патрон')
  assert.equal(status.lightingLabel, 'Подсветка активна')
  assert.equal(status.tone, 'ok')
  assert.match(status.message, /только учебная индикация/)
})

test('shows a warning when the educational guard sensor is open', () => {
  const status = getLabPanelStatus({ guardClosed: false, workLight: false, selectedPart: 'Станина' })
  assert.equal(status.safetyLabel, 'ЕСТЬ ЗАМЕЧАНИЕ')
  assert.equal(status.lightingLabel, 'Подсветка отключена')
  assert.equal(status.tone, 'warning')
  assert.match(status.message, /предупреждение/)
})

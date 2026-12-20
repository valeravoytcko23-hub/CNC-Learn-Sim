import test from 'node:test'
import assert from 'node:assert/strict'
import { getGraphicsProfile } from '../src/learning/graphicsQuality.ts'

test('performance profile prioritizes smooth mobile rendering and disables shadows', () => {
  const profile = getGraphicsProfile('performance')
  assert.deepEqual(profile.dpr, [0.8, 1])
  assert.equal(profile.shadows, false)
  assert.match(profile.description, /расход энергии/)
})

test('balanced profile keeps standard resolution and soft shadows', () => {
  const profile = getGraphicsProfile('balanced')
  assert.deepEqual(profile.dpr, [1, 1.1])
  assert.equal(profile.shadows, true)
})

test('detail profile increases the upper pixel ratio with a clear GPU warning', () => {
  const profile = getGraphicsProfile('detail')
  assert.deepEqual(profile.dpr, [1, 1.5])
  assert.equal(profile.shadows, true)
  assert.match(profile.description, /выше нагрузка на GPU/)
})

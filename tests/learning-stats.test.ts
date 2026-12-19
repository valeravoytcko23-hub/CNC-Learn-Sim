import test from 'node:test'
import assert from 'node:assert/strict'
import { getLearningStats } from '../src/learning/stats.ts'

test('combines lesson and practice XP and overall progress', () => {
  const stats = getLearningStats(['intro-1', 'intro-2'], ['read-01'])
  assert.equal(stats.xp, 35)
  assert.equal(stats.completedItems, 3)
  assert.equal(stats.totalItems, 28)
  assert.equal(stats.progressPercent, 11)
  assert.equal(stats.level, 'Новичок')
  assert.equal(stats.xpToNextLevel, 15)
})

test('deduplicates and ignores unknown stored IDs', () => {
  const stats = getLearningStats(['intro-1', 'intro-1', 'unknown'], ['read-01', 'read-01', 'old-task'])
  assert.equal(stats.lessonCount, 1)
  assert.equal(stats.practiceCount, 1)
  assert.equal(stats.xp, 25)
})

test('calculates level transitions and master cap', () => {
  assert.equal(getLearningStats(['intro-1','intro-2','turn-1','turn-2','draw-1'], []).level, 'Ученик')
  assert.equal(getLearningStats(['intro-1','intro-2','turn-1','turn-2','draw-1','draw-2'], ['read-01','read-02','read-03','read-04']).level, 'Практик')
  const master = getLearningStats(
    ['intro-1','intro-2','turn-1','turn-2','draw-1','draw-2','gcode-1','gcode-2','mill-1','mill-2','tech-1','tech-2','safe-1','safe-2','fixture-1','fixture-2','setup-1','setup-2','quality-1','quality-2'],
    ['read-01','read-02','read-03','read-04','axis-01','axis-02','debug-01','debug-02'],
  )
  assert.equal(master.level, 'Мастер')
  assert.equal(master.levelProgress, 100)
  assert.equal(master.xp, 320)
  assert.equal(master.maxXp, 320)
})

test('counts only achievements actually earned', () => {
  assert.equal(getLearningStats([], []).achievements, 0)
  assert.equal(getLearningStats(['intro-1'], []).achievements, 1)
  assert.equal(getLearningStats([], ['read-01']).achievements, 1)
})

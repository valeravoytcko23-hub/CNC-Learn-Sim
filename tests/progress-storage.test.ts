import test from 'node:test'
import assert from 'node:assert/strict'
import { parseProgressIds } from '../src/storage/progressStorage.ts'

const allowed = ['intro-1', 'intro-2', 'practice-1']

test('restores only known string IDs and removes duplicates', () => {
  assert.deepEqual(
    parseProgressIds('["intro-1","intro-1","unknown",3,null,"practice-1"]', allowed),
    ['intro-1', 'practice-1'],
  )
})

test('returns an empty list for missing, malformed or non-array data', () => {
  assert.deepEqual(parseProgressIds(null, allowed), [])
  assert.deepEqual(parseProgressIds('{broken', allowed), [])
  assert.deepEqual(parseProgressIds('{"id":"intro-1"}', allowed), [])
  assert.deepEqual(parseProgressIds('null', allowed), [])
})

test('does not accept IDs outside the supplied allowlist', () => {
  assert.deepEqual(parseProgressIds('["intro-1","safe-1"]', ['intro-1']), ['intro-1'])
})

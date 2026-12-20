import test from 'node:test'
import assert from 'node:assert/strict'
import { ASSEMBLY_TREE, getAssemblyTreePartIds, getAssemblyTreePath } from '../src/learning/assemblyTree.ts'

test('assembly hierarchy covers each machine component exactly once', () => {
  const ids = getAssemblyTreePartIds()
  assert.equal(ids.length, 10)
  assert.equal(new Set(ids).size, 10)
  assert.deepEqual([...ids].sort(), ['bed', 'head', 'chuck', 'jaws', 'stock', 'carriage', 'tool', 'tail', 'guard', 'control'].sort())
})

test('nested chuck and jaws path preserves parent-child relationship', () => {
  assert.deepEqual(getAssemblyTreePath(ASSEMBLY_TREE, 'jaws'), ['spindle-group', 'chuck', 'jaws'])
})

test('returns null when component is not part of the assembly tree', () => {
  assert.equal(getAssemblyTreePath(ASSEMBLY_TREE, 'unknown' as never), null)
})

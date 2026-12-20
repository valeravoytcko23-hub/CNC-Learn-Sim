import test from 'node:test'
import assert from 'node:assert/strict'
import { parseReferenceIds, toggleReferenceFavorite } from '../src/learning/reference.ts'

const allowed=['G00','G01','TERM-CHPU']

test('reference state safely parses allowed IDs and removes duplicates',()=>{
  assert.deepEqual(parseReferenceIds('["G00","G00","UNKNOWN","G01"]',allowed),['G00','G01'])
})

test('reference state rejects malformed and non-array data',()=>{
  assert.deepEqual(parseReferenceIds('{broken',allowed),[])
  assert.deepEqual(parseReferenceIds('{"id":"G00"}',allowed),[])
  assert.deepEqual(parseReferenceIds('null',allowed),[])
})

test('reference state respects a bounded history length',()=>{
  assert.deepEqual(parseReferenceIds('["G00","G01","TERM-CHPU"]',allowed,2),['G00','G01'])
})

test('favorite toggling adds and removes without duplicates',()=>{
  assert.deepEqual(toggleReferenceFavorite(['G00'],'G01'),['G00','G01'])
  assert.deepEqual(toggleReferenceFavorite(['G00','G01'],'G00'),['G01'])
})

import { describe, expect, it } from 'vitest'
import { readStored, writeStored } from '../api/storage'

describe('storage', () => {
  it('reads back a written value', () => {
    writeStored('team', { name: 'Leafs', players: 22 })
    expect(readStored('team', null)).toEqual({ name: 'Leafs', players: 22 })
  })

  it('returns the fallback when nothing is stored', () => {
    expect(readStored('missing', 'fallback')).toBe('fallback')
  })

  it('returns the fallback when stored data is not valid JSON', () => {
    localStorage.setItem('broken', '{not json')
    expect(readStored('broken', 'fallback')).toBe('fallback')
  })
})

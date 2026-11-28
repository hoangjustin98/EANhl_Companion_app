import { useState } from 'react'
import { readStored, writeStored } from '../api/storage'

export function useStoredValue<T>(key: string, fallback: T): [T, (value: T) => void] {
  const [value, setValue] = useState(() => readStored(key, fallback))

  const save = (next: T) => {
    writeStored(key, next)
    setValue(next)
  }

  return [value, save]
}

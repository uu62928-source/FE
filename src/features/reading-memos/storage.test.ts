import { describe, expect, it } from 'vitest'
import {
  loadReadingMemos,
  parseStoredReadingMemos,
  READING_MEMOS_STORAGE_KEY,
  saveReadingMemos,
} from './storage'
import type { ReadingMemo } from './types'
import type { ReadingMemoStorageArea } from './storage'

const memo: ReadingMemo = {
  id: 'memo-1',
  title: 'Clean Architecture',
  author: 'Robert C. Martin',
  status: 'reading',
  rating: 4,
  tags: ['architecture'],
  note: '境界を読む。',
  createdAt: '2026-07-07T00:00:00.000Z',
  updatedAt: '2026-07-07T00:00:00.000Z',
}

const createMemoryStorage = (): ReadingMemoStorageArea => {
  const values = new Map<string, string>()

  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value)
    },
  }
}

describe('reading memo storage', () => {
  it('parses stored reading memos', () => {
    expect(parseStoredReadingMemos(JSON.stringify([memo]))).toEqual([memo])
  })

  it('rejects broken JSON', () => {
    expect(() => parseStoredReadingMemos('{')).toThrow(
      '保存済みデータのJSON解析に失敗しました。',
    )
  })

  it('rejects unexpected data shape', () => {
    expect(() =>
      parseStoredReadingMemos(
        JSON.stringify([
          {
            ...memo,
            title: '',
          },
        ]),
      ),
    ).toThrow('読書メモタイトルの形式が不正です。')
  })

  it('loads an empty array when storage has no data', async () => {
    await expect(loadReadingMemos(createMemoryStorage())).resolves.toEqual([])
  })

  it('saves and loads reading memos through a storage area', async () => {
    const storage = createMemoryStorage()

    await saveReadingMemos([memo], storage)

    expect(storage.getItem(READING_MEMOS_STORAGE_KEY)).toBe(
      JSON.stringify([memo]),
    )
    await expect(loadReadingMemos(storage)).resolves.toEqual([memo])
  })
})

import { describe, expect, it } from 'vitest'
import {
  createReadingMemo,
  deleteReadingMemo,
  sortReadingMemosByUpdatedAt,
  updateReadingMemo,
} from './domain'
import type { CreateReadingMemoInput, ReadingMemo } from './types'

const input: CreateReadingMemoInput = {
  title: 'Clean Architecture',
  author: 'Robert C. Martin',
  status: 'reading',
  rating: 4,
  tags: ['architecture'],
  note: '境界づけの考え方を読む。',
}

const createContext = {
  generateId: () => 'memo-1',
  getNow: () => '2026-07-07T00:00:00.000Z',
}

const updateContext = {
  getNow: () => '2026-07-08T00:00:00.000Z',
}

describe('reading memo domain', () => {
  it('creates a reading memo from validated input', () => {
    expect(createReadingMemo(input, createContext)).toEqual({
      id: 'memo-1',
      title: 'Clean Architecture',
      author: 'Robert C. Martin',
      status: 'reading',
      rating: 4,
      tags: ['architecture'],
      note: '境界づけの考え方を読む。',
      createdAt: '2026-07-07T00:00:00.000Z',
      updatedAt: '2026-07-07T00:00:00.000Z',
    })
  })

  it('updates a memo while preserving id and createdAt', () => {
    const memos: ReadingMemo[] = [
      createReadingMemo(input, createContext),
    ]

    const updated = updateReadingMemo(
      memos,
      'memo-1',
      {
        title: 'Refactoring',
        status: 'finished',
        tags: ['design'],
        note: 'リファクタリングの判断を読む。',
      },
      updateContext,
    )

    expect(updated).toEqual([
      {
        id: 'memo-1',
        title: 'Refactoring',
        status: 'finished',
        tags: ['design'],
        note: 'リファクタリングの判断を読む。',
        createdAt: '2026-07-07T00:00:00.000Z',
        updatedAt: '2026-07-08T00:00:00.000Z',
      },
    ])
  })

  it('removes optional author and rating when update input omits them', () => {
    const memos: ReadingMemo[] = [
      createReadingMemo(input, createContext),
    ]

    const updated = updateReadingMemo(
      memos,
      'memo-1',
      {
        title: 'Refactoring',
        status: 'finished',
        tags: ['design'],
        note: '任意項目を未設定に戻す。',
      },
      updateContext,
    )

    expect(updated[0]).not.toHaveProperty('author')
    expect(updated[0]).not.toHaveProperty('rating')
  })

  it('deletes a memo by id', () => {
    const memos: ReadingMemo[] = [
      createReadingMemo(input, createContext),
      {
        ...createReadingMemo(input, createContext),
        id: 'memo-2',
      },
    ]

    expect(deleteReadingMemo(memos, 'memo-1')).toEqual([
      expect.objectContaining({ id: 'memo-2' }),
    ])
  })

  it('sorts memos by updatedAt descending without mutating the original array', () => {
    const older = {
      ...createReadingMemo(input, createContext),
      id: 'older',
      updatedAt: '2026-07-07T00:00:00.000Z',
    }
    const newer = {
      ...createReadingMemo(input, createContext),
      id: 'newer',
      updatedAt: '2026-07-08T00:00:00.000Z',
    }
    const memos = [older, newer]

    expect(sortReadingMemosByUpdatedAt(memos).map((memo) => memo.id)).toEqual([
      'newer',
      'older',
    ])
    expect(memos.map((memo) => memo.id)).toEqual(['older', 'newer'])
  })
})

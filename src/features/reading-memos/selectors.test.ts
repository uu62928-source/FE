import { describe, expect, it } from 'vitest'
import {
  filterReadingMemos,
  getAvailableTags,
  getReadingStatusCounts,
} from './selectors'
import type { ReadingMemo } from './types'

const memos: ReadingMemo[] = [
  {
    id: 'memo-1',
    title: 'React設計入門',
    author: 'Frontend Author',
    status: 'reading',
    rating: 4,
    tags: ['React', '設計'],
    note: 'hooksと状態管理を確認する。',
    createdAt: '2026-07-07T00:00:00.000Z',
    updatedAt: '2026-07-07T00:00:00.000Z',
  },
  {
    id: 'memo-2',
    title: 'TypeScript実践',
    status: 'finished',
    tags: ['typescript', '型'],
    note: '型モデリングを学ぶ。',
    createdAt: '2026-07-08T00:00:00.000Z',
    updatedAt: '2026-07-08T00:00:00.000Z',
  },
]

describe('reading memo selectors', () => {
  it('filters memos by keyword, status, and tag', () => {
    expect(
      filterReadingMemos(memos, {
        keyword: 'HOOKS',
        status: 'reading',
        tag: { kind: 'tag', value: 'react' },
      }).map((memo) => memo.id),
    ).toEqual(['memo-1'])
  })

  it('does not conflict with a tag named all', () => {
    const memosWithAllTag: ReadingMemo[] = [
      {
        id: 'memo-all',
        title: 'allタグの本',
        status: 'reading',
        tags: ['all'],
        note: '',
        createdAt: '2026-07-07T00:00:00.000Z',
        updatedAt: '2026-07-07T00:00:00.000Z',
      },
    ]

    expect(
      filterReadingMemos(memosWithAllTag, {
        keyword: '',
        status: 'all',
        tag: { kind: 'tag', value: 'all' },
      }),
    ).toHaveLength(1)
  })

  it('returns available tags without duplicates', () => {
    expect(getAvailableTags(memos)).toEqual([
      'React',
      'typescript',
      '型',
      '設計',
    ])
  })

  it('counts memos by reading status', () => {
    expect(getReadingStatusCounts(memos)).toEqual({
      wantToRead: 0,
      reading: 1,
      finished: 1,
      paused: 0,
    })
  })
})

import { readingStatuses } from './constants'
import type {
  ReadingMemo,
  ReadingMemoFilters,
  ReadingStatus,
  ReadingStatusCounts,
  ReadingMemoTagFilter,
  Tag,
} from './types'

export const filterReadingMemos = (
  memos: readonly ReadingMemo[],
  filters: ReadingMemoFilters,
): ReadingMemo[] =>
  memos.filter(
    (memo) =>
      matchesKeyword(memo, filters.keyword) &&
      matchesStatus(memo, filters.status) &&
      matchesTag(memo, filters.tag),
  )

export const getAvailableTags = (memos: readonly ReadingMemo[]): Tag[] => {
  const tags = new Map<string, Tag>()

  for (const memo of memos) {
    for (const tag of memo.tags) {
      const normalizedTag = tag.toLowerCase()

      if (!tags.has(normalizedTag)) {
        tags.set(normalizedTag, tag)
      }
    }
  }

  return [...tags.values()].sort((left, right) => left.localeCompare(right))
}

export const getReadingStatusCounts = (
  memos: readonly ReadingMemo[],
): ReadingStatusCounts => {
  const counts = readingStatuses.reduce(
    (result, status) => ({
      ...result,
      [status]: 0,
    }),
    {} as ReadingStatusCounts,
  )

  for (const memo of memos) {
    counts[memo.status] += 1
  }

  return counts
}

const matchesKeyword = (memo: ReadingMemo, keyword: string): boolean => {
  const normalizedKeyword = keyword.trim().toLowerCase()

  if (normalizedKeyword.length === 0) {
    return true
  }

  return [memo.title, memo.author ?? '', memo.note].some((searchTarget) =>
    searchTarget.toLowerCase().includes(normalizedKeyword),
  )
}

const matchesStatus = (
  memo: ReadingMemo,
  status: 'all' | ReadingStatus,
): boolean => status === 'all' || memo.status === status

const matchesTag = (memo: ReadingMemo, tag: ReadingMemoTagFilter): boolean => {
  if (tag.kind === 'all') {
    return true
  }

  const normalizedTag = tag.value.toLowerCase()

  return memo.tags.some(
    (memoTag) => memoTag.toLowerCase() === normalizedTag,
  )
}

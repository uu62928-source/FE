import { ratingOptions, readingMemoValidationLimits, readingStatuses } from './constants'
import type { Rating, ReadingMemo, ReadingStatus } from './types'

export const READING_MEMOS_STORAGE_KEY = 'reading-memos'

export type ReadingMemoStorageArea = {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

export type ReadingMemoStorage = {
  load: () => Promise<ReadingMemo[]>
  saveAll: (memos: readonly ReadingMemo[]) => Promise<void>
}

export const createReadingMemoStorage = (
  storageArea: ReadingMemoStorageArea = getDefaultStorageArea(),
): ReadingMemoStorage => ({
  load: () => loadReadingMemos(storageArea),
  saveAll: (memos) => saveReadingMemos(memos, storageArea),
})

export const loadReadingMemos = async (
  storageArea: ReadingMemoStorageArea = getDefaultStorageArea(),
): Promise<ReadingMemo[]> => {
  const storedValue = storageArea.getItem(READING_MEMOS_STORAGE_KEY)

  if (storedValue === null) {
    return []
  }

  return parseStoredReadingMemos(storedValue)
}

export const saveReadingMemos = async (
  memos: readonly ReadingMemo[],
  storageArea: ReadingMemoStorageArea = getDefaultStorageArea(),
): Promise<void> => {
  storageArea.setItem(READING_MEMOS_STORAGE_KEY, JSON.stringify(memos))
}

export const parseStoredReadingMemos = (storedValue: string): ReadingMemo[] => {
  let parsedValue: unknown

  try {
    parsedValue = JSON.parse(storedValue)
  } catch {
    throw new Error('保存済みデータのJSON解析に失敗しました。')
  }

  if (!Array.isArray(parsedValue)) {
    throw new Error('保存済みデータの形式が不正です。')
  }

  return parsedValue.map(parseStoredReadingMemo)
}

const parseStoredReadingMemo = (value: unknown): ReadingMemo => {
  if (!isRecord(value)) {
    throw new Error('読書メモの形式が不正です。')
  }

  const {
    id,
    title,
    author,
    status,
    rating,
    tags,
    note,
    createdAt,
    updatedAt,
  } = value

  if (typeof id !== 'string' || id.length === 0) {
    throw new Error('読書メモIDの形式が不正です。')
  }

  if (
    typeof title !== 'string' ||
    title.trim().length === 0 ||
    title.length > readingMemoValidationLimits.titleMaxLength
  ) {
    throw new Error('読書メモタイトルの形式が不正です。')
  }

  if (
    author !== undefined &&
    (typeof author !== 'string' ||
      author.length > readingMemoValidationLimits.authorMaxLength)
  ) {
    throw new Error('著者の形式が不正です。')
  }

  if (!isReadingStatus(status)) {
    throw new Error('読書状態の形式が不正です。')
  }

  if (rating !== undefined && !isRating(rating)) {
    throw new Error('評価の形式が不正です。')
  }

  if (!isValidTags(tags)) {
    throw new Error('タグの形式が不正です。')
  }

  if (
    typeof note !== 'string' ||
    note.length > readingMemoValidationLimits.noteMaxLength
  ) {
    throw new Error('メモ本文の形式が不正です。')
  }

  if (typeof createdAt !== 'string' || createdAt.length === 0) {
    throw new Error('作成日時の形式が不正です。')
  }

  if (typeof updatedAt !== 'string' || updatedAt.length === 0) {
    throw new Error('更新日時の形式が不正です。')
  }

  const memo: ReadingMemo = {
    id,
    title,
    status,
    tags,
    note,
    createdAt,
    updatedAt,
  }

  if (author !== undefined) {
    memo.author = author
  }

  if (rating !== undefined) {
    memo.rating = rating
  }

  return memo
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const getDefaultStorageArea = (): ReadingMemoStorageArea => {
  if (typeof localStorage === 'undefined') {
    throw new Error('localStorageを利用できない環境です。')
  }

  return localStorage
}

const isReadingStatus = (value: unknown): value is ReadingStatus =>
  typeof value === 'string' &&
  readingStatuses.some((status) => status === value)

const isRating = (value: unknown): value is Rating =>
  typeof value === 'number' && ratingOptions.some((rating) => rating === value)

const isValidTags = (value: unknown): value is string[] => {
  if (!Array.isArray(value)) {
    return false
  }

  if (value.length > readingMemoValidationLimits.tagsMaxCount) {
    return false
  }

  const normalizedTags = new Set<string>()

  return value.every((tag) => {
    if (
      typeof tag !== 'string' ||
      tag.trim().length === 0 ||
      tag.length > readingMemoValidationLimits.tagMaxLength
    ) {
      return false
    }

    const normalizedTag = tag.toLowerCase()

    if (normalizedTags.has(normalizedTag)) {
      return false
    }

    normalizedTags.add(normalizedTag)
    return true
  })
}

import type {
  CreateReadingMemoInput,
  ReadingMemo,
  ReadingMemoId,
  UpdateReadingMemoInput,
} from './types'

export type CreateReadingMemoContext = {
  generateId: () => ReadingMemoId
  getNow: () => string
}

export type UpdateReadingMemoContext = {
  getNow: () => string
}

export const createReadingMemo = (
  input: CreateReadingMemoInput,
  context: CreateReadingMemoContext,
): ReadingMemo => {
  const now = context.getNow()
  const memo: ReadingMemo = {
    id: context.generateId(),
    title: input.title,
    status: input.status,
    tags: input.tags,
    note: input.note,
    createdAt: now,
    updatedAt: now,
  }

  if (input.author !== undefined) {
    memo.author = input.author
  }

  if (input.rating !== undefined) {
    memo.rating = input.rating
  }

  return memo
}

export const updateReadingMemo = (
  memos: readonly ReadingMemo[],
  id: ReadingMemoId,
  input: UpdateReadingMemoInput,
  context: UpdateReadingMemoContext,
): ReadingMemo[] =>
  memos.map((memo) => {
    if (memo.id !== id) {
      return memo
    }

    const updatedMemo: ReadingMemo = {
      id: memo.id,
      title: input.title,
      status: input.status,
      tags: input.tags,
      note: input.note,
      createdAt: memo.createdAt,
      updatedAt: context.getNow(),
    }

    if (input.author !== undefined) {
      updatedMemo.author = input.author
    }

    if (input.rating !== undefined) {
      updatedMemo.rating = input.rating
    }

    return updatedMemo
  })

export const deleteReadingMemo = (
  memos: readonly ReadingMemo[],
  id: ReadingMemoId,
): ReadingMemo[] => memos.filter((memo) => memo.id !== id)

export const sortReadingMemosByUpdatedAt = (
  memos: readonly ReadingMemo[],
): ReadingMemo[] =>
  [...memos].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))

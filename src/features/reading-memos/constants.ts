import type {
  Rating,
  ReadingMemoFormValues,
  ReadingStatus,
} from './types'

export const readingStatuses = [
  'wantToRead',
  'reading',
  'finished',
  'paused',
] as const satisfies readonly ReadingStatus[]

export const readingStatusLabels = {
  wantToRead: '読みたい',
  reading: '読書中',
  finished: '読了',
  paused: '中断',
} as const satisfies Record<ReadingStatus, string>

export const ratingOptions = [
  0.5,
  1,
  1.5,
  2,
  2.5,
  3,
  3.5,
  4,
  4.5,
  5,
] as const satisfies readonly Rating[]

export const initialReadingMemoFormValues: ReadingMemoFormValues = {
  title: '',
  author: '',
  status: 'wantToRead',
  rating: '',
  tagsText: '',
  note: '',
}

export const readingMemoValidationLimits = {
  titleMaxLength: 100,
  authorMaxLength: 100,
  tagMaxLength: 20,
  tagsMaxCount: 10,
  noteMaxLength: 2000,
} as const

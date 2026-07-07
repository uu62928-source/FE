import { readingStatusLabels } from '../constants'
import type { ReadingStatus } from '../types'

export const statusClassNames: Record<ReadingStatus, string> = {
  wantToRead: 'status-want',
  reading: 'status-reading',
  finished: 'status-finished',
  paused: 'status-paused',
}

export const formatRating = (rating: number | undefined) =>
  rating === undefined ? '未評価' : `${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}`

export const getRatingLabel = (rating: number | undefined) =>
  rating === undefined ? '評価 未設定' : `評価 ${rating}/5`

export const formatRatingOption = (rating: number) =>
  `${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}`

export const getRatingPercent = (rating: number | undefined) =>
  `${(rating ?? 0) * 20}%`

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value))

export const getNotePreview = (note: string) => {
  if (note.trim().length === 0) {
    return 'メモ本文はありません。'
  }

  return note.length > 80 ? `${note.slice(0, 80)}...` : note
}

export const getReadingStatusLabel = (status: ReadingStatus) =>
  readingStatusLabels[status]

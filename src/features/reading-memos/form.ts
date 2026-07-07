import { ratingOptions, readingMemoValidationLimits, readingStatuses } from './constants'
import type {
  CreateReadingMemoInput,
  Rating,
  ReadingMemoFormErrors,
  ReadingMemoFormValues,
  ReadingStatus,
  Tag,
  UpdateReadingMemoInput,
} from './types'

type ParseReadingMemoFormSuccess = {
  success: true
  data: CreateReadingMemoInput
}

type ParseReadingMemoFormFailure = {
  success: false
  errors: ReadingMemoFormErrors
}

export type ParseReadingMemoFormResult =
  | ParseReadingMemoFormSuccess
  | ParseReadingMemoFormFailure

export const normalizeTags = (tagsText: string): Tag[] => {
  const uniqueTags = new Map<string, Tag>()

  for (const tag of tagsText.split(',')) {
    const trimmedTag = tag.trim()

    if (trimmedTag.length === 0) {
      continue
    }

    const normalizedKey = trimmedTag.toLocaleLowerCase()

    if (!uniqueTags.has(normalizedKey)) {
      uniqueTags.set(normalizedKey, trimmedTag)
    }
  }

  return [...uniqueTags.values()]
}

export const validateReadingMemoForm = (
  values: ReadingMemoFormValues,
): ReadingMemoFormErrors => {
  const errors: ReadingMemoFormErrors = {}
  const title = values.title.trim()
  const author = values.author.trim()
  const tags = normalizeTags(values.tagsText)

  if (title.length === 0) {
    errors.title = 'タイトルを入力してください。'
  } else if (title.length > readingMemoValidationLimits.titleMaxLength) {
    errors.title = `タイトルは${readingMemoValidationLimits.titleMaxLength}文字以内で入力してください。`
  }

  if (author.length > readingMemoValidationLimits.authorMaxLength) {
    errors.author = `著者は${readingMemoValidationLimits.authorMaxLength}文字以内で入力してください。`
  }

  if (!isReadingStatus(values.status)) {
    errors.status = '読書状態を選択してください。'
  }

  if (values.rating !== '' && !isRating(values.rating)) {
    errors.rating = '評価は1〜5から選択してください。'
  }

  if (tags.length > readingMemoValidationLimits.tagsMaxCount) {
    errors.tagsText = `タグは${readingMemoValidationLimits.tagsMaxCount}個以内で入力してください。`
  } else {
    const tooLongTag = tags.find(
      (tag) => tag.length > readingMemoValidationLimits.tagMaxLength,
    )

    if (tooLongTag !== undefined) {
      errors.tagsText = `タグは1つ${readingMemoValidationLimits.tagMaxLength}文字以内で入力してください。`
    }
  }

  if (values.note.length > readingMemoValidationLimits.noteMaxLength) {
    errors.note = `メモ本文は${readingMemoValidationLimits.noteMaxLength}文字以内で入力してください。`
  }

  return errors
}

export const parseReadingMemoForm = (
  values: ReadingMemoFormValues,
): ParseReadingMemoFormResult => {
  const errors = validateReadingMemoForm(values)

  if (hasFormErrors(errors)) {
    return {
      success: false,
      errors,
    }
  }

  const data: CreateReadingMemoInput & UpdateReadingMemoInput = {
    title: values.title.trim(),
    status: values.status,
    tags: normalizeTags(values.tagsText),
    note: values.note,
  }

  const author = values.author.trim()

  if (author.length > 0) {
    data.author = author
  }

  if (values.rating !== '') {
    data.rating = Number(values.rating) as Rating
  }

  return {
    success: true,
    data,
  }
}

const hasFormErrors = (errors: ReadingMemoFormErrors): boolean =>
  Object.keys(errors).length > 0

const isReadingStatus = (value: string): value is ReadingStatus =>
  readingStatuses.some((status) => status === value)

const isRating = (value: string): value is `${Rating}` =>
  ratingOptions.some((rating) => String(rating) === value)

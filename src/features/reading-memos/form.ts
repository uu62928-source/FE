import { ratingOptions, readingMemoValidationLimits, readingStatuses } from './constants'
import type {
  CreateReadingMemoInput,
  Rating,
  ReadingMemoFormErrors,
  ReadingMemoFormValues,
  ReadingStatus,
  Tag,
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

export type ReadingMemoFormFieldName = keyof ReadingMemoFormValues

export const normalizeTags = (tagsText: string): Tag[] => {
  const uniqueTags = new Map<string, Tag>()

  for (const tag of tagsText.split(',')) {
    const trimmedTag = tag.trim()

    if (trimmedTag.length === 0) {
      continue
    }

    const normalizedKey = trimmedTag.toLowerCase()

    if (!uniqueTags.has(normalizedKey)) {
      uniqueTags.set(normalizedKey, trimmedTag)
    }
  }

  return [...uniqueTags.values()]
}

export const validateReadingMemoFormField = (
  name: ReadingMemoFormFieldName,
  values: ReadingMemoFormValues,
): string | undefined => {
  const title = values.title.trim()
  const author = values.author.trim()
  const tags = normalizeTags(values.tagsText)

  switch (name) {
    case 'title':
      if (title.length === 0) {
        return 'タイトルを入力してください。'
      }

      if (title.length > readingMemoValidationLimits.titleMaxLength) {
        return `タイトルは${readingMemoValidationLimits.titleMaxLength}文字以内で入力してください。`
      }

      return undefined

    case 'author':
      return author.length > readingMemoValidationLimits.authorMaxLength
        ? `著者は${readingMemoValidationLimits.authorMaxLength}文字以内で入力してください。`
        : undefined

    case 'status':
      return isReadingStatus(values.status)
        ? undefined
        : '読書状態を選択してください。'

    case 'rating':
      return values.rating === '' || isRating(values.rating)
        ? undefined
        : '評価は0.5〜5から選択してください。'

    case 'tagsText': {
      if (tags.length > readingMemoValidationLimits.tagsMaxCount) {
        return `タグは${readingMemoValidationLimits.tagsMaxCount}個以内で入力してください。`
      }

      const tooLongTag = tags.find(
        (tag) => tag.length > readingMemoValidationLimits.tagMaxLength,
      )

      return tooLongTag === undefined
        ? undefined
        : `タグは1つ${readingMemoValidationLimits.tagMaxLength}文字以内で入力してください。`
    }

    case 'note':
      return values.note.length > readingMemoValidationLimits.noteMaxLength
        ? `メモ本文は${readingMemoValidationLimits.noteMaxLength}文字以内で入力してください。`
        : undefined
  }
}

export const validateReadingMemoForm = (
  values: ReadingMemoFormValues,
): ReadingMemoFormErrors => {
  const errors: ReadingMemoFormErrors = {}

  for (const name of Object.keys(values) as ReadingMemoFormFieldName[]) {
    const error = validateReadingMemoFormField(name, values)

    if (error !== undefined) {
      errors[name] = error
    }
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

  const data: CreateReadingMemoInput = {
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

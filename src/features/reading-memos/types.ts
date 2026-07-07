export type ReadingMemoId = string

export type ReadingStatus =
  | 'wantToRead'
  | 'reading'
  | 'finished'
  | 'paused'

export type Rating = 1 | 2 | 3 | 4 | 5

export type Tag = string

export type ReadingMemo = {
  id: ReadingMemoId
  title: string
  author?: string
  status: ReadingStatus
  rating?: Rating
  tags: Tag[]
  note: string
  createdAt: string
  updatedAt: string
}

export type ReadingMemoFormValues = {
  title: string
  author: string
  status: ReadingStatus
  rating: '' | '1' | '2' | '3' | '4' | '5'
  tagsText: string
  note: string
}

export type ReadingMemoFormErrors = Partial<{
  title: string
  author: string
  status: string
  rating: string
  tagsText: string
  note: string
}>

export type ReadingMemoFilters = {
  keyword: string
  status: 'all' | ReadingStatus
  tag: ReadingMemoTagFilter
}

export type ReadingMemoTagFilter =
  | { kind: 'all' }
  | { kind: 'tag'; value: Tag }

export type ReadingStatusCounts = Record<ReadingStatus, number>

export type CreateReadingMemoInput = {
  title: string
  author?: string
  status: ReadingStatus
  rating?: Rating
  tags: Tag[]
  note: string
}

export type UpdateReadingMemoInput = CreateReadingMemoInput

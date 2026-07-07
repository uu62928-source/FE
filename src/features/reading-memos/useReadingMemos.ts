import { useCallback, useEffect, useMemo, useState } from 'react'
import { initialReadingMemoFormValues } from './constants'
import {
  createReadingMemo,
  deleteReadingMemo as removeReadingMemo,
  sortReadingMemosByUpdatedAt,
  updateReadingMemo,
} from './domain'
import { parseReadingMemoForm } from './form'
import {
  filterReadingMemos,
  getAvailableTags,
  getReadingStatusCounts,
} from './selectors'
import { createReadingMemoStorage } from './storage'
import type {
  ReadingMemo,
  ReadingMemoFilters,
  ReadingMemoFormErrors,
  ReadingMemoFormValues,
  ReadingMemoId,
  ReadingStatusCounts,
  Tag,
} from './types'
import type { ReadingMemoStorage } from './storage'

export type AsyncState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success' }
  | { status: 'error'; message: string }

export type UseReadingMemosOptions = {
  storage?: ReadingMemoStorage
  generateId?: () => ReadingMemoId
  getNow?: () => string
}

export type UseReadingMemosResult = {
  memos: ReadingMemo[]
  visibleMemos: ReadingMemo[]
  availableTags: Tag[]
  statusCounts: ReadingStatusCounts
  filters: ReadingMemoFilters
  formValues: ReadingMemoFormValues
  formErrors: ReadingMemoFormErrors
  editingMemoId: ReadingMemoId | undefined
  loadState: AsyncState
  saveState: AsyncState
  deleteState: AsyncState
  updateFormValue: <Name extends keyof ReadingMemoFormValues>(
    name: Name,
    value: ReadingMemoFormValues[Name],
  ) => void
  updateFilters: (filters: Partial<ReadingMemoFilters>) => void
  startCreate: () => void
  startEdit: (id: ReadingMemoId) => void
  cancelEdit: () => void
  submitForm: () => Promise<void>
  deleteMemo: (id: ReadingMemoId) => Promise<void>
}

const initialFilters: ReadingMemoFilters = {
  keyword: '',
  status: 'all',
  tag: { kind: 'all' },
}

const createDefaultId = (): ReadingMemoId => crypto.randomUUID()

const getDefaultNow = (): string => new Date().toISOString()

const getErrorMessage = (error: unknown, fallbackMessage: string): string => {
  if (error instanceof Error && error.message.length > 0) {
    return error.message
  }

  return fallbackMessage
}

const toReadingMemoFormValues = (
  memo: ReadingMemo,
): ReadingMemoFormValues => ({
  title: memo.title,
  author: memo.author ?? '',
  status: memo.status,
  rating:
    memo.rating === undefined
      ? ''
      : (String(memo.rating) as ReadingMemoFormValues['rating']),
  tagsText: memo.tags.join(', '),
  note: memo.note,
})

export const useReadingMemos = (
  options: UseReadingMemosOptions = {},
): UseReadingMemosResult => {
  const storage = useMemo(
    () => options.storage ?? createReadingMemoStorage(),
    [options.storage],
  )
  const generateId = options.generateId ?? createDefaultId
  const getNow = options.getNow ?? getDefaultNow
  const [memos, setMemos] = useState<ReadingMemo[]>([])
  const [filters, setFilters] = useState<ReadingMemoFilters>(initialFilters)
  const [formValues, setFormValues] = useState<ReadingMemoFormValues>(
    initialReadingMemoFormValues,
  )
  const [formErrors, setFormErrors] = useState<ReadingMemoFormErrors>({})
  const [editingMemoId, setEditingMemoId] = useState<ReadingMemoId>()
  const [loadState, setLoadState] = useState<AsyncState>({ status: 'idle' })
  const [saveState, setSaveState] = useState<AsyncState>({ status: 'idle' })
  const [deleteState, setDeleteState] = useState<AsyncState>({ status: 'idle' })

  useEffect(() => {
    let isActive = true

    const loadMemos = async () => {
      setLoadState({ status: 'loading' })

      try {
        const loadedMemos = await storage.load()

        if (!isActive) {
          return
        }

        setMemos(sortReadingMemosByUpdatedAt(loadedMemos))
        setLoadState({ status: 'success' })
      } catch (error) {
        if (!isActive) {
          return
        }

        setLoadState({
          status: 'error',
          message: getErrorMessage(
            error,
            '読書メモの読み込みに失敗しました。',
          ),
        })
      }
    }

    void loadMemos()

    return () => {
      isActive = false
    }
  }, [storage])

  const visibleMemos = useMemo(
    () => sortReadingMemosByUpdatedAt(filterReadingMemos(memos, filters)),
    [filters, memos],
  )

  const availableTags = useMemo(() => getAvailableTags(memos), [memos])

  const statusCounts = useMemo(() => getReadingStatusCounts(memos), [memos])

  const updateFormValue = useCallback(
    <Name extends keyof ReadingMemoFormValues>(
      name: Name,
      value: ReadingMemoFormValues[Name],
    ) => {
      setFormValues((currentValues) => ({
        ...currentValues,
        [name]: value,
      }))
      setFormErrors((currentErrors) => {
        const { [name]: _removedError, ...remainingErrors } = currentErrors
        return remainingErrors
      })
      setSaveState({ status: 'idle' })
    },
    [],
  )

  const updateFilters = useCallback((nextFilters: Partial<ReadingMemoFilters>) => {
    setFilters((currentFilters) => ({
      ...currentFilters,
      ...nextFilters,
    }))
  }, [])

  const startCreate = useCallback(() => {
    setEditingMemoId(undefined)
    setFormValues(initialReadingMemoFormValues)
    setFormErrors({})
    setSaveState({ status: 'idle' })
  }, [])

  const startEdit = useCallback(
    (id: ReadingMemoId) => {
      const memo = memos.find((currentMemo) => currentMemo.id === id)

      if (memo === undefined) {
        return
      }

      setEditingMemoId(id)
      setFormValues(toReadingMemoFormValues(memo))
      setFormErrors({})
      setSaveState({ status: 'idle' })
    },
    [memos],
  )

  const cancelEdit = useCallback(() => {
    setEditingMemoId(undefined)
    setFormValues(initialReadingMemoFormValues)
    setFormErrors({})
    setSaveState({ status: 'idle' })
  }, [])

  const submitForm = useCallback(async () => {
    const parseResult = parseReadingMemoForm(formValues)

    if (!parseResult.success) {
      setFormErrors(parseResult.errors)
      setSaveState({ status: 'idle' })
      return
    }

    setSaveState({ status: 'loading' })

    const editingMemo =
      editingMemoId === undefined
        ? undefined
        : memos.find((memo) => memo.id === editingMemoId)

    if (editingMemoId !== undefined && editingMemo === undefined) {
      setSaveState({
        status: 'error',
        message: '編集対象の読書メモが見つかりませんでした。',
      })
      return
    }

    const nextMemos =
      editingMemoId === undefined
        ? [
            ...memos,
            createReadingMemo(parseResult.data, {
              generateId,
              getNow,
            }),
          ]
        : updateReadingMemo(memos, editingMemoId, parseResult.data, { getNow })

    try {
      await storage.saveAll(nextMemos)
      setMemos(sortReadingMemosByUpdatedAt(nextMemos))
      setEditingMemoId(undefined)
      setFormValues(initialReadingMemoFormValues)
      setFormErrors({})
      setSaveState({ status: 'success' })
    } catch (error) {
      setSaveState({
        status: 'error',
        message: getErrorMessage(error, '読書メモの保存に失敗しました。'),
      })
    }
  }, [editingMemoId, formValues, generateId, getNow, memos, storage])

  const deleteMemo = useCallback(
    async (id: ReadingMemoId) => {
      setDeleteState({ status: 'loading' })
      const nextMemos = removeReadingMemo(memos, id)

      try {
        await storage.saveAll(nextMemos)
        setMemos(sortReadingMemosByUpdatedAt(nextMemos))

        if (editingMemoId === id) {
          setEditingMemoId(undefined)
          setFormValues(initialReadingMemoFormValues)
          setFormErrors({})
        }

        setDeleteState({ status: 'success' })
      } catch (error) {
        setDeleteState({
          status: 'error',
          message: getErrorMessage(error, '読書メモの削除に失敗しました。'),
        })
      }
    },
    [editingMemoId, memos, storage],
  )

  return {
    memos,
    visibleMemos,
    availableTags,
    statusCounts,
    filters,
    formValues,
    formErrors,
    editingMemoId,
    loadState,
    saveState,
    deleteState,
    updateFormValue,
    updateFilters,
    startCreate,
    startEdit,
    cancelEdit,
    submitForm,
    deleteMemo,
  }
}

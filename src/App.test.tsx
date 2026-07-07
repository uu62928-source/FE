import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from './App'
import { READING_MEMOS_STORAGE_KEY } from './features/reading-memos'
import type { ReadingMemo } from './features/reading-memos'

const createMemo = (memo: Partial<ReadingMemo> = {}): ReadingMemo => {
  const baseMemo: ReadingMemo = {
    id: memo.id ?? 'memo-1',
    title: memo.title ?? 'リファクタリング',
    author: memo.author ?? 'Martin Fowler',
    status: memo.status ?? 'wantToRead',
    tags: memo.tags ?? ['設計'],
    note: memo.note ?? '既存コードの改善について読む。',
    createdAt: memo.createdAt ?? '2026-07-01T00:00:00.000Z',
    updatedAt: memo.updatedAt ?? '2026-07-01T00:00:00.000Z',
  }

  return memo.rating === undefined ? baseMemo : { ...baseMemo, rating: memo.rating }
}

const saveStoredMemos = (memos: ReadingMemo[]) => {
  window.localStorage.setItem(READING_MEMOS_STORAGE_KEY, JSON.stringify(memos))
}

const getFilterRegion = async () =>
  screen.findByRole('region', { name: '一覧を絞り込む' })

describe('App', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    window.localStorage.clear()
  })

  it('メモを追加できる', async () => {
    const user = userEvent.setup()

    render(<App />)

    const formRegion = screen.getByRole('region', { name: '読書メモを追加' })

    await user.type(within(formRegion).getByLabelText('タイトル'), '達人プログラマー')
    await user.type(within(formRegion).getByLabelText('著者'), 'Andrew Hunt')
    await user.selectOptions(
      within(formRegion).getByLabelText('読書状態'),
      'reading',
    )
    await user.click(within(formRegion).getByRole('radio', { name: '評価 5/5' }))
    await user.type(within(formRegion).getByLabelText('タグ'), '設計')
    await user.click(within(formRegion).getByRole('button', { name: '追加' }))
    await user.type(within(formRegion).getByLabelText('タグ'), 'TypeScript')
    await user.click(within(formRegion).getByRole('button', { name: '追加' }))
    await user.type(
      within(formRegion).getByLabelText('メモ本文'),
      '実践の指針をメモする。',
    )
    await user.click(within(formRegion).getByRole('button', { name: '保存' }))

    expect(await screen.findByText('達人プログラマー')).toBeInTheDocument()
    expect(screen.getByText('Andrew Hunt')).toBeInTheDocument()
    expect(
      within(screen.getByRole('region', { name: '読書メモ一覧' })).getByLabelText(
        '評価 5/5',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('保存しました。')).toBeInTheDocument()
  })

  it('初期表示でタイトル必須エラーを表示し、保存できない', () => {
    render(<App />)

    const formRegion = screen.getByRole('region', { name: '読書メモを追加' })
    const titleInput = within(formRegion).getByLabelText('タイトル')

    expect(screen.getByText('タイトルを入力してください。')).toBeInTheDocument()
    expect(titleInput).toHaveAttribute('aria-invalid', 'true')
    expect(within(formRegion).getByRole('button', { name: '保存' })).toBeDisabled()
  })

  it('入力中にタイトル必須エラーを解消できる', async () => {
    const user = userEvent.setup()

    render(<App />)

    const formRegion = screen.getByRole('region', { name: '読書メモを追加' })
    const titleInput = within(formRegion).getByLabelText('タイトル')
    const saveButton = within(formRegion).getByRole('button', { name: '保存' })

    expect(saveButton).toBeDisabled()
    expect(screen.getByText('タイトルを入力してください。')).toBeInTheDocument()
    expect(titleInput).toHaveAttribute('aria-invalid', 'true')

    await user.type(titleInput, '読みたい本')

    await waitFor(() => {
      expect(screen.queryByText('タイトルを入力してください。')).not.toBeInTheDocument()
    })
    expect(titleInput).toHaveAttribute('aria-invalid', 'false')
    expect(saveButton).toBeEnabled()
  })

  it('既存タグを登録対象に追加して解除できる', async () => {
    const user = userEvent.setup()
    saveStoredMemos([createMemo({ tags: ['React', 'TypeScript'] })])

    render(<App />)

    expect(await screen.findByText('リファクタリング')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'React' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /既存タグから選ぶ/ }))

    const reactTagButton = screen.getByRole('button', { name: 'React' })
    const formRegion = screen.getByRole('region', { name: '読書メモを追加' })
    const tagInput = within(formRegion).getByLabelText('タグ')

    await user.click(reactTagButton)
    expect(reactTagButton).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByRole('button', { name: 'Reactを登録対象から外す' }),
    ).toBeInTheDocument()
    expect(tagInput).toHaveValue('')

    await user.click(reactTagButton)
    expect(reactTagButton).toHaveAttribute('aria-pressed', 'false')
    expect(
      screen.queryByRole('button', { name: 'Reactを登録対象から外す' }),
    ).not.toBeInTheDocument()
  })

  it('タグ入力欄の値から既存タグ候補を表示できる', async () => {
    const user = userEvent.setup()
    saveStoredMemos([
      createMemo({
        id: 'memo-1',
        tags: ['Tag01', 'Tag02', 'Tag03', 'Tag04', 'Tag05', 'Tag06'],
      }),
      createMemo({
        id: 'memo-2',
        title: 'タグが多い本',
        tags: ['Tag07', 'Tag08', 'Tag09', 'Tag10', 'Tag11', 'Tag12'],
      }),
    ])

    render(<App />)

    expect(await screen.findByText('リファクタリング')).toBeInTheDocument()

    const formRegion = screen.getByRole('region', { name: '読書メモを追加' })
    const tagInput = within(formRegion).getByLabelText('タグ')
    await user.type(tagInput, '12')

    const tag12Button = screen.getByRole('button', { name: 'Tag12' })
    expect(screen.queryByRole('button', { name: 'Tag01' })).not.toBeInTheDocument()

    await user.click(tag12Button)
    expect(
      screen.getByRole('button', { name: 'Tag12を登録対象から外す' }),
    ).toBeInTheDocument()
    expect(tagInput).toHaveValue('')
  })

  it('既存タグから選ぶボタンで既存タグを全件表示できる', async () => {
    const user = userEvent.setup()
    saveStoredMemos([
      createMemo({
        id: 'memo-1',
        tags: ['Tag01', 'Tag02', 'Tag03', 'Tag04', 'Tag05', 'Tag06'],
      }),
      createMemo({
        id: 'memo-2',
        title: 'タグが多い本',
        tags: ['Tag07', 'Tag08', 'Tag09', 'Tag10', 'Tag11', 'Tag12'],
      }),
    ])

    render(<App />)

    expect(await screen.findByText('リファクタリング')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /既存タグから選ぶ/ }))

    expect(screen.getByRole('button', { name: 'Tag01' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tag12' })).toBeInTheDocument()
  })

  it('キーワード、状態、タグで一覧を絞り込める', async () => {
    const user = userEvent.setup()
    saveStoredMemos([
      createMemo({
        id: 'memo-1',
        title: 'リファクタリング',
        status: 'wantToRead',
        tags: ['設計'],
      }),
      createMemo({
        id: 'memo-2',
        title: 'React実践入門',
        author: '山田太郎',
        status: 'reading',
        tags: ['React'],
        note: 'Hooksの使い方を確認する。',
        updatedAt: '2026-07-02T00:00:00.000Z',
      }),
    ])

    render(<App />)

    expect(await screen.findByText('リファクタリング')).toBeInTheDocument()
    expect(screen.getByText('React実践入門')).toBeInTheDocument()

    const filterRegion = await getFilterRegion()

    await user.type(within(filterRegion).getByLabelText('キーワード'), 'react')
    expect(screen.queryByText('リファクタリング')).not.toBeInTheDocument()
    expect(screen.getByText('React実践入門')).toBeInTheDocument()

    await user.selectOptions(
      within(filterRegion).getByLabelText('読書状態'),
      'wantToRead',
    )
    expect(screen.getByText('読書メモが見つかりません')).toBeInTheDocument()

    await user.selectOptions(
      within(filterRegion).getByLabelText('読書状態'),
      'reading',
    )
    await user.selectOptions(within(filterRegion).getByLabelText('タグ'), 'tag:React')
    expect(screen.getByText('React実践入門')).toBeInTheDocument()
  })

  it('編集開始後に保存できる', async () => {
    const user = userEvent.setup()
    saveStoredMemos([createMemo()])

    render(<App />)

    expect(await screen.findByText('リファクタリング')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '編集' }))

    const formRegion = screen.getByRole('region', { name: '読書メモを編集' })
    const titleInput = within(formRegion).getByLabelText('タイトル')
    await user.clear(titleInput)
    await user.type(titleInput, 'リファクタリング 第2版')
    await user.click(within(formRegion).getByRole('button', { name: '保存' }))

    expect(await screen.findByText('リファクタリング 第2版')).toBeInTheDocument()
    expect(screen.queryByText('リファクタリング')).not.toBeInTheDocument()
  })

  it('削除確認ダイアログを表示し、キャンセルできる', async () => {
    const user = userEvent.setup()
    saveStoredMemos([createMemo()])

    render(<App />)

    expect(await screen.findByText('リファクタリング')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '削除' }))

    const dialog = screen.getByRole('dialog', {
      name: '読書メモを削除しますか？',
    })
    expect(dialog).toHaveTextContent(
      '「リファクタリング」を一覧から削除します。',
    )

    await user.click(within(dialog).getByRole('button', { name: 'キャンセル' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(screen.getByText('リファクタリング')).toBeInTheDocument()
  })
})

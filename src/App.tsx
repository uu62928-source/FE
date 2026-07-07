import { useState } from 'react'
import './App.css'
import {
  readingStatusLabels,
  readingStatuses,
  useReadingMemos,
} from './features/reading-memos'
import { ConfirmDialog } from './features/reading-memos/components/ConfirmDialog'
import { MemoCard } from './features/reading-memos/components/MemoCard'
import { MemoFilters } from './features/reading-memos/components/MemoFilters'
import { MemoForm } from './features/reading-memos/components/MemoForm'
import type {
  ReadingMemoId,
  ReadingStatusCounts,
} from './features/reading-memos'

type StatusStatsProps = {
  statusCounts: ReadingStatusCounts
}

const StatusStats = ({ statusCounts }: StatusStatsProps) => (
  <section className="stats" aria-label="読書状態の件数">
    {readingStatuses.map((status) => (
      <div className="stat-item" key={status}>
        <span>{readingStatusLabels[status]}</span>
        <strong>{statusCounts[status]}</strong>
      </div>
    ))}
  </section>
)

export const App = () => {
  const [deletingMemoId, setDeletingMemoId] = useState<ReadingMemoId>()
  const {
    availableTags,
    canSubmitForm,
    cancelEdit,
    deleteMemo,
    deleteState,
    editingMemoId,
    filters,
    formErrors,
    formValues,
    hasVisibleFormErrors,
    loadState,
    saveState,
    startCreate,
    startEdit,
    statusCounts,
    submitForm,
    updateFilters,
    updateFormValue,
    validateFormField,
    visibleMemos,
  } = useReadingMemos()

  const deletingMemo = visibleMemos.find((memo) => memo.id === deletingMemoId)

  const handleConfirmDelete = () => {
    if (deletingMemoId === undefined) {
      return
    }

    void deleteMemo(deletingMemoId).finally(() => {
      setDeletingMemoId(undefined)
    })
  }

  return (
    <main className="app">
      <header className="app-hero">
        <div className="hero-copy">
          <p className="eyebrow">Reading Memo</p>
          <h1>読書メモアプリ</h1>
          <p>
            読みたい本、読書中の本、読み終えた本をメモとタグで整理します。
          </p>
        </div>
      </header>

      <StatusStats statusCounts={statusCounts} />

      {loadState.status === 'error' && (
        <p className="alert" role="alert">
          {loadState.message}
        </p>
      )}
      {loadState.status === 'loading' && (
        <p className="status-message" role="status">
          読み込み中...
        </p>
      )}

      <section className="layout">
        <MemoForm
          availableTags={availableTags}
          editingMemoId={editingMemoId}
          formValues={formValues}
          formErrors={formErrors}
          hasVisibleFormErrors={hasVisibleFormErrors}
          canSubmitForm={canSubmitForm}
          saveState={saveState}
          updateFormValue={updateFormValue}
          validateFormField={validateFormField}
          submitForm={submitForm}
          cancelEdit={cancelEdit}
        />

        <section className="panel list-panel" aria-labelledby="memo-list-heading">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Library</p>
              <h2 id="memo-list-heading">読書メモ一覧</h2>
            </div>
            <span className="result-count">{visibleMemos.length}件</span>
          </div>

          <MemoFilters
            filters={filters}
            availableTags={availableTags}
            updateFilters={updateFilters}
          />

          {deleteState.status === 'error' && (
            <p className="alert" role="alert">
              {deleteState.message}
            </p>
          )}

          {visibleMemos.length === 0 ? (
            <div className="empty">
              <h3>読書メモが見つかりません</h3>
              <p>
                条件を変えるか、新しい読書メモを追加して本棚を育てましょう。
              </p>
              <button className="primary-button" type="button" onClick={startCreate}>
                読書メモを追加
              </button>
            </div>
          ) : (
            <ul className="memo-list">
              {visibleMemos.map((memo) => (
                <li className="memo-item" key={memo.id}>
                  <MemoCard
                    memo={memo}
                    onEdit={startEdit}
                    onRequestDelete={setDeletingMemoId}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>

      {deletingMemoId !== undefined && (
        <ConfirmDialog
          memo={deletingMemo}
          deleteState={deleteState}
          onCancel={() => setDeletingMemoId(undefined)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </main>
  )
}

import './App.css'
import {
  ratingOptions,
  readingStatusLabels,
  readingStatuses,
  useReadingMemos,
} from './features/reading-memos'
import type {
  ReadingMemoFormValues,
  ReadingMemoTagFilter,
  ReadingStatus,
} from './features/reading-memos'

const allTagValue = '__all__'

export const App = () => {
  const {
    availableTags,
    cancelEdit,
    deleteMemo,
    deleteState,
    editingMemoId,
    filters,
    formErrors,
    formValues,
    loadState,
    saveState,
    startCreate,
    startEdit,
    submitForm,
    updateFilters,
    updateFormValue,
    visibleMemos,
  } = useReadingMemos()

  const selectedTagValue =
    filters.tag.kind === 'all'
      ? allTagValue
      : `tag:${encodeURIComponent(filters.tag.value)}`

  const handleTagFilterChange = (value: string) => {
    const tag: ReadingMemoTagFilter =
      value === allTagValue
        ? { kind: 'all' }
        : { kind: 'tag', value: decodeURIComponent(value.replace(/^tag:/, '')) }

    updateFilters({ tag })
  }

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <p className="eyebrow">Reading Memo</p>
          <h1>読書メモアプリ</h1>
        </div>
        <button type="button" onClick={startCreate}>
          新規メモ
        </button>
      </header>

      {loadState.status === 'error' && (
        <p className="alert" role="alert">
          {loadState.message}
        </p>
      )}
      {loadState.status === 'loading' && (
        <p className="status" role="status">
          読み込み中...
        </p>
      )}

      <section className="toolbar" aria-label="検索と絞り込み">
        <div className="field">
          <label htmlFor="filter-keyword">キーワード</label>
          <input
            id="filter-keyword"
            type="search"
            value={filters.keyword}
            onChange={(event) => updateFilters({ keyword: event.target.value })}
            placeholder="タイトル、著者、メモ本文"
          />
        </div>

        <div className="field">
          <label htmlFor="filter-status">読書状態</label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(event) =>
              updateFilters({
                status: event.target.value as 'all' | ReadingStatus,
              })
            }
          >
            <option value="all">すべて</option>
            {readingStatuses.map((status) => (
              <option key={status} value={status}>
                {readingStatusLabels[status]}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-tag">タグ</label>
          <select
            id="filter-tag"
            value={selectedTagValue}
            onChange={(event) => handleTagFilterChange(event.target.value)}
          >
            <option value={allTagValue}>すべて</option>
            {availableTags.map((tag) => (
              <option key={tag} value={`tag:${encodeURIComponent(tag)}`}>
                {tag}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="layout">
        <section className="panel" aria-labelledby="memo-form-heading">
          <h2 id="memo-form-heading">
            {editingMemoId === undefined ? '読書メモを追加' : '読書メモを編集'}
          </h2>
          {editingMemoId !== undefined && (
            <p className="editing-status">編集中のメモがあります。</p>
          )}

          {saveState.status === 'error' && (
            <p className="alert" role="alert">
              {saveState.message}
            </p>
          )}
          {saveState.status === 'success' && (
            <p className="status" role="status">
              保存しました。
            </p>
          )}

          <form
            className="memo-form"
            onSubmit={(event) => {
              event.preventDefault()
              void submitForm()
            }}
          >
            <div className="field">
              <label htmlFor="memo-title">タイトル</label>
              <input
                id="memo-title"
                value={formValues.title}
                onChange={(event) =>
                  updateFormValue('title', event.target.value)
                }
                aria-invalid={formErrors.title !== undefined}
                aria-describedby={
                  formErrors.title === undefined ? undefined : 'memo-title-error'
                }
              />
              {formErrors.title !== undefined && (
                <p className="field-error" id="memo-title-error">
                  {formErrors.title}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="memo-author">著者</label>
              <input
                id="memo-author"
                value={formValues.author}
                onChange={(event) =>
                  updateFormValue('author', event.target.value)
                }
                aria-invalid={formErrors.author !== undefined}
                aria-describedby={
                  formErrors.author === undefined
                    ? undefined
                    : 'memo-author-error'
                }
              />
              {formErrors.author !== undefined && (
                <p className="field-error" id="memo-author-error">
                  {formErrors.author}
                </p>
              )}
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="memo-status">読書状態</label>
                <select
                  id="memo-status"
                  value={formValues.status}
                  onChange={(event) =>
                    updateFormValue(
                      'status',
                      event.target.value as ReadingStatus,
                    )
                  }
                  aria-invalid={formErrors.status !== undefined}
                  aria-describedby={
                    formErrors.status === undefined
                      ? undefined
                      : 'memo-status-error'
                  }
                >
                  {readingStatuses.map((status) => (
                    <option key={status} value={status}>
                      {readingStatusLabels[status]}
                    </option>
                  ))}
                </select>
                {formErrors.status !== undefined && (
                  <p className="field-error" id="memo-status-error">
                    {formErrors.status}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="memo-rating">評価</label>
                <select
                  id="memo-rating"
                  value={formValues.rating}
                  onChange={(event) =>
                    updateFormValue(
                      'rating',
                      event.target.value as ReadingMemoFormValues['rating'],
                    )
                  }
                  aria-invalid={formErrors.rating !== undefined}
                  aria-describedby={
                    formErrors.rating === undefined
                      ? undefined
                      : 'memo-rating-error'
                  }
                >
                  <option value="">未評価</option>
                  {ratingOptions.map((rating) => (
                    <option key={rating} value={String(rating)}>
                      {rating}
                    </option>
                  ))}
                </select>
                {formErrors.rating !== undefined && (
                  <p className="field-error" id="memo-rating-error">
                    {formErrors.rating}
                  </p>
                )}
              </div>
            </div>

            <div className="field">
              <label htmlFor="memo-tags">タグ</label>
              <input
                id="memo-tags"
                value={formValues.tagsText}
                onChange={(event) =>
                  updateFormValue('tagsText', event.target.value)
                }
                placeholder="設計, TypeScript"
                aria-invalid={formErrors.tagsText !== undefined}
                aria-describedby={
                  formErrors.tagsText === undefined
                    ? undefined
                    : 'memo-tags-error'
                }
              />
              {formErrors.tagsText !== undefined && (
                <p className="field-error" id="memo-tags-error">
                  {formErrors.tagsText}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="memo-note">メモ本文</label>
              <textarea
                id="memo-note"
                value={formValues.note}
                onChange={(event) => updateFormValue('note', event.target.value)}
                rows={5}
                aria-invalid={formErrors.note !== undefined}
                aria-describedby={
                  formErrors.note === undefined ? undefined : 'memo-note-error'
                }
              />
              {formErrors.note !== undefined && (
                <p className="field-error" id="memo-note-error">
                  {formErrors.note}
                </p>
              )}
            </div>

            <div className="actions">
              <button type="submit" disabled={saveState.status === 'loading'}>
                {saveState.status === 'loading' ? '保存中...' : '保存'}
              </button>
              <button type="button" onClick={cancelEdit}>
                キャンセル
              </button>
            </div>
          </form>
        </section>

        <section className="panel" aria-labelledby="memo-list-heading">
          <h2 id="memo-list-heading">読書メモ一覧</h2>

          {deleteState.status === 'error' && (
            <p className="alert" role="alert">
              {deleteState.message}
            </p>
          )}

          {visibleMemos.length === 0 ? (
            <p className="empty">条件に一致する読書メモはありません。</p>
          ) : (
            <ul className="memo-list">
              {visibleMemos.map((memo) => (
                <li className="memo-item" key={memo.id}>
                  <article>
                    <div className="memo-item-header">
                      <div>
                        <h3>{memo.title}</h3>
                        <p>{memo.author ?? '著者未登録'}</p>
                      </div>
                      <span>{readingStatusLabels[memo.status]}</span>
                    </div>

                    <p>{memo.note || 'メモ本文はありません。'}</p>
                    <p>評価: {memo.rating ?? '未評価'}</p>

                    {memo.tags.length > 0 && (
                      <ul className="tag-list" aria-label="タグ">
                        {memo.tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    )}

                    <div className="actions">
                      <button type="button" onClick={() => startEdit(memo.id)}>
                        編集
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('この読書メモを削除しますか？')) {
                            void deleteMemo(memo.id)
                          }
                        }}
                      >
                        削除
                      </button>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </main>
  )
}

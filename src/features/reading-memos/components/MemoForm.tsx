import { ratingOptions, readingStatusLabels, readingStatuses } from '../constants'
import type {
  AsyncState,
  UseReadingMemosResult,
} from '../useReadingMemos'
import type {
  ReadingMemoFormErrors,
  ReadingMemoFormValues,
  ReadingMemoId,
  ReadingStatus,
} from '../types'
import { formatRatingOption } from './display'

type MemoFormProps = {
  editingMemoId: ReadingMemoId | undefined
  formValues: ReadingMemoFormValues
  formErrors: ReadingMemoFormErrors
  saveState: AsyncState
  updateFormValue: UseReadingMemosResult['updateFormValue']
  submitForm: UseReadingMemosResult['submitForm']
  cancelEdit: UseReadingMemosResult['cancelEdit']
}

export const MemoForm = ({
  editingMemoId,
  formValues,
  formErrors,
  saveState,
  updateFormValue,
  submitForm,
  cancelEdit,
}: MemoFormProps) => (
  <section className="panel form-panel" aria-labelledby="memo-form-heading">
    <div className="section-heading">
      <div>
        <p className="section-kicker">Editor</p>
        <h2 id="memo-form-heading">
          {editingMemoId === undefined ? '読書メモを追加' : '読書メモを編集'}
        </h2>
      </div>
      <span className="editing-status">
        {editingMemoId === undefined ? '新規追加' : '編集中'}
      </span>
    </div>

    {saveState.status === 'error' && (
      <p className="alert" role="alert">
        {saveState.message}
      </p>
    )}
    {saveState.status === 'success' && (
      <p className="status-message" role="status">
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
          onChange={(event) => updateFormValue('title', event.target.value)}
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
          onChange={(event) => updateFormValue('author', event.target.value)}
          aria-invalid={formErrors.author !== undefined}
          aria-describedby={
            formErrors.author === undefined ? undefined : 'memo-author-error'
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
              updateFormValue('status', event.target.value as ReadingStatus)
            }
            aria-invalid={formErrors.status !== undefined}
            aria-describedby={
              formErrors.status === undefined ? undefined : 'memo-status-error'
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
              formErrors.rating === undefined ? undefined : 'memo-rating-error'
            }
          >
            <option value="">未評価</option>
            {ratingOptions.map((rating) => (
              <option key={rating} value={String(rating)}>
                {formatRatingOption(rating)}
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
          onChange={(event) => updateFormValue('tagsText', event.target.value)}
          placeholder="設計, TypeScript"
          aria-invalid={formErrors.tagsText !== undefined}
          aria-describedby={
            formErrors.tagsText === undefined ? undefined : 'memo-tags-error'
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
        <button
          className="primary-button"
          type="submit"
          disabled={saveState.status === 'loading'}
        >
          {saveState.status === 'loading' ? '保存中...' : '保存'}
        </button>
        <button type="button" onClick={cancelEdit}>
          {editingMemoId === undefined ? '入力をクリア' : '編集をキャンセル'}
        </button>
      </div>
    </form>
  </section>
)

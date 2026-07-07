import { readingStatusLabels, readingStatuses } from '../constants'
import type {
  AsyncState,
  UseReadingMemosResult,
} from '../useReadingMemos'
import type {
  Rating,
  ReadingMemoFormErrors,
  ReadingMemoFormValues,
  ReadingMemoId,
  ReadingStatus,
} from '../types'
import { getRatingLabel } from './display'

type MemoFormProps = {
  editingMemoId: ReadingMemoId | undefined
  formValues: ReadingMemoFormValues
  formErrors: ReadingMemoFormErrors
  saveState: AsyncState
  updateFormValue: UseReadingMemosResult['updateFormValue']
  submitForm: UseReadingMemosResult['submitForm']
  cancelEdit: UseReadingMemosResult['cancelEdit']
}

type RatingInputProps = {
  value: ReadingMemoFormValues['rating']
  error: string | undefined
  onChange: (value: ReadingMemoFormValues['rating']) => void
}

const starIndexes = [0, 1, 2, 3, 4] as const

const RatingInput = ({ value, error, onChange }: RatingInputProps) => {
  const selectedRating = value === '' ? undefined : Number(value)

  return (
    <div
      className="rating-picker"
      role="radiogroup"
      aria-labelledby="memo-rating-label"
      aria-describedby={error === undefined ? undefined : 'memo-rating-error'}
      aria-invalid={error !== undefined}
    >
      <div className="rating-picker-stars">
        {starIndexes.map((starIndex) => {
          const halfValue = (starIndex + 0.5) as Rating
          const fullValue = (starIndex + 1) as Rating
          const fillPercent =
            selectedRating === undefined
              ? 0
              : Math.max(0, Math.min(1, selectedRating - starIndex)) * 100

          return (
            <span className="rating-picker-star" key={starIndex}>
              <span className="rating-picker-star-base" aria-hidden="true">
                ★
              </span>
              <span
                className="rating-picker-star-fill"
                style={{ width: `${fillPercent}%` }}
                aria-hidden="true"
              >
                ★
              </span>
              <button
                className="rating-picker-hit rating-picker-hit-left"
                type="button"
                role="radio"
                aria-label={getRatingLabel(halfValue)}
                aria-checked={selectedRating === halfValue}
                onClick={() => onChange(String(halfValue) as ReadingMemoFormValues['rating'])}
              />
              <button
                className="rating-picker-hit rating-picker-hit-right"
                type="button"
                role="radio"
                aria-label={getRatingLabel(fullValue)}
                aria-checked={selectedRating === fullValue}
                onClick={() => onChange(String(fullValue) as ReadingMemoFormValues['rating'])}
              />
            </span>
          )
        })}
      </div>
      <button
        className="text-button"
        type="button"
        onClick={() => onChange('')}
        disabled={value === ''}
      >
        評価をクリア
      </button>
    </div>
  )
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
          <span id="memo-rating-label" className="field-label">
            評価
          </span>
          <RatingInput
            value={formValues.rating}
            error={formErrors.rating}
            onChange={(value) => updateFormValue('rating', value)}
          />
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

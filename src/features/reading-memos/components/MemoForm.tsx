import { useState } from 'react'
import { readingStatusLabels, readingStatuses } from '../constants'
import { normalizeTags } from '../form'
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
  Tag,
} from '../types'
import { getRatingLabel } from './display'

type MemoFormProps = {
  availableTags: Tag[]
  editingMemoId: ReadingMemoId | undefined
  formValues: ReadingMemoFormValues
  formErrors: ReadingMemoFormErrors
  hasVisibleFormErrors: boolean
  canSubmitForm: boolean
  saveState: AsyncState
  updateFormValue: UseReadingMemosResult['updateFormValue']
  validateFormField: UseReadingMemosResult['validateFormField']
  submitForm: UseReadingMemosResult['submitForm']
  cancelEdit: UseReadingMemosResult['cancelEdit']
}

type RatingInputProps = {
  value: ReadingMemoFormValues['rating']
  error: string | undefined
  onChange: (value: ReadingMemoFormValues['rating']) => void
  onBlur: () => void
}

type TagEditorProps = {
  availableTags: Tag[]
  tagsText: string
  error: string | undefined
  onChange: (value: ReadingMemoFormValues['tagsText']) => void
}

const starIndexes = [0, 1, 2, 3, 4] as const

const formatTagsText = (tags: Tag[]) => tags.join(', ')

const includesTag = (tags: readonly Tag[], tag: Tag) => {
  const normalizedTag = tag.toLowerCase()

  return tags.some((currentTag) => currentTag.toLowerCase() === normalizedTag)
}

const addTag = (tagsText: string, tag: Tag) => {
  const nextTags = normalizeTags(formatTagsText([...normalizeTags(tagsText), tag]))

  return formatTagsText(nextTags)
}

const removeTag = (tagsText: string, tag: Tag) => {
  const normalizedTag = tag.toLowerCase()
  const nextTags = normalizeTags(tagsText).filter(
    (currentTag) => currentTag.toLowerCase() !== normalizedTag,
  )

  return formatTagsText(nextTags)
}

const getMatchingTags = (availableTags: readonly Tag[], keyword: string) => {
  const normalizedKeyword = keyword.trim().toLowerCase()

  if (normalizedKeyword.length === 0) {
    return []
  }

  return availableTags.filter((tag) =>
    tag.toLowerCase().includes(normalizedKeyword),
  )
}

const TagEditor = ({
  availableTags,
  tagsText,
  error,
  onChange,
}: TagEditorProps) => {
  const [draftTag, setDraftTag] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const selectedTags = normalizeTags(tagsText)
  const matchingTags = getMatchingTags(availableTags, draftTag)
  const canAddDraftTag = draftTag.trim().length > 0

  const handleAddTag = (tag: Tag) => {
    onChange(addTag(tagsText, tag))
    setDraftTag('')
  }

  const handleRemoveTag = (tag: Tag) => {
    onChange(removeTag(tagsText, tag))
  }

  return (
    <div className="tag-editor">
      <div className="selected-tags" aria-label="登録対象タグ">
        <p>登録対象タグ</p>
        {selectedTags.length === 0 ? (
          <span className="tag-suggestion-empty">
            まだ登録対象のタグはありません。
          </span>
        ) : (
          <div className="selected-tag-list">
            {selectedTags.map((tag) => (
              <button
                className="selected-tag-button"
                type="button"
                key={tag}
                onClick={() => handleRemoveTag(tag)}
                aria-label={`${tag}を登録対象から外す`}
              >
                {tag}
                <span aria-hidden="true">x</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="tag-input-row">
        <input
          id="memo-tags"
          value={draftTag}
          onChange={(event) => {
            setDraftTag(event.target.value)
            setIsExpanded(false)
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') {
              return
            }

            event.preventDefault()

            if (canAddDraftTag) {
              handleAddTag(draftTag)
            }
          }}
          placeholder="タグを1つ入力"
          aria-invalid={error !== undefined}
          aria-describedby={error === undefined ? undefined : 'memo-tags-error'}
        />
        <button
          type="button"
          onClick={() => handleAddTag(draftTag)}
          disabled={!canAddDraftTag}
        >
          追加
        </button>
      </div>

      {draftTag.trim().length > 0 && (
        <div className="tag-suggestions" aria-label="入力した値からタグ候補">
          {matchingTags.length === 0 ? (
            <span className="tag-suggestion-empty">
              一致する既存タグはありません。追加ボタンで登録対象にできます。
            </span>
          ) : (
            <div className="tag-suggestion-list">
              {matchingTags.map((tag) => {
                const isSelected = includesTag(selectedTags, tag)

                return (
                  <button
                    className="tag-suggestion-button"
                    type="button"
                    key={tag}
                    aria-pressed={isSelected}
                    onClick={() =>
                      isSelected ? handleRemoveTag(tag) : handleAddTag(tag)
                    }
                  >
                    {tag}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      <div className="tag-suggestions">
        <button
          className="tag-suggestion-toggle"
          type="button"
          aria-expanded={isExpanded}
          aria-controls="memo-tag-suggestions-panel"
          disabled={availableTags.length === 0}
          onClick={() => setIsExpanded((current) => !current)}
        >
          既存タグから選ぶ
          {availableTags.length > 0 && <span>{availableTags.length}件</span>}
        </button>

        {availableTags.length === 0 ? (
          <span className="tag-suggestion-empty">
            まだ既存タグはありません。手入力で追加できます。
          </span>
        ) : isExpanded ? (
          <div
            className="tag-suggestion-panel"
            id="memo-tag-suggestions-panel"
            aria-label="既存タグ一覧"
          >
            <div className="tag-suggestion-list">
              {availableTags.map((tag) => {
                const isSelected = includesTag(selectedTags, tag)

                return (
                  <button
                    className="tag-suggestion-button"
                    type="button"
                    key={tag}
                    aria-pressed={isSelected}
                    onClick={() =>
                      isSelected ? handleRemoveTag(tag) : handleAddTag(tag)
                    }
                  >
                    {tag}
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

const RatingInput = ({ value, error, onChange, onBlur }: RatingInputProps) => {
  const selectedRating = value === '' ? undefined : Number(value)

  return (
    <div
      className="rating-picker"
      role="radiogroup"
      aria-labelledby="memo-rating-label"
      aria-describedby={error === undefined ? undefined : 'memo-rating-error'}
      aria-invalid={error !== undefined}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          onBlur()
        }
      }}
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
                onClick={() =>
                  onChange(String(halfValue) as ReadingMemoFormValues['rating'])
                }
              />
              <button
                className="rating-picker-hit rating-picker-hit-right"
                type="button"
                role="radio"
                aria-label={getRatingLabel(fullValue)}
                aria-checked={selectedRating === fullValue}
                onClick={() =>
                  onChange(String(fullValue) as ReadingMemoFormValues['rating'])
                }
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
  availableTags,
  editingMemoId,
  formValues,
  formErrors,
  hasVisibleFormErrors,
  canSubmitForm,
  saveState,
  updateFormValue,
  validateFormField,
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
          onBlur={() => validateFormField('title')}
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
          onBlur={() => validateFormField('author')}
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
            onBlur={() => validateFormField('status')}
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
            onBlur={() => validateFormField('rating')}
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
        <TagEditor
          availableTags={availableTags}
          tagsText={formValues.tagsText}
          error={formErrors.tagsText}
          onChange={(value) => updateFormValue('tagsText', value)}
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
          onBlur={() => validateFormField('note')}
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
          disabled={
            saveState.status === 'loading' ||
            hasVisibleFormErrors ||
            !canSubmitForm
          }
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

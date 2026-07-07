import { useState } from 'react'
import { readingStatusLabels } from '../constants'
import type { ReadingMemo, ReadingMemoId } from '../types'
import {
  formatDate,
  formatRating,
  getNotePreview,
  getRatingLabel,
  getRatingPercent,
  statusClassNames,
} from './display'

type MemoCardProps = {
  memo: ReadingMemo
  onEdit: (id: ReadingMemoId) => void
  onRequestDelete: (id: ReadingMemoId) => void
}

const notePreviewLength = 80

export const MemoCard = ({ memo, onEdit, onRequestDelete }: MemoCardProps) => {
  const [isNoteExpanded, setIsNoteExpanded] = useState(false)
  const canExpandNote = memo.note.trim().length > notePreviewLength
  const noteText = isNoteExpanded ? memo.note : getNotePreview(memo.note)

  return (
    <article className="memo-card">
      <div className="memo-item-header">
        <div className="memo-title-block">
          <p className="memo-author">{memo.author ?? '著者未登録'}</p>
          <h3>{memo.title}</h3>
        </div>
        <span className={`status-badge ${statusClassNames[memo.status]}`}>
          {readingStatusLabels[memo.status]}
        </span>
      </div>

      <div className="memo-note-block">
        <p className="memo-note">{noteText}</p>
        {canExpandNote && (
          <button
            className="text-button"
            type="button"
            onClick={() => setIsNoteExpanded((current) => !current)}
          >
            {isNoteExpanded ? '折りたたむ' : '全文を表示'}
          </button>
        )}
      </div>

      <div className="memo-card-footer">
        <div className="memo-footer-main">
          <div className="memo-details">
            <div className="rating-display">
              <span
                className="rating-stars"
                aria-label={getRatingLabel(memo.rating)}
              >
                {formatRating(memo.rating)}
              </span>
              <span className="rating-track" aria-hidden="true">
                <span
                  className="rating-fill"
                  style={{ width: getRatingPercent(memo.rating) }}
                />
              </span>
            </div>
            <span className="updated-date">更新: {formatDate(memo.updatedAt)}</span>
          </div>

          <div className="actions memo-card-actions">
            <button type="button" onClick={() => onEdit(memo.id)}>
              編集
            </button>
            <button
              className="danger-button"
              type="button"
              onClick={() => onRequestDelete(memo.id)}
            >
              削除
            </button>
          </div>
        </div>

        {memo.tags.length > 0 && (
          <ul className="tag-list" aria-label="タグ">
            {memo.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

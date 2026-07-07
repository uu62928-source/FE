import { readingStatusLabels } from '../constants'
import type { ReadingMemo, ReadingMemoId } from '../types'
import {
  formatDate,
  formatRating,
  getNotePreview,
  getRatingPercent,
  statusClassNames,
} from './display'

type MemoCardProps = {
  memo: ReadingMemo
  onEdit: (id: ReadingMemoId) => void
  onRequestDelete: (id: ReadingMemoId) => void
}

export const MemoCard = ({ memo, onEdit, onRequestDelete }: MemoCardProps) => (
  <article className="memo-card">
    <div className="memo-item-header">
      <div>
        <p className="memo-author">{memo.author ?? '著者未登録'}</p>
        <h3>{memo.title}</h3>
      </div>
      <span className={`status-badge ${statusClassNames[memo.status]}`}>
        {readingStatusLabels[memo.status]}
      </span>
    </div>

    <p className="memo-note">{getNotePreview(memo.note)}</p>

    <div className="memo-meta">
      <div className="rating-display">
        <span>{formatRating(memo.rating)}</span>
        <span className="rating-track" aria-hidden="true">
          <span
            className="rating-fill"
            style={{ width: getRatingPercent(memo.rating) }}
          />
        </span>
      </div>
      <span>更新: {formatDate(memo.updatedAt)}</span>
    </div>

    {memo.tags.length > 0 && (
      <ul className="tag-list" aria-label="タグ">
        {memo.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    )}

    <div className="actions">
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
  </article>
)

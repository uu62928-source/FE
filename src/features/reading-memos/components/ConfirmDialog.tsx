import type { AsyncState } from '../useReadingMemos'
import type { ReadingMemo } from '../types'

type ConfirmDialogProps = {
  memo: ReadingMemo | undefined
  deleteState: AsyncState
  onCancel: () => void
  onConfirm: () => void
}

export const ConfirmDialog = ({
  memo,
  deleteState,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) => (
  <div
    className="dialog-backdrop"
    role="presentation"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) {
        onCancel()
      }
    }}
  >
    <section
      className="confirm-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-description"
    >
      <p className="section-kicker">Delete memo</p>
      <h2 id="delete-dialog-title">読書メモを削除しますか？</h2>
      <p id="delete-dialog-description">
        {memo === undefined
          ? '選択した読書メモを一覧から削除します。'
          : `「${memo.title}」を一覧から削除します。`}
        この操作は取り消せません。
      </p>
      <div className="actions dialog-actions">
        <button
          type="button"
          onClick={onCancel}
          disabled={deleteState.status === 'loading'}
        >
          キャンセル
        </button>
        <button
          className="danger-button danger-solid-button"
          type="button"
          onClick={onConfirm}
          disabled={deleteState.status === 'loading'}
        >
          {deleteState.status === 'loading' ? '削除中...' : '削除する'}
        </button>
      </div>
    </section>
  </div>
)

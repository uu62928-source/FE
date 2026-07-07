import { readingStatusLabels, readingStatuses } from '../constants'
import type { UseReadingMemosResult } from '../useReadingMemos'
import type {
  ReadingMemoFilters,
  ReadingMemoTagFilter,
  ReadingStatus,
  Tag,
} from '../types'

const allTagValue = '__all__'

type MemoFiltersProps = {
  filters: ReadingMemoFilters
  availableTags: Tag[]
  updateFilters: UseReadingMemosResult['updateFilters']
}

export const MemoFilters = ({
  filters,
  availableTags,
  updateFilters,
}: MemoFiltersProps) => {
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
    <section className="toolbar" aria-labelledby="memo-filter-heading">
      <div className="filter-heading">
        <h3 id="memo-filter-heading">一覧を絞り込む</h3>
        <p>下の読書メモ一覧だけに反映されます。</p>
      </div>

      <div className="filter-fields">
        <div className="field keyword-field">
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
      </div>
    </section>
  )
}

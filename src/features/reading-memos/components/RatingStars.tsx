import { getRatingLabel } from './display'

type RatingStarsProps = {
  rating: number | undefined
}

const starIndexes = [0, 1, 2, 3, 4] as const

export const RatingStars = ({ rating }: RatingStarsProps) => {
  if (rating === undefined) {
    return <span className="rating-empty">未評価</span>
  }

  return (
    <span className="rating-stars" aria-label={getRatingLabel(rating)}>
      {starIndexes.map((starIndex) => {
        const fillPercent = Math.max(0, Math.min(1, rating - starIndex)) * 100

        return (
          <span className="rating-star" key={starIndex} aria-hidden="true">
            <span className="rating-star-base">★</span>
            <span
              className="rating-star-fill"
              style={{ width: `${fillPercent}%` }}
            >
              ★
            </span>
          </span>
        )
      })}
    </span>
  )
}

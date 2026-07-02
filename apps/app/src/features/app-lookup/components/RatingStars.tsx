interface RatingStarsProps {
  /** 0–5 */
  rating: number
  ratingCount?: number
}

/** Renders 5 stars with a clipped overlay so half/fractional ratings show accurately. */
export function RatingStars({ rating, ratingCount }: RatingStarsProps) {
  const clamped = Math.max(0, Math.min(5, rating))
  const pct = (clamped / 5) * 100

  return (
    <div className="flex items-center gap-1.5">
      <div
        className="relative inline-block leading-none"
        role="img"
        aria-label={`Rated ${clamped} out of 5`}
      >
        <span className="text-zinc-300 select-none">★★★★★</span>
        <span
          className="absolute inset-0 overflow-hidden text-amber-400 select-none"
          style={{ width: `${pct}%` }}
          aria-hidden="true"
        >
          ★★★★★
        </span>
      </div>
      <span className="text-sm text-zinc-500">
        {clamped.toFixed(1)}
        {ratingCount != null && (
          <> · {Intl.NumberFormat('en-US').format(ratingCount)} ratings</>
        )}
      </span>
    </div>
  )
}

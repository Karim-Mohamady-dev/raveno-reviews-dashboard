import { Star } from '@phosphor-icons/react'

export function Stars({
  rating,
  size = 16,
  className = '',
}: {
  rating: number
  size?: number
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 ${className}`}
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          weight="fill"
          className={i <= Math.round(rating) ? 'text-amber-400' : 'text-zinc-700'}
        />
      ))}
    </span>
  )
}

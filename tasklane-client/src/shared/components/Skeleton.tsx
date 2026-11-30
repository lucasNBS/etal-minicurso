import { cn } from '../../lib/utils'

type SkeletonProps = {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'block rounded bg-[#dfe7f7] motion-safe:animate-pulse',
        className,
      )}
    />
  )
}

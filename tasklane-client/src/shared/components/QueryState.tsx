import type { LucideIcon } from 'lucide-react'
import { Button } from '@/shared/components/Button'

type QueryStateProps = {
  icon: LucideIcon
  title: string
  description: string
  onRetry?: () => void
  isRetrying?: boolean
}

export function QueryState({
  icon: Icon,
  title,
  description,
  onRetry,
  isRetrying = false,
}: QueryStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 px-4 py-12 text-center">
      <Icon aria-hidden="true" className="size-8 text-[#4a587b]" />
      <div role={onRetry ? 'alert' : 'status'} className="space-y-1.5">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="text-[#4a587b]">{description}</p>
      </div>
      {onRetry && (
        <Button variant="primary" disabled={isRetrying} onClick={onRetry}>
          {isRetrying ? 'Tentando novamente…' : 'Tentar novamente'}
        </Button>
      )}
    </div>
  )
}

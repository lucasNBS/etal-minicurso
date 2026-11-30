import type { Priority } from '@/features/task/types'

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'Alta',
  medium: 'Média',
  low: 'Baixa',
}

export const PRIORITY_OPTIONS = [
  { value: 'all', label: 'Todas as prioridades' },
  { value: 'high', label: PRIORITY_LABELS.high },
  { value: 'medium', label: PRIORITY_LABELS.medium },
  { value: 'low', label: PRIORITY_LABELS.low },
] as const

export const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos os estados' },
  { value: 'pending', label: 'Pendentes' },
  { value: 'completed', label: 'Concluídas' },
] as const

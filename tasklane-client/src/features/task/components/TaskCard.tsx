import { CalendarDays, Ellipsis } from 'lucide-react'
import type { ReactNode } from 'react'
import { PRIORITY_LABELS } from '../constants'
import type { Priority } from '../types'
import { cn } from '../../../lib/utils'
import { Dropdown } from '../../../shared/components/Dropdown'

type TaskCardRootProps = {
  titleId?: string
  completed: boolean
  className: string
  children: ReactNode
}

type TaskCardTitleProps = {
  id: string
  title: string
}

type TaskCardDescriptionProps = {
  description: string | null
  className?: string
}

type TaskCardPriorityProps = {
  priority: Priority
}

type TaskCardDateProps = {
  date: string | null
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

function TaskCardRoot({
  titleId,
  completed,
  className,
  children,
}: TaskCardRootProps) {
  return (
    <article
      className={cn(
        'group rounded-[1.15rem] border border-[#dfe7f7] bg-[#f8faff] wrap-anywhere shadow-[0_3px_8px_#253e7910] data-[completed=true]:bg-[#ebf1fc]',
        className,
      )}
      aria-labelledby={titleId}
      data-completed={completed}
    >
      {children}
      {completed && <span className="sr-only">Concluída</span>}
    </article>
  )
}

function TaskCardTitle({ id, title }: TaskCardTitleProps) {
  return (
    <h2
      id={id}
      className="text-[length:clamp(1.15rem,1.65vw,1.45rem)] leading-[1.3] font-[750] tracking-[-0.028em] group-data-[completed=true]:text-[#46516c] group-data-[completed=true]:line-through"
    >
      {title}
    </h2>
  )
}

function TaskCardDescription({
  description,
  className = '',
}: TaskCardDescriptionProps) {
  if (!description) return null

  return (
    <p
      className={cn(
        'text-[length:clamp(1rem,1.4vw,1.18rem)] leading-[1.42] text-[#3f4d70] group-data-[completed=true]:text-[#46516c] group-data-[completed=true]:line-through',
        className,
      )}
    >
      {description}
    </p>
  )
}

function TaskCardPriority({ priority }: TaskCardPriorityProps) {
  return (
    <span
      className="inline-block rounded-full px-[1.15rem] py-[0.35rem] font-[750] data-[priority=high]:bg-[#fbe3e5] data-[priority=high]:text-[#b50915] data-[priority=medium]:bg-[#e3edfd] data-[priority=medium]:text-[#064fc8] data-[priority=low]:bg-[#d8f4e6] data-[priority=low]:text-[#097525]"
      data-priority={priority}
    >
      {PRIORITY_LABELS[priority]}
    </span>
  )
}

function TaskCardDate({ date }: TaskCardDateProps) {
  if (!date) return null

  return (
    <time className="inline-flex items-center gap-[0.45rem]" dateTime={date}>
      <CalendarDays
        className="size-[1.35rem] text-[#576687]"
        aria-hidden="true"
      />
      {dateFormatter.format(new Date(`${date}T00:00:00Z`))}
    </time>
  )
}

type TaskCardOptionsProps = {
  completed: boolean
  disabled: boolean
  onToggleCompleted: () => void
  onDiscard: () => void
}

function TaskCardOptions({
  completed,
  disabled,
  onToggleCompleted,
  onDiscard,
}: TaskCardOptionsProps) {
  const actions = {
    toggle: onToggleCompleted,
    discard: onDiscard,
  }

  return (
    <Dropdown<keyof typeof actions | 'edit'>
      label="Opções da tarefa"
      trigger={<Ellipsis aria-hidden="true" />}
      disabled={disabled}
      options={[
        { value: 'toggle', label: completed ? 'Abrir' : 'Concluir' },
        { value: 'discard', label: 'Descartar' },
        { value: 'edit', label: 'Editar', disabled: true },
      ]}
      onSelect={(action) => {
        if (action !== 'edit') actions[action]()
      }}
    />
  )
}

export const TaskCard = {
  Root: TaskCardRoot,
  Title: TaskCardTitle,
  Description: TaskCardDescription,
  Priority: TaskCardPriority,
  Date: TaskCardDate,
  Options: TaskCardOptions,
}

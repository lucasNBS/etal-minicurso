import { useId } from 'react'
import type { Task } from '../api/types'
import { TaskCard } from './TaskCard'

export function TaskGridCard({ task }: { task: Task }) {
  const titleId = useId()

  return (
    <TaskCard.Root
      titleId={titleId}
      completed={task.completed}
      className={
        'flex min-h-44 flex-col px-[clamp(1rem,2.15vw,2rem)] pt-[1.3rem] pb-[1.9rem] min-[36rem]:min-h-[13.55rem]'
      }
    >
      <div className={'flex items-start justify-between gap-2'}>
        <TaskCard.Title id={titleId} title={task.name} />
        <TaskCard.Options />
      </div>
      <TaskCard.Description
        description={task.description}
        className="mt-[0.95rem]"
      />
      <div
        className={
          'mt-auto flex flex-wrap items-center justify-between gap-3 pt-[1.45rem] text-[length:clamp(0.9rem,1.25vw,1.12rem)]'
        }
      >
        <TaskCard.Priority priority={task.priority} />
        <TaskCard.Date date={task.dueDate} />
      </div>
    </TaskCard.Root>
  )
}

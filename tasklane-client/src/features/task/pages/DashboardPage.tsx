import { useState } from 'react'
import { TaskFilters } from '../components/TaskFilters'
import { TaskGridCard } from '../components/TaskGridCard'
import { MOCK_TASKS } from '../data/task-mocks'
import type { Priority, StatusFilter } from '../types'

export function DashboardPage() {
  const [name, setName] = useState('')
  const [priority, setPriority] = useState<Priority | 'all'>('all')
  const [status, setStatus] = useState<StatusFilter>('all')

  const search = name.trim().toLocaleLowerCase('pt-BR')
  const visibleTasks = MOCK_TASKS.filter(
    (task) =>
      task.name.toLocaleLowerCase('pt-BR').includes(search) &&
      (priority === 'all' || task.priority === priority) &&
      (status === 'all' || task.completed === (status === 'completed')),
  )

  return (
    <>
      <TaskFilters
        name={name}
        priority={priority}
        status={status}
        onNameChange={setName}
        onPriorityChange={setPriority}
        onStatusChange={setStatus}
      />
      {visibleTasks.length > 0 ? (
        <section
          className="grid grid-cols-1 gap-x-[1.4rem] gap-y-[1.125rem] min-[36rem]:grid-cols-2 min-[64rem]:grid-cols-3"
          aria-label="Tarefas"
        >
          {visibleTasks.map((task) => (
            <TaskGridCard key={task.id} task={task} />
          ))}
        </section>
      ) : (
        <p className="px-4 py-12 text-center text-[#4a587b]" role="status">
          Nenhuma tarefa encontrada.
        </p>
      )}
    </>
  )
}

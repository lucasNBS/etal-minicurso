import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/components/Button'
import { Select } from '@/shared/components/Select'
import { useDebouncedCallback } from '@/shared/hooks/useDebouncedCallback'
import { usePaginatedQuery } from '@/shared/hooks/usePaginatedQuery'
import { taskListOptions } from '@/features/task/api/tasks'
import { SearchInput } from '@/features/task/components/SearchInput'
import { TaskList } from '@/features/task/components/TaskList'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '@/features/task/constants'
import type { Priority, StatusFilter } from '@/features/task/types'

export function DashboardPage() {
  const [searchName, setSearchName] = useState('')
  const [name, setName] = useState<string>()
  const [priority, setPriority] = useState<Priority | 'all'>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const completedFilter = status === 'all' ? undefined : status === 'completed'

  const { items, pagination, query } = usePaginatedQuery({
    queryOptions: (params) =>
      taskListOptions({
        ...params,
        name,
        priority: priority === 'all' ? undefined : priority,
        completed: completedFilter,
      }),
  })

  const applyNameFilter = useDebouncedCallback((value: string) => {
    setName(value.trim() || undefined)
    pagination.setPage(1)
  }, 300)

  return (
    <>
      <section
        className="mb-7 grid grid-cols-1 gap-[0.65rem] min-[36rem]:mb-11 min-[36rem]:grid-cols-2 min-[36rem]:gap-5 min-[64rem]:grid-cols-[minmax(13rem,1fr)_minmax(11rem,0.45fr)_minmax(10rem,0.4fr)_auto]"
        aria-label="Filtros de tarefas"
      >
        <div className="col-span-full min-w-0 min-[36rem]:col-span-1">
          <SearchInput
            label="Buscar por nome"
            placeholder="Buscar por nome..."
            value={searchName}
            onValueChange={(value) => {
              setSearchName(value)
              applyNameFilter(value)
            }}
          />
        </div>
        <Select
          aria-label="Prioridade"
          value={priority}
          onValueChange={(value) => {
            setPriority(value)
            pagination.setPage(1)
          }}
          options={PRIORITY_OPTIONS}
        />
        <Select
          aria-label="Estado"
          value={status}
          onValueChange={(value) => {
            setStatus(value)
            pagination.setPage(1)
          }}
          options={STATUS_OPTIONS}
        />
        <Button
          className="col-span-full min-[36rem]:col-span-1"
          to="/tasks/new"
        >
          <Plus aria-hidden="true" />
          Nova tarefa
        </Button>
      </section>
      <TaskList
        items={items}
        completedFilter={completedFilter}
        pagination={pagination}
        query={query}
      />
    </>
  )
}

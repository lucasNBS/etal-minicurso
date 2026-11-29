import { Plus } from 'lucide-react'
import { Button } from '../../../shared/components/Button'
import { Select } from '../../../shared/components/Select'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../constants'
import type { Priority, StatusFilter } from '../types'
import { SearchInput } from './SearchInput'

type Props = {
  name: string
  priority: Priority | 'all'
  status: StatusFilter
  onNameChange: (name: string) => void
  onPriorityChange: (priority: Priority | 'all') => void
  onStatusChange: (status: StatusFilter) => void
}

export function TaskFilters({
  name,
  priority,
  status,
  onNameChange,
  onPriorityChange,
  onStatusChange,
}: Props) {
  return (
    <section
      className="mb-7 grid grid-cols-2 gap-[0.65rem] min-[36rem]:mb-11 min-[36rem]:gap-5 min-[64rem]:grid-cols-[minmax(13rem,1fr)_minmax(11rem,0.45fr)_minmax(10rem,0.4fr)_auto]"
      aria-label="Filtros de tarefas"
    >
      <div className="col-span-full min-w-0 min-[36rem]:col-span-1">
        <SearchInput
          label="Buscar por nome"
          placeholder="Buscar por nome..."
          value={name}
          onValueChange={onNameChange}
        />
      </div>
      <Select
        aria-label="Prioridade"
        value={priority}
        onValueChange={onPriorityChange}
        options={PRIORITY_OPTIONS}
      />
      <Select
        aria-label="Estado"
        value={status}
        onValueChange={onStatusChange}
        options={STATUS_OPTIONS}
      />
      <Button className="col-span-full min-[36rem]:col-span-1" to="/tasks/new">
        <Plus aria-hidden="true" />
        Nova tarefa
      </Button>
    </section>
  )
}

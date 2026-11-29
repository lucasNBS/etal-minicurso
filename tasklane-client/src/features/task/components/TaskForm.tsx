import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { Button } from '../../../shared/components/Button'
import { DatePicker } from '../../../shared/components/DatePicker'
import { FormField } from '../../../shared/components/FormField'
import { Input } from '../../../shared/components/Input'
import { Select } from '../../../shared/components/Select'
import { Textarea } from '../../../shared/components/Textarea'
import { PRIORITY_LABELS } from '../../board/constants'
import { taskFormSchema, taskPriorities } from '../schemas/task-form'
import type { TaskFormValues } from '../types'

const priorityOptions = taskPriorities.map((value) => ({
  value,
  label: PRIORITY_LABELS[value],
}))

const defaultValues: TaskFormValues = {
  name: '',
  priority: 'medium',
  description: '',
  dueDate: '',
}

export function TaskForm() {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues,
  })

  return (
    <form
      noValidate
      aria-label="Nova tarefa"
      onSubmit={handleSubmit(() => {})}
      className="grid gap-[clamp(1.25rem,2.25vw,2rem)]"
    >
      <div className="grid gap-[clamp(1.25rem,2.25vw,2rem)] min-[40rem]:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
        <FormField id="task-name" label="Título" error={errors.name?.message}>
          <Input
            id="task-name"
            placeholder="Ex.: Implementar autenticação de usuários"
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'task-name-error' : undefined}
            {...register('name')}
          />
        </FormField>
        <FormField
          id="task-priority"
          label="Prioridade"
          error={errors.priority?.message}
        >
          <Controller
            control={control}
            name="priority"
            render={({ field: { onChange, ...field } }) => (
              <Select
                {...field}
                id="task-priority"
                options={priorityOptions}
                onValueChange={onChange}
                aria-invalid={Boolean(errors.priority)}
                aria-describedby={
                  errors.priority ? 'task-priority-error' : undefined
                }
              />
            )}
          />
        </FormField>
      </div>
      <FormField id="task-description" label="Descrição">
        <Textarea
          id="task-description"
          className="min-h-[clamp(9rem,14.3vw,13rem)]"
          placeholder="Descreva a tarefa, objetivos e detalhes relevantes..."
          {...register('description')}
        />
      </FormField>
      <Controller
        control={control}
        name="dueDate"
        render={({ field, fieldState }) => (
          <fieldset
            ref={field.ref}
            tabIndex={-1}
            aria-invalid={fieldState.invalid}
            aria-describedby={
              fieldState.error ? 'task-due-date-error' : undefined
            }
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                field.onBlur()
            }}
            className="min-w-0"
          >
            <legend className="mb-2.5 font-bold">Prazo</legend>
            <DatePicker value={field.value} onValueChange={field.onChange} />
            {fieldState.error && (
              <p
                id="task-due-date-error"
                role="alert"
                className="mt-2.5 text-sm text-red-700"
              >
                {fieldState.error.message}
              </p>
            )}
          </fieldset>
        )}
      />
      <div className="mt-[clamp(0.5rem,2vw,2rem)] flex flex-wrap justify-between gap-3">
        <Button
          variant="secondary"
          to="/"
          className="min-w-28 min-[40rem]:min-w-[13.4rem]"
        >
          Cancelar
        </Button>
        <Button type="submit" className="min-w-28 min-[40rem]:min-w-64">
          <Check aria-hidden="true" className="size-5" />
          Salvar
        </Button>
      </div>
    </form>
  )
}

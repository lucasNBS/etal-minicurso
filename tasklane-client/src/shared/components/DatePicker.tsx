import { DayPicker, getDefaultClassNames } from '@daypicker/react'
import { ptBR } from '@daypicker/react/locale'
import '@daypicker/react/style.css'
import { cn } from '../../lib/utils'

type DatePickerProps = {
  value: string
  onValueChange: (value: string) => void
}

const calendarClasses = getDefaultClassNames()

function toDateValue(date: Date) {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function DatePicker({ value, onValueChange }: DatePickerProps) {
  const selected = value ? new Date(`${value}T12:00:00`) : undefined

  return (
    <div className="w-full rounded-[0.85rem] border border-[#dce4f4] bg-[#f8faff] p-3">
      <DayPicker
        mode="single"
        locale={ptBR}
        selected={selected}
        defaultMonth={selected}
        onSelect={(date) => onValueChange(date ? toDateValue(date) : '')}
        className="text-sm [--rdp-accent-color:#075de6]! [--rdp-day-width:auto]! [--rdp-day_button-width:min(100%,2.625rem)]!"
        classNames={{
          months: cn(calendarClasses.months, 'max-w-none!'),
          month: cn(calendarClasses.month, 'w-full'),
          month_grid: cn(calendarClasses.month_grid, 'w-full table-fixed'),
          day_button: cn(calendarClasses.day_button, 'mx-auto!'),
        }}
      />
      {selected && (
        <button
          type="button"
          className="mt-2 cursor-pointer rounded px-2 py-1 text-sm font-semibold text-[#075de6] hover:bg-blue-50 focus-visible:outline-2"
          onClick={() => onValueChange('')}
        >
          Limpar data
        </button>
      )}
    </div>
  )
}

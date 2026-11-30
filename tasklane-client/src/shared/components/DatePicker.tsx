import { DayPicker, getDefaultClassNames } from '@daypicker/react'
import { ptBR } from '@daypicker/react/locale'
import '@daypicker/react/style.css'
import { cn } from '@/lib/utils'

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
  const today = new Date()
  const selected = value ? new Date(`${value}T12:00:00`) : undefined

  return (
    <div className="w-full rounded-[0.85rem] border border-[#dce4f4] bg-[#f8faff] p-3">
      <DayPicker
        mode="single"
        locale={ptBR}
        today={today}
        selected={selected}
        defaultMonth={selected}
        modifiers={{ past: { before: today }, future: { after: today } }}
        modifiersClassNames={{
          past: 'text-slate-300',
          today: 'font-bold text-blue-500',
          future: 'text-slate-800',
        }}
        onSelect={(date) => onValueChange(date ? toDateValue(date) : '')}
        className="text-sm [--rdp-accent-color:#075de6]! [--rdp-day-width:auto]! [--rdp-day_button-width:min(100%,2.625rem)]!"
        classNames={{
          months: cn(
            calendarClasses.months,
            'max-w-none! [&_nav>button:enabled]:cursor-pointer [&_nav>button:enabled:hover]:bg-blue-100 motion-safe:[&_nav>button]:transition-colors',
          ),
          month: cn(calendarClasses.month, 'w-full'),
          month_grid: cn(calendarClasses.month_grid, 'w-full table-fixed'),
          weekday: cn(calendarClasses.weekday, 'uppercase!'),
          caption_label: cn(
            calendarClasses.caption_label,
            'inline-block capitalize',
          ),
          day_button: cn(
            calendarClasses.day_button,
            'mx-auto! rounded-full enabled:cursor-pointer motion-safe:transition-colors enabled:hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-[#075de6]',
          ),
          today: cn(
            calendarClasses.today,
            '[&>button]:bg-blue-100 [&>button]:font-bold [&>button]:text-blue-800',
          ),
          selected: cn(
            calendarClasses.selected,
            '[&>button]:bg-[#075de6]! [&>button]:text-white!',
          ),
        }}
      />
      {selected && (
        <button
          type="button"
          className="mt-2 cursor-pointer rounded px-2 py-1 text-sm font-semibold text-[#075de6] motion-safe:transition-colors hover:bg-blue-100 focus-visible:outline-2"
          onClick={() => onValueChange('')}
        >
          Limpar data
        </button>
      )}
    </div>
  )
}

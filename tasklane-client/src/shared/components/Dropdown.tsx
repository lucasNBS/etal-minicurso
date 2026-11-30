import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'

type DropdownProps<Value extends string> = {
  label: string
  trigger: ReactNode
  options: readonly DropdownOptionData<Value>[]
  onSelect: (value: Value) => void
  disabled?: boolean
}

export function Dropdown<Value extends string>({
  label,
  trigger,
  options,
  onSelect,
  disabled,
}: DropdownProps<Value>) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    function closeOnOutsidePointer(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !root.current?.contains(event.target)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeOnOutsidePointer)
    return () =>
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
  }, [open])

  function closeAndFocusTrigger() {
    setOpen(false)
    button.current?.focus()
  }

  return (
    <div
      ref={root}
      className="relative shrink-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.stopPropagation()
          closeAndFocusTrigger()
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        disabled={disabled}
        className="grid size-10 cursor-pointer place-items-center rounded-lg text-[#576687] motion-safe:transition-colors enabled:hover:bg-blue-100 aria-expanded:bg-blue-100 focus-visible:outline-2 focus-visible:outline-[#075de6] disabled:cursor-not-allowed disabled:opacity-60"
        onClick={() => setOpen((current) => !current)}
      >
        {trigger}
      </button>
      <ul
        id={id}
        hidden={!open}
        inert={!open}
        className="dropdown-panel absolute end-0 top-full z-10 mt-1 min-w-36 rounded-xl border border-[#dce4f4] bg-[#f8faff] p-1.5 shadow-lg"
      >
        {options.map((option) => (
          <DropdownOption
            key={option.value}
            {...option}
            onSelect={(value) => {
              closeAndFocusTrigger()
              onSelect(value)
            }}
          />
        ))}
      </ul>
    </div>
  )
}

type DropdownOptionData<Value extends string> = {
  value: Value
  label: string
  disabled?: boolean
}

type DropdownOptionProps<Value extends string> = DropdownOptionData<Value> & {
  onSelect: (value: Value) => void
}

function DropdownOption<Value extends string>({
  value,
  label,
  disabled,
  onSelect,
}: DropdownOptionProps<Value>) {
  return (
    <li>
      <button
        type="button"
        disabled={disabled}
        className="w-full cursor-pointer rounded-lg px-3 py-2 text-start text-sm motion-safe:transition-colors enabled:hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-[#075de6] disabled:cursor-not-allowed disabled:opacity-50"
        onClick={() => onSelect(value)}
      >
        {label}
      </button>
    </li>
  )
}

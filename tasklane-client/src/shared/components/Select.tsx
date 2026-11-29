import { ChevronDown } from 'lucide-react'
import type { ComponentPropsWithoutRef } from 'react'

type SelectProps<Value extends string> = Omit<
  ComponentPropsWithoutRef<'select'>,
  | 'children'
  | 'className'
  | 'defaultValue'
  | 'multiple'
  | 'onChange'
  | 'size'
  | 'value'
> & {
  value: Value
  options: readonly SelectOptionData<Value>[]
  onValueChange: (value: Value) => void
}

export function Select<Value extends string>({
  value,
  options,
  onValueChange,
  ...props
}: SelectProps<Value>) {
  const selectedOption = options.find((option) => option.value === value)

  return (
    <div className="relative flex min-w-0 items-center">
      <select
        {...props}
        value={value}
        onChange={(event) => {
          const option = options.find(
            ({ value }) => value === event.target.value,
          )
          if (option) onValueChange(option.value)
        }}
        className="peer h-14 w-full min-w-0 cursor-pointer appearance-none rounded-[0.85rem] border border-[#dce4f4] bg-[#f8faff] pr-[2.6rem] pl-[0.65rem] text-sm shadow-[0_3px_7px_#253e7910] outline-offset-3 focus-visible:outline-2 focus-visible:outline-[#075de6] disabled:cursor-not-allowed disabled:opacity-60 min-[36rem]:pl-5 min-[36rem]:text-base supports-[appearance:base-select]:text-transparent supports-[appearance:base-select]:[appearance:base-select] forced-colors:text-[ButtonText] [&::picker-icon]:hidden [&::picker(select)]:mt-1.5 [&::picker(select)]:[appearance:base-select] [&::picker(select)]:rounded-xl [&::picker(select)]:border [&::picker(select)]:border-[#dce4f4] [&::picker(select)]:bg-[#f8faff] [&::picker(select)]:p-1.5 [&::picker(select)]:text-[#0b1230] [&::picker(select)]:shadow-lg"
      >
        {options.map((option) => (
          <SelectOption key={option.value} {...option} />
        ))}
      </select>
      <SelectValue label={selectedOption?.label ?? ''} />
      <ChevronDown
        className="pointer-events-none absolute right-[1.15rem] size-[1.35rem] peer-open:rotate-180"
        aria-hidden="true"
      />
    </div>
  )
}

type SelectValueProps = {
  label: string
}

function SelectValue({ label }: SelectValueProps) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 hidden truncate pr-[2.6rem] pl-[0.65rem] text-sm text-[#0b1230] peer-disabled:opacity-60 min-[36rem]:pl-5 min-[36rem]:text-base supports-[appearance:base-select]:block forced-colors:hidden"
    >
      {label}
    </span>
  )
}

type SelectOptionData<Value extends string> = {
  value: Value
  label: string
  disabled?: boolean
}

function SelectOption<Value extends string>({
  value,
  label,
  disabled,
}: SelectOptionData<Value>) {
  return (
    <option
      value={value}
      disabled={disabled}
      className="rounded-lg px-3 py-2 text-sm checked:bg-blue-50 checked:font-semibold checked:text-blue-800 hover:bg-blue-50 focus-visible:bg-blue-50 disabled:opacity-50 [&::checkmark]:order-last [&::checkmark]:ml-auto [&::checkmark]:text-blue-700"
    >
      {label}
    </option>
  )
}

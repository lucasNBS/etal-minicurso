import { Search } from 'lucide-react'
import { Input } from '../../../shared/components/Input'

type SearchInputProps = {
  label: string
  placeholder?: string
  value: string
  onValueChange: (value: string) => void
}

export function SearchInput({
  label,
  placeholder,
  value,
  onValueChange,
}: SearchInputProps) {
  return (
    <label className="relative flex min-w-0 items-center">
      <Search
        className="pointer-events-none absolute left-5 size-[1.35rem] text-[#4a587b]"
        aria-hidden="true"
      />
      <Input
        type="search"
        className="pl-[3.55rem]"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onValueChange(event.currentTarget.value)}
      />
    </label>
  )
}

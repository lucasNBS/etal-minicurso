import type { ComponentPropsWithRef } from 'react'
import { cn } from '../../lib/utils'

type InputProps = ComponentPropsWithRef<'input'>

export function Input({ className = '', ...props }: InputProps) {
  return (
    <input
      {...props}
      className={cn(
        'h-14 w-full rounded-[0.85rem] border border-[#dce4f4] bg-[#f8faff] px-4 placeholder:text-[#4a587b] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#075de6] disabled:opacity-65',
        className,
      )}
    />
  )
}

import type { ComponentPropsWithRef } from 'react'
import { cn } from '../../lib/utils'

type TextareaProps = ComponentPropsWithRef<'textarea'>

export function Textarea({ className = '', ...props }: TextareaProps) {
  return (
    <textarea
      {...props}
      className={cn(
        'block w-full resize-y rounded-[0.85rem] border border-[#dce4f4] bg-[#f8faff] px-4 py-3 placeholder:text-[#4a587b] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#075de6] disabled:opacity-65',
        className,
      )}
    />
  )
}

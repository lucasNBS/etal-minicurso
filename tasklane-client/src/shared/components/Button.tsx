import type { ComponentPropsWithRef } from 'react'

type ButtonProps = ComponentPropsWithRef<'button'>

export function Button({
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex min-h-14 items-center justify-center gap-[0.65rem] rounded-[0.85rem] bg-[#075de6] px-[1.4rem] py-[0.65rem] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#075de6] disabled:opacity-65 ${className}`}
    />
  )
}

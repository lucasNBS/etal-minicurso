import type { ComponentPropsWithRef } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

const variantStyles = {
  primary: 'bg-[#075de6] text-white not-disabled:hover:bg-[#064fc8]',
  secondary:
    'border border-[#cdd5e5] bg-transparent text-[#28324d] not-disabled:hover:bg-blue-100',
}

type ButtonProps = {
  variant?: keyof typeof variantStyles
} & (
  | (ComponentPropsWithRef<'button'> & { to?: never })
  | ComponentPropsWithRef<typeof Link>
)

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  const classes = cn(
    'inline-flex min-h-14 items-center justify-center gap-[0.65rem] rounded-[0.85rem] px-[1.4rem] py-[0.65rem] cursor-pointer font-bold motion-safe:transition-colors disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#075de6] disabled:opacity-65',
    variantStyles[variant],
    className,
  )

  if (props.to !== undefined) {
    return <Link {...props} className={classes} />
  }

  const { type = 'button', ...buttonProps } = props
  return <button {...buttonProps} type={type} className={classes} />
}

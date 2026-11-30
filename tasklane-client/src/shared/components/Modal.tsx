import { useLayoutEffect, useRef } from 'react'
import type { ComponentPropsWithRef, ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/utils'

type ModalRootProps = Omit<
  ComponentPropsWithoutRef<'dialog'>,
  | 'open'
  | 'aria-label'
  | 'aria-labelledby'
  | 'onCancel'
  | 'onClose'
  | 'onClick'
  | 'onPointerDown'
> & {
  open: boolean
  onOpenChange: (open: boolean) => void
  closeOnBackdrop?: boolean
} & (
    | { 'aria-label': string; 'aria-labelledby'?: never }
    | { 'aria-labelledby': string; 'aria-label'?: never }
  )

function ModalRoot({
  open,
  onOpenChange,
  closeOnBackdrop = true,
  children,
  className,
  ...props
}: ModalRootProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedBackdrop = useRef(false)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || open === dialog.open) return

    if (open) dialog.showModal()
    else dialog.close()
  }, [open])

  return (
    <dialog
      {...props}
      ref={dialogRef}
      className={cn(
        'fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-[1.15rem] border border-[#dfe7f7] bg-[#f8faff] p-0 text-[#0b1230] shadow-xl backdrop:bg-[#0b1230]/45',
        className,
      )}
      onCancel={(event) => {
        event.preventDefault()
        onOpenChange(false)
      }}
      onClose={(event) => {
        if (open && !event.currentTarget.open) onOpenChange(false)
      }}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (
          closeOnBackdrop &&
          pressedBackdrop.current &&
          event.target === event.currentTarget
        ) {
          onOpenChange(false)
        }
        pressedBackdrop.current = false
      }}
    >
      <div className="grid gap-4 p-5 sm:p-6">{children}</div>
    </dialog>
  )
}

type ModalHeaderProps = ComponentPropsWithRef<'header'>

function ModalHeader({ className, ...props }: ModalHeaderProps) {
  return <header {...props} className={cn('grid gap-1.5', className)} />
}

type ModalTitleProps = ComponentPropsWithRef<'h2'>

function ModalTitle({ className, ...props }: ModalTitleProps) {
  return <h2 {...props} className={cn('text-xl font-bold', className)} />
}

type ModalDescriptionProps = ComponentPropsWithRef<'p'>

function ModalDescription({ className, ...props }: ModalDescriptionProps) {
  return <p {...props} className={cn('text-sm text-[#3f4d70]', className)} />
}

type ModalBodyProps = ComponentPropsWithRef<'div'>

function ModalBody({ className, ...props }: ModalBodyProps) {
  return <div {...props} className={cn('min-w-0', className)} />
}

type ModalFooterProps = ComponentPropsWithRef<'footer'>

function ModalFooter({ className, ...props }: ModalFooterProps) {
  return (
    <footer
      {...props}
      className={cn('flex flex-wrap justify-end gap-2', className)}
    />
  )
}

type ModalCloseProps = Omit<ComponentPropsWithRef<'button'>, 'type'>

function ModalClose({
  children = 'Fechar',
  className,
  ...props
}: ModalCloseProps) {
  return (
    <button
      {...props}
      type="button"
      className={cn(
        'min-h-11 cursor-pointer rounded-lg border border-[#cdd5e5] px-4 font-semibold motion-safe:transition-colors enabled:hover:bg-blue-100 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075de6] disabled:opacity-60',
        className,
      )}
    >
      {children}
    </button>
  )
}

export const Modal = {
  Root: ModalRoot,
  Header: ModalHeader,
  Title: ModalTitle,
  Description: ModalDescription,
  Body: ModalBody,
  Footer: ModalFooter,
  Close: ModalClose,
}

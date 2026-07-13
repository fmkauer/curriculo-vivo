import { Slot } from '@radix-ui/react-slot'
import type * as React from 'react'
import { cn } from '#/lib/utils'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'default' | 'sm' | 'icon'
  asChild?: boolean
}

export function Button({ className, variant = 'default', size = 'default', asChild, ...props }: Props) {
  const Component = asChild ? Slot : 'button'
  return (
    <Component
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
        variant === 'default' && 'bg-blue-600 text-white shadow-sm hover:bg-blue-700',
        variant === 'outline' && 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
        variant === 'ghost' && 'text-slate-600 hover:bg-slate-100',
        size === 'default' && 'h-10 px-4 text-sm',
        size === 'sm' && 'h-8 px-3 text-xs',
        size === 'icon' && 'size-10',
        className,
      )}
      {...props}
    />
  )
}

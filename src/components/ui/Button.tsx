import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { MessageCircle } from 'lucide-react'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode
  variant?: 'gold' | 'navy' | 'outline'
  withIcon?: boolean
}

export function Button({ children, variant = 'gold', withIcon = false, className = '', ...props }: Props) {
  return (
    <a className={`button button--${variant} ${className}`} {...props}>
      {withIcon && <MessageCircle size={18} aria-hidden="true" />}
      {children}
    </a>
  )
}

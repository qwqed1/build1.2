import { cn } from '../../utils/cn'

/**
 * Card component with hover effects
 * @param {Object} props
 * @param {boolean} props.hoverable
 * @param {boolean} props.bordered
 * @param {string} props.className
 * @param {React.ReactNode} props.children
 */
function Card({
  hoverable = false,
  bordered = true,
  className = '',
  children,
  ...props
}) {
  return (
    <div
      className={cn(
        'rounded-xl bg-[var(--bg-card)] p-6',
        bordered && 'border border-[var(--border-color)]',
        hoverable && 'hover:shadow-lg hover:-translate-y-1 cursor-pointer',
        'transition-all duration-300 ease-out',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

function CardHeader({ className = '', children, ...props }) {
  return (
    <div className={cn('mb-4', className)} {...props}>
      {children}
    </div>
  )
}

function CardTitle({ className = '', children, ...props }) {
  return (
    <h3
      className={cn('text-lg font-semibold text-[var(--text-primary)]', className)}
      {...props}
    >
      {children}
    </h3>
  )
}

function CardDescription({ className = '', children, ...props }) {
  return (
    <p
      className={cn('text-sm text-[var(--text-secondary)] mt-1', className)}
      {...props}
    >
      {children}
    </p>
  )
}

function CardContent({ className = '', children, ...props }) {
  return (
    <div className={cn('', className)} {...props}>
      {children}
    </div>
  )
}

function CardFooter({ className = '', children, ...props }) {
  return (
    <div className={cn('mt-4 pt-4 border-t border-[var(--border-color)]', className)} {...props}>
      {children}
    </div>
  )
}

Card.Header = CardHeader
Card.Title = CardTitle
Card.Description = CardDescription
Card.Content = CardContent
Card.Footer = CardFooter

export default Card

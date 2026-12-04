import styles from './Button.module.css'

import type { ButtonProps } from '../../types'

export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  type = 'button',
  className = '',
  'aria-pressed': ariaPressed,
  title
}: ButtonProps) {
  const classNames = [
    styles.button,
    styles[variant],
    disabled ? styles.disabled : '',
    className
  ].filter(Boolean).join(' ')

  return (
    <button
      type={type}
      className={classNames}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={ariaPressed}
      title={title}
    >
      {children}
    </button>
  )
}

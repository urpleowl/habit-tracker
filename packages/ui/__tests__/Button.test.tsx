import { fireEvent, render, screen } from '@testing-library/react'

import { Button } from '../src/components/Button'

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByText('Click me')).toBeInTheDocument()
  })

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn()

    render(<Button onClick={handleClick}>Click</Button>)

    fireEvent.click(screen.getByText('Click'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled', () => {
    const handleClick = jest.fn()

    render(<Button onClick={handleClick} disabled>Click</Button>)

    const button = screen.getByText('Click')

    fireEvent.click(button)
    expect(handleClick).not.toHaveBeenCalled()
    expect(button).toBeDisabled()
    expect(button.className).toContain('disabled')
  })

  it('applies primary variant by default', () => {
    render(<Button>Primary</Button>)
    const button = screen.getByText('Primary')

    expect(button.className).toContain('primary')
  })

  it('supports secondary and danger variants, type, className, title, and aria-pressed', () => {
    const { rerender } = render(
      <Button
        variant="secondary"
        type="submit"
        className="extra-btn"
        aria-pressed={true}
        title="Secondary hint"
      >
        Secondary
      </Button>
    )

    const secondaryBtn = screen.getByText('Secondary')

    expect(secondaryBtn.className).toContain('secondary')
    expect(secondaryBtn.className).toContain('extra-btn')
    expect(secondaryBtn).toHaveAttribute('type', 'submit')
    expect(secondaryBtn).toHaveAttribute('aria-pressed', 'true')
    expect(secondaryBtn).toHaveAttribute('title', 'Secondary hint')

    rerender(
      <Button variant="danger" type="reset">
        Danger
      </Button>
    )

    const dangerBtn = screen.getByText('Danger')

    expect(dangerBtn.className).toContain('danger')
    expect(dangerBtn).toHaveAttribute('type', 'reset')
  })
})

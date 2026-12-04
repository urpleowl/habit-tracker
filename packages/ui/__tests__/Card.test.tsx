import { render, screen } from '@testing-library/react'

import { Card } from '../src/components/Card'

describe('Card', () => {
  it('renders children without title', () => {
    render(<Card>Card body</Card>)

    expect(screen.getByText('Card body')).toBeInTheDocument()
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  })

  it('renders optional title and custom className', () => {
    const { container } = render(
      <Card title="Summary" className="custom-card">
        Content
      </Card>
    )

    expect(screen.getByRole('heading', { name: 'Summary' })).toBeInTheDocument()
    expect(screen.getByText('Content')).toBeInTheDocument()
    expect(container.firstChild).toHaveClass('custom-card')
  })
})

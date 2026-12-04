import { Button, Card } from '@habit-tracker/ui'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <Card className="not-found-card">
      <h1 className="not-found-code">404</h1>
      <p className="not-found-text">
        Страница не найдена
      </p>
      <Link to="/">
        <Button variant="primary">На главную</Button>
      </Link>
    </Card>
  )
}

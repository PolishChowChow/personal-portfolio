import { Link } from 'react-router-dom'
import { Container, Eyebrow, Note } from '@/design/components'
import { SiteHeader } from '@/components/SiteHeader'

export function NotFoundPage() {
  return (
    <Container>
      <SiteHeader />
      <main className="hl-stack" style={{ padding: '72px 0', gap: 'var(--s-4)' }}>
        <Eyebrow tone="red">HTTP 404</Eyebrow>
        <h1 className="hl-display">Tego węzła nie ma w sieci.</h1>
        <Link className="hl-link" to="/">← wróć do portfolio</Link>
        <Note>sprawdź adres albo DNS ;)</Note>
      </main>
    </Container>
  )
}

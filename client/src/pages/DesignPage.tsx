import {
  Button, ButtonLink, Card, CheckList, Container, Eyebrow, Facts, Flow, Grid, ImageSlot, Metric,
  NodeRow, Note, Section, StatusBadge, Tag, TagList, ThenNow, TodoList, Zone, type ServiceStatus,
} from '@/design/components'
import { SiteHeader } from '@/components/SiteHeader'
import './home.css'

const colors = [
  ['--c-bg', 'tło strony (kalka)'],
  ['--c-paper', 'powierzchnia kart'],
  ['--c-tint', 'wypełnienie pomocnicze'],
  ['--c-ink', 'tekst główny'],
  ['--c-muted', 'tekst pomocniczy'],
  ['--c-line', 'linie, linki, akcent'],
  ['--c-soft', 'delikatne podziały'],
  ['--c-red', 'adnotacje, plan, publiczne'],
  ['--c-ok', 'status: działa'],
  ['--c-off', 'wyłączone, archiwum'],
]

const type = [
  ['--fs-display', 'Display · H1 hero', 'hl-display', 'Infrastruktura jako kod.'],
  ['--fs-h2', 'H2 · CTA, nazwa projektu', 'hl-h2', 'Submit-a-Day'],
  ['--fs-h3', 'H3 · nagłówek karty dużej', 'hl-h3', 'Frontend i wdrożenia'],
  ['--fs-lead', 'Lead', 'hl-lead', 'Dwa VPS-y, prywatna sieć i wdrożenia z repozytorium.'],
  ['--fs-label', 'Etykieta sekcji (mono, wersaliki)', 'hl-label', '01 · NA ŻYWO'],
]

const statuses: ServiceStatus[] = ['dziala', 'budowa', 'plan', 'archiwum']

export function DesignPage() {
  return (
    <Container>
      <SiteHeader nav={[{ href: '/', label: '← Portfolio' }]} />
      <main>
        <section className="home-hero" style={{ padding: '56px 0 40px' }}>
          <div className="hl-stack" style={{ gap: 'var(--s-4)', maxWidth: 760 }}>
            <Eyebrow>RYS. 0 · DESIGN SYSTEM</Eyebrow>
            <h1 className="hl-display">Homelab — rysunek techniczny sieci.</h1>
            <p className="hl-lead">
              Niebieski tusz na kalce z kratką 24 px, mono do wszystkiego, co techniczne, i czerwone odręczne
              adnotacje. Każdy komponent działa w trybie jasnym i ciemnym, bo czyta tylko tokeny semantyczne.
            </p>
            <Note>przełącz motyw w prawym górnym rogu ↗</Note>
          </div>
        </section>

        <Section index="A" label="KOLORY">
          <Grid min={160}>
            {colors.map(([v, desc]) => (
              <div key={v} className="hl-swatch">
                <div className="hl-swatch__chip" style={{ background: `var(${v})` }} />
                <code className="hl-meta" style={{ color: 'var(--c-ink)' }}>{v}</code>
                <span className="hl-meta">{desc}</span>
              </div>
            ))}
          </Grid>
          <Note>czerwony tylko do adnotacji i stanów „plan” / „publiczne”, nigdy jako kolor dekoracyjny</Note>
        </Section>

        <Section index="B" label="TYPOGRAFIA">
          <div className="hl-stack" style={{ gap: 'var(--s-6)' }}>
            {type.map(([token, name, cls, sample]) => (
              <div key={token} className="hl-stack" style={{ gap: 'var(--s-1)' }}>
                <span className="hl-meta">{name} · {token}</span>
                <span className={cls}>{sample}</span>
              </div>
            ))}
            <div className="hl-stack" style={{ gap: 'var(--s-1)' }}>
              <span className="hl-meta">Adnotacja odręczna · --font-hand (Caveat)</span>
              <Note>← maksymalnie jedna na sekcję</Note>
            </div>
          </div>
          <Facts items={[
            { k: 'SANS', v: 'IBM Plex Sans · treść, nagłówki' },
            { k: 'MONO', v: 'IBM Plex Mono · etykiety, tagi, dane' },
            { k: 'HAND', v: 'Caveat · tylko adnotacje' },
          ]} />
        </Section>

        <Section index="C" label="AKCJE I ZNACZNIKI">
          <div className="hl-row" style={{ gap: 'var(--s-3)' }}>
            <ButtonLink href="#">Akcja główna</ButtonLink>
            <ButtonLink href="#" variant="outline">Akcja drugorzędna ↗</ButtonLink>
            <Button variant="ghost">Przełącznik</Button>
          </div>
          <div className="hl-row">
            <Tag>Docker</Tag>
            <Tag tone="red" dashed>uczę się</Tag>
            {statuses.map((s) => <StatusBadge key={s} status={s} />)}
          </div>
        </Section>

        <Section index="D" label="KARTY">
          <Grid min={220}>
            <Card><Eyebrow>SOLID</Eyebrow><span className="hl-card__title">Domyślna karta</span></Card>
            <Card variant="dashed"><Eyebrow>DASHED</Eyebrow><span className="hl-card__title">Reguła, plan, szkic</span></Card>
            <Card variant="strong"><Eyebrow>STRONG</Eyebrow><span className="hl-card__title">Rama rysunku</span></Card>
            <Card variant="flat"><Eyebrow>FLAT</Eyebrow><span className="hl-card__title">Element listy</span></Card>
          </Grid>
        </Section>

        <Section index="E" label="ELEMENTY INFRASTRUKTURY">
          <Grid min={320}>
            <Card variant="strong" padding={14}>
              <NodeRow name="VPS-1" role="publiczny" />
              <NodeRow name="VPS-2" role="Tailscale" />
              <NodeRow name="Raspberry Pi" role="archiwum" tone="off" />
            </Card>
            <Metric label="CPU" host="VPS-2" value="12" unit="%" query={'100 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100'} />
          </Grid>
          <Flow steps={[
            { where: 'ŹRÓDŁO', name: 'Prometheus', note: 'zbiera metryki' },
            { where: 'POŚREDNIK', name: 'API', note: 'tylko odczyt' },
            { where: 'CEL', name: 'Strona', note: 'rysuje kafelki' },
          ]} />
          <Grid min={320}>
            <Flow direction="column" steps={[
              { name: 'Przeglądarka', where: 'React' },
              { name: 'API', where: 'Docker' },
              { name: 'MySQL', where: 'VPS-2' },
            ]} />
            <div className="hl-stack" style={{ gap: 'var(--s-3)' }}>
              <Zone id="PUBLICZNE" tone="red" hosts={['domena.pl → portfolio']} />
              <Zone id="PRYWATNE" tone="line" dashed hosts={['api.domena', 'cloud.domena']} />
              <ImageSlot label="slot na obraz 16:10" />
            </div>
          </Grid>
        </Section>

        <Section index="F" label="LISTY">
          <Grid min={300}>
            <CheckList items={['zrobione rzeczy', 'z zielonym znacznikiem']} />
            <ThenNow then="ręczne wdrożenie" now="GitHub Actions" />
            <TodoList items={[{ done: true, text: 'zrobione' }, { done: false, text: 'do zrobienia' }]} />
          </Grid>
          <TagList items={['tagi', 'w', 'wierszu']} />
        </Section>

        <Section index="G" label="ZASADY" tone="red">
          <Grid>
            {[
              'Linie zamiast cieni. Głębię daje obramowanie 1 px, akcent 2 px. Bez box-shadow.',
              'Zero zaokrągleń, poza jedną odręczną ramką „następne kroki”.',
              'Linia ciągła = działa / publiczne. Linia przerywana = prywatne, plan, szkic.',
              'Sekcje numerowane jak rysunki: „01 · NAZWA” w mono, wersalikami.',
              'Cele dotyku min. 44 px. Fokus: czerwony obrys 2 px.',
              'Kolory tylko przez tokeny --c-*. Tryb ciemny przez [data-theme="dark"].',
            ].map((t, i) => (
              <Card key={t} variant="dashed" padding={16}>
                <div className="home-rule">
                  <span className="hl-meta" style={{ color: 'var(--c-line)' }}>R-{String(i + 1).padStart(2, '0')}</span>
                  <span>{t}</span>
                </div>
              </Card>
            ))}
          </Grid>
        </Section>
        <div style={{ height: 80 }} />
      </main>
    </Container>
  )
}

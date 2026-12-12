import {
  ButtonLink, Card, CheckList, Container, Eyebrow, Facts, Flow, Grid, Metric, NodeRow,
  Screenshot, Section, Sparkline, StatusBadge, TagList, ThenNow, TodoList, Zone,
} from '@/design/components'
import { SiteHeader } from '@/components/SiteHeader'
import { DeployMetric } from '@/features/cicd/DeployMetric'
import { useTelemetry } from '@/features/telemetry/useTelemetry'
import * as c from '@/content/portfolio'
import './home.css'

function LiveSection() {
  const { data, isSuccess } = useTelemetry()
  const time = isSuccess ? new Date(data.updatedAt).toLocaleTimeString('pl-PL') : null

  return (
    <Section
      id="nazywo"
      index="01"
      label="NA ŻYWO — TELEMETRIA Z PROMETHEUSA"
      aside={
        <span className="hl-meta">
          <span style={{ color: isSuccess ? 'var(--c-ok)' : 'var(--c-off)' }}>●</span>{' '}
          {time ? `dane z ${time}` : 'brak połączenia z API'} | odświeżanie co 60 s
        </span>
      }
    >
      <Grid>
        {c.metrics.map((m) => {
          // ostatnie wdrożenie pochodzi z GitHub Actions (/api/cicd), nie z Prometheusa
          if (m.id === 'deploy') return <DeployMetric key={m.id} def={m} />
          const live = data?.metrics[m.id]
          return (
            <Metric
              key={m.id}
              label={m.label}
              host={m.host}
              value={live?.value ?? m.placeholder}
              unit={live?.unit ?? m.unit}
              query={m.query}
              chart={
                live?.series && live.series.length > 1 ? (
                  <Sparkline points={live.series} label={m.label} unit={live.unit} decimals={live.decimals} />
                ) : undefined
              }
            />
          )
        })}
      </Grid>
      <Flow steps={c.teleFlow} />
    </Section>
  )
}

export function HomePage() {
  return (
    <Container>
      <SiteHeader nav={c.nav} />
      <main>
        <section className="home-hero">
          <div className="home-hero__main">
            <Eyebrow>{c.hero.eyebrow}</Eyebrow>
            <h1 className="hl-display">{c.hero.title}</h1>
            <p className="hl-lead">{c.hero.lead}</p>
            <div className="hl-row" style={{ gap: 'var(--s-3)' }}>
              <ButtonLink href="#nazywo">Zobacz serwer na żywo</ButtonLink>
              <ButtonLink href={c.GITHUB_URL} variant="outline" external>Kod na GitHub ↗</ButtonLink>
            </div>
          </div>
          <div className="home-hero__side">
            <Card variant="strong" padding={14}>
              <span className="hl-meta" style={{ padding: '4px 2px 6px' }}>WĘZŁY SIECI | TAILNET</span>
              {c.nodes.map((n) => <NodeRow key={n.name} {...n} />)}
            </Card>
          </div>
        </section>

        <LiveSection />

        <Section id="omnie" index="02" label="KIM JESTEM">
          <Grid min={260}>
            {c.about.map((a) => (
              <Card key={a.k}>
                <Eyebrow>{a.k}</Eyebrow>
                <span className="hl-card__title">{a.title}</span>
                <p className="hl-body" style={{ fontSize: 15 }}>{a.text}</p>
              </Card>
            ))}
          </Grid>
          <Facts items={c.facts} />
        </Section>

        <Section id="doswiadczenie" index="03" label="DOŚWIADCZENIE">
          <Card padding={32}>
            <div className="hl-split">
              <div className="hl-split__main">
                <Eyebrow>{c.job.eyebrow}</Eyebrow>
                <h3 className="hl-h3">
                  {c.job.title} <span className="hl-muted" style={{ fontWeight: 400 }}>| {c.job.org}</span>
                </h3>
                <p className="hl-body">{c.job.text}</p>
                <CheckList items={c.job.done} />
                <TagList items={c.job.stack} />
                <span className="hl-meta">{c.job.footnote}</span>
              </div>
              <div className="hl-split__side">
                <Eyebrow tone="red">WTEDY → DZIŚ</Eyebrow>
                {c.thenNow.map((x) => <ThenNow key={x.then} {...x} />)}              </div>
            </div>
          </Card>
        </Section>

        <Section id="projekt" index="04" label="MÓJ PROJEKT — W 100% SAMODZIELNY">
          <Card padding={32}>
            <div className="hl-split">
              <div className="hl-split__main">
                <Eyebrow>{c.project.eyebrow}</Eyebrow>
                <h3 className="hl-h2">{c.project.name}</h3>
                <p className="hl-body" style={{ fontSize: 17 }}>{c.project.text}</p>
                <div className="hl-stack">
                  <span className="hl-meta" style={{ fontSize: 'var(--fs-micro)' }}>CO ZROBIŁEM SAM</span>
                  <CheckList items={c.project.done} />
                </div>
                <TagList items={c.project.stack} />
                <a className="hl-link" href={c.GITHUB_URL} target="_blank" rel="noreferrer">Kod na GitHub ↗</a>
              </div>
              <div className="hl-split__side" style={{ gap: 'var(--s-4)' }}>
                <Flow steps={c.project.flow} direction="column" />
                <Screenshot {...c.project.screenshot} />
              </div>
            </div>
          </Card>
        </Section>

        <Section id="siec" index="05" label="TOPOLOGIA — CO JEST PUBLICZNE, A CO PRYWATNE">
          <div className="hl-stack" style={{ gap: 'var(--s-3)' }}>
            {c.zones.map((z) => <Zone key={z.id} {...z} />)}
          </div>
          <Grid>
            {c.rules.map((r) => (
              <Card key={r.no} variant="dashed" padding={16}>
                <div className="home-rule">
                  <span className="hl-meta" style={{ color: 'var(--c-line)' }}>{r.no}</span>
                  <span>{r.t}</span>
                </div>
              </Card>
            ))}
          </Grid>
        </Section>

        <Section
          id="uslugi"
          index="06"
          label="USŁUGI — CO DZIAŁA I CZEGO MNIE NAUCZYŁO"        >
          <Grid>
            {c.services.map((s) => {
              const tone = s.status === 'dziala' ? 'ok' : s.status === 'plan' ? 'red' : s.status === 'archiwum' ? 'muted' : 'line'
              return (
                <Card key={s.name} tone={tone} variant={s.status === 'plan' || s.status === 'archiwum' ? 'dashed' : 'solid'} padding={20}>
                  <div className="hl-metric__head" style={{ alignItems: 'center' }}>
                    <span style={{ fontSize: 18, fontWeight: 600 }}>{s.name}</span>
                    <StatusBadge status={s.status} />
                  </div>
                  <span className="hl-meta" style={{ fontSize: 'var(--fs-micro)' }}>{s.where}</span>
                  <span className="hl-body" style={{ fontSize: 14 }}>{s.what}</span>
                  <span className="hl-meta" style={{ color: 'var(--c-line)' }}>nauka: {s.learned}</span>
                </Card>
              )
            })}
          </Grid>
        </Section>

        <section className="hl-section">
          <div className="home-bottom">
            <div>
              <h2 className="hl-label">07 | UMIEJĘTNOŚCI — SPRAWDZONE NA WŁASNYCH MASZYNACH</h2>
              {c.skills.map((g) => (
                <div key={g.name} className="hl-stack">
                  <Eyebrow tone={g.tone}>{g.name}</Eyebrow>
                  <TagList items={g.items} tone={g.tone} dashed={g.dashed} />
                </div>
              ))}
            </div>
            <div>
              <h2 className="hl-label tone-red">08 | NASTĘPNE KROKI</h2>
              <TodoList items={c.todo} />
            </div>
          </div>
        </section>

        <section id="kontakt" className="hl-section home-contact" style={{ gap: 14 }}>
          <h2 className="hl-h2" style={{ maxWidth: 760 }}>{c.contact.title}</h2>
          <p className="hl-body" style={{ fontSize: 17 }}>{c.contact.text}</p>
          <div className="hl-row" style={{ gap: 'var(--s-6)' }}>
            <a className="hl-link" href={c.contact.cv.href} download={c.contact.cv.filename}>{c.contact.cv.label}</a>
            <a className="hl-link" href={`mailto:${c.contact.email}`}>{c.contact.email}</a>
            <a className="hl-link" href={c.GITHUB_URL} target="_blank" rel="noreferrer">github.com/PolishChowChow ↗</a>
            <a className="hl-link" href={c.contact.linkedin}>LinkedIn ↗</a>
          </div>
        </section>
      </main>
    </Container>
  )
}

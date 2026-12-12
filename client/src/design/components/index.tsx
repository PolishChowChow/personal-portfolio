import type { CSSProperties, ElementType, ReactNode } from 'react'
import { useTheme } from '../ThemeProvider'
import './components.css'

import { STATUS, type ServiceStatus, type Tone } from './status'

export type { ServiceStatus, Tone } from './status'
export { Sparkline, type SparkPoint } from './Sparkline'

const cx = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(' ')

/* ---------- układ ---------- */

export function Container({ children }: { children: ReactNode }) {
  return <div className="hl-container">{children}</div>
}

type SectionProps = {
  id?: string
  /** numer rysunku, np. „01” */
  index?: string
  label: string
  tone?: Tone
  aside?: ReactNode
  children: ReactNode
}

/** Sekcja: linia na górze + etykieta mono „01 | NAZWA”. */
export function Section({ id, index, label, tone, aside, children }: SectionProps) {
  const heading = (
    <h2 className={cx('hl-label', tone && `tone-${tone}`)}>{index ? `${index} | ${label}` : label}</h2>
  )
  return (
    <section id={id} className="hl-section">
      {aside ? (
        <div className="hl-section__head">
          {heading}
          {aside}
        </div>
      ) : (
        heading
      )}
      {children}
    </section>
  )
}

export function Grid({ min = 300, children }: { min?: number; children: ReactNode }) {
  return (
    <div className="hl-grid" style={{ '--min': `${min}px` } as CSSProperties}>
      {children}
    </div>
  )
}

/* ---------- tekst ---------- */

export function Eyebrow({ tone, children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cx('hl-eyebrow', tone && `tone-${tone}`)}>{children}</span>
}

/** Odręczna adnotacja na czerwono (Caveat). Maks. jedna na sekcję. */
export function Note({ children, align }: { children: ReactNode; align?: 'end' }) {
  return (
    <span className="hl-note" style={align === 'end' ? { alignSelf: 'flex-end' } : undefined}>
      {children}
    </span>
  )
}

/* ---------- karty i znaczniki ---------- */

type CardProps = {
  as?: ElementType
  variant?: 'solid' | 'dashed' | 'strong' | 'flat'
  tone?: Tone
  padding?: number
  className?: string
  children: ReactNode
}

export function Card({ as: As = 'div', variant = 'solid', tone, padding, className, children }: CardProps) {
  return (
    <As
      className={cx('hl-card', variant !== 'solid' && `hl-card--${variant}`, tone && `tone-${tone}`, className)}
      style={padding ? ({ '--pad': `${padding}px` } as CSSProperties) : undefined}
    >
      {children}
    </As>
  )
}

export function Tag({ tone, dashed, children }: { tone?: Tone; dashed?: boolean; children: ReactNode }) {
  return <span className={cx('hl-tag', dashed && 'hl-tag--dashed', tone && `tone-${tone}`)}>{children}</span>
}

export function TagList({ items, tone, dashed }: { items: string[]; tone?: Tone; dashed?: boolean }) {
  return (
    <div className="hl-row">
      {items.map((t) => (
        <Tag key={t} tone={tone} dashed={dashed}>
          {t}
        </Tag>
      ))}
    </div>
  )
}

export function StatusBadge({ status }: { status: ServiceStatus }) {
  const s = STATUS[status]
  return <span className={cx('hl-badge', `tone-${s.tone}`)}>{s.label}</span>
}

/* ---------- akcje ---------- */

type ButtonLinkProps = { href: string; variant?: 'primary' | 'outline'; external?: boolean; children: ReactNode }

export function ButtonLink({ href, variant = 'primary', external, children }: ButtonLinkProps) {
  return (
    <a
      className={cx('hl-btn', `hl-btn--${variant}`)}
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
    </a>
  )
}

type ButtonProps = {
  variant?: 'primary' | 'outline' | 'ghost'
  type?: 'button' | 'submit'
  onClick?: () => void
  children: ReactNode
  'aria-label'?: string
}

export function Button({ variant = 'primary', type = 'button', children, ...rest }: ButtonProps) {
  return (
    <button type={type} className={cx('hl-btn', `hl-btn--${variant}`)} {...rest}>
      {children}
    </button>
  )
}

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  return (
    <Button variant="ghost" onClick={toggle} aria-label="Przełącz jasny lub ciemny motyw">
      {theme === 'dark' ? 'Tryb: ciemny' : 'Tryb: jasny'}
    </Button>
  )
}

/* ---------- elementy infrastrukturalne ---------- */

export function NodeRow({ name, role, tone = 'ok' }: { name: string; role: string; tone?: Tone }) {
  return (
    <div className={cx('hl-node', `tone-${tone}`)}>
      <span className="hl-node__dot" aria-hidden />
      <span className="hl-node__name">{name}</span>
      <span className="hl-node__role">{role}</span>
    </div>
  )
}

export type FlowStep = { name: string; where: string; note?: string; tone?: Tone }

function Arrow({ dir }: { dir: 'right' | 'down' }) {
  return (
    <span className={`hl-arrow hl-arrow--${dir}`} aria-hidden>
      <span className="hl-arrow__shaft" />
      <span className="hl-arrow__head" />
    </span>
  )
}

/** Diagram przepływu: poziomy (row) albo pionowy (column), ze strzałkami CSS. */
export function Flow({ steps, direction = 'row' }: { steps: FlowStep[]; direction?: 'row' | 'column' }) {
  return (
    <ol className={`hl-flow hl-flow--${direction}`} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {steps.map((s, i) => (
        <li key={s.name} className="hl-flow__item">
          <div className={cx('hl-flow__box', s.tone && `tone-${s.tone}`)}>
            {direction === 'row' ? (
              <>
                <Eyebrow>{s.where}</Eyebrow>
                <span className="hl-flow__name">{s.name}</span>
                {s.note && <span className="hl-flow__note">{s.note}</span>}
              </>
            ) : (
              <>
                <span className="hl-flow__name">{s.name}</span>
                <span className="hl-flow__note">{s.where}</span>
              </>
            )}
          </div>
          {i < steps.length - 1 && <Arrow dir={direction === 'row' ? 'right' : 'down'} />}
        </li>
      ))}
    </ol>
  )
}

type MetricProps = {
  label: string
  host: string
  value: string
  unit?: string
  /** Opis źródła pod kafelkiem: zapytanie PromQL albo własna treść (np. linki). */
  query: ReactNode
  /** Zawartość pola wykresu; domyślnie placeholder. */
  chart?: ReactNode
}

export function Metric({ label, host, value, unit, query, chart }: MetricProps) {
  return (
    <Card className="hl-metric">
      <div className="hl-metric__head">
        <span className="hl-meta" style={{ fontSize: 'var(--fs-micro)' }}>{label}</span>
        <Eyebrow>{host}</Eyebrow>
      </div>
      <div className="hl-metric__value">
        <span className="hl-metric__number">{value}</span>
        {unit && <span className="hl-metric__unit">{unit}</span>}
      </div>
      <div className={cx('hl-metric__chart', chart != null && 'hl-metric__chart--filled')}>{chart ?? 'wykres 24 h z Prometheusa'}</div>
      <code className="hl-metric__query">{query}</code>
    </Card>
  )
}

export function Facts({ items }: { items: Array<{ k: string; v: string }> }) {
  return (
    <dl className="hl-facts" style={{ margin: 0 }}>
      {items.map((f) => (
        <div key={f.k} className="hl-facts__item">
          <dt className="hl-meta" style={{ fontSize: 'var(--fs-micro)' }}>{f.k}</dt>
          <dd className="hl-facts__value" style={{ margin: 0 }}>{f.v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="hl-checklist">
      {items.map((d) => (
        <li key={d}>{d}</li>
      ))}
    </ul>
  )
}

export function TodoList({ items }: { items: Array<{ done: boolean; text: string }> }) {
  return (
    <ul className="hl-todo">
      {items.map((t) => (
        <li key={t.text} data-done={t.done}>
          {t.done ? '[x]' : '[ ]'} {t.text}
        </li>
      ))}
    </ul>
  )
}

export function ThenNow({ then, now }: { then: string; now: string }) {
  return (
    <Card variant="flat" className="hl-thennow">
      <span className="hl-thennow__then">{then}</span>
      <span className="hl-thennow__now">→ {now}</span>
    </Card>
  )
}

export function Zone({ id, tone, dashed, hosts }: { id: string; tone: Tone; dashed?: boolean; hosts: string[] }) {
  return (
    <div className={cx('hl-zone', `tone-${tone}`)}>
      <span className="hl-zone__id">{id}</span>
      <span className={cx('hl-zone__wire', dashed && 'hl-zone__wire--dashed')} aria-hidden />
      <div className="hl-zone__hosts">
        {hosts.map((h) => (
          <Tag key={h} tone={tone}>
            {h}
          </Tag>
        ))}
      </div>
    </div>
  )
}

export function ImageSlot({ label }: { label: string }) {
  return <div className="hl-slot">{label}</div>
}

/** Zrzut ekranu w ramce slotu; width/height zapobiegają przeskakiwaniu układu przy ładowaniu. */
export function Screenshot({ src, alt, caption, width, height }: { src: string; alt: string; caption?: string; width: number; height: number }) {
  return (
    <figure className="hl-shot">
      <img className="hl-shot__img" src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
      {caption && <figcaption className="hl-meta">{caption}</figcaption>}
    </figure>
  )
}

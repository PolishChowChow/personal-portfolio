import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

/** Punkt wykresu: [czas unix w sekundach, wartość]. */
export type SparkPoint = [number, number]

type SparklineProps = {
  points: SparkPoint[]
  /** Nazwa metryki do opisu dla czytników ekranu, np. „CPU”. */
  label: string
  unit?: string
  decimals?: number
  /** Podpis okna nad wykresem. */
  windowLabel?: string
}

const fmtTime = (t: number) =>
  new Date(t * 1000).toLocaleString('pl-PL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

/**
 * Mały wykres liniowy w polu wykresu kafelka. Jedna seria, linia 2 px w kolorze akcentu,
 * bez osi (kafelek mówi, co to za liczba); wartości pokazuje tooltip po najechaniu
 * albo strzałkami z klawiatury. Luki w danych (brak punktów) przerywają linię.
 */
export function Sparkline({ points, label, unit = '', decimals = 0, windowLabel = '24 h' }: SparklineProps) {
  const plot = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)

  const fmtValue = (v: number) => `${v.toLocaleString('pl-PL', { maximumFractionDigits: decimals })}${unit ? ` ${unit}` : ''}`

  const t0 = points[0][0]
  const span = points[points.length - 1][0] - t0 || 1
  const values = points.map((p) => p[1])
  const min = Math.min(...values)
  const max = Math.max(...values)
  // Skala od danych, nie od zera (to wykres trendu, nie wielkości). Przy płaskiej serii linia idzie środkiem.
  const pad = max - min > 1e-9 ? (max - min) * 0.15 : Math.max(Math.abs(max) * 0.05, 1)
  const lo = min - pad
  const hi = max + pad
  const x = (t: number) => ((t - t0) / span) * 100
  const y = (v: number) => (1 - (v - lo) / (hi - lo)) * 100

  // Luka = odstęp większy niż 1,5 typowego kroku między punktami.
  const gaps = points.slice(1).map((p, i) => p[0] - points[i][0]).sort((a, b) => a - b)
  const step = gaps[Math.floor(gaps.length / 2)] ?? span
  const d = points
    .map(([t, v], i) => `${i === 0 || t - points[i - 1][0] > step * 1.5 ? 'M' : 'L'}${x(t).toFixed(2)} ${y(v).toFixed(2)}`)
    .join(' ')

  const nearest = (clientX: number) => {
    const box = plot.current!.getBoundingClientRect()
    const t = t0 + ((clientX - box.left) / box.width) * span
    let best = 0
    for (let i = 1; i < points.length; i++) if (Math.abs(points[i][0] - t) < Math.abs(points[best][0] - t)) best = i
    return best
  }
  const onPointerMove = (e: PointerEvent) => setActive(nearest(e.clientX))
  const onKeyDown = (e: KeyboardEvent) => {
    const last = points.length - 1
    const moves: Record<string, number> = {
      ArrowLeft: Math.max(0, (active ?? last) - 1),
      ArrowRight: Math.min(last, (active ?? last) + 1),
      Home: 0,
      End: last,
    }
    if (e.key in moves) {
      e.preventDefault()
      setActive(moves[e.key])
    }
  }

  const point = active !== null ? points[active] : null
  const summary = `${label}, ostatnie ${windowLabel}: min ${fmtValue(min)}, maks ${fmtValue(max)}, teraz ${fmtValue(values[values.length - 1])}. Strzałki pokazują kolejne pomiary.`

  return (
    <div
      className="hl-spark"
      role="img"
      aria-label={summary}
      tabIndex={0}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setActive(null)}
      onFocus={() => setActive(points.length - 1)}
      onBlur={() => setActive(null)}
      onKeyDown={onKeyDown}
    >
      <span className="hl-spark__window" aria-hidden>
        {windowLabel}
      </span>
      <div ref={plot} className="hl-spark__plot">
        <svg className="hl-spark__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path className="hl-spark__line" d={d} vectorEffect="non-scaling-stroke" />
        </svg>
        {point && (
          <>
            <span className="hl-spark__cursor" style={{ left: `${x(point[0])}%` }} aria-hidden />
            <span className="hl-spark__dot" style={{ left: `${x(point[0])}%`, top: `${y(point[1])}%` }} aria-hidden />
            <span
              className={`hl-spark__tip${x(point[0]) > 55 ? ' hl-spark__tip--left' : ''}`}
              style={{ left: `${x(point[0])}%` }}
              aria-live="polite"
            >
              <b>{fmtValue(point[1])}</b> {fmtTime(point[0])}
            </span>
          </>
        )}
      </div>
    </div>
  )
}

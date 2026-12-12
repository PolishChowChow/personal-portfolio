import { Metric } from '@/design/components'
import type { MetricDef } from '@/content/portfolio'
import { useCicd, type CicdRun, type RunResult } from './useCicd'
import './cicd.css'

const RESULT: Record<RunResult, { label: string; tone: string }> = {
  success: { label: 'udany', tone: 'ok' },
  failure: { label: 'nieudany', tone: 'red' },
  cancelled: { label: 'anulowany', tone: 'off' },
  running: { label: 'w toku', tone: 'line' },
  other: { label: 'inny', tone: 'off' },
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return m ? `${m} min ${s} s` : `${s} s`
}

/** Paski ostatnich przebiegów, od najstarszego (lewo) do najnowszego (prawo); każdy prowadzi do przebiegu. */
function RunHistory({ runs }: { runs: CicdRun[] }) {
  return (
    <div className="hl-runs" role="list" aria-label="Ostatnie przebiegi pipeline'u, od najstarszego">
      {[...runs].reverse().map((r) => {
        const { label, tone } = RESULT[r.result]
        const title = `#${r.number} · ${label}${r.durationSec !== null ? ` · ${formatDuration(r.durationSec)}` : ''} · ${r.message}`
        return (
          <a
            key={r.number}
            role="listitem"
            className={`hl-runs__item tone-${tone}${r.result === 'running' ? ' hl-runs__item--running' : ''}`}
            href={r.url}
            target="_blank"
            rel="noreferrer"
            title={title}
            aria-label={title}
          />
        )
      })}
    </div>
  )
}

/** Kafelek „Ostatnie wdrożenie”: ostatni udany przebieg na main, historia i skuteczność z GitHub Actions. */
export function DeployMetric({ def }: { def: MetricDef }) {
  const { data } = useCicd()
  const deploy = data?.lastDeploy
  if (!data || !deploy) return <Metric label={def.label} host={def.host} value={def.placeholder} unit={def.unit} query={def.query} />

  const at = new Date(deploy.at)
  const { successRate, avgDurationSec } = data.stats
  return (
    <Metric
      label={def.label}
      host={def.host}
      value={at.toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit' })}
      unit={at.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}
      chart={data.runs.length ? <RunHistory runs={data.runs} /> : undefined}
      query={
        <>
          <a className="hl-link" href={deploy.url} target="_blank" rel="noreferrer">
            #{deploy.number} · {deploy.sha}
          </a>{' '}
          {deploy.message}
          <br />
          {successRate !== null && `skuteczność ${successRate}%`}
          {avgDurationSec !== null && ` · śr. ${formatDuration(avgDurationSec)}`}
          {' · '}
          <a className="hl-link" href={data.actionsUrl} target="_blank" rel="noreferrer">
            wszystkie przebiegi ↗
          </a>
        </>
      }
    />
  )
}

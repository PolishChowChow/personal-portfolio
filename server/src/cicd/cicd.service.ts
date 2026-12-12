import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.schema.js';
import type { CicdResponse, CicdRun, RunResult } from './cicd.types.js';

/** Pola przebiegu z GitHub API, których używamy (reszta odpowiedzi jest odrzucana). */
type GhRun = {
  run_number: number;
  status: string;
  conclusion: string | null;
  run_started_at: string | null;
  created_at: string;
  updated_at: string;
  head_sha: string;
  head_commit: { message: string } | null;
  html_url: string;
};

const RUNS = 20;
const TTL_WITH_TOKEN_MS = 60_000;
/** Bez tokenu GitHub pozwala na 60 zapytań/h z jednego IP. */
const TTL_WITHOUT_TOKEN_MS = 600_000;

@Injectable()
export class CicdService {
  private readonly logger = new Logger(CicdService.name);
  private cache: { at: number; data: CicdResponse } | null = null;
  private inflight: Promise<CicdResponse> | null = null;

  constructor(private readonly config: ConfigService<Env, true>) {}

  async get(): Promise<CicdResponse> {
    const ttl = this.config.get('GITHUB_TOKEN', { infer: true }) ? TTL_WITH_TOKEN_MS : TTL_WITHOUT_TOKEN_MS;
    if (this.cache && Date.now() - this.cache.at < ttl) return this.cache.data;

    // Jedno zapytanie do GitHuba naraz, nawet przy wielu równoległych żądaniach.
    this.inflight ??= this.collect().finally(() => (this.inflight = null));
    const data = await this.inflight;
    // Nieudane pobranie nie nadpisuje ostatnich dobrych danych (strona pokazuje je dalej),
    // ale też odnawia czas cache, żeby w czasie awarii GitHuba nie pytać go przy każdym żądaniu.
    const keepOld = data.source !== 'github' && this.cache !== null;
    this.cache = { at: Date.now(), data: keepOld ? this.cache!.data : data };
    return this.cache.data;
  }

  private async collect(): Promise<CicdResponse> {
    const repo = this.config.get('GITHUB_REPO', { infer: true });
    const workflow = this.config.get('GITHUB_WORKFLOW', { infer: true });
    const token = this.config.get('GITHUB_TOKEN', { infer: true });
    const actionsUrl = `https://github.com/${repo}/actions/workflows/${workflow}`;
    const empty: CicdResponse = {
      updatedAt: new Date().toISOString(),
      source: 'none',
      lastDeploy: null,
      runs: [],
      stats: { successRate: null, avgDurationSec: null },
      actionsUrl,
    };

    try {
      const url = new URL(`https://api.github.com/repos/${repo}/actions/workflows/${encodeURIComponent(workflow)}/runs`);
      url.searchParams.set('branch', 'main');
      url.searchParams.set('exclude_pull_requests', 'true');
      url.searchParams.set('per_page', String(RUNS));
      const res = await fetch(url, {
        headers: {
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'portfolio-cicd',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as { workflow_runs?: GhRun[] };
      const runs = (body.workflow_runs ?? []).map(toRun);

      const finished = runs.filter((r) => r.result === 'success' || r.result === 'failure');
      const succeeded = runs.filter((r) => r.result === 'success' && r.durationSec !== null);
      return {
        ...empty,
        source: 'github',
        lastDeploy: runs.find((r) => r.result === 'success') ?? null,
        runs,
        stats: {
          successRate: finished.length ? Math.round((succeeded.length / finished.length) * 100) : null,
          avgDurationSec: succeeded.length
            ? Math.round(succeeded.reduce((sum, r) => sum + (r.durationSec ?? 0), 0) / succeeded.length)
            : null,
        },
      };
    } catch (error) {
      // Treść błędu bez nagłówków: token nigdy nie trafia do logów.
      this.logger.warn('Pobranie przebiegów z GitHub Actions nie powiodło się', { repo, error: String(error) });
      return empty;
    }
  }
}

function toRun(r: GhRun): CicdRun {
  const at = r.run_started_at ?? r.created_at;
  const done = r.status === 'completed';
  return {
    number: r.run_number,
    result: resultOf(r),
    at,
    durationSec: done ? Math.max(0, Math.round((Date.parse(r.updated_at) - Date.parse(at)) / 1000)) : null,
    sha: r.head_sha.slice(0, 7),
    message: (r.head_commit?.message.split('\n')[0] ?? '').slice(0, 80),
    url: r.html_url,
  };
}

function resultOf(r: GhRun): RunResult {
  if (r.status !== 'completed') return 'running';
  if (r.conclusion === 'success') return 'success';
  if (r.conclusion === 'failure' || r.conclusion === 'timed_out') return 'failure';
  if (r.conclusion === 'cancelled') return 'cancelled';
  return 'other';
}

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.schema.js';
import { RANGE_STEP_SEC, RANGE_WINDOW_SEC, TELEMETRY_QUERIES } from './telemetry.queries.js';
import type { SeriesPoint, TelemetryMetric, TelemetryResponse } from './telemetry.types.js';

type PromResponse = {
  status: 'success' | 'error';
  data?: {
    resultType: string;
    result: Array<{ value?: [number, string]; values?: Array<[number, string]> }>;
  };
};

@Injectable()
export class TelemetryService {
  private readonly logger = new Logger(TelemetryService.name);
  private cache: { at: number; data: TelemetryResponse } | null = null;
  private inflight: Promise<TelemetryResponse> | null = null;

  constructor(private readonly config: ConfigService<Env, true>) {}

  async get(): Promise<TelemetryResponse> {
    const ttlMs = this.config.get('TELEMETRY_CACHE_TTL', { infer: true }) * 1000;
    if (this.cache && Date.now() - this.cache.at < ttlMs) return this.cache.data;

    // Jedno zapytanie do Prometheusa naraz, nawet przy wielu równoległych żądaniach.
    this.inflight ??= this.collect().finally(() => (this.inflight = null));
    const data = await this.inflight;
    this.cache = { at: Date.now(), data };
    return data;
  }

  private async collect(): Promise<TelemetryResponse> {
    const base = this.config.get('PROMETHEUS_URL', { infer: true });
    const updatedAt = new Date().toISOString();
    if (!base) return { updatedAt, source: 'none', metrics: {} };

    // Okno wyrównane do kroku: kolejne odświeżenia dają te same punkty, tylko przesunięte.
    const end = Math.floor(Date.now() / 1000 / RANGE_STEP_SEC) * RANGE_STEP_SEC;
    const start = end - RANGE_WINDOW_SEC;

    const results = await Promise.all(
      TELEMETRY_QUERIES.map(async (q) => {
        const [metric, series] = await Promise.all([
          this.query(base, q.query, q.decimals, q.unit),
          this.queryRange(base, q.range ?? q.query, start, end, q.decimals),
        ]);
        // Bez bieżącej wartości kafelek pokazuje placeholder; sam wykres bez liczby nie ma sensu.
        if (metric && series) Object.assign(metric, { decimals: q.decimals, series });
        return [q.id, metric] as const;
      }),
    );
    const metrics: Record<string, TelemetryMetric> = {};
    for (const [id, metric] of results) if (metric) metrics[id] = metric;
    return { updatedAt, source: 'prometheus', metrics };
  }

  /** Przebieg z okna start..end; null, gdy Prometheus nie odpowiada albo nie ma żadnego punktu. */
  private async queryRange(base: string, promql: string, start: number, end: number, decimals: number): Promise<SeriesPoint[] | null> {
    try {
      const url = new URL('/api/v1/query_range', base);
      url.searchParams.set('query', promql);
      url.searchParams.set('start', String(start));
      url.searchParams.set('end', String(end));
      url.searchParams.set('step', String(RANGE_STEP_SEC));
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as PromResponse;
      // Jedna dokładniejsza cyfra niż na kafelku, żeby linia nie była schodkowa.
      const factor = 10 ** (decimals + 1);
      const points: SeriesPoint[] = [];
      for (const [t, raw] of body.data?.result[0]?.values ?? []) {
        const v = Number(raw);
        if (Number.isFinite(v)) points.push([t, Math.round(v * factor) / factor]);
      }
      return points.length ? points : null;
    } catch (error) {
      this.logger.warn('Zapytanie zakresowe do Prometheusa nie powiodło się', { promql, error: String(error) });
      return null;
    }
  }

  private async query(base: string, promql: string, decimals: number, unit: string): Promise<TelemetryMetric | null> {
    try {
      const url = new URL('/api/v1/query', base);
      url.searchParams.set('query', promql);
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as PromResponse;
      const raw = body.data?.result[0]?.value?.[1];
      const num = raw === undefined ? NaN : Number(raw);
      if (!Number.isFinite(num)) return null;
      return { value: num.toLocaleString('pl-PL', { maximumFractionDigits: decimals }), unit };
    } catch (error) {
      this.logger.warn('Zapytanie do Prometheusa nie powiodło się', { promql, error: String(error) });
      return null;
    }
  }
}

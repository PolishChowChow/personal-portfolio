import { ConfigService } from '@nestjs/config';
import { TelemetryService } from './telemetry.service.js';

function service(env: Record<string, unknown>) {
  const config = { get: (key: string) => env[key] } as unknown as ConfigService<any, true>;
  return new TelemetryService(config);
}

const prom = (value: string) =>
  new Response(JSON.stringify({ status: 'success', data: { resultType: 'vector', result: [{ value: [0, value] }] } }));

const matrix = (values: Array<[number, string]>) =>
  new Response(JSON.stringify({ status: 'success', data: { resultType: 'matrix', result: [{ values }] } }));

describe('TelemetryService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('bez PROMETHEUS_URL zwraca pustą telemetrię i nie wysyła zapytań', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch');
    const res = await service({ PROMETHEUS_URL: '', TELEMETRY_CACHE_TTL: 60 }).get();
    expect(res).toMatchObject({ source: 'none', metrics: {} });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('pyta Prometheusa tylko o zdefiniowane zapytania i formatuje liczby', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => prom('12.6'));
    const res = await service({ PROMETHEUS_URL: 'http://prom:9090', TELEMETRY_CACHE_TTL: 60 }).get();
    expect(res.source).toBe('prometheus');
    expect(res.metrics.cpu).toEqual({ value: '13', unit: '%' });
    expect(res.metrics.uptime).toEqual({ value: '12,6', unit: '%' });
    for (const [url] of fetch.mock.calls) expect((url as URL).href).toMatch(/^http:\/\/prom:9090\/api\/v1\/query(_range)?\?query=/);
  });

  it('dokłada przebieg z 24 h: okno co 15 min, wyrównane do kroku, z osobnym zapytaniem dla dostępności', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-12T12:07:30Z'));
    try {
      const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) =>
        (input as URL).pathname.endsWith('query_range') ? matrix([[1, '3.14159'], [2, 'NaN'], [3, '7']]) : prom('5'),
      );
      const res = await service({ PROMETHEUS_URL: 'http://prom:9090', TELEMETRY_CACHE_TTL: 60 }).get();

      expect(res.metrics.cpu).toEqual({ value: '5', unit: '%', decimals: 0, series: [[1, 3.1], [3, 7]] });
      const ranges = fetch.mock.calls.map(([u]) => u as URL).filter((u) => u.pathname.endsWith('query_range'));
      expect(ranges).toHaveLength(5);
      const end = Date.parse('2026-12-12T12:00:00Z') / 1000;
      for (const u of ranges) {
        expect(u.searchParams.get('end')).toBe(String(end));
        expect(u.searchParams.get('start')).toBe(String(end - 86_400));
        expect(u.searchParams.get('step')).toBe('900');
      }
      expect(ranges.map((u) => u.searchParams.get('query'))).toContain('avg_over_time(probe_success{job="blackbox"}[15m]) * 100');
    } finally {
      vi.useRealTimers();
    }
  });

  it('bez przebiegu (błąd albo pusty wynik) kafelek ma liczbę, ale nie ma wykresu', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) =>
      (input as URL).pathname.endsWith('query_range') ? new Response('x', { status: 503 }) : prom('5'),
    );
    const res = await service({ PROMETHEUS_URL: 'http://prom:9090', TELEMETRY_CACHE_TTL: 60 }).get();
    expect(res.metrics.ram).toEqual({ value: '5', unit: '%' });
  });

  it('cache: drugie wywołanie w TTL nie pyta Prometheusa ponownie', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => prom('1'));
    const s = service({ PROMETHEUS_URL: 'http://prom:9090', TELEMETRY_CACHE_TTL: 60 });
    await s.get();
    const calls = fetch.mock.calls.length;
    await s.get();
    expect(fetch.mock.calls.length).toBe(calls);
  });

  it('pomija metrykę, gdy Prometheus nie odpowiada lub zwraca pusty wynik', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) =>
      (input as URL).href.includes('node_cpu') ? new Response('x', { status: 500 }) : prom('NaN'),
    );
    const res = await service({ PROMETHEUS_URL: 'http://prom:9090', TELEMETRY_CACHE_TTL: 60 }).get();
    expect(res.metrics).toEqual({});
  });
});

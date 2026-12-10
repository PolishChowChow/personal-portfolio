import { ConfigService } from '@nestjs/config';
import { TelemetryService } from './telemetry.service.js';

function service(env: Record<string, unknown>) {
  const config = { get: (key: string) => env[key] } as unknown as ConfigService<any, true>;
  return new TelemetryService(config);
}

const prom = (value: string) =>
  new Response(JSON.stringify({ status: 'success', data: { resultType: 'vector', result: [{ value: [0, value] }] } }));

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
    for (const [url] of fetch.mock.calls) expect((url as URL).href).toMatch(/^http:\/\/prom:9090\/api\/v1\/query\?query=/);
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

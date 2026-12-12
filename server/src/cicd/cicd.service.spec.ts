import { ConfigService } from '@nestjs/config';
import { CicdService } from './cicd.service.js';

function service(env: Record<string, unknown> = {}) {
  const values = { GITHUB_TOKEN: '', GITHUB_REPO: 'me/repo', GITHUB_WORKFLOW: 'ci-cd.yml', ...env };
  const config = { get: (key: string) => values[key as keyof typeof values] } as unknown as ConfigService<any, true>;
  return new CicdService(config);
}

const run = (n: number, status: string, conclusion: string | null, startedAt: string, updatedAt: string) => ({
  run_number: n,
  status,
  conclusion,
  run_started_at: startedAt,
  created_at: startedAt,
  updated_at: updatedAt,
  head_sha: `abcdef1234567890${n}`,
  head_commit: { message: `feat: zmiana ${n}\n\nopis w kolejnych liniach` },
  html_url: `https://github.com/me/repo/actions/runs/${n}`,
});

const github = (runs: unknown[]) => new Response(JSON.stringify({ total_count: runs.length, workflow_runs: runs }));

const RUNS = [
  run(5, 'in_progress', null, '2026-12-12T12:00:00Z', '2026-12-12T12:01:00Z'),
  run(4, 'completed', 'success', '2026-12-12T10:00:00Z', '2026-12-12T10:04:00Z'),
  run(3, 'completed', 'failure', '2026-12-11T10:00:00Z', '2026-12-11T10:01:00Z'),
  run(2, 'completed', 'cancelled', '2026-12-10T10:00:00Z', '2026-12-10T10:00:30Z'),
  run(1, 'completed', 'success', '2026-12-09T10:00:00Z', '2026-12-09T10:02:00Z'),
];

describe('CicdService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('ostatnie wdrożenie to najnowszy udany przebieg, a nie trwający ani nieudany', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(github(RUNS));
    const res = await service().get();
    expect(res.source).toBe('github');
    expect(res.lastDeploy).toEqual({
      number: 4,
      result: 'success',
      at: '2026-12-12T10:00:00Z',
      durationSec: 240,
      sha: 'abcdef1',
      message: 'feat: zmiana 4',
      url: 'https://github.com/me/repo/actions/runs/4',
    });
    expect(res.runs.map((r) => r.result)).toEqual(['running', 'success', 'failure', 'cancelled', 'success']);
    expect(res.runs[0].durationSec).toBeNull();
  });

  it('statystyki: anulowane i trwające nie liczą się do skuteczności', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(github(RUNS));
    const { stats } = await service().get();
    expect(stats).toEqual({ successRate: 67, avgDurationSec: 180 });
  });

  it('pyta o przebiegi na main i wysyła token tylko w nagłówku Authorization', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(github([]));
    await service({ GITHUB_TOKEN: 'secret' }).get();
    const [url, init] = fetch.mock.calls[0] as [URL, RequestInit];
    expect(url.href).toBe(
      'https://api.github.com/repos/me/repo/actions/workflows/ci-cd.yml/runs?branch=main&exclude_pull_requests=true&per_page=20',
    );
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer secret');
  });

  it('bez tokenu nie wysyła nagłówka Authorization', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(github([]));
    await service().get();
    const [, init] = fetch.mock.calls[0] as [URL, RequestInit];
    expect(init.headers).not.toHaveProperty('Authorization');
  });

  it('cache: drugie wywołanie w TTL nie pyta GitHuba ponownie', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => github(RUNS));
    const s = service({ GITHUB_TOKEN: 'secret' });
    await s.get();
    await s.get();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('błąd GitHuba bez wcześniejszych danych: pusta odpowiedź, bez wyjątku', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('rate limited', { status: 403 }));
    const res = await service().get();
    expect(res).toMatchObject({ source: 'none', lastDeploy: null, runs: [] });
    expect(res.actionsUrl).toBe('https://github.com/me/repo/actions/workflows/ci-cd.yml');
  });

  it('błąd GitHuba po udanym pobraniu: zostają ostatnie dobre dane', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(github(RUNS));
      const s = service({ GITHUB_TOKEN: 'secret' });
      await s.get();
      vi.setSystemTime(Date.now() + 61_000);
      fetch.mockResolvedValueOnce(new Response('', { status: 502 }));
      const res = await s.get();
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(res.source).toBe('github');
      expect(res.lastDeploy?.number).toBe(4);
    } finally {
      vi.useRealTimers();
    }
  });
});

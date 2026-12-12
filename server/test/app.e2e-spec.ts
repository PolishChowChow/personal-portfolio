import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';

describe('API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = configureApp(moduleFixture.createNestApplication());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health → 200 (poza prefiksem /api)', () =>
    request(app.getHttpServer()).get('/health').expect(200).expect({ status: 'ok' }));

  it('GET /ready → 200', () => request(app.getHttpServer()).get('/ready').expect(200));

  it('GET /api/telemetry → 200, bez Prometheusa pusta lista metryk', async () => {
    const res = await request(app.getHttpServer()).get('/api/telemetry').expect(200);
    expect(res.body).toMatchObject({ source: 'none', metrics: {} });
    expect(typeof res.body.updatedAt).toBe('string');
    expect(res.headers['cache-control']).toBe('public, max-age=60');
  });

  it('GET /api/cicd → 200; gdy GitHub nie odpowiada, pusta odpowiedź zamiast błędu', async () => {
    // bez prawdziwego GitHuba w testach (supertest nie używa fetch)
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 503 }));
    const res = await request(app.getHttpServer()).get('/api/cicd').expect(200);
    fetch.mockRestore();
    expect(res.body).toMatchObject({ source: 'none', lastDeploy: null, runs: [] });
    expect(res.body.actionsUrl).toMatch(/^https:\/\/github\.com\/.+\/actions\/workflows\/ci-cd\.yml$/);
    expect(res.headers['cache-control']).toBe('public, max-age=60');
  });

  it('nieznana trasa → 404', () => request(app.getHttpServer()).get('/api/nope').expect(404));
});

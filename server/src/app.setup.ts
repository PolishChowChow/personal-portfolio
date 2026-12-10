import { type INestApplication, StandardSchemaValidationPipe } from '@nestjs/common';

/** Wspólna konfiguracja dla main.ts i testów e2e (testy nie uruchamiają main.ts). */
export function configureApp(app: INestApplication, opts: { corsOrigins?: string } = {}) {
  app.setGlobalPrefix('api', { exclude: ['health', 'ready'] });
  app.useGlobalPipes(new StandardSchemaValidationPipe());

  const origins = (opts.corsOrigins ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (origins.length) app.enableCors({ origin: origins });

  return app;
}

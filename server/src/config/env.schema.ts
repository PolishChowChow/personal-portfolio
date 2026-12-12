import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  /** Dozwolone originy CORS, rozdzielone przecinkami. Pusty = CORS wyłączony (ten sam origin przez proxy). */
  CORS_ORIGINS: z.string().default(''),
  /** Adres Prometheusa w sieci Dockera, np. http://prometheus:9090. Pusty = brak telemetrii. */
  PROMETHEUS_URL: z.union([z.url(), z.literal('')]).default(''),
  /** Jak długo trzymać odpowiedź telemetrii w pamięci (s). */
  TELEMETRY_CACHE_TTL: z.coerce.number().int().positive().default(60),
  THROTTLE_LIMIT: z.coerce.number().int().positive().default(100),
  /**
   * Fine-grained token GitHuba (tylko to repo, Actions: Read-only) do /api/cicd.
   * Pusty = zapytania bez tokenu: limit 60/h, więc dłuższy cache (10 min zamiast 60 s).
   */
  GITHUB_TOKEN: z.string().default(''),
  /**
   * Repozytorium i plik workflow, z którego /api/cicd czyta przebiegi.
   * Nie GITHUB_*: GitHub Actions sam ustawia GITHUB_WORKFLOW (nazwa workflow) i nadpisałby wartość w CI.
   */
  CICD_REPO: z.string().regex(/^[\w.-]+\/[\w.-]+$/).default('PolishChowChow/personal-portfolio'),
  CICD_WORKFLOW: z.string().default('ci-cd.yml'),
});

export type Env = z.infer<typeof envSchema>;

import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  /** Dozwolone originy CORS, rozdzielone przecinkami. Pusty = CORS wyłączony (ten sam origin przez proxy). */
  CORS_ORIGINS: z.string().default(''),
  /** Adres Prometheusa w sieci prywatnej (Tailscale), np. http://prometheus:9090. Pusty = brak telemetrii. */
  PROMETHEUS_URL: z.union([z.url(), z.literal('')]).default(''),
  /** Jak długo trzymać odpowiedź telemetrii w pamięci (s). */
  TELEMETRY_CACHE_TTL: z.coerce.number().int().positive().default(60),
  THROTTLE_LIMIT: z.coerce.number().int().positive().default(100),
});

export type Env = z.infer<typeof envSchema>;

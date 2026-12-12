/**
 * Jedyne zapytania PromQL, jakie API wykonuje. Klient nie może wysłać własnego:
 * Prometheus zostaje prywatny, a na zewnątrz wychodzą tylko te liczby.
 * Klucze = `id` w client/src/content/portfolio.ts → metrics.
 *
 * `query` daje bieżącą wartość kafelka, `range` przebieg z ostatnich 24 h do wykresu
 * (liczony w punktach co RANGE_STEP_SEC). Brak `range` = to samo zapytanie co `query`.
 */
export const TELEMETRY_QUERIES: ReadonlyArray<{ id: string; unit: string; decimals: number; query: string; range?: string }> = [
  {
    id: 'uptime',
    unit: '%',
    decimals: 2,
    query: 'avg_over_time(probe_success{job="blackbox"}[30d]) * 100',
    // na wykresie dostępność w każdym 15-minutowym oknie, a nie średnia z 30 dni (ta byłaby płaska)
    range: 'avg_over_time(probe_success{job="blackbox"}[15m]) * 100',
  },
  { id: 'containers', unit: '', decimals: 0, query: 'count(time() - container_last_seen{name!=""} < 60)' },
  { id: 'cpu', unit: '%', decimals: 0, query: '100 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100' },
  { id: 'ram', unit: '%', decimals: 0, query: '(1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes) * 100' },
  { id: 'cert', unit: 'dni', decimals: 0, query: 'min(probe_ssl_earliest_cert_expiry - time()) / 86400' },
];

/** Okno i krok wykresów: 24 h co 15 min = 97 punktów na metrykę. */
export const RANGE_WINDOW_SEC = 24 * 60 * 60;
export const RANGE_STEP_SEC = 15 * 60;

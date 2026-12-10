/**
 * Jedyne zapytania PromQL, jakie API wykonuje. Klient nie może wysłać własnego:
 * Prometheus zostaje prywatny, a na zewnątrz wychodzą tylko te liczby.
 * Klucze = `id` w client/src/content/portfolio.ts → metrics.
 */
export const TELEMETRY_QUERIES = [
  { id: 'uptime', unit: '%', decimals: 2, query: 'avg_over_time(probe_success{job="blackbox"}[30d]) * 100' },
  { id: 'containers', unit: '', decimals: 0, query: 'count(time() - container_last_seen{name!=""} < 60)' },
  { id: 'cpu', unit: '%', decimals: 0, query: '100 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100' },
  { id: 'ram', unit: '%', decimals: 0, query: '(1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes) * 100' },
  { id: 'cert', unit: 'dni', decimals: 0, query: 'min(probe_ssl_earliest_cert_expiry - time()) / 86400' },
] as const;

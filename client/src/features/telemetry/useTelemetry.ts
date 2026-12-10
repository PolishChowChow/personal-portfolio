import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'

/**
 * Odpowiedź API telemetrii (VPS-1, tylko odczyt, cache 60 s).
 * Klucze `metrics` to `id` z content/portfolio.ts → metrics.
 */
export type TelemetryResponse = {
  updatedAt: string
  metrics: Record<string, { value: string; unit?: string }>
}

export function useTelemetry() {
  return useQuery({
    queryKey: ['telemetry'],
    queryFn: async () => (await api.get<TelemetryResponse>('/telemetry')).data,
    refetchInterval: 60_000,
    retry: false,
  })
}

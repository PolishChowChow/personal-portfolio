import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'

/** Odpowiedź GET /api/cicd: przebiegi GitHub Actions na main (backend: server/src/cicd). */
export type RunResult = 'success' | 'failure' | 'cancelled' | 'running' | 'other'

export type CicdRun = {
  number: number
  result: RunResult
  at: string
  durationSec: number | null
  sha: string
  message: string
  url: string
}

export type CicdResponse = {
  updatedAt: string
  source: 'github' | 'none'
  lastDeploy: CicdRun | null
  runs: CicdRun[]
  stats: { successRate: number | null; avgDurationSec: number | null }
  actionsUrl: string
}

export function useCicd() {
  return useQuery({
    queryKey: ['cicd'],
    queryFn: async () => (await api.get<CicdResponse>('/cicd')).data,
    refetchInterval: 60_000,
    retry: false,
  })
}

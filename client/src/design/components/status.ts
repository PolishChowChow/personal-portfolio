/** Semantyczny ton: kolor obramowania / kropki / statusu. */
export type Tone = 'line' | 'ok' | 'red' | 'muted' | 'off'
export type ServiceStatus = 'dziala' | 'budowa' | 'plan' | 'archiwum'

export const STATUS: Record<ServiceStatus, { label: string; tone: Tone; dashed: boolean }> = {
  dziala: { label: 'DZIAŁA', tone: 'ok', dashed: false },
  budowa: { label: 'W BUDOWIE', tone: 'line', dashed: false },
  plan: { label: 'PLAN', tone: 'red', dashed: true },
  archiwum: { label: 'ARCHIWUM', tone: 'muted', dashed: true },
}

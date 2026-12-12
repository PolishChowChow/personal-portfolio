import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { api } from '@/api/client'
import { env } from '@/config/env'
import { renderApp } from './renderApp'

describe('setup aplikacji', () => {
  afterEach(() => jest.restoreAllMocks())

  it('czyta konfigurację z env i ustawia baseURL axiosa', () => {
    expect(env.apiUrl).toBe('http://test.local/api')
    expect(api.defaults.baseURL).toBe(env.apiUrl)
  })

  it('API nie wysyła nagłówka Authorization', () => {
    expect(api.defaults.headers.common.Authorization).toBeUndefined()
    expect((api.interceptors.request as unknown as { handlers: unknown[] }).handlers).toHaveLength(0)
  })

  it('renderuje publiczną stronę główną (portfolio)', async () => {
    jest.spyOn(api, 'get').mockRejectedValue(new Error('offline'))
    renderApp('/')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('infrastrukturę jako kod')
    expect(screen.getByRole('link', { name: /TestApp@/ })).toBeInTheDocument()
    expect(await screen.findByText(/brak połączenia z API/)).toBeInTheDocument()
  })

  it('pokazuje telemetrię z API na stronie głównej', async () => {
    const get = jest.spyOn(api, 'get').mockImplementation(async (url) =>
      url === '/telemetry'
        ? { data: { updatedAt: '2026-12-10T12:00:00Z', source: 'prometheus', metrics: { cpu: { value: '42', unit: '%' } } } }
        : Promise.reject(new Error('offline')),
    )
    renderApp('/')
    expect(await screen.findByText('42')).toBeInTheDocument()
    expect(get).toHaveBeenCalledWith('/telemetry')
  })

  it('rysuje wykres 24 h z serii z API; strzałki pokazują kolejne pomiary', async () => {
    jest.spyOn(api, 'get').mockImplementation(async (url) =>
      url === '/telemetry'
        ? {
            data: {
              updatedAt: '2026-12-12T12:00:00Z', source: 'prometheus',
              metrics: { cpu: { value: '7', unit: '%', decimals: 0, series: [[1_765_533_600, 3], [1_765_534_500, 12], [1_765_535_400, 7]] } },
            },
          }
        : Promise.reject(new Error('offline')),
    )
    renderApp('/')
    const chart = await screen.findByRole('img', { name: /^CPU, ostatnie 24 h: min 3 %, maks 12 %, teraz 7 %/ })
    expect(screen.getAllByText('wykres 24 h z Prometheusa').length).toBeGreaterThan(0) // pozostałe kafelki bez danych
    chart.focus()
    expect(await screen.findByText('7 %')).toBeInTheDocument()
    await userEvent.keyboard('{ArrowLeft}')
    expect(await screen.findByText('12 %')).toBeInTheDocument()
  })

  it('kafelek ostatniego wdrożenia pokazuje dane z /cicd i historię przebiegów', async () => {
    const run = (number: number, result: string) => ({
      number, result, at: '2026-12-11T23:50:33Z', durationSec: 152, sha: 'abc1234',
      message: `zmiana ${number}`, url: `https://github.com/x/y/actions/runs/${number}`,
    })
    jest.spyOn(api, 'get').mockImplementation(async (url) =>
      url === '/cicd'
        ? {
            data: {
              updatedAt: '2026-12-12T00:00:00Z', source: 'github', lastDeploy: run(9, 'success'),
              runs: [run(10, 'running'), run(9, 'success'), run(8, 'failure')],
              stats: { successRate: 50, avgDurationSec: 152 }, actionsUrl: 'https://github.com/x/y/actions',
            },
          }
        : Promise.reject(new Error('offline')),
    )
    renderApp('/')
    expect(await screen.findByRole('link', { name: '#9 · abc1234' })).toHaveAttribute('href', 'https://github.com/x/y/actions/runs/9')
    expect(screen.getByText(/skuteczność 50% · śr\. 2 min 32 s/)).toBeInTheDocument()
    const history = screen.getByRole('list', { name: /Ostatnie przebiegi/ })
    expect(within(history).getAllByRole('listitem').map((el) => el.getAttribute('aria-label'))).toEqual([
      '#8 · nieudany · 2 min 32 s · zmiana 8',
      '#9 · udany · 2 min 32 s · zmiana 9',
      '#10 · w toku · 2 min 32 s · zmiana 10',
    ])
  })

  it('przełącza motyw jasny/ciemny', async () => {
    renderApp('/design')
    const before = document.documentElement.dataset.theme
    await userEvent.click(screen.getByRole('button', { name: 'Przełącz jasny lub ciemny motyw' }))
    expect(document.documentElement.dataset.theme).not.toBe(before)
  })

  it('nieznana ścieżka pokazuje 404', () => {
    renderApp('/nie-ma')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tego węzła nie ma w sieci.')
  })
})

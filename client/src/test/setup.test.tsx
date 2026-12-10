import { screen } from '@testing-library/react'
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
    const get = jest.spyOn(api, 'get').mockResolvedValue({
      data: { updatedAt: '2026-12-10T12:00:00Z', source: 'prometheus', metrics: { cpu: { value: '42', unit: '%' } } },
    })
    renderApp('/')
    expect(await screen.findByText('42')).toBeInTheDocument()
    expect(get).toHaveBeenCalledWith('/telemetry')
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

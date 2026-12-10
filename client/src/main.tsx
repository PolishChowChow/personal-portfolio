import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { AppProviders } from './AppProviders'
import { router } from './routes/router'
import { registerServiceWorker } from './pwa/registerSW'
import './design/tokens.css'
import './design/base.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders><RouterProvider router={router} /></AppProviders>
  </StrictMode>,
)

registerServiceWorker()

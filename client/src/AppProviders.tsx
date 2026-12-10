import { useState, type ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from '@/design/ThemeProvider'
import { createQueryClient } from '@/lib/queryClient'
import { IosInstallHint } from '@/pwa/IosInstallHint'

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient)
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        {children}
        <IosInstallHint />
      </ThemeProvider>
    </QueryClientProvider>
  )
}

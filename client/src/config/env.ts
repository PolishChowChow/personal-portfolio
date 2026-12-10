function required(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name]
  if (!value) throw new Error(`Brak zmiennej środowiskowej ${name} (sprawdź plik .env)`)
  return value
}

export const env = {
  apiUrl: required('VITE_API_URL'),
  appName: required('VITE_APP_NAME'),
}

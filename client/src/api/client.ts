import axios from 'axios'
import { env } from '@/config/env'

/** Publiczne API (bez autoryzacji). */
export const api = axios.create({ baseURL: env.apiUrl })

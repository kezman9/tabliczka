import { useSyncExternalStore } from 'react'

export const ROUTES = ['', 'tablice', 'nauka', 'nauka/start', 'test', 'test/start', 'profile', 'ustawienia'] as const
export type Route = (typeof ROUTES)[number]

const read = (): Route => {
  const path = window.location.hash.replace(/^#\/?/, '')
  return ROUTES.find((r) => r === path) ?? ''
}
const subscribe = (listener: () => void) => {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

export const useRoute = (): Route => useSyncExternalStore(subscribe, read)
export const go = (route: Route): void => {
  window.location.hash = `/${route}`
}

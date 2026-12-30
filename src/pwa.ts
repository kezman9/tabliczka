import { registerSW } from 'virtual:pwa-register'

/** Nowa wersja przeładowuje stronę tylko na ekranie startowym, nigdy w trakcie rundy. */
export function startPwa() {
  const isHome = () => ['', '#', '#/'].includes(window.location.hash)
  const update = registerSW({
    onNeedRefresh() {
      const apply = () => {
        if (isHome()) void update(true)
      }
      apply()
      window.addEventListener('hashchange', apply)
    },
  })
}

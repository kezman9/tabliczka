import { useEffect } from 'react'
import { Exercise } from './screens/Exercise'
import { Home } from './screens/Home'
import { Profiles, Welcome } from './screens/Profiles'
import { Settings } from './screens/Settings'
import { Setup } from './screens/Setup'
import { Tables } from './screens/Tables'
import { AppProvider, type AppDeps } from './state/AppProvider'
import { useApp } from './state/context'
import { useRoute } from './state/router'

function CurrentScreen() {
  const { profile } = useApp()
  const route = useRoute()
  useEffect(() => {
    // W nowszych przeglądarkach scrollTo zwraca Promise, więc nie może być wynikiem efektu.
    window.scrollTo(0, 0)
  }, [route])
  if (!profile) return <Welcome />
  switch (route) {
    case 'tablice': return <Tables />
    case 'nauka': return <Setup key="learn" kind="learn" />
    case 'nauka/start': return <Exercise key="learn" kind="learn" />
    case 'test': return <Setup key="test" kind="test" />
    case 'test/start': return <Exercise key="test" kind="test" />
    case 'profile': return <Profiles />
    case 'ustawienia': return <Settings />
    default: return <Home />
  }
}

export function App({ deps }: { deps?: AppDeps }) {
  return <AppProvider deps={deps}><CurrentScreen /></AppProvider>
}

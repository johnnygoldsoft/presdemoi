import { AppHeader } from './components/AppHeader'
import { MapExplorerPage } from './features/explorer/MapExplorerPage'
import { I18nProvider } from './i18n'

export default function App() {
  return (
    <I18nProvider>
      <div className="flex h-dvh flex-col overflow-hidden">
        <AppHeader />
        <MapExplorerPage />
      </div>
    </I18nProvider>
  )
}

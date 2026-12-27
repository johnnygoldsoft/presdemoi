import { AppFooter } from './components/AppFooter'
import { AppHeader } from './components/AppHeader'
import { HomePage } from './features/home/HomePage'
import { I18nProvider } from './i18n'

export default function App() {
  return (
    <I18nProvider>
      <div className="flex min-h-screen flex-col">
        <AppHeader />
        <div className="flex-1">
          <HomePage />
        </div>
        <AppFooter />
      </div>
    </I18nProvider>
  )
}

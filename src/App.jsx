import { useEffect, useState } from 'react'
import { Camera, Leaf, Store, UserCircle2 } from 'lucide-react'
import AnunciarScreen from './components/AnunciarScreen'
import LoginScreen from './components/LoginScreen'
import VitrineScreen from './components/VitrineScreen'
import {
  createOffer,
  deleteOffer,
  getCurrentUser,
  listOffers,
  signInProducer,
  signOutProducer,
  signUpProducer,
  updateOffer,
} from './lib/offersService'
import { isSupabaseConfigured } from './lib/supabase'

const SCREENS = [
  { id: 'login', label: 'Tela 01 · Login', shortLabel: 'Conta', icon: UserCircle2 },
  { id: 'vitrine', label: 'Tela 02 · Vitrine', shortLabel: 'Vitrine', icon: Store },
  { id: 'anunciar', label: 'Tela 03 · Câmera', shortLabel: 'Anunciar', icon: Camera },
]

export default function App() {
  const [activeScreen, setActiveScreen] = useState('login')
  const [user, setUser] = useState(null)
  const [offers, setOffers] = useState([])
  const [loadingOffers, setLoadingOffers] = useState(false)
  const [editingOffer, setEditingOffer] = useState(null)
  const [toast, setToast] = useState('')

  function showToast(message) {
    setToast(message)
    window.clearTimeout(window.__feiraToastTimer)
    window.__feiraToastTimer = window.setTimeout(() => setToast(''), 3200)
  }

  async function refreshOffers() {
    setLoadingOffers(true)
    try {
      const data = await listOffers()
      setOffers(data)
    } catch (err) {
      showToast(err.message || 'Erro ao carregar vitrine.')
    } finally {
      setLoadingOffers(false)
    }
  }

  useEffect(() => {
    async function bootstrap() {
      const current = await getCurrentUser()
      setUser(current)
      if (current) {
        setActiveScreen('vitrine')
      }
      await refreshOffers()
    }
    bootstrap()
  }, [])

  async function handleLogin(credentials) {
    const loggedUser = await signInProducer(credentials)
    setUser(loggedUser)
    setActiveScreen('vitrine')
    showToast('Bem-vindo à FeiraLivre Direto!')
    await refreshOffers()
  }

  async function handleRegister(payload) {
    const createdUser = await signUpProducer(payload)
    setUser(createdUser)
    setActiveScreen('vitrine')
    showToast('Cadastro realizado! Já pode anunciar sua colheita.')
    await refreshOffers()
  }

  async function handleLogout() {
    await signOutProducer()
    setUser(null)
    setEditingOffer(null)
    setActiveScreen('login')
    showToast('Você saiu da conta.')
  }

  async function handleSaveOffer(payload) {
    try {
      if (payload.id) {
        await updateOffer(payload.id, payload)
        showToast('Oferta atualizada na vitrine!')
      } else {
        await createOffer({ ...payload, userId: user.id })
        showToast('Item publicado na Vitrine Fresca do Dia!')
      }
      setEditingOffer(null)
      await refreshOffers()
      setActiveScreen('vitrine')
    } catch (err) {
      showToast(err.message || 'Erro ao salvar oferta.')
    }
  }

  async function handleDeleteOffer(id) {
    try {
      await deleteOffer(id)
      showToast('Item removido da vitrine.')
      await refreshOffers()
    } catch (err) {
      showToast(err.message || 'Erro ao remover oferta.')
    }
  }

  return (
    <div className="min-h-dvh bg-stone-200/70 sm:py-6">
      <div className="mx-auto flex min-h-dvh max-w-[430px] flex-col bg-stone-50 shadow-xl sm:min-h-[844px] sm:overflow-hidden sm:rounded-[32px] sm:border sm:border-stone-300">
        <header className="sticky top-0 z-20 border-b border-emerald-800/10 bg-emerald-700 px-4 pt-4 pb-3 text-white">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                <Leaf className="h-4 w-4 text-emerald-100" />
              </div>
              <div>
                <h1 className="text-sm font-bold leading-none">FeiraLivre Direto</h1>
                <p className="mt-0.5 text-[10px] text-emerald-100">
                  Do produtor ao bairro · MVP Aluno 05
                </p>
              </div>
            </div>

            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                isSupabaseConfigured
                  ? 'bg-emerald-900/50 text-emerald-100'
                  : 'bg-amber-400/20 text-amber-100'
              }`}
            >
              {isSupabaseConfigured ? 'Supabase' : 'Demo Local'}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-emerald-900/35 p-1">
            {SCREENS.map((screen) => {
              const isActive = activeScreen === screen.id
              return (
                <button
                  key={screen.id}
                  type="button"
                  onClick={() => setActiveScreen(screen.id)}
                  className={`rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition ${
                    isActive
                      ? 'bg-white text-emerald-900 shadow-xs'
                      : 'text-emerald-100 hover:bg-white/10'
                  }`}
                >
                  {screen.label}
                </button>
              )
            })}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 pt-4 pb-24">
          {toast && (
            <div className="mb-3 rounded-xl bg-stone-900 px-3.5 py-2.5 text-xs font-medium text-white shadow-sm">
              {toast}
            </div>
          )}

          {activeScreen === 'login' && (
            <LoginScreen
              user={user}
              isSupabaseConfigured={isSupabaseConfigured}
              onLogin={handleLogin}
              onRegister={handleRegister}
              onLogout={handleLogout}
              onOpenVitrine={() => setActiveScreen('vitrine')}
            />
          )}

          {activeScreen === 'vitrine' && (
            <VitrineScreen
              offers={offers}
              loading={loadingOffers}
              user={user}
              onRefresh={refreshOffers}
              onNewOffer={() => {
                setEditingOffer(null)
                setActiveScreen('anunciar')
              }}
              onEditOffer={(offer) => {
                setEditingOffer(offer)
                setActiveScreen('anunciar')
              }}
              onDeleteOffer={handleDeleteOffer}
            />
          )}

          {activeScreen === 'anunciar' && (
            <AnunciarScreen
              key={editingOffer?.id ?? 'new'}
              user={user}
              editingOffer={editingOffer}
              onCancelEdit={() => {
                setEditingOffer(null)
                setActiveScreen('vitrine')
              }}
              onSaveOffer={handleSaveOffer}
              onRequireLogin={() => setActiveScreen('login')}
            />
          )}
        </main>

        <nav className="sticky bottom-0 z-20 grid grid-cols-3 border-t border-stone-200 bg-white px-2 py-2">
          {SCREENS.map((screen) => {
            const Icon = screen.icon
            const isActive = activeScreen === screen.id
            return (
              <button
                key={screen.id}
                type="button"
                onClick={() => setActiveScreen(screen.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{screen.shortLabel}</span>
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { LogIn, Sprout, UserPlus, ArrowRight, Eye } from 'lucide-react'

export default function LoginScreen({
  user,
  isSupabaseConfigured,
  onLogin,
  onRegister,
  onLogout,
  onOpenVitrine,
}) {
  const [mode, setMode] = useState('login')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('feirante.banca05@bairro.local')
  const [password, setPassword] = useState('123456')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await onLogin({ email: email.trim(), password })
      } else {
        await onRegister({
          email: email.trim(),
          password,
          nome: nome.trim(),
        })
      }
    } catch (err) {
      setError(err.message || 'Não foi possível autenticar.')
    } finally {
      setLoading(false)
    }
  }

  if (user) {
    return (
      <section className="space-y-4">
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Sprout className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Feirante Conectado
              </p>
              <h2 className="truncate text-base font-bold text-stone-900">
                {user.user_metadata?.nome || 'Produtor Local'}
              </h2>
              <p className="truncate text-xs text-stone-500">{user.email}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={onOpenVitrine}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 active:scale-[0.99]"
            >
              Ir para Vitrine Fresca do Dia
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
            >
              Sair da Conta
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-700 to-emerald-900 p-5 text-white shadow-sm">
        <div className="flex items-center gap-2 text-emerald-200">
          <Sprout className="h-5 w-5" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Tela 01 · Acesso do Produtor
          </span>
        </div>
        <h2 className="mt-2 text-xl font-bold leading-tight">
          Divulgue sua colheita fresca direto para o bairro
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-emerald-100">
          Entre para fotografar seus produtos na hora e publicar na vitrine diária sem atravessadores.
        </p>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="mb-4 grid grid-cols-2 rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError('')
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'login'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError('')
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'register'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Cadastrar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Nome da Banca ou Produtor
              </label>
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Horta da Dona Maria"
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:bg-white"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="feirante@email.com"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Senha
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:bg-white"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading
              ? 'Autenticando...'
              : mode === 'login'
                ? 'Entrar na Minha Banca'
                : 'Criar Conta de Feirante'}
          </button>
        </form>

        <div className="mt-4 border-t border-stone-100 pt-3">
          <button
            type="button"
            onClick={onOpenVitrine}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-stone-100 px-3 py-2.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-200"
          >
            <Eye className="h-3.5 w-3.5" />
            Espiar Vitrine do Bairro como Cliente
          </button>
        </div>
      </div>

      {!isSupabaseConfigured && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
          <strong>Protótipo em modo local:</strong> configure o arquivo <code>.env</code> com sua URL e chave do Supabase para persistir na nuvem.
        </p>
      )}
    </section>
  )
}

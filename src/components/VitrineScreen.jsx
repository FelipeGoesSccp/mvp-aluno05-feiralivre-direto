import { useMemo, useState } from 'react'
import {
  Camera,
  Pencil,
  RefreshCw,
  Search,
  ShoppingBasket,
  Trash2,
} from 'lucide-react'

function formatCurrency(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return 'A combinar'
  }
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export default function VitrineScreen({
  offers,
  loading,
  user,
  onRefresh,
  onNewOffer,
  onEditOffer,
  onDeleteOffer,
}) {
  const [search, setSearch] = useState('')
  const [onlyMine, setOnlyMine] = useState(false)

  const filteredOffers = useMemo(() => {
    const query = search.trim().toLowerCase()
    return offers.filter((item) => {
      if (onlyMine && user && item.user_id !== user.id) return false
      if (!query) return true
      return (
        item.produto?.toLowerCase().includes(query) ||
        item.unidade?.toLowerCase().includes(query)
      )
    })
  }, [offers, search, onlyMine, user])

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Tela 02 · Feed em Tempo Real
          </p>
          <h2 className="text-lg font-bold text-stone-900">
            Vitrine Fresca do Dia
          </h2>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          title="Atualizar vitrine"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="space-y-2.5 rounded-2xl border border-stone-200 bg-white p-3 shadow-xs">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar alface, tomate, banana..."
            className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pr-3 pl-9 text-sm outline-none focus:border-emerald-600 focus:bg-white"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setOnlyMine(false)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                !onlyMine
                  ? 'bg-emerald-700 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              Todas ({offers.length})
            </button>
            {user && (
              <button
                type="button"
                onClick={() => setOnlyMine(true)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  onlyMine
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                Minha Banca
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onNewOffer}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <Camera className="h-3.5 w-3.5" />
            Anunciar
          </button>
        </div>
      </div>

      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
          <ShoppingBasket className="mx-auto h-8 w-8 text-stone-400" />
          <p className="mt-2 text-sm font-semibold text-stone-700">
            Nenhum item encontrado
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Fotografe um produto fresco para publicar na vitrine de hoje.
          </p>
          <button
            type="button"
            onClick={onNewOffer}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Camera className="h-4 w-4" />
            Fotografar Produto
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredOffers.map((item) => {
            const isOwner = Boolean(user && item.user_id === user.id)
            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:border-emerald-200"
              >
                <div className="flex gap-3 p-3">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                    {item.foto_base64 ? (
                      <img
                        src={item.foto_base64}
                        alt={item.produto}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-stone-400">
                        <ShoppingBasket className="h-7 w-7" />
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-sm font-bold text-stone-900">
                          {item.produto}
                        </h3>
                        {isOwner && (
                          <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            Seu item
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500">
                        Unidade: <strong className="text-stone-700">{item.unidade}</strong>
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-base font-extrabold text-emerald-700">
                        {formatCurrency(item.valor)}
                      </span>

                      {isOwner && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEditOffer(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                          >
                            <Pencil className="h-3 w-3" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteOffer(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                            aria-label={`Excluir ${item.produto}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

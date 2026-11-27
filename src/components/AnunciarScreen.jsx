import { useRef, useState } from 'react'
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react'
import {
  captureProductPhoto,
  createSampleProduceBase64,
  readFileAsResizedBase64,
} from '../lib/camera'

const UNIT_OPTIONS = ['maço', 'kg', 'bandeja 300g', 'dúzia', 'unidade', 'caixa']

export default function AnunciarScreen({
  user,
  editingOffer,
  onCancelEdit,
  onSaveOffer,
  onRequireLogin,
}) {
  const [produto, setProduto] = useState(editingOffer?.produto || '')
  const [unidade, setUnidade] = useState(editingOffer?.unidade || 'maço')
  const [valor, setValor] = useState(
    editingOffer?.valor !== null && editingOffer?.valor !== undefined
      ? String(editingOffer.valor)
      : ''
  )
  const [fotoBase64, setFotoBase64] = useState(editingOffer?.foto_base64 || '')
  const [cameraStatus, setCameraStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef(null)

  async function handleCapacitorCamera() {
    setCameraStatus('')
    try {
      const captured = await captureProductPhoto()
      setFotoBase64(captured)
      setCameraStatus('Foto capturada via @capacitor/camera.')
    } catch (err) {
      const message = err?.message || ''
      if (message.toLowerCase().includes('cancel')) {
        setCameraStatus('Captura cancelada pelo usuário.')
        return
      }
      setCameraStatus(
        'Câmera nativa indisponível neste navegador. Selecione uma foto ou use a foto de exemplo.'
      )
      fileInputRef.current?.click()
    }
  }

  async function handleFileFallback(event) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const base64 = await readFileAsResizedBase64(file)
      setFotoBase64(base64)
      setCameraStatus('Imagem carregada e comprimida em Base64.')
    } catch (err) {
      setCameraStatus(err.message || 'Erro ao carregar arquivo.')
    }
  }

  function handleUseSamplePhoto() {
    const title = produto.trim() || 'Colheita Fresca'
    setFotoBase64(createSampleProduceBase64(title, '#dcfce7'))
    setCameraStatus('Foto de demonstração aplicada para protótipo.')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!user) {
      onRequireLogin()
      return
    }
    setSaving(true)
    try {
      await onSaveOffer({
        id: editingOffer?.id,
        produto: produto.trim(),
        unidade,
        valor,
        fotoBase64,
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Tela 03 · Ação Nativa (@capacitor/camera)
          </p>
          <h2 className="text-lg font-bold text-stone-900">
            {editingOffer ? 'Editar Oferta' : 'Fotografar & Anunciar Item'}
          </h2>
        </div>

        {editingOffer && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 rounded-lg bg-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-700"
          >
            <X className="h-3.5 w-3.5" />
            Cancelar
          </button>
        )}
      </div>

      {!user && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          Faça login na <strong>Tela 01</strong> para publicar itens na sua banca.
          <button
            type="button"
            onClick={onRequireLogin}
            className="ml-2 font-bold underline"
          >
            Ir para Login
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="relative flex aspect-[16/10] w-full flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-50/40">
          {fotoBase64 ? (
            <>
              <img
                src={fotoBase64}
                alt="Pré-visualização do produto"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setFotoBase64('')}
                className="absolute top-2 right-2 rounded-full bg-stone-900/75 p-1.5 text-white hover:bg-stone-900"
                title="Remover foto"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="px-4 text-center">
              <ImagePlus className="mx-auto h-9 w-9 text-emerald-600" />
              <p className="mt-2 text-xs font-semibold text-stone-700">
                Nenhuma foto capturada ainda
              </p>
              <p className="mt-0.5 text-[11px] text-stone-500">
                Mostre aos vizinhos que o produto acabou de ser colhido
              </p>
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileFallback}
          className="hidden"
        />

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCapacitorCamera}
            className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 active:scale-[0.99]"
          >
            <Camera className="h-4 w-4" />
            Abrir Câmera (@capacitor/camera)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
          >
            <Upload className="h-3.5 w-3.5" />
            Galeria / Arquivo
          </button>

          <button
            type="button"
            onClick={handleUseSamplePhoto}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Foto Exemplo
          </button>
        </div>

        {cameraStatus && (
          <p className="mt-2.5 rounded-lg bg-stone-100 px-3 py-2 text-[11px] font-medium text-stone-700">
            {cameraStatus}
          </p>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-3.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-stone-700">
            Produto Colhido Hoje *
          </label>
          <input
            type="text"
            required
            value={produto}
            onChange={(e) => setProduto(e.target.value)}
            placeholder="Ex.: Rúcula Hidropônica, Mandioca Descascada"
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Unidade *
            </label>
            <select
              value={unidade}
              onChange={(e) => setUnidade(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm outline-none focus:border-emerald-600 focus:bg-white"
            >
              {UNIT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Valor (R$)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="5.50"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:bg-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4" />
          {saving
            ? 'Publicando...'
            : editingOffer
              ? 'Salvar Alterações na Vitrine'
              : 'Publicar na Vitrine Fresca do Dia'}
        </button>
      </form>
    </section>
  )
}

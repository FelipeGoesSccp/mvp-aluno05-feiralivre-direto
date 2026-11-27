import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'

/**
 * Redimensiona uma imagem Data URL para manter o foto_base64 leve no banco.
 * @param {string} dataUrl
 * @param {number} maxWidth
 * @returns {Promise<string>}
 */
function resizeDataUrl(dataUrl, maxWidth = 720) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(dataUrl)
        return
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.75))
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

/**
 * Captura foto usando o plugin nativo @capacitor/camera.
 * Retorna uma Data URL (data:image/jpeg;base64,...) pronta para exibição e persistência.
 */
export async function captureProductPhoto() {
  const photo = await Camera.getPhoto({
    quality: 75,
    allowEditing: false,
    resultType: CameraResultType.Base64,
    source: CameraSource.Prompt,
    promptLabelHeader: 'Foto do Produto Fresco',
    promptLabelPhoto: 'Escolher da Galeria',
    promptLabelPicture: 'Tirar Foto Agora',
    promptLabelCancel: 'Cancelar',
  })

  if (!photo.base64String) {
    throw new Error('Nenhuma imagem retornada pela câmera.')
  }

  const format = photo.format || 'jpeg'
  const rawDataUrl = `data:image/${format};base64,${photo.base64String}`
  return resizeDataUrl(rawDataUrl)
}

/**
 * Lê um arquivo selecionado manualmente via input file (fallback web) e comprime em Base64.
 * @param {File} file
 * @returns {Promise<string>}
 */
export function readFileAsResizedBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = async () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Falha ao ler arquivo de imagem.'))
        return
      }
      const compressed = await resizeDataUrl(reader.result)
      resolve(compressed)
    }
    reader.onerror = () => reject(new Error('Não foi possível abrir o arquivo.'))
    reader.readAsDataURL(file)
  })
}

/**
 * Gera uma imagem ilustrativa em Base64 para testes rápidos no protótipo sem câmera física.
 * @param {string} label
 * @param {string} bgHex
 */
export function createSampleProduceBase64(label = 'Colheita do Dia', bgHex = '#dcfce7') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420" viewBox="0 0 600 420">
    <rect width="600" height="420" fill="${bgHex}" rx="24"/>
    <circle cx="300" cy="185" r="82" fill="#16a34a" opacity="0.18"/>
    <path d="M300 115c42 0 74 34 74 74 0 44-36 78-74 78s-74-34-74-78c0-40 32-74 74-74z" fill="#22c55e"/>
    <path d="M300 115c0-20 14-35 34-38-4 20-16 33-34 38z" fill="#15803d"/>
    <text x="300" y="330" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="700" fill="#14532d">${label}</text>
    <text x="300" y="364" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#166534">Foto capturada - FeiraLivre Direto</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

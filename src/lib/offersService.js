import { createSampleProduceBase64 } from './camera'
import { isSupabaseConfigured, supabase } from './supabase'

const STORAGE_OFFERS_KEY = 'feiralivre_demo_offers_v1'
const STORAGE_USER_KEY = 'feiralivre_demo_user_v1'

const DEMO_USER_ID = '00000000-0000-0000-0000-000000000005'

const SEED_OFFERS = [
  {
    id: 'demo-1',
    user_id: DEMO_USER_ID,
    produto: 'Alface Crespa Orgânica',
    unidade: 'maço',
    valor: 4.5,
    foto_base64: createSampleProduceBase64('Alface Crespa', '#dcfce7'),
  },
  {
    id: 'demo-2',
    user_id: DEMO_USER_ID,
    produto: 'Tomate Cereja Doce',
    unidade: 'bandeja 300g',
    valor: 7.9,
    foto_base64: createSampleProduceBase64('Tomate Cereja', '#fee2e2'),
  },
  {
    id: 'demo-3',
    user_id: '00000000-0000-0000-0000-000000000099',
    produto: 'Cheiro-Verde Fresco',
    unidade: 'maço',
    valor: 3.0,
    foto_base64: createSampleProduceBase64('Cheiro-Verde', '#d1fae5'),
  },
  {
    id: 'demo-4',
    user_id: '00000000-0000-0000-0000-000000000099',
    produto: 'Banana Prata Madura',
    unidade: 'dúzia',
    valor: 8.5,
    foto_base64: createSampleProduceBase64('Banana Prata', '#fef9c3'),
  },
]

function loadDemoOffers() {
  try {
    const raw = localStorage.getItem(STORAGE_OFFERS_KEY)
    if (!raw) {
      localStorage.setItem(STORAGE_OFFERS_KEY, JSON.stringify(SEED_OFFERS))
      return SEED_OFFERS
    }
    return JSON.parse(raw)
  } catch {
    return SEED_OFFERS
  }
}

function saveDemoOffers(offers) {
  localStorage.setItem(STORAGE_OFFERS_KEY, JSON.stringify(offers))
}

export async function getCurrentUser() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.getUser()
    if (error) return null
    return data.user
  }

  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export async function signInProducer({ email, password }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    return data.user
  }

  const demoUser = {
    id: DEMO_USER_ID,
    email: email || 'feirante.banca05@bairro.local',
    user_metadata: { nome: 'Banca do Sítio São João' },
  }
  localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(demoUser))
  return demoUser
}

export async function signUpProducer({ email, password, nome }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nome },
      },
    })
    if (error) throw error
    return data.user
  }

  const demoUser = {
    id: DEMO_USER_ID,
    email,
    user_metadata: { nome: nome || 'Novo Feirante' },
  }
  localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(demoUser))
  return demoUser
}

export async function signOutProducer() {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut()
    return
  }
  localStorage.removeItem(STORAGE_USER_KEY)
}

export async function listOffers() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('banca_ofertas')
      .select('id, user_id, produto, unidade, valor, foto_base64')
    if (error) throw error
    return (data || []).reverse()
  }

  return loadDemoOffers()
}

export async function createOffer({ userId, produto, unidade, valor, fotoBase64 }) {
  const numericValue = valor === '' || valor === null ? null : Number(valor)

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('banca_ofertas')
      .insert([
        {
          user_id: userId,
          produto,
          unidade,
          valor: numericValue,
          foto_base64: fotoBase64 || null,
        },
      ])
      .select('id, user_id, produto, unidade, valor, foto_base64')
      .single()
    if (error) throw error
    return data
  }

  const offers = loadDemoOffers()
  const newOffer = {
    id: `demo-${Date.now()}`,
    user_id: userId || DEMO_USER_ID,
    produto,
    unidade,
    valor: numericValue,
    foto_base64: fotoBase64 || createSampleProduceBase64(produto),
  }
  const updated = [newOffer, ...offers]
  saveDemoOffers(updated)
  return newOffer
}

export async function updateOffer(id, { produto, unidade, valor, fotoBase64 }) {
  const numericValue = valor === '' || valor === null ? null : Number(valor)

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('banca_ofertas')
      .update({
        produto,
        unidade,
        valor: numericValue,
        foto_base64: fotoBase64 || null,
      })
      .eq('id', id)
      .select('id, user_id, produto, unidade, valor, foto_base64')
      .single()
    if (error) throw error
    return data
  }

  const offers = loadDemoOffers()
  const updated = offers.map((item) =>
    item.id === id
      ? {
          ...item,
          produto,
          unidade,
          valor: numericValue,
          foto_base64: fotoBase64 ?? item.foto_base64,
        }
      : item
  )
  saveDemoOffers(updated)
  return updated.find((item) => item.id === id)
}

export async function deleteOffer(id) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('banca_ofertas').delete().eq('id', id)
    if (error) throw error
    return
  }

  const offers = loadDemoOffers()
  saveDemoOffers(offers.filter((item) => item.id !== id))
}

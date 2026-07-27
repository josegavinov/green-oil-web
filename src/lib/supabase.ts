/* ============================================================
   Cliente de Supabase para el Reto Ciudadano.
   El resto de la app (restaurantes/municipio) sigue funcionando
   con localStorage: sólo el Reto usa una base compartida, porque
   sus participantes se registran desde muchos dispositivos.
   ============================================================ */

import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** false cuando faltan las variables de entorno (ver .env.example). */
export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!)
  : null

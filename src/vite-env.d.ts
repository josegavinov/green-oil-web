/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL del proyecto de Supabase que respalda el Reto Ciudadano. */
  readonly VITE_SUPABASE_URL?: string
  /** Clave pública (anon) del proyecto de Supabase. */
  readonly VITE_SUPABASE_ANON_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

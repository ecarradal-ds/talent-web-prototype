'use client'

import { useEffect } from 'react'

/**
 * Registra el service worker. Sin él, Chrome en Android no ofrece instalar la app.
 * Solo en producción: en `npm run dev` estorbaría al recargar.
 */
export function RegistraSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js').catch(() => { /* sin instalación offline */ })
  }, [])

  return null
}

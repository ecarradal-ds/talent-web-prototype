import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// Esto es lo que lee el teléfono al instalar la app desde el navegador.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Chamba · Daystore',
    short_name: 'Chamba',
    description: 'Encuentra chamba en Daystore y sigue tu proceso. Prototipo con datos de ejemplo.',
    lang: 'es-MX',
    start_url: `${base}/vacantes`,
    scope: `${base}/`,
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0f4a76',
    theme_color: '#0f4a76',
    icons: [
      { src: `${base}/icono-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: `${base}/icono-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: `${base}/icono-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}

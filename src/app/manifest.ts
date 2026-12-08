import type { MetadataRoute } from 'next'

// Esto es lo que lee el teléfono al instalar la app desde el navegador.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Chamba · Daystore',
    short_name: 'Chamba',
    description: 'Encuentra chamba en Daystore y sigue tu proceso. Prototipo con datos de ejemplo.',
    lang: 'es-MX',
    start_url: '/vacantes',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0f4a76',
    theme_color: '#0f4a76',
    icons: [
      { src: '/icono-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}

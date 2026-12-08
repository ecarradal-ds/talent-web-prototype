import type { Metadata, Viewport } from 'next'
import './globals.css'
import { ThemeProvider } from '@/context/ThemeContext'
import { UsuarioProvider } from '@/context/UsuarioContext'
import { UbicacionProvider } from '@/context/UbicacionContext'
import { PuenteWeb } from '@/components/proto/PuenteWeb'
import { RegistraSW } from '@/components/proto/RegistraSW'

export const metadata: Metadata = {
  applicationName: 'Chamba',
  title: 'Chamba · Daystore',
  description: 'La app de Daystore para encontrar chamba y seguir tu proceso. Prototipo con datos de ejemplo.',
  // Para que iOS la abra a pantalla completa al agregarla a la pantalla de inicio.
  appleWebApp: { capable: true, title: 'Chamba', statusBarStyle: 'default' },
  icons: {
    icon: [{ url: '/icono.svg', type: 'image/svg+xml' }, { url: '/icono-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Sin maximumScale ni userScalable: el zoom del teléfono se queda disponible.
  viewportFit: 'cover',
  themeColor: '#0f4a76',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <UsuarioProvider>
            <UbicacionProvider>{children}</UbicacionProvider>
          </UsuarioProvider>
        </ThemeProvider>
        <PuenteWeb />
        <RegistraSW />
      </body>
    </html>
  )
}

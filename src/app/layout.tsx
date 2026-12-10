import type { Metadata, Viewport } from 'next'
import './globals.css'
import { ThemeProvider } from '@/context/ThemeContext'
import { UsuarioProvider } from '@/context/UsuarioContext'
import { UbicacionProvider } from '@/context/UbicacionContext'
import { Sincronia } from '@/components/proto/Sincronia'
import { RegistraSW } from '@/components/proto/RegistraSW'
import { BotonRetro } from '@/components/proto/BotonRetro'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const metadata: Metadata = {
  applicationName: 'Chamba',
  title: 'Chamba · Daystore',
  description: 'La app de Daystore para encontrar chamba y seguir tu proceso. Prototipo con datos de ejemplo.',
  // Para que iOS la abra a pantalla completa al agregarla a la pantalla de inicio.
  appleWebApp: { capable: true, title: 'Chamba', statusBarStyle: 'default' },
  icons: {
    icon: [{ url: `${base}/icono.svg`, type: 'image/svg+xml' }, { url: `${base}/icono-192.png`, sizes: '192x192', type: 'image/png' }],
    apple: [{ url: `${base}/apple-touch-icon.png`, sizes: '180x180', type: 'image/png' }],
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
          <Sincronia>
            <UsuarioProvider>
              <UbicacionProvider>
                {children}
                <BotonRetro />
              </UbicacionProvider>
            </UsuarioProvider>
          </Sincronia>
        </ThemeProvider>
        <RegistraSW />
      </body>
    </html>
  )
}

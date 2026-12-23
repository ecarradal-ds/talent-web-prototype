'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ds'
import { CierrePerfil } from '@/components/proto/CierrePerfil'
import { useMiTrabajo } from '@/lib/miTrabajo'
import { Encabezado } from '@/components/proto/Encabezado'
import { TituloPantalla } from '@/components/proto/TituloPantalla'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { MisDatos } from '@/components/proto/MisDatos'

/**
 * Lo que cuenta de sí misma y sus documentos, en su propia pantalla. Con el perfil lleno no
 * tiene por qué estar enfrente todos los días; aquí entra cuando quiere revisarlo o cambiar
 * algo, y sale igual que de cualquier otra pantalla de adentro.
 */
export default function MisDatosPage() {
  const router = useRouter()
  const trabajo = useMiTrabajo()
  const [cerrando, setCerrando] = useState(false)
  const salir = () => router.push('/mi-perfil')
  return (
    <>
      <Encabezado soloEnTelefono titulo="Mis datos y documentos" volver="/mi-perfil" />
      <SoloConCuenta>
        <main className="flex-1 overflow-y-auto px-4 pt-5 pb-8">
          <TituloPantalla volver="/mi-perfil">
            Mis datos y documentos
          </TituloPantalla>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            Esto es lo que nos contaste. Cámbialo cuando quieras; se guarda solo.
          </p>
          <div className="mt-5">
            <MisDatos />
          </div>
        </main>
        {/* Se guarda solo, pero sin un botón la persona no sabe que ya terminó. Quien ya trabaja aquí no está postulándose. */}
        <div data-pie className="sticky bottom-[env(safe-area-inset-bottom)] z-10 lg:[.vista-web_&]:bottom-0 shrink-0 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
          <Button size="lg" fullWidth onClick={() => (trabajo ? salir() : setCerrando(true))}>Guardar y finalizar</Button>
        </div>
        <CierrePerfil
          abierto={cerrando} cerrar={() => setCerrando(false)} continuar={salir}
          textoContinuar="Terminar"
        />
      </SoloConCuenta>
    </>
  )
}

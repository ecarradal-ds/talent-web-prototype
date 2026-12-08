'use client'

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
      </SoloConCuenta>
    </>
  )
}

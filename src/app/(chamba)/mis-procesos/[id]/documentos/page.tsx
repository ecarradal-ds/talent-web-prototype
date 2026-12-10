'use client'

import { useRouter } from 'next/navigation'
import { useIdDeRuta } from '@/lib/idDeRuta'
import { CheckCircle2 } from 'lucide-react'
import { Alert, Button, Progress } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { TituloPantalla } from '@/components/proto/TituloPantalla'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { SubirDocumento } from '@/components/proto/SubirDocumento'
import { useUsuario } from '@/context/UsuarioContext'
import { useMisProcesos } from '@/lib/misProcesos'
import { archivoDe, entregaDe, mandarDocumentos, ponerDocumento, useEntregas } from '@/lib/documentos'
import { documentosEsenciales, documentosExtras } from '@/data/documentos'
import { puestos } from '@/data/personas'
import { pasoVisible } from '@/data/procesos'
import { fecha } from '@/data/vacantes'

export default function DocumentosPage() {
  const id = useIdDeRuta()
  const router = useRouter()
  const { sesion } = useUsuario()
  const entregas = useEntregas()
  const c = useMisProcesos(sesion).find(x => x.id === id)

  if (!c) {
    return (
      <>
        <Encabezado soloEnTelefono titulo="Documentos" volver="/mis-procesos" />
        <main className="flex-1 px-4 py-6">
          <Alert variant="warning">No encontramos ese proceso.</Alert>
        </main>
      </>
    )
  }

  // Antes de quedar se pide solo la constancia fiscal (documento de verificación); al aceptar la oferta, INE, CURP, acta, comprobante de domicilio, NSS, cuenta y los extras del puesto.
  const enIngreso = pasoVisible(c.etapa) === 'a-alta' || c.etapa === 'contratado'
  const puesto = puestos.find(p => p.id === c.puesto)
  const docs = enIngreso ? (puesto ? documentosExtras(puesto) : []) : documentosEsenciales()
  const entrega = entregaDe(entregas, c.id)
  // Los base ya pueden venir de su perfil: lo que adelantó cuenta aquí.
  const listos = docs.filter(d => archivoDe(entregas, c.id, d.id)).length
  const completo = docs.length > 0 && listos === docs.length
  const volver = `/mis-procesos/${c.id}`

  if (entrega.enviado && !enIngreso) {
    return (
      <>
        <Encabezado soloEnTelefono titulo="Documentos" volver={volver} />
        <SoloConCuenta>
          <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
              Ya los recibimos
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Nos llegaron tus {docs.length} documentos el {fecha(entrega.enviado)}. Los estamos
              revisando; si algo falta, te lo decimos aquí en tu proceso.
            </p>
            <Button size="lg" fullWidth onClick={() => router.push(volver)}>
              Volver a mi proceso
            </Button>
          </main>
        </SoloConCuenta>
      </>
    )
  }

  return (
    <>
      <Encabezado soloEnTelefono titulo="Tus documentos" volver={volver} />
      <SoloConCuenta>
        <main className="flex-1 overflow-y-auto px-4 pt-5 pb-24">
          <TituloPantalla volver={volver}>
            Tus documentos
          </TituloPantalla>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            Son los que necesitamos para darte de alta. Puedes subirlos de uno en uno, cuando
            puedas; se van guardando.
          </p>

          <div className="mt-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{listos}</span> de {docs.length} listos
            </p>
            <Progress
              value={listos}
              max={docs.length}
              size="md"
              variant={completo ? 'success' : 'default'}
              className="mt-2"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3">
            {docs.map(d => (
              <SubirDocumento
                key={d.id}
                doc={d}
                archivo={archivoDe(entregas, c.id, d.id)}
                cambiar={archivo => ponerDocumento(c.id, d.id, archivo)}
              />
            ))}
          </div>
        </main>

        {/* Mandar, pegado arriba del menú: se prende cuando ya están todos. */}
        <div data-pie className="sticky bottom-[env(safe-area-inset-bottom)] z-10 lg:[.vista-web_&]:bottom-0 lg:[.vista-web_&]:px-[max(2rem,calc((100%-56rem)/2))] shrink-0 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
          <Button size="lg" fullWidth disabled={!completo} onClick={() => { mandarDocumentos(c.id); if (enIngreso) router.push(volver) }}>
            {completo ? (enIngreso ? 'Guardar mis documentos' : 'Mandar mis documentos') : `Te faltan ${docs.length - listos}`}
          </Button>
        </div>
      </SoloConCuenta>
    </>
  )
}

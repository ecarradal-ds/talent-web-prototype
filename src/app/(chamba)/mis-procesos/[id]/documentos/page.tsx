'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useIdDeRuta } from '@/lib/idDeRuta'
import { CheckCircle2 } from 'lucide-react'
import { Alert, Button, Progress } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { TituloPantalla } from '@/components/proto/TituloPantalla'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { SubirDocumento } from '@/components/proto/SubirDocumento'
import { ConstanciaSat } from '@/components/proto/ConstanciaSat'
import { TuSelfie } from '@/components/proto/TuSelfie'
import { procesoWeb } from '@/lib/puente'
import { useUsuario } from '@/context/UsuarioContext'
import { useMisProcesos } from '@/lib/misProcesos'
import { usePerfil } from '@/lib/perfil'
import { estadoIdentidad } from '@/lib/identidad'
import { archivoDe, documentoListo, entregaDe, mandarDocumentos, ponerDocumento, useEntregas } from '@/lib/documentos'
import { documentosEsenciales, documentosExtras, esOpcional } from '@/data/documentos'
import { puestos } from '@/data/personas'
import { pasoVisible } from '@/data/procesos'
import { fecha } from '@/data/vacantes'

export default function DocumentosPage() {
  const id = useIdDeRuta()
  const router = useRouter()
  const { sesion } = useUsuario()
  const entregas = useEntregas()
  const perfil = usePerfil()
  // Si RH le regresó su INE, tiene que subir otra antes de volver a mandarla.
  const [cambioIne, setCambioIne] = useState(false)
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

  // Antes de la entrevista solo se pide la foto de su INE. Al aceptar la oferta, la constancia fiscal (de ahí sale su
  // RFC), CURP, acta, comprobante de domicilio, NSS, cuenta y los extras.
  const enIngreso = pasoVisible(c.etapa) === 'a-alta' || c.etapa === 'contratado'
  const puesto = puestos.find(p => p.id === c.puesto)
  const docs = enIngreso ? (puesto ? documentosExtras(puesto) : []) : documentosEsenciales()
  // Los opcionales se ofrecen, pero no cuentan en lo que falta.
  const obligatorios = enIngreso ? docs.filter(d => !esOpcional(d.id)) : docs
  const entrega = entregaDe(entregas, c.id)
  // Los base ya pueden venir de su perfil: lo que adelantó cuenta aquí.
  const docsListos = obligatorios.filter(d => documentoListo(entregas, c.id, d.id)).length
  // RH le pidió corregir su INE: puede volver a mandarla aunque ya la haya mandado.
  const porCorregir = !enIngreso && procesoWeb(c)?.docs?.ine === 'revisar'
  // En el ingreso la selfie es obligatoria (la foto de su expediente y la del reloj checador). Si ya la adelantó en su
  // perfil, aquí sale lista.
  const datos = enIngreso ? [Boolean(perfil.selfie)] : porCorregir ? [cambioIne] : []
  const total = obligatorios.length + datos.length
  const listos = docsListos + datos.filter(Boolean).length
  const completo = total > 0 && listos === total
  // El botón no se apaga sin decir por qué (M-22): lo primero que falta, dicho arriba de él.
  const primeroQueFalta = completo ? undefined
    : enIngreso
      ? (!perfil.selfie ? 'tu selfie'
        : obligatorios.find(d => !documentoListo(entregas, c.id, d.id))?.nombre)
      : porCorregir ? 'otra foto de tu INE' : 'la foto de tu INE'
  const volver = `/mis-procesos/${c.id}`
  const verificada = !enIngreso && estadoIdentidad({ web: procesoWeb(c), enviado: Boolean(entrega.enviado) }) === 'verificada'

  if (entrega.enviado && !enIngreso && !porCorregir) {
    return (
      <>
        <Encabezado soloEnTelefono titulo="Documentos" volver={volver} />
        <SoloConCuenta>
          <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
              {verificada ? 'Identidad verificada' : 'Ya la recibimos'}
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300">
              {verificada
                ? 'RH ya revisó tu INE. Lo que sigue es tu entrevista: te avisamos en tu proceso cuando la agenden.'
                : `Nos llegó tu INE el ${fecha(entrega.enviado)}. RH la está revisando; si hay que corregir algo, te avisamos en tu proceso.`}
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
      <Encabezado soloEnTelefono titulo={enIngreso ? 'Tus documentos' : 'Verifica tu identidad'} volver={volver} />
      <SoloConCuenta>
        <main className="flex-1 overflow-y-auto px-4 pt-5 pb-24">
          <TituloPantalla volver={volver}>
            {enIngreso ? 'Tus documentos' : 'Verifica tu identidad'}
          </TituloPantalla>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            {enIngreso
              ? 'Son los que necesitamos para darte de alta, con tu selfie. Puedes subirlos de uno en uno, cuando puedas; se van guardando.'
              : 'Antes de tu entrevista revisamos que seas tú. Solo necesitamos la foto de tu INE.'}
          </p>

          {enIngreso && <div className="mt-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{listos}</span> de {total} listos
            </p>
            <Progress
              value={listos}
              max={total}
              size="md"
              variant={completo ? 'success' : 'default'}
              className="mt-2"
            />
          </div>}

          {porCorregir && (
            <Alert variant="warning" title="Manda otra foto de tu INE" className="mt-4">
              {procesoWeb(c)?.identidadMotivo ?? 'RH no pudo revisar la que mandaste'}.
            </Alert>
          )}

          <div className="mt-4 flex flex-col gap-3">
            {enIngreso && <TuSelfie obligatoria />}
            {docs.map(d => (
              <div key={d.id} className="flex flex-col gap-2">
                <SubirDocumento
                  doc={d}
                  proceso={c.id}
                  opcional={enIngreso && esOpcional(d.id)}
                  archivo={archivoDe(entregas, c.id, d.id)}
                  cambiar={archivo => { ponerDocumento(c.id, d.id, archivo); if (d.id === 'ine') setCambioIne(Boolean(archivo)) }}
                />
                {d.id === 'csf' && <ConstanciaSat />}
              </div>
            ))}
          </div>
        </main>

        {/* Mandar, pegado arriba del menú: se prende cuando ya están todos. */}
        <div data-pie className="sticky bottom-[env(safe-area-inset-bottom)] z-10 lg:[.vista-web_&]:bottom-0 lg:[.vista-web_&]:px-[max(2rem,calc((100%-56rem)/2))] shrink-0 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
          {primeroQueFalta && (
            <p className="mb-2 text-center text-sm text-slate-500 dark:text-slate-400">Falta: {primeroQueFalta}</p>
          )}
          <Button size="lg" fullWidth disabled={!completo} onClick={() => { mandarDocumentos(c.id); if (enIngreso || porCorregir) router.push(volver) }}>
            {completo ? (enIngreso ? 'Guardar mis documentos' : 'Mandar mi INE') : enIngreso ? `Te faltan ${total - listos}` : 'Mandar mi INE'}
          </Button>
        </div>
      </SoloConCuenta>
    </>
  )
}

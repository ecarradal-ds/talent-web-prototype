'use client'

import { useRouter } from 'next/navigation'
import { useIdDeRuta } from '@/lib/idDeRuta'
import { CheckCircle2 } from 'lucide-react'
import { Alert, Button, Progress } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { TituloPantalla } from '@/components/proto/TituloPantalla'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { SubirDocumento } from '@/components/proto/SubirDocumento'
import { TuIdentidad, TuRfc } from '@/components/proto/TuIdentidad'
import { ConstanciaSat } from '@/components/proto/ConstanciaSat'
import { TuSelfie } from '@/components/proto/TuSelfie'
import { procesoWeb } from '@/lib/puente'
import { useUsuario } from '@/context/UsuarioContext'
import { useMisProcesos } from '@/lib/misProcesos'
import { usePerfil } from '@/lib/perfil'
import { curpCompleta, estadoIdentidad, rfcCompleto } from '@/lib/identidad'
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
  const perfil = usePerfil()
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

  // Antes de la entrevista se verifica su identidad: CURP y foto de su INE (D-37, CH-14). Al aceptar la oferta, el RFC
  // con la constancia fiscal (se lee su QR en el SAT), CURP, acta, comprobante de domicilio, NSS, cuenta y los extras.
  const enIngreso = pasoVisible(c.etapa) === 'a-alta' || c.etapa === 'contratado'
  const puesto = puestos.find(p => p.id === c.puesto)
  const docs = enIngreso ? (puesto ? documentosExtras(puesto) : []) : documentosEsenciales()
  const entrega = entregaDe(entregas, c.id)
  // Los base ya pueden venir de su perfil: lo que adelantó cuenta aquí.
  const docsListos = docs.filter(d => archivoDe(entregas, c.id, d.id)).length
  // En la verificación también cuenta la CURP completa; si no cuadra solo se le avisa (RH ve la alerta).
  // En el ingreso la selfie es obligatoria (la foto de su expediente y la del reloj checador), y el RFC va con la
  // constancia fiscal (CH-14). Si ya los adelantó en su perfil, aquí salen listos.
  const datos = enIngreso ? [Boolean(perfil.selfie), rfcCompleto(perfil.rfc)] : [curpCompleta(perfil.curp)]
  const total = docs.length + datos.length
  const listos = docsListos + datos.filter(Boolean).length
  const completo = total > 0 && listos === total
  // El botón no se apaga sin decir por qué (M-22): lo primero que falta, dicho arriba de él.
  const primeroQueFalta = completo ? undefined
    : enIngreso
      ? (!perfil.selfie ? 'tu selfie'
        : !rfcCompleto(perfil.rfc) ? 'tu RFC completo (13 letras y números)'
        : docs.find(d => !archivoDe(entregas, c.id, d.id))?.nombre)
      : !curpCompleta(perfil.curp) ? 'tu CURP completa (18 letras y números)'
      : docs.find(d => !archivoDe(entregas, c.id, d.id))?.nombre
  const volver = `/mis-procesos/${c.id}`
  // RH le pidió corregir su CURP o su INE: puede volver a editarlos y mandarlos aunque ya los haya mandado.
  const porCorregir = !enIngreso && procesoWeb(c)?.docs?.ine === 'revisar'
  // K-05: si su INE y su CURP coinciden y no hay alerta, queda verificada sin esperar a RH.
  const verificada = !enIngreso && estadoIdentidad({ web: procesoWeb(c), enviado: Boolean(entrega.enviado), curp: perfil.curp }) === 'verificada'

  if (entrega.enviado && !enIngreso && !porCorregir) {
    return (
      <>
        <Encabezado soloEnTelefono titulo="Documentos" volver={volver} />
        <SoloConCuenta>
          <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
              {verificada ? 'Identidad verificada' : 'Ya los recibimos'}
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300">
              {verificada
                ? 'Tu INE y tu CURP coinciden. Lo que sigue es tu entrevista: te avisamos en tu proceso cuando la agenden.'
                : `Nos llegaron tu CURP y tu INE el ${fecha(entrega.enviado)}. RH los está revisando; si hay que corregir algo, te avisamos en tu proceso.`}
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
              : 'Antes de tu entrevista revisamos que seas tú: tu CURP y tu INE. Si coinciden, pasas directo a tu entrevista.'}
          </p>

          <div className="mt-4">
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
          </div>

          {porCorregir && (
            <Alert variant="warning" title="Revisa tus datos" className="mt-4">
              RH encontró algo que no coincide en tu CURP o en la foto de tu INE. Revísalos, corrige lo que haga falta y vuelve a mandarlos.
            </Alert>
          )}

          <div className="mt-4 flex flex-col gap-3">
            {!enIngreso && <TuIdentidad />}
            {enIngreso && <TuSelfie obligatoria />}
            {docs.map(d => (
              <div key={d.id} className="flex flex-col gap-2">
                {/* El RFC va con su constancia (CH-14): los dos se validan juntos con el SAT. */}
                {d.id === 'csf' && <TuRfc />}
                <SubirDocumento
                  doc={d}
                  archivo={archivoDe(entregas, c.id, d.id)}
                  cambiar={archivo => ponerDocumento(c.id, d.id, archivo)}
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
          <Button size="lg" fullWidth disabled={!completo} onClick={() => { mandarDocumentos(c.id); if (enIngreso) router.push(volver) }}>
            {completo ? (enIngreso ? 'Guardar mis documentos' : porCorregir ? 'Mandar corregidos' : 'Verificar mi identidad') : `Te faltan ${total - listos}`}
          </Button>
        </div>
      </SoloConCuenta>
    </>
  )
}

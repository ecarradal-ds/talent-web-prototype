'use client'

import { useState } from 'react'
import { LocateFixed, Mail } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert, Badge, Button, Dropdown, Input, Separator } from '@/components/ds'
import { escolaridades } from '@/data/catalogos'
import { guardarCorreo, VerificarCorreo } from '@/components/proto/VerificarCorreo'
import { SubirDocumento } from '@/components/proto/SubirDocumento'
import { TuIdentidad, TuRfc } from '@/components/proto/TuIdentidad'
import { TuSelfie } from '@/components/proto/TuSelfie'
import { ConstanciaSat } from '@/components/proto/ConstanciaSat'
import { GrabarVoz, SubirArchivo } from '@/components/proto/MiExperiencia'
import { useUsuario } from '@/context/UsuarioContext'
import { useUbicacion } from '@/context/UbicacionContext'
import {
  alternar, DIAS, DOCUMENTOS_BASE, guardarPerfil, MAX_VOZ_SEGUNDOS, OFICIOS,
  TURNOS, usePerfil,
} from '@/lib/perfil'
import { entregaDe, PERFIL, ponerDocumento, useEntregas } from '@/lib/documentos'
import { useMisProcesos } from '@/lib/misProcesos'
import { tiposDocumento } from '@/data/catalogos'
import { puestos } from '@/data/personas'
import { cn } from '@/lib/utils'

/** El perfil se arma a toques: cada chip es un dato más, sin teclado de por medio. */
export function Toques({
  opciones, elegidas, cambiar,
}: { opciones: string[]; elegidas: string[]; cambiar: (nuevas: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {opciones.map(o => {
        const activa = elegidas.includes(o)
        return (
          <button
            key={o}
            type="button"
            aria-pressed={activa}
            onClick={() => cambiar(alternar(elegidas, o))}
            className={cn(
              'min-h-11 cursor-pointer rounded-full border px-4 text-base transition-colors',
              activa
                ? 'border-blue-500 bg-blue-500 font-medium text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200',
            )}
          >
            {o}
          </button>
        )
      })}
    </div>
  )
}

/**
 * Lo que la persona cuenta de sí misma y los papeles que quiera adelantar. Vive aparte
 * porque se usa en dos lugares: dentro de Mi perfil mientras falte algo —que es lo que le
 * toca hacer— y en su propia pantalla cuando ya está lleno, para revisarlo o corregirlo.
 */
export function MisDatos() {
  const { sesion } = useUsuario()
  const { ubicacion, permiso, preguntar } = useUbicacion()
  const perfil = usePerfil()
  const entregas = useEntregas()
  const procesos = useMisProcesos(sesion)

  const base = tiposDocumento.filter(d => DOCUMENTOS_BASE.includes(d.id))
  const entrega = entregaDe(entregas, PERFIL())
  const subidos = base.filter(d => entrega.archivos[d.id]).length
  // Son opcionales hasta que RH da el visto bueno: ahí ya son la condición para seguir.
  const vistoBueno = procesos.find(p => p.etapa === 'a-alta')
  const puestoAlta = vistoBueno ? puestos.find(p => p.id === vistoBueno.puesto) : undefined
  const faltanBase = base.length - subidos

  // Lo que llena se guarda contra su celular, para que quien recluta sepa de quién es.
  const guardar = (cambios: Parameters<typeof guardarPerfil>[0]) =>
    guardarPerfil({ telefono: sesion?.telefono ?? '', ...cambios })

  // El correo se pide después del WhatsApp y se valida con un código; si lo cambia, se vuelve a validar.
  const [cambiandoCorreo, setCambiandoCorreo] = useState(false)
  const validado = Boolean(perfil.correo && perfil.correoValidado)

  // CH-22: arriba solo lo que ayuda a encontrarle chamba (dónde vive, su experiencia, escolaridad, días y turnos).
  // Lo demás —correo, selfie, CURP, RFC y documentos— va plegado en «Adelanta tus papeles». Se abre solo cuando ya
  // quedó en una vacante, porque ahí sí se los pedimos; antes, la persona decide si lo abre.
  const [papelesAbiertos, setPapelesAbiertos] = useState<boolean | null>(null)
  const abierto = papelesAbiertos ?? Boolean(vistoBueno)

  return (
    <>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">¿Dónde vives?</h3>
      <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
        Con eso te ofrecemos lo que te queda cerca.
      </p>
      <div className="mt-3 flex flex-col gap-2">
        <Input
          placeholder="Tu colonia o una referencia"
          aria-label="Tu colonia"
          value={perfil.colonia ?? ''}
          onChange={e => guardar({ colonia: e.target.value })}
          size="lg"
          fullWidth
        />
        {ubicacion ? (
          <p className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
            <LocateFixed className="w-4 h-4 shrink-0" aria-hidden="true" />
            Ya nos dejaste usar tu ubicación: {ubicacion.nombre}
          </p>
        ) : permiso === 'no' && (
          <Button
            variant="outline"
            size="lg"
            fullWidth
            leftIcon={<LocateFixed aria-hidden="true" />}
            onClick={preguntar}
          >
            Usar mi ubicación
          </Button>
        )}
      </div>

      {/* Una sola sección: con la nota de voz o con el CV basta, y las dos se cambian. */}
      <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">
        Cuéntanos tu experiencia
      </h3>
      <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
        {perfil.notaVoz || perfil.cv
          ? 'Esto es lo que nos contaste. Si quieres cambiarlo, bórralo y pon otro.'
          : 'Grábala en vez de escribirla, hasta cinco minutos. Si tienes CV, también sirve; con una de las dos basta.'}
      </p>
      {/* Con una basta: en cuanto da una, la otra se guarda hasta que borre lo que dio. */}
      <div className="mt-3 flex flex-col gap-2">
        {!perfil.cv && (
          <GrabarVoz
            segundos={perfil.notaVoz}
            cambiar={notaVoz => guardar({ notaVoz })}
            maximo={MAX_VOZ_SEGUNDOS}
            etiqueta="Grabar mi experiencia"
          />
        )}
        {!perfil.notaVoz && (
          <SubirArchivo
            archivo={perfil.cv}
            cambiar={cv => guardar({ cv })}
            etiqueta="Subir mi CV"
            nombre="Mi_CV.pdf"
          />
        )}
      </div>

      <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">
        ¿En qué has trabajado?
      </h3>
      <div className="mt-3">
        <Toques opciones={OFICIOS} elegidas={perfil.oficios} cambiar={oficios => guardar({ oficios })} />
      </div>

      <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">Tu escolaridad</h3>
      <div className="mt-3">
        <Dropdown
          aria-label="Tu escolaridad"
          placeholder="Elige hasta dónde estudiaste"
          options={escolaridades.map(e => ({ value: e.id, label: e.nombre }))}
          value={perfil.escolaridad ?? ''}
          onChange={v => guardar({ escolaridad: v })}
          size="lg"
        />
      </div>

      <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">
        ¿Qué días puedes?
      </h3>
      <div className="mt-3">
        <Toques opciones={DIAS} elegidas={perfil.dias} cambiar={dias => guardar({ dias })} />
      </div>

      <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">¿Qué turnos?</h3>
      <div className="mt-3">
        <Toques opciones={TURNOS} elegidas={perfil.turnos} cambiar={turnos => guardar({ turnos })} />
      </div>

      {/* Los papeles viven aquí, plegados y opcionales, hasta el día que haga falta el ingreso. */}
      <Accordion
        className="mt-6"
        value={abierto ? 'papeles' : ''}
        onValueChange={v => setPapelesAbiertos(v === 'papeles')}
      >
        <AccordionItem value="papeles">
          <AccordionTrigger className="min-h-11 text-lg font-semibold">
            {vistoBueno ? 'Tus papeles para el ingreso' : 'Adelanta tus papeles (opcional)'}
          </AccordionTrigger>
          <AccordionContent className="text-base">
            <p className="text-base text-slate-500 dark:text-slate-400">
              {vistoBueno
                ? 'Son los mismos de siempre, aquí mismo. Lo que ya subiste cuenta.'
                : 'Si los adelantas, el día de tu ingreso ya no te los pedimos.'}
            </p>
            {vistoBueno && faltanBase > 0 && (
              <Alert variant="warning" className="mt-3">
                Ya quedaste en {puestoAlta?.nombre ?? 'la vacante'}. Para seguir, completa tus
                documentos: te {faltanBase === 1 ? 'falta' : 'faltan'} {faltanBase}.
              </Alert>
            )}

            {/* Opcional para postularse (M-13): con el WhatsApp basta. Se vuelve obligatorio en el ingreso. */}
            <h4 className="mt-5 flex flex-wrap items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
              Tu correo
              {!validado && <Badge size="sm" variant={vistoBueno ? 'warning' : 'default'}>{vistoBueno ? 'Lo necesitas para tu ingreso' : 'Opcional'}</Badge>}
            </h4>
            <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
              {vistoBueno
                ? 'Lo necesitamos para tu ingreso. Se valida con un código.'
                : 'Para postularte basta tu WhatsApp. Si lo validas ahora, el día que quedes ya no te lo pedimos.'}
            </p>
            <div className="mt-3">
              {validado && !cambiandoCorreo ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex min-w-0 items-center gap-2 text-base text-slate-900 dark:text-slate-100">
                    <Mail className="w-5 h-5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate">{perfil.correo}</span>
                    <Badge size="sm" variant="success" dot>Validado</Badge>
                  </p>
                  <Button size="sm" variant="ghost" onClick={() => setCambiandoCorreo(true)}>Cambiar correo</Button>
                </div>
              ) : (
                <VerificarCorreo
                  inicial={perfil.correo ?? ''}
                  onVerificado={c => { guardarCorreo(sesion?.telefono ?? '', c); setCambiandoCorreo(false) }}
                />
              )}
            </div>

            <Separator className="my-5" />

            {/* La selfie: opcional aquí (sube su match); obligatoria para cerrar el ingreso. Es la misma foto. */}
            <TuSelfie obligatoria={Boolean(vistoBueno)} />
            {/* Aquí también corrige su CURP, si RH se lo pidió o se equivocó al escribirla. */}
            <div className="mt-3">
              <TuIdentidad />
            </div>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{subidos}</span> de {base.length} documentos
            </p>
            <div className="mt-3 flex flex-col gap-3">
              {base.map(d => (
                <div key={d.id} className="flex flex-col gap-2">
                  {/*
                    La constancia fiscal con su RFC (CH-14): se piden en el ingreso. Si la valida aquí con el SAT,
                    el ingreso ya no se la pide. Antes de quedar, es lo que la hace destacar con RH.
                  */}
                  {d.id === 'csf' && !vistoBueno && (
                    <p className="text-base font-semibold text-slate-900 dark:text-slate-100">Valida tu identidad y destaca con RH</p>
                  )}
                  {d.id === 'csf' && <TuRfc />}
                  <SubirDocumento
                    doc={d}
                    archivo={entrega.archivos[d.id]}
                    cambiar={archivo => ponerDocumento(PERFIL(), d.id, archivo)}
                  />
                  {d.id === 'csf' && <ConstanciaSat opcional={!vistoBueno} />}
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  )
}

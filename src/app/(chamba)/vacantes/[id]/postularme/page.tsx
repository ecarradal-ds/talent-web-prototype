'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useIdDeRuta } from '@/lib/idDeRuta'
import { ArrowLeft, CheckCircle2, ClipboardList, Clock, MapPin, MessageCircle, Pencil, Phone, UserCheck, Wallet } from 'lucide-react'
import { Alert, Button, Card, Dropdown, Input, Progress, Separator } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { AvisoPrivacidad } from '@/components/proto/AvisoPrivacidad'
import { MiExperiencia, type Experiencia } from '@/components/proto/MiExperiencia'
import { useUsuario } from '@/context/UsuarioContext'
import { formatoTelefono, soloDigitos } from '@/data/usuario'
import { buscarCuenta } from '@/lib/cuentas'
import { guardarSolicitud } from '@/lib/solicitudes'
import { guardarPerfil, usePerfil } from '@/lib/perfil'
import { InvitaPerfil } from '@/components/proto/InvitaPerfil'
import { useProcesoDeVacante } from '@/lib/misProcesos'
import { comoEsElProceso } from '@/data/procesos'
import { formatoMoneda } from '@/data/personas'
import { escolaridades } from '@/data/catalogos'
import { sueldoDicho } from '@/data/descripciones'
import { usePuente } from '@/lib/puente'
import { kmDe, minutosDe, vacantes } from '@/data/vacantes'
import { useUbicacion } from '@/context/UbicacionContext'
import { habilidadesDe, textoAnios } from '@/lib/habilidades'

/**
 * El WhatsApp es la llave de la cuenta: con el celular y un código de cuatro números se crea y
 * se aplica. Postularse es rápido a propósito (CH-02, prueba del 2026-12-18): nombre, celular y código.
 * La escolaridad y los años por habilidad se quedan, opcionales; los turnos ya no se preguntan (la
 * vacante dice su horario) ni se elige estado y ciudad (cambiaban la vacante sin avisar). El correo no
 * se pide aquí: es opcional en su perfil y obligatorio en su ingreso (M-13).
 */
const LARGO_CODIGO = 4

/** Años de experiencia: solo números enteros (CH-02), de 0 a 50. */
const aniosEnteros = (texto: string) => {
  const n = Number(texto)
  return texto.trim() === '' || Number.isNaN(n) ? '' : String(Math.min(50, Math.max(0, Math.trunc(n))))
}
/** Teclas que meterían decimales o signos en un campo de años. */
const NO_ENTERO = ['.', ',', 'e', 'E', '+', '-']

type Paso = 'datos' | 'codigo' | 'listo'

export default function PostularmePage() {
  usePuente()
  const id = useIdDeRuta()
  const router = useRouter()
  const { sesion, entrar } = useUsuario()
  const { ubicacion } = useUbicacion()
  const v = vacantes.find(x => x.puesto.id === id)

  const [paso, setPaso] = useState<Paso>('datos')
  // El formulario va en dos pantallas: 1) a qué y qué sabe hacer; 2) sus datos y el sueldo. Una barra de avance las une.
  const [fase, setFase] = useState<1 | 2>(1)

  // A quien ya entró lo conocemos: sus datos vienen puestos y solo los revisa. Se derivan en
  // vez de inicializarse porque la sesión llega después de hidratar.
  const [nombreEscrito, setNombre] = useState<string | null>(null)
  const [telefonoEscrito, setTelefono] = useState<string | null>(null)
  const nombre = nombreEscrito ?? sesion?.nombre ?? ''
  const telefono = telefonoEscrito ?? (sesion ? formatoTelefono(sesion.telefono) : '')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  // Lo que ya dio antes —aquí o en su perfil— no se le vuelve a pedir.
  const [experienciaEscrita, setExperiencia] = useState<Experiencia>()
  const [codigo, setCodigo] = useState('')
  const [escolaridadEscrita, setEscolaridad] = useState<string | null>(null)
  const [tiempos, setTiempos] = useState<Record<string, string>>({})
  // Con cuenta no hay que llenar nada; el formulario solo sale si lo pide.
  const [editando, setEditando] = useState(false)
  const yaAqui = useProcesoDeVacante(sesion, id)
  const perfil = usePerfil()
  // Su correo, si ya lo validó antes: se le enseña y no se le vuelve a pedir.
  const correoValidado = perfil.correoValidado ? perfil.correo : undefined
  const escolaridad = escolaridadEscrita ?? perfil.escolaridad ?? ''
  const experiencia = experienciaEscrita ?? { segundos: perfil.notaVoz, archivo: perfil.cv }

  if (!v) {
    return (
      <>
        <Encabezado titulo="Postularme" volver="/vacantes" />
        <main className="flex-1 px-4 py-6">
          <Alert variant="warning">Esta vacante ya se cerró. Mira las que siguen abiertas.</Alert>
        </main>
      </>
    )
  }

  const volver = `/vacantes/${v.puesto.id}`

  // Se postula a esta vacante y a ninguna otra: ya no hay estado ni ciudad que la cambien en silencio (CH-02).
  const elegida = v
  // Lo que pide la vacante y cuántos años en cada cosa: la persona dice cuántos tiene, en años enteros.
  const pedidas = habilidadesDe(elegida.puesto)

  const digitos = soloDigitos(telefono)
  const errorTelefono = telefono && digitos.length !== 10 ? 'Escribe tu celular a 10 dígitos.' : undefined
  // Nombre y apellido: con un solo nombre no se puede buscar a nadie en la bolsa.
  const errorNombre = nombre.trim() && nombre.trim().split(/\s+/).length < 2
    ? 'Escribe tu nombre y tu apellido.'
    : undefined
  const nDesde = Number(soloDigitos(desde)) || undefined
  const nHasta = Number(soloDigitos(hasta)) || undefined
  const errorRango = nDesde && nHasta && nHasta < nDesde
    ? 'El «hasta» tiene que ser mayor que el «desde».'
    : undefined

  const listoParaSeguir = nombre.trim().split(/\s+/).length >= 2
    && digitos.length === 10
    && !errorRango

  const guardar = (esEmpleado = false) => {
    // Su experiencia es suya, no de esta vacante: se queda en el perfil para la siguiente.
    if (!perfil.telefono || perfil.telefono === digitos) {
      guardarPerfil({
        telefono: digitos,
        escolaridad: escolaridad || undefined,
        notaVoz: experiencia.segundos,
        cv: experiencia.archivo,
      })
    }
    guardarSolicitud({
      telefono: digitos,
      nombre,
      correo: correoValidado,
      puestoId: elegida.puesto.id,
      // Siempre al mes (CH-01). Si solo dijo «desde», el rango es esa cantidad.
      sueldoDesde: nDesde,
      sueldoHasta: nDesde ? (nHasta ?? nDesde) : undefined,
      distanciaKm: ubicacion ? Math.round(kmDe(elegida.puesto.id)) : undefined,
      distanciaMin: ubicacion ? minutosDe(elegida.puesto.id) : undefined,
      escolaridad: escolaridad || undefined,
      habilidades: pedidas.filter(h => tiempos[h.nombre]?.trim()).map(h => ({ nombre: h.nombre, anios: Math.trunc(Number(tiempos[h.nombre])) })),
      esEmpleado,
    })
    // Con el WhatsApp basta para postularse (M-13): el correo es opcional en su perfil y se pide hasta el ingreso.
    setPaso('listo')
  }

  /** Si ya tiene cuenta con ese celular, no hay nada que verificar. */
  const continuar = () => {
    if (sesion && sesion.telefono === digitos) return guardar(sesion.esEmpleado)
    setCodigo('')
    setPaso('codigo')
  }

  /** El código crea la cuenta: en el prototipo cualquiera de cuatro números sirve. */
  const confirmarCodigo = () => {
    const persona = buscarCuenta(digitos)
    entrar({
      telefono: digitos,
      nombre: persona?.nombre ?? nombre.trim(),
      esEmpleado: Boolean(persona?.esEmpleado),
    })
    guardar(Boolean(persona?.esEmpleado))
  }

  // CA-2 y CA-3: a la misma vacante no se postula dos veces.
  if (yaAqui && paso === 'datos') {
    return (
      <>
        <Encabezado titulo="Ya te postulaste" volver={volver} />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
          <ClipboardList className="w-12 h-12 text-slate-300 dark:text-slate-600" aria-hidden="true" />
          <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
            Ya te postulaste a esta vacante
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            {yaAqui.cerrado
              ? 'Ese proceso ya se cerró. Puedes ver qué pasó, o buscar otra vacante.'
              : 'No hace falta que lo hagas otra vez: ahí mismo le sigues el paso.'}
          </p>

          <div className="mt-2 flex w-full flex-col gap-2">
            <Button size="lg" fullWidth onClick={() => router.push(`/mis-procesos/${yaAqui.proceso.id}`)}>
              Ver mi proceso
            </Button>
            <Button variant="ghost" size="lg" fullWidth onClick={() => router.push('/vacantes')}>
              Ver otros empleos
            </Button>
          </div>
        </main>
      </>
    )
  }

  if (paso === 'listo') {
    const pasos = comoEsElProceso().slice(0, 3)
    return (
      <>
        {/* Sin flecha de regreso: ya no hay nada que corregir atrás. */}
        <Encabezado />
        <main className="flex-1 overflow-y-auto px-6 pt-10 pb-24 text-center">
          <CheckCircle2 className="mx-auto w-16 h-16 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
          <h2 className="mt-4 text-3xl font-bold leading-tight text-slate-900 dark:text-slate-100">
            ¡Listo!
          </h2>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
            Te postulaste a <strong className="text-slate-900 dark:text-slate-100">{v.puesto.nombre}</strong> en{' '}
            {v.sede.municipio}, {v.sede.estado}.
          </p>
          {nDesde && (
            <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
              {nHasta && nHasta !== nDesde
                ? `Pediste de ${formatoMoneda(nDesde)} a ${formatoMoneda(nHasta)} al mes.`
                : `Pediste ${formatoMoneda(nDesde)} al mes.`}
            </p>
          )}

          {/* Una sola invitación a completar su perfil: RH ve primero los perfiles completos. */}
          <InvitaPerfil className="mt-6" />

          <h3 className="mt-8 text-left text-lg font-semibold text-slate-900 dark:text-slate-100">
            Qué sigue
          </h3>
          <ol className="mt-2 flex flex-col gap-2 text-left">
            {pasos.map((p, i) => (
              <li key={p} className="flex items-start gap-3 text-base text-slate-700 dark:text-slate-200">
                <span
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                {i === 0
                  ? `Llamada con RH al ${formatoTelefono(digitos)}, en menos de 48 horas`
                  : p}
              </li>
            ))}
          </ol>
          <p className="mt-2 text-left text-sm text-slate-500 dark:text-slate-400">
            Todo lo vas siguiendo desde Mis procesos.
          </p>

          <div className="mt-8 flex w-full flex-col gap-2">
            <Button size="lg" fullWidth onClick={() => router.push('/mis-procesos')}>
              Ver mis procesos
            </Button>
            <Button variant="ghost" size="lg" fullWidth onClick={() => router.push('/vacantes')}>
              Ver más empleos
            </Button>
          </div>
        </main>
      </>
    )
  }

  if (paso === 'codigo') {
    return (
      <>
        <Encabezado titulo="Tu código" />
        <main className="flex-1 overflow-y-auto px-4 pt-5 pb-24">
          <form
            className="flex flex-col gap-4"
            onSubmit={e => { e.preventDefault(); if (codigo.length === LARGO_CODIGO) confirmarCodigo() }}
          >
            <div>
              <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                Confirma tu celular
              </h2>
              <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
                Te mandamos un código de {LARGO_CODIGO} números por WhatsApp al{' '}
                {formatoTelefono(digitos)}. Con eso queda tu cuenta y tu solicitud.
              </p>
              <button
                type="button"
                onClick={() => setPaso('datos')}
                className="mt-1 flex cursor-pointer items-center gap-1 text-sm text-blue-600 hover:underline dark:text-blue-400"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" /> Cambiar número
              </button>
            </div>

            <Input
              label={`Código de ${LARGO_CODIGO} números`}
              placeholder="0000"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={LARGO_CODIGO}
              value={codigo}
              onChange={e => setCodigo(soloDigitos(e.target.value).slice(0, LARGO_CODIGO))}
              className="text-center text-2xl tracking-[0.4em]"
              leftIcon={<MessageCircle aria-hidden="true" />}
              size="lg"
              fullWidth
              required
              autoFocus
            />

            <Button type="submit" size="lg" fullWidth disabled={codigo.length !== LARGO_CODIGO}>
              Confirmar y aplicar
            </Button>

            <Alert variant="warning">
              Prototipo: no sale ningún WhatsApp. Cualquier código de {LARGO_CODIGO} números entra.
            </Alert>
          </form>
        </main>
      </>
    )
  }

  // Lo que quiere ganar: siempre al mes (CH-01), con o sin cuenta. Es lo que RH compara con el sueldo de la vacante.
  const sueldoDeseado = (
    <>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        ¿Cuánto quieres ganar al mes?
      </h2>
      <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
        Opcional.{elegida.sueldoVisible ? ` La vacante paga ${sueldoDicho(elegida).toLowerCase()}.` : ''} Nos ayuda a no ofrecerte algo que no te sirve.
      </p>
      <div className="mt-3 flex items-start gap-3">
        <Input
          label="Desde"
          placeholder="9,000"
          inputMode="numeric"
          value={desde}
          onChange={e => setDesde(soloDigitos(e.target.value).slice(0, 6))}
          size="lg"
          fullWidth
        />
        <Input
          label="Hasta"
          placeholder="11,000"
          inputMode="numeric"
          value={hasta}
          onChange={e => setHasta(soloDigitos(e.target.value).slice(0, 6))}
          error={errorRango}
          size="lg"
          fullWidth
        />
      </div>
    </>
  )

  return (
    <>
      <Encabezado titulo="Postularme" volver={volver} />

      <main className="flex-1 overflow-y-auto px-4 pt-5 pb-24">
        {/* Barra de avance: dos pantallas, una sola solicitud. */}
        <div className="mb-5" aria-label={`Paso ${fase} de 2`}>
          <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">Paso {fase} de 2</p>
          <Progress value={fase} max={2} size="md" />
        </div>

        {fase === 1 ? (
          <>
        {/* Dónde se está postulando: que no haya duda de a qué le va a dar confirmar. */}
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Te postulas a</h2>
        <Card padding="md" className="mt-2 flex flex-col gap-2">
          <p className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100">
            {v.puesto.nombre}
          </p>
          <p className="flex items-center gap-2 text-base text-slate-700 dark:text-slate-200">
            <MapPin className="w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            {elegida.sede.nombre} · {elegida.sede.municipio}, {elegida.sede.estado}
          </p>
          <p className="flex items-center gap-2 text-base text-slate-700 dark:text-slate-200">
            <Wallet className="w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            {sueldoDicho(elegida)}
          </p>
          {/* El horario dice si es de noche o rota: por eso ya no se le pregunta qué turno quiere. */}
          <p className="flex items-center gap-2 text-base text-slate-700 dark:text-slate-200">
            <Clock className="w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            {elegida.horario}
          </p>
        </Card>

        <Dropdown
          className="mt-4"
          label="Tu escolaridad"
          placeholder="Elige hasta dónde estudiaste"
          options={escolaridades.map(e => ({ value: e.id, label: e.nombre }))}
          value={escolaridad}
          onChange={setEscolaridad}
          size="lg"
        />

        {pedidas.length > 0 && (
          <div className="mt-6 flex flex-col gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Tus años de experiencia</h3>
              <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
                ¿Cuántos años tienes en cada una? Si aún no tienes, deja 0.
              </p>
            </div>
            {/* Solo años enteros (CH-02): teclado de números, sin punto ni decimales. */}
            {pedidas.map(h => (
              <Input
                key={h.nombre} label={h.nombre} size="lg" type="number" inputMode="numeric" pattern="[0-9]*" min={0} max={50} step={1} placeholder="0"
                hint={h.anios ? `Piden ${textoAnios(h.anios)}.` : undefined}
                value={tiempos[h.nombre] ?? ''}
                onKeyDown={e => { if (NO_ENTERO.includes(e.key)) e.preventDefault() }}
                onChange={e => setTiempos(prev => ({ ...prev, [h.nombre]: aniosEnteros(e.target.value) }))}
              />
            ))}
          </div>
        )}
          </>
        ) : (
          <>
            {/* Dónde se está postulando: que no haya duda de a qué le va a dar confirmar. */}
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Te estás postulando a</h2>
            <p className="mt-1 mb-5 text-base text-slate-700 dark:text-slate-200">
              <span className="font-semibold">{v.puesto.nombre}</span> · {elegida.sede.nombre}, {elegida.sede.municipio}
            </p>

        {/* CA-1: con cuenta no se llena nada; el formulario solo sale si lo pide. */}
        {sesion && !editando ? (
          <>
            <Card padding="md" className="flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <UserCheck className="mt-0.5 w-5 h-5 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Usamos tu perfil de Chamba
                  </p>
                  <p className="mt-1 text-base text-slate-700 dark:text-slate-200">
                    Tus datos ya vienen puestos.
                  </p>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-base text-slate-900 dark:text-slate-100">{nombre}</p>
                <p className="text-base tabular-nums text-slate-500 dark:text-slate-400">
                  {formatoTelefono(digitos)}
                </p>
                {correoValidado && (
                  <p className="truncate text-base text-slate-500 dark:text-slate-400">{correoValidado}</p>
                )}
              </div>

              <Button
                variant="ghost"
                size="md"
                className="self-start"
                leftIcon={<Pencil aria-hidden="true" />}
                onClick={() => setEditando(true)}
              >
                Cambiar mis datos
              </Button>
            </Card>

            <Separator className="my-6" />
            {sueldoDeseado}

            <div className="mt-6">
              <AvisoPrivacidad />
            </div>
          </>
        ) : (
        <>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Tus datos</h2>
        <div className="mt-3 flex flex-col gap-4">
          <Input
            label="Nombre completo"
            placeholder="Nombre y apellidos"
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            error={errorNombre}
            autoComplete="name"
            size="lg"
            fullWidth
            required
          />
          <Input
            label="Celular con WhatsApp"
            placeholder="55 1234 5678"
            inputMode="tel"
            value={telefono}
            onChange={e => setTelefono(formatoTelefono(e.target.value))}
            error={errorTelefono}
            hint="Te mandamos un código para confirmarlo."
            autoComplete="tel"
            leftIcon={<Phone aria-hidden="true" />}
            size="lg"
            fullWidth
            required
          />
        </div>

        <Separator className="my-6" />
        {sueldoDeseado}

        <Separator className="my-6" />

        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Tu experiencia</h2>
        <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
          {experiencia.segundos || experiencia.archivo
            ? 'Esto es lo que ya nos diste. Déjalo así, o bórralo y pon otro.'
            : 'Si no tienes CV no importa: cuéntanos con una nota de voz. Puedes dejarlo en blanco.'}
        </p>
        <div className="mt-3">
          <MiExperiencia valor={experiencia} cambiar={setExperiencia} />
        </div>

        <div className="mt-6">
          <AvisoPrivacidad />
        </div>
        </>
        )}
          </>
        )}
      </main>

      {/* Cancelar y continuar, siempre a la vista arriba del menú. */}
      <div data-pie className="sticky bottom-[env(safe-area-inset-bottom)] z-10 lg:[.vista-web_&]:bottom-0 lg:[.vista-web_&]:px-[max(2rem,calc((100%-56rem)/2))] flex shrink-0 gap-2 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
        {fase === 1 ? (
          <>
            <Button variant="ghost" size="lg" className="shrink-0" onClick={() => router.push(volver)}>
              Cancelar
            </Button>
            <Button size="lg" fullWidth onClick={() => { setFase(2); document.querySelector('main')?.scrollTo({ top: 0 }) }}>
              Continuar
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" size="lg" className="shrink-0" onClick={() => setFase(1)}>
              Atrás
            </Button>
            <Button size="lg" fullWidth disabled={!listoParaSeguir} onClick={continuar}>
              {sesion && sesion.telefono === digitos ? 'Aplicar con mi perfil' : 'Continuar'}
            </Button>
          </>
        )}
      </div>
    </>
  )
}

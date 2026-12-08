'use client'

import { Suspense, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, MessageCircle, UserPlus } from 'lucide-react'
import { Alert, Button, Input } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { CambieDeCelular } from '@/components/proto/CambieDeCelular'
import { useUsuario } from '@/context/UsuarioContext'
import { formatoTelefono, identificar, soloDigitos } from '@/data/usuario'
import { ultimaSolicitud, useSolicitudes } from '@/lib/solicitudes'

type Paso = 'celular' | 'codigo' | 'sin-cuenta' | 'nombre'

const SEGUNDOS_REENVIO = 30

/** Cuatro números: los mismos que se piden al aplicar. */
const LARGO_CODIGO = 4

function Entrar() {
  const router = useRouter()
  const params = useSearchParams()
  const { entrar } = useUsuario()

  // De dónde vino, para devolverla ahí al terminar.
  const volver = params.get('volver') || '/mis-procesos'
  // Si acaba de postularse, su celular ya lo sabemos y no se lo volvemos a pedir en blanco.
  const ultima = ultimaSolicitud(useSolicitudes())
  const [paso, setPaso] = useState<Paso>('celular')
  const [escrito, setEscrito] = useState<string | null>(null)
  const telefono = escrito ?? (ultima ? formatoTelefono(ultima.telefono) : '')
  const [codigo, setCodigo] = useState('')
  const [nombre, setNombre] = useState('')
  const [restan, setRestan] = useState(0)
  const cuenta = useRef<ReturnType<typeof setInterval> | null>(null)

  const digitos = soloDigitos(telefono)
  const errorTelefono = telefono && digitos.length !== 10 ? 'Escribe tu celular a 10 dígitos.' : undefined

  const correrCuenta = () => {
    if (cuenta.current) clearInterval(cuenta.current)
    setRestan(SEGUNDOS_REENVIO)
    cuenta.current = setInterval(() => {
      setRestan(s => {
        if (s <= 1 && cuenta.current) { clearInterval(cuenta.current); cuenta.current = null }
        return s - 1
      })
    }, 1000)
  }

  const mandarCodigo = () => {
    setCodigo('')
    setPaso('codigo')
    correrCuenta()
  }

  // En el prototipo el código no se valida: cualquiera de cuatro números sirve.
  const revisarCodigo = () => {
    const persona = identificar(digitos)
    if (persona) {
      entrar({ telefono: digitos, nombre: persona.nombre, esEmpleado: persona.esEmpleado })
      router.replace(volver)
      return
    }
    // No está en los datos de RH, pero si acaba de postularse ya nos dijo su nombre.
    if (ultima && ultima.telefono === digitos && ultima.nombre) {
      entrar({ telefono: digitos, nombre: ultima.nombre, esEmpleado: false })
      router.replace(volver)
      return
    }
    // CA-2: no tiene cuenta. No se le crea a la callada; se le ofrece.
    setPaso('sin-cuenta')
  }

  const terminar = () => {
    entrar({ telefono: digitos, nombre: nombre.trim(), esEmpleado: false })
    router.replace(volver)
  }

  return (
    <>
      <Encabezado titulo="Entrar" volver={paso === 'celular' ? volver : undefined} />

      <main className="flex-1 overflow-y-auto px-4 pt-5 pb-8">
        {paso === 'celular' && (
          <form
            className="flex flex-col gap-4"
            onSubmit={e => { e.preventDefault(); if (digitos.length === 10) mandarCodigo() }}
          >
            <div>
              <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                Entra con tu celular
              </h2>
              <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
                Te mandamos un código por WhatsApp. No necesitas contraseña ni correo.
              </p>
            </div>

            <Input
              label="Tu celular"
              placeholder="55 1234 5678"
              inputMode="numeric"
              autoComplete="tel"
              value={telefono}
              onChange={e => setEscrito(formatoTelefono(e.target.value))}
              error={errorTelefono}
              leftIcon={<MessageCircle aria-hidden="true" />}
              size="lg"
              fullWidth
              required
              autoFocus
            />

            <Button type="submit" size="lg" fullWidth disabled={digitos.length !== 10}>
              Mandar mi código
            </Button>

            {/* CA-3: pasa seguido que el número se pierde; que no se pierda el proceso. */}
            <div className="text-center">
              <CambieDeCelular />
            </div>
          </form>
        )}

        {paso === 'sin-cuenta' && (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                No encontramos una cuenta
              </h2>
              <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
                Con el {formatoTelefono(digitos)} no hay ninguna. ¿La creamos? Toma menos de
                un minuto: solo falta tu nombre.
              </p>
            </div>

            <Button
              size="lg"
              fullWidth
              leftIcon={<UserPlus aria-hidden="true" />}
              onClick={() => setPaso('nombre')}
            >
              Crear mi cuenta
            </Button>
            <Button variant="ghost" size="lg" fullWidth onClick={() => setPaso('celular')}>
              Usar otro número
            </Button>

            <div className="text-center">
              <CambieDeCelular />
            </div>
          </div>
        )}

        {paso === 'codigo' && (
          <form
            className="flex flex-col gap-4"
            onSubmit={e => { e.preventDefault(); if (codigo.length === LARGO_CODIGO) revisarCodigo() }}
          >
            <div>
              <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                Escribe tu código
              </h2>
              <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
                Te lo mandamos por WhatsApp al {formatoTelefono(digitos)}.
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                <button
                  type="button"
                  onClick={() => setPaso('celular')}
                  className="flex cursor-pointer items-center gap-1 text-sm text-blue-600 hover:underline dark:text-blue-400"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" /> Cambiar número
                </button>
                <CambieDeCelular />
              </div>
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
              size="lg"
              fullWidth
              required
              autoFocus
            />

            <Button type="submit" size="lg" fullWidth disabled={codigo.length !== LARGO_CODIGO}>
              Entrar
            </Button>

            <Button
              variant="ghost"
              size="md"
              fullWidth
              disabled={restan > 0}
              onClick={mandarCodigo}
            >
              {restan > 0 ? `¿No te llegó? Espera ${restan} s` : 'Mandarlo otra vez'}
            </Button>

            <Alert variant="warning">
              Prototipo: no sale ningún WhatsApp. Cualquier código de {LARGO_CODIGO} números entra.
            </Alert>
          </form>
        )}

        {paso === 'nombre' && (
          <form
            className="flex flex-col gap-4"
            onSubmit={e => { e.preventDefault(); if (nombre.trim().split(/\s+/).length >= 2) terminar() }}
          >
            <div>
              <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                ¿Cómo te llamas?
              </h2>
              <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
                Es lo último para crear tu cuenta.
              </p>
            </div>

            <Input
              label="Nombre completo"
              placeholder="Nombre y apellidos"
              autoComplete="name"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              size="lg"
              fullWidth
              required
              autoFocus
            />

            <Button type="submit" size="lg" fullWidth disabled={nombre.trim().split(/\s+/).length < 2}>
              Listo
            </Button>
          </form>
        )}
      </main>
    </>
  )
}

/** `useSearchParams` obliga a envolver la pantalla; el salto se ve apenas. */
export default function EntrarPage() {
  return (
    <Suspense fallback={<main className="flex-1 px-4 py-5" />}>
      <Entrar />
    </Suspense>
  )
}

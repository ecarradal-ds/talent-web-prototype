'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ChevronRight, MessageCircle } from 'lucide-react'
import { Alert, Avatar, Button, Input } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { CambieDeCelular } from '@/components/proto/CambieDeCelular'
import { useUsuario } from '@/context/UsuarioContext'
import { yaTrabajaAqui } from '@/lib/miTrabajo'
import { formatoTelefono, soloDigitos } from '@/data/usuario'
import { buscarCuenta, useCuentas, type Cuenta } from '@/lib/cuentas'

type Paso = 'celular' | 'nombre'

/**
 * Entrar a Chamba en el prototipo: la llave es el celular. Si ya hay una cuenta (o una solicitud) con
 * ese número, entra como esa persona; si no, solo pide su nombre y la crea. Sin código ni contraseña:
 * es para poder cambiar de persona durante las pruebas del proceso.
 */
function Entrar() {
  const router = useRouter()
  const params = useSearchParams()
  const { sesion, entrar } = useUsuario()
  const cuentas = useCuentas()

  // De dónde vino, para devolverla ahí al terminar.
  const pedido = params.get('volver')
  const volver = pedido || '/mis-procesos'
  const [paso, setPaso] = useState<Paso>('celular')
  const [telefono, setTelefono] = useState('')
  const [nombre, setNombre] = useState('')

  const digitos = soloDigitos(telefono)
  const errorTelefono = telefono && digitos.length !== 10 ? 'Escribe tu celular a 10 dígitos.' : undefined
  const nombreValido = nombre.trim().split(/\s+/).length >= 2

  const entrarComo = (c: Pick<Cuenta, 'telefono' | 'nombre' | 'esEmpleado'>) => {
    const suya = { telefono: c.telefono, nombre: c.nombre, esEmpleado: Boolean(c.esEmpleado) }
    entrar(suya)
    // Quien entra desde Vacantes cae en Mis procesos, donde ve si le toca hacer algo; quien ya trabaja aquí, en Mi trabajo.
    router.replace(pedido && pedido !== '/vacantes' ? pedido : yaTrabajaAqui(suya) ? '/mi-trabajo' : '/mis-procesos')
  }

  const conCelular = () => {
    const cuenta = buscarCuenta(digitos)
    if (cuenta) entrarComo(cuenta)
    else { setNombre(''); setPaso('nombre') }
  }

  const otras = cuentas.filter(c => c.telefono !== sesion?.telefono).slice(0, 8)

  return (
    <>
      <Encabezado titulo="Entrar" volver={paso === 'celular' ? volver : undefined} />

      <main className="flex-1 overflow-y-auto px-4 pt-5 pb-8">
        {paso === 'celular' && (
          <div className="flex flex-col gap-6">
            <form
              className="flex flex-col gap-4"
              onSubmit={e => { e.preventDefault(); if (digitos.length === 10) conCelular() }}
            >
              <div>
                <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                  Entra con tu celular
                </h2>
                <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
                  Tu celular es tu cuenta. No necesitas contraseña ni correo.
                </p>
              </div>

              <Input
                label="Tu celular"
                placeholder="55 1234 5678"
                inputMode="numeric"
                autoComplete="tel"
                value={telefono}
                onChange={e => setTelefono(formatoTelefono(e.target.value))}
                error={errorTelefono}
                leftIcon={<MessageCircle aria-hidden="true" />}
                size="lg"
                fullWidth
                required
                autoFocus
              />

              <Button type="submit" size="lg" fullWidth disabled={digitos.length !== 10}>
                Entrar
              </Button>

              <div className="text-center">
                <CambieDeCelular />
              </div>
            </form>

            {otras.length > 0 && (
              <section className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Personas de la prueba</h3>
                <ul className="flex flex-col divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
                  {otras.map(c => (
                    <li key={c.telefono}>
                      <button
                        type="button"
                        onClick={() => entrarComo(c)}
                        className="flex w-full cursor-pointer items-center gap-3 bg-white px-3 py-2.5 text-left hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800"
                      >
                        <Avatar size="sm" fallback={c.nombre.slice(0, 1)} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">{c.nombre}</span>
                          <span className="block text-xs text-slate-500 dark:text-slate-400">{formatoTelefono(c.telefono)}</span>
                        </span>
                        <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <Alert variant="warning">
              Prototipo: se entra solo con el celular, sin código. Para probar con otra persona, sal y entra con otro número.
            </Alert>
          </div>
        )}

        {paso === 'nombre' && (
          <form
            className="flex flex-col gap-4"
            onSubmit={e => { e.preventDefault(); if (nombreValido) entrarComo({ telefono: digitos, nombre: nombre.trim(), esEmpleado: false }) }}
          >
            <div>
              <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                Crea tu cuenta
              </h2>
              <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
                No hay ninguna cuenta con el {formatoTelefono(digitos)}. Solo falta tu nombre.
              </p>
              <button
                type="button"
                onClick={() => setPaso('celular')}
                className="mt-1 flex cursor-pointer items-center gap-1 text-sm text-blue-600 hover:underline dark:text-blue-400"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" /> Usar otro número
              </button>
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

            <Button type="submit" size="lg" fullWidth disabled={!nombreValido}>
              Crear mi cuenta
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

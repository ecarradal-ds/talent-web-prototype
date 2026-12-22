'use client'

import { useState } from 'react'
import { ArrowLeft, Mail } from 'lucide-react'
import { Alert, Button, Input } from '@/components/ds'
import { correoValido, guardarPerfil } from '@/lib/perfil'
import { ponerCorreoASolicitudes } from '@/lib/solicitudes'
import { registrarCuenta, buscarCuenta } from '@/lib/cuentas'

const LARGO_CODIGO = 4
const soloDigitos = (t: string) => t.replace(/\D/g, '')

/** Ya validado: queda en su perfil, en sus solicitudes (RH lo ve) y en su cuenta. */
export function guardarCorreo(telefono: string, correo: string) {
  guardarPerfil({ ...(telefono ? { telefono } : {}), correo, correoValidado: true })
  ponerCorreoASolicitudes(telefono, correo)
  const cuenta = buscarCuenta(telefono)
  if (cuenta) registrarCuenta({ ...cuenta, correo })
}

/**
 * El correo no se pide al postularse (con el WhatsApp basta, M-13): es opcional en su perfil y
 * obligatorio en su ingreso. Se valida: se escribe, se manda un código a ese correo y se confirma con él.
 */
export function VerificarCorreo({ inicial = '', onVerificado }: { inicial?: string; onVerificado: (correo: string) => void }) {
  const [correo, setCorreo] = useState(inicial)
  const [enviado, setEnviado] = useState(false)
  const [codigo, setCodigo] = useState('')
  const [intento, setIntento] = useState(false)

  const error = !correo.trim()
    ? (intento ? 'Escribe tu correo.' : undefined)
    : !correoValido(correo) ? 'Revisa tu correo: se ve incompleto.' : undefined

  if (enviado) {
    return (
      <form
        className="flex flex-col gap-4"
        onSubmit={e => { e.preventDefault(); if (codigo.length === LARGO_CODIGO) onVerificado(correo.trim()) }}
      >
        <div>
          <p className="text-base text-slate-500 dark:text-slate-400">
            Te mandamos un código de {LARGO_CODIGO} números a <strong className="text-slate-900 dark:text-slate-100">{correo.trim()}</strong>.
          </p>
          <button
            type="button"
            onClick={() => { setEnviado(false); setCodigo('') }}
            className="mt-1 flex cursor-pointer items-center gap-1 text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" /> Cambiar correo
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
          size="lg"
          fullWidth
          required
          autoFocus
        />
        <Button type="submit" size="lg" fullWidth disabled={codigo.length !== LARGO_CODIGO}>Validar correo</Button>
        <Alert variant="warning">Prototipo: no sale ningún correo. Cualquier código de {LARGO_CODIGO} números entra.</Alert>
      </form>
    )
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={e => { e.preventDefault(); setIntento(true); if (correoValido(correo)) setEnviado(true) }}
    >
      <Input
        label="Correo electrónico"
        placeholder="tucorreo@ejemplo.com"
        type="email"
        inputMode="email"
        value={correo}
        onChange={e => setCorreo(e.target.value)}
        onBlur={() => setIntento(true)}
        error={error}
        hint="Por aquí te mandamos la cita y la oferta. Te mandamos un código para confirmarlo."
        autoComplete="email"
        leftIcon={<Mail aria-hidden="true" />}
        size="lg"
        fullWidth
        required
      />
      <Button type="submit" size="lg" fullWidth disabled={!correoValido(correo)}>Mandar código</Button>
    </form>
  )
}

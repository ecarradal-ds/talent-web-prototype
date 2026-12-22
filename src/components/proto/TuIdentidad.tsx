'use client'

import { useState } from 'react'
import { Card, Input } from '@/components/ds'
import { guardarPerfil, usePerfil } from '@/lib/perfil'
import { AlertTriangle } from 'lucide-react'
import { avisosIdentidad, faltaEnClave, limpiarClave } from '@/lib/identidad'

/**
 * La CURP para verificar su identidad antes de la entrevista (D-37, CH-14): se compara con lo que se lee de su
 * INE. El RFC ya no se pide aquí: va con la constancia fiscal, en el ingreso (`TuRfc`). Se guarda en su perfil
 * mientras escribe.
 */
export function TuIdentidad() {
  const perfil = usePerfil()
  const curp = perfil.curp ?? ''
  const avisos = avisosIdentidad(curp, '')
  // Si el campo detiene el botón, el campo dice por qué (M-22): mientras escribe, cuánto lleva; al salir, en rojo.
  const [salio, setSalio] = useState(false)
  const faltaCurp = faltaEnClave('CURP', curp, 18)

  return (
    <Card padding="md" className="flex flex-col gap-4">
      <div>
        <p className="text-base font-semibold text-slate-900 dark:text-slate-100">Tu CURP</p>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Escríbela como viene en tu INE. La revisamos con la foto de tu INE.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Input
          label="CURP"
          value={curp}
          onChange={e => guardarPerfil({ curp: limpiarClave(e.target.value, 18) })}
          onBlur={() => setSalio(true)}
          placeholder="18 letras y números"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={18}
          error={salio ? faltaCurp : undefined}
          hint={curp.length === 18 ? undefined : faltaCurp ?? 'Viene en tu INE, abajo de tu nombre.'}
          className="font-mono uppercase"
        />
        {avisos.curp && <Aviso texto={avisos.curp} />}
      </div>
    </Card>
  )
}

/**
 * Su RFC, que se pide hasta el ingreso junto con la constancia fiscal (CH-14): ahí se valida con el SAT leyendo
 * el QR de la constancia. También se puede adelantar en su perfil. Si no cuadra con su CURP solo se le avisa.
 */
export function TuRfc() {
  const perfil = usePerfil()
  const rfc = perfil.rfc ?? ''
  const avisos = avisosIdentidad(perfil.curp ?? '', rfc)
  const [salio, setSalio] = useState(false)
  const falta = faltaEnClave('RFC', rfc, 13)

  return (
    <div className="flex flex-col gap-2">
      <Input
        label="Tu RFC"
        value={rfc}
        onChange={e => guardarPerfil({ rfc: limpiarClave(e.target.value, 13) })}
        onBlur={() => setSalio(true)}
        placeholder="13 letras y números"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={13}
        error={salio ? falta : undefined}
        hint={rfc.length === 13 ? undefined : falta ?? 'Viene arriba en tu constancia de situación fiscal.'}
        className="font-mono uppercase"
      />
      {avisos.rfc && <Aviso texto={avisos.rfc} />}
    </div>
  )
}

/** Aviso en ámbar, no error: no le impide mandar sus datos. */
function Aviso({ texto }: { texto: string }) {
  return (
    <p role="status" className="flex items-start gap-1.5 text-sm text-amber-700 dark:text-amber-300">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {texto}
    </p>
  )
}

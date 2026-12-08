'use client'

import { useState } from 'react'
import { Button, Input, Select } from '@/components/ds'
import { BANCOS, PARENTESCOS, TALLAS } from '@/data/ingreso'
import { guardarIngreso, type Ingreso } from '@/lib/ingreso'
import { formatoTelefono, soloDigitos } from '@/data/usuario'
import { cn } from '@/lib/utils'

/**
 * Los tres datos que se llenan en el momento: a quién llamamos, dónde depositamos y qué talla
 * usa. Se llenan ahí mismo, sin cambiar de pantalla, porque son dos campos cada uno.
 */
export function DatosDeIngreso({
  que, proceso, ingreso, cerrar,
}: { que: string; proceso: string; ingreso: Ingreso; cerrar: () => void }) {
  const [nombre, setNombre] = useState(ingreso.emergencia?.nombre ?? '')
  const [parentesco, setParentesco] = useState(ingreso.emergencia?.parentesco ?? '')
  const [telefono, setTelefono] = useState(ingreso.emergencia?.telefono ?? '')
  const [banco, setBanco] = useState(ingreso.cuenta?.banco ?? '')
  const [clabe, setClabe] = useState(ingreso.cuenta?.clabe ?? '')

  if (que === 'emergencia') {
    const digitos = soloDigitos(telefono)
    const puede = nombre.trim().length > 2 && parentesco && digitos.length === 10
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Es por si te pasa algo en el trabajo. No le vamos a llamar por otra cosa.
        </p>
        <Input
          label="¿Cómo se llama?"
          size="lg"
          value={nombre}
          onChange={e => setNombre(e.target.value)}
          placeholder="Nombre y apellido"
        />
        <Select
          label="¿Qué es tuyo?"
          options={PARENTESCOS.map(p => ({ value: p, label: p }))}
          value={parentesco}
          onChange={setParentesco}
          placeholder="Elige"
        />
        <Input
          label="Su celular"
          size="lg"
          inputMode="numeric"
          value={formatoTelefono(telefono)}
          onChange={e => setTelefono(soloDigitos(e.target.value).slice(0, 10))}
          placeholder="55 1234 5678"
        />
        <Button
          size="lg"
          fullWidth
          disabled={!puede}
          onClick={() => {
            guardarIngreso(proceso, { emergencia: { nombre: nombre.trim(), parentesco, telefono: digitos } })
            cerrar()
          }}
        >
          Guardar
        </Button>
      </div>
    )
  }

  if (que === 'cuenta') {
    const digitos = soloDigitos(clabe)
    const puede = Boolean(banco) && digitos.length === 18
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          La CLABE son 18 números y viene en tu app del banco o en tu estado de cuenta. Solo la
          usamos para depositarte tu sueldo.
        </p>
        <Select
          label="¿En qué banco?"
          options={BANCOS.map(b => ({ value: b, label: b }))}
          value={banco}
          onChange={setBanco}
          placeholder="Elige tu banco"
        />
        <Input
          label="Tu CLABE"
          size="lg"
          inputMode="numeric"
          value={digitos}
          onChange={e => setClabe(soloDigitos(e.target.value).slice(0, 18))}
          hint={`${digitos.length} de 18 números`}
          placeholder="012345678901234567"
        />
        <Button
          size="lg"
          fullWidth
          disabled={!puede}
          onClick={() => {
            guardarIngreso(proceso, { cuenta: { banco, clabe: digitos } })
            cerrar()
          }}
        >
          Guardar
        </Button>
      </div>
    )
  }

  if (que === 'talla') {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          La que usas normalmente de playera. Si te queda duda, pide una más grande.
        </p>
        <div className="flex flex-wrap gap-2">
          {TALLAS.map(t => (
            <button
              key={t}
              type="button"
              aria-pressed={ingreso.talla === t}
              onClick={() => { guardarIngreso(proceso, { talla: t }); cerrar() }}
              className={cn(
                'min-h-11 min-w-14 cursor-pointer rounded-full border px-4 text-base transition-colors',
                ingreso.talla === t
                  ? 'border-blue-500 bg-blue-500 font-medium text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200',
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return null
}

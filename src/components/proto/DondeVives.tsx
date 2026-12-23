'use client'

import { CheckCircle2, LocateFixed } from 'lucide-react'
import { Button, Input } from '@/components/ds'
import { useUbicacion } from '@/context/UbicacionContext'
import { soloDigitos } from '@/data/usuario'
import { cpValido } from '@/lib/codigoPostal'

/**
 * Dónde vive: código postal y colonia. Con eso se mide la distancia a la sede. Si ya dejó usar su ubicación se le
 * dice claro que puede saltárselo (retro de Jimena, 2026-12-22). Se usa al postularse y en «Mis datos».
 */
export function DondeVives({ cp, colonia, cambiar }: {
  cp: string; colonia: string; cambiar: (c: { cp?: string; colonia?: string }) => void
}) {
  const { permiso, aceptar } = useUbicacion()
  const conPermiso = permiso === 'si'
  return (
    <div className="flex flex-col gap-3">
      {conPermiso && !cp && (
        <p className="flex items-start gap-2 text-base text-slate-700 dark:text-slate-200">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
          Ya aceptaste que usemos tu ubicación: puedes saltarte esta parte. Si vives en otro lado, escribe tu código postal.
        </p>
      )}
      <Input
        label={conPermiso ? 'Código postal (opcional)' : 'Código postal'} placeholder="02000" inputMode="numeric" autoComplete="postal-code"
        value={cp} onChange={e => cambiar({ cp: soloDigitos(e.target.value).slice(0, 5) })}
        error={cp && !cpValido(cp) ? 'Son 5 números.' : undefined}
        size="lg" fullWidth required={!conPermiso}
      />
      <Input
        label="Colonia (opcional)" placeholder="Tu colonia o una referencia"
        value={colonia} onChange={e => cambiar({ colonia: e.target.value })} size="lg" fullWidth
      />
      {!conPermiso && !cp && (
        <Button
          variant="outline" size="lg" fullWidth leftIcon={<LocateFixed aria-hidden="true" />}
          onClick={aceptar}
        >
          Mejor usar mi ubicación
        </Button>
      )}
    </div>
  )
}

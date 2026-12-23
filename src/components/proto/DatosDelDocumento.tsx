'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Alert, Button, Input, Select } from '@/components/ds'
import { errorDato, erroresDe, limpiarDato, type CampoDoc, type ValoresDoc } from '@/lib/datosDocumento'
import { datosDe, guardarDatos, useEntregas } from '@/lib/documentos'
import { bancoDeClabe } from '@/data/ingreso'
import { SUBIDO } from '@/lib/ocr'
import { useDatosDocumento } from '@/lib/useDatosDocumento'

/**
 * Lo que se leyó del documento que acaba de subir. Si salió completo se guarda solo y aquí lo ve (y lo puede
 * corregir); si algo no se pudo leer, le pedimos escribirlo.
 */
export function DatosDelDocumento({ doc, proceso, archivo }: { doc: string; proceso: string; archivo: string }) {
  const entregas = useEntregas()
  const d = useDatosDocumento({
    doc, archivo: SUBIDO.test(archivo) ? archivo : undefined, guardados: datosDe(entregas, proceso, doc), por: 'persona',
    guardar: x => guardarDatos(proceso, doc, x),
  })
  const [editado, setEditado] = useState<ValoresDoc>()
  const [tocados, setTocados] = useState<CampoDoc[]>([])
  if (!d.campos.length || !SUBIDO.test(archivo)) return null

  if (d.estado === 'leyendo') {
    return (
      <p role="status" className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" /> Leyendo tu documento… tarda unos segundos.
      </p>
    )
  }

  if (d.estado === 'guardado' && !editado) {
    return (
      <div className="flex flex-col gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
        <p className="text-sm text-slate-500 dark:text-slate-400">{d.vigentes?.origen === 'ocr' ? 'Esto leímos. ¿Está bien?' : 'Tus datos'}</p>
        <dl className="grid grid-cols-2 gap-3">
          {d.campos.filter(c => d.valores[c.campo]).map(c => (
            <div key={c.campo} className="min-w-0">
              <dt className="text-xs text-slate-500 dark:text-slate-400">{c.etiqueta}</dt>
              <dd className="break-words text-base text-slate-900 dark:text-slate-100">{d.valores[c.campo]}</dd>
            </div>
          ))}
          {doc === 'cuenta' && d.valores.clabe && bancoDeClabe(d.valores.clabe) && (
            <div className="min-w-0">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Banco</dt>
              <dd className="text-base text-slate-900 dark:text-slate-100">{bancoDeClabe(d.valores.clabe)}</dd>
            </div>
          )}
        </dl>
        <Button variant="ghost" size="sm" className="self-start" onClick={() => setEditado(d.valores)}>Corregir</Button>
      </div>
    )
  }

  const valores = editado ?? d.valores
  const errores = erroresDe(doc, valores)
  const poner = (campo: CampoDoc, v: string) => { setEditado({ ...valores, [campo]: v }); setTocados(t => (t.includes(campo) ? t : [...t, campo])) }
  return (
    <div className="flex flex-col gap-3">
      {!d.vigentes && (
        <Alert variant="warning" title={d.estado === 'fallo' ? 'No pudimos leerlo' : 'Nos faltó un dato'}>
          {d.estado === 'fallo' ? 'Escribe tus datos aquí, o quita el archivo y sube otro donde se vea mejor.' : 'Revisa lo que leímos y completa lo que falta.'}
        </Alert>
      )}
      {d.campos.map(c => {
        const v = valores[c.campo] ?? ''
        // Lo que falta no se marca en rojo hasta que lo toca; lo que se leyó mal, sí.
        const error = v || tocados.includes(c.campo) ? errorDato(c, v) : undefined
        const etiqueta = `${c.etiqueta}${c.opcional ? ' (opcional)' : ''}`
        return c.opciones
          ? <Select key={c.campo} label={etiqueta} options={c.opciones.map(o => ({ value: o, label: o }))} value={v} onChange={x => poner(c.campo, x)} placeholder="Elige" />
          : <Input key={c.campo} label={etiqueta} size="lg" inputMode={c.digitos ? 'numeric' : undefined} value={v} error={error} onChange={e => poner(c.campo, limpiarDato(c, e.target.value))} />
      })}
      <Button size="lg" fullWidth disabled={Object.keys(errores).length > 0} onClick={() => { d.aMano(valores); setEditado(undefined) }}>Guardar mis datos</Button>
      {!d.vigentes && d.sePuedeLeer && <Button variant="ghost" size="sm" fullWidth onClick={() => { setEditado(undefined); d.reintentar() }}>Leerlo otra vez</Button>}
    </div>
  )
}

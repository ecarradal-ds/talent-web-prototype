'use client'

// Sincronía del prototipo con su API (`/api/estado`, que guarda en Mongo).
//
// Las pantallas siguen leyendo y escribiendo `localStorage` como siempre; aquí se intercepta:
// - al arrancar se baja de la base lo último de cada clave compartida (antes de pintar la app);
// - cada escritura a una clave compartida se sube a la base;
// - cada pocos segundos se bajan los cambios de otras personas y se avisan con el evento `storage`,
//   el mismo que ya escuchan los stores para enterarse de otra pestaña.
// Las claves que no son compartidas (sesión, tema, filtros) se quedan solo en este navegador.
// Si dos personas cambian la misma clave casi al mismo tiempo no gana la última: cada navegador manda
// su valor y la «base» de la que partió, y el servidor aplica solo lo que cambió (`src/lib/fusion.ts`).
// Lo que no alcanzó a subir antes de cambiar de página (la base ya pesa más de lo que deja `keepalive`, y el
// navegador corta el envío) se guarda aquí en el navegador y se sube al cargar la siguiente: no se pierde. Como no
// se sabe si sí llegó, se rehace sobre lo que hay hoy en la base y, si alguien más cambió lo mismo después, gana lo suyo.
// Este archivo es igual en People y en Chamba.

import { fusionarTexto } from './fusion'

const RUTA = '/api/estado'
const CADA_MS = 2500
/** Clave local (no compartida) con lo que quedó sin confirmar al salir de la página: valor y base de cada clave. */
const SIN_SUBIR = 'sincronia-sin-subir'

type Cambio = { clave: string; valor: string | null; v: number }

let compartida: (clave: string) => boolean = () => false
let setOriginal: Storage['setItem']
let removeOriginal: Storage['removeItem']
let desde = 0
let pendientes = new Map<string, string | null>()
/** Lo que este navegador sabe que hay en el servidor, por clave: la base de su siguiente cambio. */
const bases = new Map<string, string | null>()
/** Claves que van subiendo: lo que baje mientras tanto no las pisa (llega la versión fusionada). */
const enVuelo = new Set<string>()
let temporizador: ReturnType<typeof setTimeout> | undefined
let iniciada: Promise<void> | null = null

const avisar = (clave: string, anterior: string | null, nuevo: string | null) => {
  window.dispatchEvent(new StorageEvent('storage', { key: clave, oldValue: anterior, newValue: nuevo, storageArea: localStorage, url: location.href }))
}

function aplicar(cambios: Cambio[], avisando: boolean) {
  for (const c of cambios) {
    desde = Math.max(desde, c.v)
    if (pendientes.has(c.clave) || enVuelo.has(c.clave)) continue // lo mío todavía no sube: no lo piso
    bases.set(c.clave, c.valor)
    const anterior = localStorage.getItem(c.clave)
    if (anterior === c.valor) continue
    if (c.valor === null) removeOriginal.call(localStorage, c.clave)
    else setOriginal.call(localStorage, c.clave, c.valor)
    if (avisando) avisar(c.clave, anterior, c.valor)
  }
}

async function subir() {
  temporizador = undefined
  if (!pendientes.size) return
  const lote = pendientes
  pendientes = new Map()
  for (const k of lote.keys()) enVuelo.add(k)
  try {
    const cuerpo = JSON.stringify({ cambios: [...lote].map(([clave, valor]) => ({ clave, valor, base: bases.get(clave) ?? null })) })
    const r = await fetch(RUTA, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: cuerpo,
      // `keepalive` deja terminar el envío si se cierra la pestaña, pero el navegador lo rechaza
      // arriba de 64 KB: solo se usa con lotes chicos.
      keepalive: cuerpo.length < 60_000,
    })
    if (!r.ok) throw new Error(String(r.status))
    const { guardados = [] } = (await r.json()) as { guardados?: Cambio[] }
    for (const g of guardados) {
      enVuelo.delete(g.clave)
      if (pendientes.has(g.clave)) {
        // Ya lo volví a cambiar: lo nuevo parte de lo que mandé, no de lo fusionado.
        bases.set(g.clave, lote.get(g.clave) ?? null)
        continue
      }
      bases.set(g.clave, g.valor)
      const anterior = localStorage.getItem(g.clave)
      if (anterior === g.valor) continue
      // El servidor juntó lo mío con lo de otros: me quedo con el resultado.
      if (g.valor === null) removeOriginal.call(localStorage, g.clave)
      else setOriginal.call(localStorage, g.clave, g.valor)
      avisar(g.clave, anterior, g.valor)
    }
  } catch {
    // Sin conexión con la API: se reintenta con lo que haya cambiado después.
    for (const [k, v] of lote) if (!pendientes.has(k)) pendientes.set(k, v)
    programar(3000)
  } finally {
    for (const k of lote.keys()) enVuelo.delete(k)
  }
}

function programar(ms = 300) {
  if (temporizador) return
  temporizador = setTimeout(subir, ms)
}

async function bajar(avisando: boolean) {
  const r = await fetch(`${RUTA}?desde=${desde}`, { cache: 'no-store' })
  if (!r.ok) throw new Error(String(r.status))
  const { cambios } = (await r.json()) as { cambios: Cambio[] }
  aplicar(cambios, avisando)
  return cambios
}

/** Arranca una sola vez. `esCompartida` dice qué claves viven en la base. */
export function iniciarSincronia(esCompartida: (clave: string) => boolean): Promise<void> {
  if (iniciada) return iniciada
  compartida = esCompartida
  setOriginal = Storage.prototype.setItem
  removeOriginal = Storage.prototype.removeItem

  iniciada = (async () => {
    // Lo que se quedó sin subir en la página anterior (valor y la base de la que partió).
    let sinSubir: Record<string, { valor: string | null; base: string | null }> = {}
    try { sinSubir = JSON.parse(localStorage.getItem(SIN_SUBIR) ?? '{}') } catch { /* nada guardado */ }
    removeOriginal.call(localStorage, SIN_SUBIR)

    // Lo que este navegador tenga de antes en claves compartidas no cuenta: manda la base.
    const locales = Object.keys(localStorage).filter(k => compartida(k) && !(k in sinSubir))
    try {
      const enBase = new Set((await bajar(false)).map(c => c.clave))
      locales.filter(k => !enBase.has(k)).forEach(k => removeOriginal.call(localStorage, k))
      // Se rehace lo que no subió sobre lo que hay hoy: quizá sí llegó y alguien lo cambió después, y eso no se pisa
      // (por eso en la fusión «lo mío» es lo del servidor y lo recuperado es «lo suyo»).
      for (const [clave, { valor, base }] of Object.entries(sinSubir)) {
        if (!compartida(clave)) continue
        const hoy = localStorage.getItem(clave)
        const nuevo = valor === null || hoy === null ? valor : fusionarTexto(base, hoy, valor)
        if (nuevo === hoy) continue
        bases.set(clave, hoy)
        pendientes.set(clave, nuevo)
        if (nuevo === null) removeOriginal.call(localStorage, clave)
        else setOriginal.call(localStorage, clave, nuevo)
      }
    } catch {
      console.warn('[sincronía] No hay conexión con la API: el prototipo trabaja solo en este navegador.')
    }

    Storage.prototype.setItem = function (clave: string, valor: string) {
      setOriginal.call(this, clave, valor)
      if (this === localStorage && compartida(clave)) { pendientes.set(clave, String(valor)); programar() }
    }
    Storage.prototype.removeItem = function (clave: string) {
      removeOriginal.call(this, clave)
      if (this === localStorage && compartida(clave)) { pendientes.set(clave, null); programar() }
    }

    const ciclo = () => { bajar(true).catch(() => { /* se reintenta en la siguiente vuelta */ }) }
    setInterval(ciclo, CADA_MS)
    window.addEventListener('focus', ciclo)
    window.addEventListener('pagehide', () => {
      // Lo que va subiendo o falta subir se guarda por si el navegador corta el envío al cambiar de página.
      const claves = new Set([...pendientes.keys(), ...enVuelo])
      if (!claves.size) return
      const sinSubir = Object.fromEntries([...claves].map(k => [k, { valor: localStorage.getItem(k), base: bases.get(k) ?? null }]))
      try { setOriginal.call(localStorage, SIN_SUBIR, JSON.stringify(sinSubir)) } catch { /* sin espacio: se intenta subir de todos modos */ }
      if (pendientes.size) void subir()
    })
    if (pendientes.size) programar()
  })()
  return iniciada
}

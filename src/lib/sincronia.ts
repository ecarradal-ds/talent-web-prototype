'use client'

// Sincronía del prototipo con su API (`/api/estado`, que guarda en Mongo).
//
// Las pantallas siguen leyendo y escribiendo `localStorage` como siempre; aquí se intercepta:
// - al arrancar se baja de la base lo último de cada clave compartida (antes de pintar la app);
// - cada escritura a una clave compartida se sube a la base;
// - cada pocos segundos se bajan los cambios de otras personas y se avisan con el evento `storage`,
//   el mismo que ya escuchan los stores para enterarse de otra pestaña.
// Las claves que no son compartidas (sesión, tema, filtros) se quedan solo en este navegador.
// Si dos personas cambian la misma clave casi al mismo tiempo, gana la última (es un prototipo).

const RUTA = '/api/estado'
const CADA_MS = 2500

type Cambio = { clave: string; valor: string | null; v: number }

let compartida: (clave: string) => boolean = () => false
let setOriginal: Storage['setItem']
let removeOriginal: Storage['removeItem']
let desde = 0
let pendientes = new Map<string, string | null>()
let temporizador: ReturnType<typeof setTimeout> | undefined
let iniciada: Promise<void> | null = null

const avisar = (clave: string, anterior: string | null, nuevo: string | null) => {
  window.dispatchEvent(new StorageEvent('storage', { key: clave, oldValue: anterior, newValue: nuevo, storageArea: localStorage, url: location.href }))
}

function aplicar(cambios: Cambio[], avisando: boolean) {
  for (const c of cambios) {
    desde = Math.max(desde, c.v)
    if (pendientes.has(c.clave)) continue // lo mío todavía no sube: no lo piso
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
  try {
    const r = await fetch(RUTA, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cambios: [...lote].map(([clave, valor]) => ({ clave, valor })) }),
      keepalive: true,
    })
    if (!r.ok) throw new Error(String(r.status))
  } catch {
    // Sin conexión con la API: se reintenta con lo que haya cambiado después.
    for (const [k, v] of lote) if (!pendientes.has(k)) pendientes.set(k, v)
    programar(3000)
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
    // Lo que este navegador tenga de antes en claves compartidas no cuenta: manda la base.
    const locales = Object.keys(localStorage).filter(k => compartida(k))
    try {
      const enBase = new Set((await bajar(false)).map(c => c.clave))
      locales.filter(k => !enBase.has(k)).forEach(k => removeOriginal.call(localStorage, k))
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
    window.addEventListener('pagehide', () => { if (pendientes.size) void subir() })
  })()
  return iniciada
}

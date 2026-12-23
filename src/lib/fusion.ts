// Fusión de tres vías para el estado compartido del prototipo (la usa el servidor al guardar).
//
// Cada navegador manda, por clave, su valor nuevo y la «base»: el valor del servidor del que partió.
// El servidor aplica solo lo que ese navegador cambió (base → mío) sobre lo que hay hoy en la base
// (lo de los demás). Así dos personas que agregan o mueven cosas distintas al mismo tiempo no se
// pisan: antes ganaba el último y borraba lo del otro.
//
// Reglas:
// - Objetos: se fusiona campo por campo.
// - Objetos con `propuesta` (la entrevista): si son propuestas distintas, gana completa la más reciente.
// - Listas de objetos con `id` (o de pares `[clave, valor]`): se fusionan por id (agregar, editar y quitar los míos; lo de los
//   demás se queda). El orden es el de la base actual, con los nuevos al final.
// - Listas de valores simples: como conjunto (agrega y quita los míos).
// - Lo demás (texto, número, listas sin id): si yo no lo cambié se queda lo del servidor; si lo
//   cambié, gana lo mío.
// Este archivo es igual en People y en Chamba.

type J = unknown

const esObjeto = (x: J): x is Record<string, J> => typeof x === 'object' && x !== null && !Array.isArray(x)
const igual = (a: J, b: J) => a === b || JSON.stringify(a) === JSON.stringify(b)
// Un elemento con id: objeto con `id`, o par `[clave, valor]` (así se guardan los Map, p. ej. vacantes abiertas).
const idDe = (x: J) => (esObjeto(x) && (typeof x.id === 'string' || typeof x.id === 'number')
  ? String(x.id)
  : Array.isArray(x) && x.length === 2 && typeof x[0] === 'string' ? `par:${x[0]}` : undefined)
const conIds = (xs: J[]) => xs.length > 0 && xs.every(x => idDe(x) !== undefined)
const simples = (xs: J[]) => xs.every(x => x === null || typeof x !== 'object')

export function fusionar(base: J, mio: J, suyo: J): J {
  if (igual(mio, base)) return suyo // no cambié nada aquí
  if (igual(suyo, base) || suyo === undefined) return mio // nadie más lo cambió

  if (esObjeto(mio) && esObjeto(suyo)) {
    // Dos propuestas distintas (RH movió la entrevista) no se mezclan: la respuesta a la anterior no vale para la nueva.
    if (typeof mio.propuesta === 'number' && typeof suyo.propuesta === 'number' && mio.propuesta !== suyo.propuesta) {
      return mio.propuesta > suyo.propuesta ? mio : suyo
    }
    const b = esObjeto(base) ? base : {}
    const r: Record<string, J> = { ...suyo }
    for (const k of new Set([...Object.keys(b), ...Object.keys(mio)])) {
      if (!(k in mio)) { if (k in b && igual(suyo[k], b[k])) delete r[k]; continue } // lo quité yo
      const f = fusionar(b[k], mio[k], suyo[k])
      if (f === undefined) delete r[k]
      else r[k] = f
    }
    return r
  }

  if (Array.isArray(mio) && Array.isArray(suyo)) {
    const b = Array.isArray(base) ? base : []
    if ((conIds(mio) || mio.length === 0) && (conIds(suyo) || suyo.length === 0) && (conIds(b) || b.length === 0) && (mio.length || suyo.length || b.length)) {
      const enBase = new Map(b.map(x => [idDe(x)!, x]))
      const mios = new Map(mio.map(x => [idDe(x)!, x]))
      const r: J[] = []
      const vistos = new Set<string>()
      for (const x of suyo) {
        const id = idDe(x)!
        vistos.add(id)
        if (!mios.has(id)) {
          if (enBase.has(id) && igual(enBase.get(id), x)) continue // lo quité yo y nadie más lo tocó
          r.push(x)
          continue
        }
        const m = mios.get(id)
        r.push(esObjeto(m) && esObjeto(x) ? fusionar(enBase.get(id), m, x) : igual(m, enBase.get(id)) ? x : m)
      }
      for (const x of mio) {
        const id = idDe(x)!
        if (!vistos.has(id) && !enBase.has(id)) r.push(x) // nuevo mío (si estaba en la base y ya no está, otro lo quitó)
      }
      return r
    }
    if (simples(mio) && simples(suyo) && simples(b)) {
      const quitados = b.filter(x => !mio.some(y => y === x))
      const agregados = mio.filter(x => !b.some(y => y === x))
      const r = suyo.filter(x => !quitados.some(y => y === x))
      for (const x of agregados) if (!r.some(y => y === x)) r.push(x)
      return r
    }
  }

  return mio
}

/** Lo mismo sobre el texto de `localStorage` (JSON). Si algo no es JSON, gana lo mío. */
export function fusionarTexto(base: string | null | undefined, mio: string | null, suyo: string | null | undefined): string | null {
  if (mio === null) return null
  if (base === undefined || base === null) {
    // Sin base: lo mío es nuevo para mí. Si ya hay algo, se juntan (sin quitar nada de los demás).
    if (suyo === undefined || suyo === null) return mio
    base = null
  }
  if (suyo === undefined || suyo === null) return mio
  try {
    const m = JSON.parse(mio) as J
    const s = JSON.parse(suyo) as J
    const b = base === null ? vacioComo(m) : (JSON.parse(base) as J)
    return JSON.stringify(fusionar(b, m, s))
  } catch {
    return mio
  }
}

const vacioComo = (x: J): J => (Array.isArray(x) ? [] : esObjeto(x) ? {} : null)

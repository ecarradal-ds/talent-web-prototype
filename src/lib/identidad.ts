import type { ProcesoPuente } from './puente'

// La verificación de identidad antes de la entrevista (D-37, CH-14): la persona escribe su CURP y sube su INE (se lee
// con OCR). El RFC ya no va aquí: se pide en el ingreso con la constancia fiscal, que se valida con el SAT por su QR
// (así no se consulta al SAT por cada postulante). Aquí se revisa que estén bien escritos y que el RFC salga de la CURP.
// Si algo no cuadra solo se le avisa que puede tener un error, sin decirle qué (para no enseñar a inventar datos), y
// puede seguir: RH ve la alerta y el motivo en People.

/** 4 letras, fecha (aammdd), sexo, estado, 3 consonantes, homoclave y dígito. */
export const curpValida = (curp: string) => /^[A-Z][AEIOUX][A-Z]{2}\d{6}[HMX][A-Z]{2}[B-DF-HJ-NP-TV-Z]{3}[A-Z\d]\d$/.test(curp)

/** RFC de persona física: 4 letras, fecha (aammdd) y homoclave de 3. */
export const rfcValido = (rfc: string) => /^[A-ZÑ&]{4}\d{6}[A-Z\d]{3}$/.test(rfc)

/** El RFC sale de la CURP: los 10 primeros caracteres (letras y fecha de nacimiento) son iguales. */
export const rfcDeEstaCurp = (rfc: string, curp: string) => rfc.slice(0, 10) === curp.slice(0, 10)

/** Lo que escribe, en mayúsculas y sin espacios. */
export const limpiarClave = (texto: string, largo: number) => texto.toUpperCase().replace(/[^A-ZÑ&\d]/g, '').slice(0, largo)

/** El aviso que le damos si algo no cuadra (sin decir qué); vacío si todo está bien. No le impide seguir. */
export function avisosIdentidad(curp: string, rfc: string): { curp?: string; rfc?: string } {
  const a: { curp?: string; rfc?: string } = {}
  if (curp.length === 18 && !curpValida(curp)) a.curp = 'Puede que tu CURP tenga un error. Revísala con tu INE; si está bien, puedes seguir.'
  if (rfc.length === 13 && (!rfcValido(rfc) || (curp.length === 18 && !rfcDeEstaCurp(rfc, curp)))) a.rfc = 'Puede que tu RFC tenga un error. Revísalo; si está bien, puedes seguir.'
  return a
}

/** Ya escribió la CURP completa (18). Que cuadre no la detiene: si no cuadra, la revisa RH. */
export const curpCompleta = (curp?: string) => (curp ?? '').length === 18
/** Ya escribió el RFC completo (13). Se pide en el ingreso, con la constancia fiscal. */
export const rfcCompleto = (rfc?: string) => (rfc ?? '').length === 13

/**
 * K-05: la identidad que coincide pasa sola. Si ya mandó su CURP y su INE, la CURP está bien escrita y no hay
 * alerta (RH no le pidió corregir ni la marcó para revisar), no espera a nadie: queda verificada y lo siguiente
 * es su entrevista. En People eso mueve la etapa solo. Si hay alerta, RH la revisa a mano.
 */
export const identidadPasaSola = (o: { enviado: boolean; curp?: string; alerta: boolean }) =>
  o.enviado && !o.alerta && curpValida(o.curp ?? '')

/**
 * Qué le falta a una CURP (18) o a un RFC (13) a medio escribir, dicho en el campo (M-22). Vacío o
 * completo: nada. Si está completo pero no cuadra, el aviso es el de `avisosIdentidad` (no la detiene).
 */
export function faltaEnClave(nombre: 'CURP' | 'RFC', valor: string, largo: number): string | undefined {
  if (!valor || valor.length >= largo) return undefined
  const faltan = largo - valor.length
  return `Tu ${nombre} lleva ${largo} letras y números; te ${faltan === 1 ? 'falta 1' : `faltan ${faltan}`}.`
}

/**
 * En qué va su verificación de identidad, visto desde Chamba:
 * - `corregir`: RH le pidió corregir su CURP o su INE.
 * - `verificada`: la aprobó RH en People o pasó sola (K-05). Lo siguiente es su entrevista.
 * - `revisando`: ya la mandó y hay alerta: RH la revisa a mano.
 * - `pendiente`: todavía no la manda.
 */
export type EstadoIdentidad = 'pendiente' | 'revisando' | 'verificada' | 'corregir'

export function estadoIdentidad(o: { web?: ProcesoPuente; enviado: boolean; curp?: string }): EstadoIdentidad {
  if (o.web?.docs?.ine === 'revisar') return 'corregir'
  if (o.web?.identidadValidada || o.web?.docs?.ine === 'validado') return 'verificada'
  if (identidadPasaSola({ enviado: o.enviado, curp: o.curp, alerta: Boolean(o.web?.identidadEnRevision) })) return 'verificada'
  return o.enviado ? 'revisando' : 'pendiente'
}

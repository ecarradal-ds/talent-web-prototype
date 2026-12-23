'use client'

import { useSyncExternalStore } from 'react'

import { telefonoActual } from './perfil'


/**
 * Lo que la persona va dejando listo antes de entrar. Hoy esto se captura a mano el día del
 * alta, con ella parada enfrente; aquí lo deja desde su teléfono, cuando puede.
 *
 * Es por proceso: el contrato y la cuenta son de esa contratación, no de la persona.
 */
export interface Emergencia { nombre: string; parentesco: string; telefono: string }
export interface Cuenta { banco: string; clabe: string; /** A nombre de quién está, si el estado de cuenta lo dice. */ titular?: string }
/** Quién recibe su seguro de vida y lo pendiente de pago. Puede ser distinto del contacto de emergencia. */
export interface Beneficiario { nombre: string; parentesco: string }
/** Lo que ningún documento dice de la persona: lo cuenta ella. */
export interface Personales { estadoCivil: string; escolaridad: string; carrera?: string }
/** Domicilio en el formato estándar de México (el mismo del expediente en People). */
export interface Domicilio {
  calle: string; numExterior: string; numInterior?: string; colonia: string; cp: string; municipio: string; estado: string; pais: string
}

export interface Ingreso {
  emergencia?: Emergencia
  beneficiario?: Beneficiario
  personales?: Personales
  domicilio?: Domicilio
  cuenta?: Cuenta
  /** Talla de uniforme (playera). Se pide a todos, aunque el puesto no dé uniforme: sirve para eventos (M-26). */
  talla?: string
  /** Talla de calzado (mexicana). Se pide a todos, aunque el puesto no dé botas (M-26). */
  calzado?: string
  /** Los videos que ya vio, por id. */
  vistos: string[]
}

/**
 * El contrato y lo que lleva leído son de esa contratación, pero a quién llamamos, dónde se
 * deposita y qué talla usa son de la persona: los mismos en cualquier proceso. Por eso se
 * pueden adelantar desde el perfil, contra esta clave, y el día que quede ya están puestos.
 */
export const PERSONA = () => `perfil:${telefonoActual()}`

const CLAVE = 'chamba-ingreso'
const VACIO: Record<string, Ingreso> = {}
const SIN_NADA: Ingreso = { vistos: [] }
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }

// Lo que deja listo en una pestaña lo ve el tablero abierto en otra.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key === CLAVE) oyentes.forEach(f => f())
  })
}

let cache: { crudo: string | null; valor: Record<string, Ingreso> } = { crudo: null, valor: VACIO }

function leer(): Record<string, Ingreso> {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor = VACIO
    if (crudo) {
      try {
        const m = JSON.parse(crudo) as Record<string, Ingreso>
        if (m && typeof m === 'object') valor = m
      } catch { valor = VACIO }
    }
    cache = { crudo, valor }
  }
  return cache.valor
}

/** `persona`: el perfil de quién se toma lo adelantado (`perfil:<tel>`). Por omisión, quien usa este teléfono. */
export const datosIngreso = (m: Record<string, Ingreso>, proceso: string, persona = PERSONA()): Ingreso => {
  const i = m[proceso]
  const suyo = proceso.startsWith('perfil') ? undefined : m[persona]
  if (!i && !suyo) return SIN_NADA
  return {
    // Lo que adelantó en su perfil vale, y lo que puso en este proceso manda sobre eso.
    emergencia: i?.emergencia ?? suyo?.emergencia,
    beneficiario: i?.beneficiario ?? suyo?.beneficiario,
    personales: i?.personales ?? suyo?.personales,
    domicilio: i?.domicilio ?? suyo?.domicilio,
    cuenta: i?.cuenta ?? suyo?.cuenta,
    talla: i?.talla ?? suyo?.talla,
    calzado: i?.calzado ?? suyo?.calzado,
    vistos: i?.vistos ?? [],
  }
}

export function guardarIngreso(proceso: string, cambios: Partial<Ingreso>) {
  const m = leer()
  const nuevo = { ...m, [proceso]: { ...datosIngreso(m, proceso), ...cambios } }
  try { localStorage.setItem(CLAVE, JSON.stringify(nuevo)) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

export const useIngresos = () => useSyncExternalStore(suscribir, leer, () => VACIO)

/** Una cosa de la lista: qué es, si ya está, y dónde se resuelve. */
export interface Pendiente { id: string; titulo: string; detalle: string; listo: boolean }

/**
 * Lo que falta para su primer día. Los documentos vienen de fuera porque viven en otro lado
 * —los base, en su perfil—, así que quien llama dice cuántos lleva.
 */
export function queFaltaParaEntrar(
  i: Ingreso,
  documentos: { listos: number; total: number },
  /**
   * Lo que vive en su perfil: la selfie y el correo validado. Sin el dato (el tablero de prueba) no se
   * muestran: la selfie no cuenta en los documentos y no sale el renglón del correo.
   */
  persona?: { selfie: boolean; correo: boolean },
  /** Lo que ya se leyó de sus documentos: solo falta que lo confirme. */
  leido?: { domicilio: boolean; cuenta: boolean },
): Pendiente[] {
  // Documentos y selfie van en un solo renglón (M-25): los dos se suben en la misma pantalla.
  const conSelfie = persona !== undefined
  const docsListos = documentos.listos + (persona?.selfie ? 1 : 0)
  const docsTotal = documentos.total + (conSelfie ? 1 : 0)
  const lista: Pendiente[] = [
    {
      id: 'documentos',
      titulo: conSelfie ? 'Tus documentos y selfie' : 'Documentos para tu ingreso',
      detalle: `${docsListos} de ${docsTotal} listos`,
      listo: docsTotal > 0 && docsListos === docsTotal,
    },
    // Obligatorio para el alta (M-13): al postularse ya no se pide, con el WhatsApp basta.
    ...(persona === undefined ? [] : [{
      id: 'correo',
      titulo: 'Tu correo',
      detalle: persona.correo ? 'Validado' : 'Para mandarte tu contrato y tus recibos',
      listo: persona.correo,
    }]),
    // Lo que ningún documento trae (estado civil y escolaridad): lo cuenta la persona.
    {
      id: 'personales',
      titulo: 'Sobre ti',
      detalle: i.personales ? `${i.personales.estadoCivil} · ${i.personales.escolaridad}` : 'Tu estado civil y tu escolaridad',
      listo: Boolean(i.personales),
    },
    {
      id: 'domicilio',
      titulo: 'Tu domicilio',
      detalle: i.domicilio ? textoDomicilioCorto(i.domicilio) : leido?.domicilio ? 'Ya lo leímos: confírmalo' : 'Sube tu comprobante y confirma tus datos',
      listo: Boolean(i.domicilio),
    },
    // Emergencia y beneficiario en una sola pantalla: casi siempre es la misma persona.
    {
      id: 'emergencia',
      titulo: 'Contacto de emergencia y beneficiario',
      detalle: i.emergencia
        ? `${i.emergencia.nombre} · ${i.emergencia.parentesco}${i.beneficiario && i.beneficiario.nombre !== i.emergencia.nombre ? ` · Beneficiario: ${i.beneficiario.nombre}` : ''}`
        : 'A quién llamamos y quién es tu beneficiario',
      listo: Boolean(i.emergencia && i.beneficiario),
    },
    {
      id: 'cuenta',
      titulo: 'Dónde te depositamos',
      detalle: i.cuenta ? `${i.cuenta.banco} · ${i.cuenta.clabe.slice(-4).padStart(8, '•')}` : leido?.cuenta ? 'Ya la leímos: confírmala' : 'Tu banco y tu CLABE',
      listo: Boolean(i.cuenta),
    },
    // Las dos tallas, siempre y a todos, aunque el puesto no dé uniforme ni botas (M-26).
    {
      id: 'talla',
      titulo: 'Talla de uniforme y calzado',
      detalle: i.talla && i.calzado ? `Uniforme ${i.talla} · Calzado ${i.calzado}` : 'Para tu uniforme y tus botas',
      listo: Boolean(i.talla && i.calzado),
    },
    /*{
      id: 'induccion',
      titulo: 'Tu inducción',
      detalle: `${i.vistos.length} de ${videos.length} videos`,
      listo: i.vistos.length === videos.length,
    },*/
  ]
  // La INE ya se pidió al verificar su identidad: aquí van la constancia fiscal, CURP, acta, comprobante, NSS, cuenta y los extras del puesto.
  return docsTotal === 0 ? lista.filter(p => p.id !== 'documentos') : lista
}

export const cuantoFalta = (lista: Pendiente[]) => lista.filter(p => !p.listo).length

/** Como se lo decimos: «Te falta 1 cosa para tu primer día». */
export const comoVaElIngreso = (faltan: number) =>
  faltan === 0
    ? 'Ya está todo listo para tu primer día'
    : `Te falta${faltan === 1 ? '' : 'n'} ${faltan} ${faltan === 1 ? 'cosa' : 'cosas'} para tu primer día`

/** «Calle Morelos 12, Centro»: lo que cabe en un renglón. */
export const textoDomicilioCorto = (d: Domicilio) =>
  `${d.calle} ${d.numExterior}${d.numInterior ? ` int. ${d.numInterior}` : ''}, ${d.colonia}`


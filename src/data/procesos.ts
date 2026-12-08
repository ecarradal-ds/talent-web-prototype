// Cómo se le cuenta a la persona su proceso: qué pasó, cuándo, y si no se dio, por qué.
// Vive aparte del catálogo de RH: son fechas y textos para el candidato.

import { horarios, sedes } from './catalogos'
import { etapasSeleccion, puestos, type Candidato, type EtapaSeleccion } from './personas'

/**
 * El recorrido del candidato no termina donde termina la selección de RH: después de quedar,
 * firma su contrato en la sede y entra a trabajar. Esas dos no están en el catálogo de RH,
 * que lleva la contratación por su lado, así que viven aquí.
 */
export type Paso = EtapaSeleccion | 'firma' | 'contratado'

export const pasosChamba: { id: Paso; nombre: string }[] = [
  ...etapasSeleccion,
  { id: 'firma', nombre: 'Firma de contrato' },
  { id: 'contratado', nombre: 'Contratado' },
]

/** Un proceso visto desde Chamba: como el candidato de RH, pero puede ir más adelante. */
export interface Proceso extends Omit<Candidato, 'etapa'> {
  etapa: Paso
}

/** Días que pasan, más o menos, entre que se postula y cada etapa. */
const diasPorEtapa: Record<Paso, number> = {
  'nuevo': 0,
  'contactado': 2,
  'entrevista': 5,
  'pruebas': 8,
  'oferta': 12,
  'a-alta': 15,
  'firma': 18,
  'contratado': 20,
}

/** Lo que la persona debería entender de cada etapa cuando ya pasó. */
const queFue: Record<Paso, string> = {
  'nuevo': 'Mandaste tu solicitud',
  'contactado': 'Te escribimos por WhatsApp',
  'entrevista': 'Tuviste tu entrevista',
  'pruebas': 'Hiciste la prueba psicométrica y de habilidades',
  'oferta': 'Te hicimos la oferta',
  'a-alta': 'Quedaste: empezó tu contratación',
  'firma': 'Firmaste tu contrato',
  'contratado': 'Entraste a trabajar',
}

/** Y lo que falta, para las que todavía no llegan. */
const queFalta: Record<Paso, string> = {
  'nuevo': 'Recibimos tu solicitud',
  'contactado': 'Te escribimos por WhatsApp',
  'entrevista': 'Tu entrevista',
  'pruebas': 'Prueba psicométrica y de habilidades',
  'oferta': 'Tu oferta',
  'a-alta': 'Tu contratación',
  'firma': 'Firmar tu contrato en la sede',
  'contratado': 'Tu primer día',
}

/** Suma días a una fecha aaaa-mm-dd sin que el huso horario la mueva. */
function suma(iso: string, dias: number) {
  const [a, m, d] = iso.split('-').map(Number)
  const t = new Date(Date.UTC(a, m - 1, d + dias))
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`
}

export interface PasoDelProceso {
  etapa: Paso
  texto: string
  /** Sin fecha, todavía no pasa. */
  fecha?: string
  cumplido: boolean
}

/** El proceso completo, etapa por etapa, con la fecha de las que ya pasaron. */
export function pasosDe(c: Proceso): PasoDelProceso[] {
  const actual = pasosChamba.findIndex(e => e.id === c.etapa)
  return pasosChamba.map((e, i) => {
    const cumplido = i <= actual
    return {
      etapa: e.id,
      texto: cumplido ? queFue[e.id] : queFalta[e.id],
      fecha: cumplido ? suma(c.fecha, diasPorEtapa[e.id]) : undefined,
      cumplido,
    }
  })
}

export interface Rechazo {
  fecha: string
  /** Lo que se le dice. Cálido y corto; nunca el porqué interno. */
  mensaje: string
  /** Por qué se cerró de verdad. Es nota de RH y **no se le enseña**. */
  motivoInterno?: string
  /** Qué puede hacer ahora: que no se quede sin salida. */
  sugerencia: string
  /** Quién cerró el proceso: cambia si la fecha se cuenta como aviso nuestro o suyo. */
  quien?: 'nosotros' | 'tu'
}

/** Procesos que no se dieron, por id de candidato. */
const rechazos: Record<string, Rechazo> = {
  c13: {
    fecha: '2026-10-24',
    mensaje: 'Esta vez no se dio. Gracias por el tiempo que nos diste: de verdad lo valoramos.',
    motivoInterno: 'No cumple los dos años supervisando personal que pide el puesto.',
    sugerencia: 'Tu perfil se queda con nosotros. Puedes postularte a otra vacante cuando quieras.',
  },
}

export const rechazoDe = (c: Proceso): Rechazo | undefined => rechazos[c.id]

/** Lo que se le ofrece a la persona, armado con lo que el puesto ya trae en el catálogo. */
export interface Oferta {
  puesto: string
  /** Sede y municipio, como se le dice a la gente. */
  lugar: string
  sueldo: number
  horario: string
  /** Lo que se le entrega al entrar. */
  activos: string[]
  /** Cuándo empezaría y hasta cuándo puede contestar. */
  inicio: string
  limite: string
}

export function ofertaDe(c: Proceso): Oferta | null {
  const puesto = puestos.find(p => p.id === c.puesto)
  if (!puesto) return null
  const sede = sedes.find(s => s.id === puesto.sede)
  const h = horarios.find(x => x.id === puesto.horario)

  return {
    puesto: puesto.nombre,
    lugar: sede ? `${sede.nombre} · ${sede.municipio}, ${sede.estado}` : '—',
    sueldo: puesto.sueldoBase,
    horario: h ? `${h.dias} · ${h.entrada} a ${h.salida}` : '—',
    activos: puesto.activos,
    inicio: suma(c.fecha, 21),
    limite: suma(c.fecha, diasPorEtapa['oferta'] + 3),
  }
}

/** Dónde y cuándo firma su contrato. Es presencial: no se firma desde el teléfono. */
export interface Firma {
  fecha: string
  hora: string
  sede: string
  direccion: string
}

export function firmaDe(c: Proceso): Firma | null {
  const puesto = puestos.find(p => p.id === c.puesto)
  const sede = sedes.find(s => s.id === puesto?.sede)
  if (!sede) return null

  return {
    fecha: suma(c.fecha, diasPorEtapa['firma']),
    hora: '10:00',
    sede: sede.nombre,
    direccion: `${sede.municipio}, ${sede.estado}`,
  }
}

/** Cuándo entra a trabajar, para cuando ya quedó contratado. */
export const ingresoDe = (c: Proceso) => suma(c.fecha, diasPorEtapa['contratado'])

/**
 * Cómo es el proceso, para quien todavía no se postula: los pasos que vienen después de
 * mandar su solicitud, dichos igual que en Mis procesos para que nada le suene nuevo.
 */
export const comoEsElProceso = (): string[] =>
  pasosChamba.filter(p => p.id !== 'nuevo').map(p => queFalta[p.id])

/** La hora a la que se cita cada cosa. Lo que no se cita, no lleva hora. */
const horaDe: Partial<Record<Paso, string>> = {
  'entrevista': '16:00',
  'pruebas': '10:00',
  'firma': '10:00',
}

export interface ProximoPaso {
  /** Qué le toca, en una línea: «Entrevista hoy a las 16:00». */
  texto: string
  /** Es hoy o mañana: vale la pena que resalte. */
  pronto: boolean
}

const hoyISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** «hoy», «mañana» o la fecha, que es como lo diría cualquiera. */
function cuando(iso: string) {
  const hoy = hoyISO()
  if (iso === hoy) return 'hoy'
  if (iso === suma(hoy, 1)) return 'mañana'
  return `el ${iso.split('-').reverse().join('/')}`
}

/**
 * Qué le toca ahora a la persona. Es lo que necesita saber de un vistazo: no la etapa, que
 * es lenguaje del proceso, sino lo que va a pasar y cuándo.
 */
export function proximoPaso(c: Proceso): ProximoPaso {
  const i = pasosChamba.findIndex(e => e.id === c.etapa)
  const siguiente = pasosChamba[i + 1]?.id

  // Lo que ya es el final del camino no tiene siguiente paso: tiene un día.
  if (c.etapa === 'contratado') {
    const dia = suma(c.fecha, diasPorEtapa['contratado'])
    return { texto: `Tu primer día es ${cuando(dia)}`, pronto: cuando(dia) !== `el ${dia.split('-').reverse().join('/')}` }
  }

  // Dos etapas le piden algo a ella, no a nosotros.
  if (c.etapa === 'oferta') {
    const limite = suma(c.fecha, diasPorEtapa['oferta'] + 3)
    const momento = cuando(limite)
    return {
      texto: limite < hoyISO()
        ? 'Contesta tu oferta, ya se pasó la fecha'
        : momento.startsWith('el ')
          ? `Contesta tu oferta antes d${momento}`
          : `Contesta tu oferta ${momento}`,
      pronto: true,
    }
  }
  if (c.etapa === 'a-alta') {
    // Ya no son solo los documentos: es todo lo que lleva al primer día.
    return { texto: 'Deja listo lo de tu primer día', pronto: true }
  }

  if (!siguiente) return { texto: 'Te avisamos por WhatsApp', pronto: false }

  const dia = suma(c.fecha, diasPorEtapa[siguiente])
  const hora = horaDe[siguiente]
  const comoSeLlama: Partial<Record<Paso, string>> = {
    'contactado': 'Te escribimos por WhatsApp',
    'entrevista': 'Entrevista',
    'pruebas': 'Tu prueba',
    'oferta': 'Te damos respuesta',
    'firma': 'Firmas tu contrato',
  }
  const nombre = comoSeLlama[siguiente] ?? pasosChamba[i + 1].nombre
  const momento = cuando(dia)

  // Si la fecha ya se pasó, no se la inventamos: se le dice que le avisamos.
  if (dia < hoyISO()) {
    return { texto: `${nombre}: te confirmamos el día por WhatsApp`, pronto: false }
  }

  return {
    texto: hora ? `${nombre} ${momento} a las ${hora}` : `${nombre} ${momento}`,
    pronto: momento === 'hoy' || momento === 'mañana',
  }
}

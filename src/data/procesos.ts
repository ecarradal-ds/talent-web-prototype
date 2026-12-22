// Cómo se le cuenta a la persona su proceso: qué pasó, cuándo, y si no se dio, por qué.
// Vive aparte del catálogo de RH: son fechas y textos para el candidato.

import { horarioDicho, horarios, sedes } from './catalogos'
import { etapasSeleccion, puestos, type Candidato, type EtapaSeleccion } from './personas'
import { alDia } from '@/lib/fechasDemo'

/**
 * El recorrido del candidato no termina donde termina la selección de RH: después de quedar,
 * firma su contrato en la sede y entra a trabajar. Esas dos no están en el catálogo de RH,
 * que lleva la contratación por su lado, así que viven aquí.
 */
export type Paso = EtapaSeleccion | 'firma' | 'contratado'

/**
 * Los mismos pasos que ve RH en su tablero de Contratación (Nuevos, Llamada, Documentos, Entrevista y
 * pruebas, Oferta, Ingreso, Contratados): lo que RH mueve en la web es lo que se ve aquí.
 */
export const pasosChamba: { id: Paso; nombre: string }[] = [
  { id: 'nuevo', nombre: 'Nuevo' },
  { id: 'contactado', nombre: 'Llamada' },
  { id: 'documentos', nombre: 'Documentos' },
  { id: 'entrevista', nombre: 'Entrevista y pruebas' },
  { id: 'oferta', nombre: 'Oferta' },
  { id: 'a-alta', nombre: 'Ingreso' },
  { id: 'contratado', nombre: 'Contratado' },
]

/** Las etapas viejas (pruebas, firma) caen en el paso de RH que las incluye. */
export const pasoVisible = (etapa: Paso): Paso => (etapa === 'pruebas' ? 'entrevista' : etapa === 'firma' ? 'a-alta' : etapa)
void etapasSeleccion

/** Un proceso visto desde Chamba: como el candidato de RH, pero puede ir más adelante. */
export interface Proceso extends Omit<Candidato, 'etapa'> {
  etapa: Paso
}

/** Días que pasan, más o menos, entre que se postula y cada etapa. */
const diasPorEtapa: Record<Paso, number> = {
  'nuevo': 0,
  'contactado': 2,
  'documentos': 4,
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
  'contactado': 'Tuviste tu llamada con RH',
  // Al pasar la verificación, su identidad ya quedó verificada: sola o por RH (M-23, K-05).
  'documentos': 'Identidad verificada',
  'entrevista': 'Hiciste tu entrevista y pruebas',
  'pruebas': 'Hiciste la prueba psicométrica y de habilidades',
  'oferta': 'Te hicimos la oferta',
  'a-alta': 'Quedaste: empezó tu contratación',
  'firma': 'Firmaste tu contrato',
  'contratado': 'Entraste a trabajar',
}

/** Y lo que falta, para las que todavía no llegan. */
const queFalta: Record<Paso, string> = {
  'nuevo': 'Recibimos tu solicitud',
  'contactado': 'Llamada con RH',
  'documentos': 'Verifica tu identidad',
  'entrevista': 'Entrevista y pruebas',
  'pruebas': 'Prueba psicométrica y de habilidades',
  'oferta': 'Tu oferta',
  'a-alta': 'Tu ingreso',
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

/**
 * Cuándo se cumplió cada paso según lo que RH registró en la web (`fechas` = día en que llegó a cada
 * etapa de People). Un paso de Chamba se cumple el día que RH la pasó al siguiente.
 */
const cumplidoEnWeb: Partial<Record<Paso, string>> = {
  'contactado': 'documentos', 'documentos': 'entrevista', 'entrevista': 'oferta', 'pruebas': 'oferta',
  'oferta': 'oferta', 'a-alta': 'ingreso', 'firma': 'contratado', 'contratado': 'contratado',
}

/** El proceso completo, etapa por etapa, con la fecha de las que ya pasaron. */
export function pasosDe(c: Proceso, fechasWeb?: Record<string, string>): PasoDelProceso[] {
  const actual = pasosChamba.findIndex(e => e.id === pasoVisible(c.etapa))
  return pasosChamba.map((e, i) => {
    // «Llamada», «Documentos» y «Entrevista» no se cumplen al llegar a ellos, sino al pasar al siguiente paso:
    // al llegar a «Llamada» todavía no le llaman (M-18), así que no se le dice «Tuviste tu llamada».
    const cumplido = i <= actual && !((e.id === 'contactado' || e.id === 'documentos' || e.id === 'entrevista') && i === actual)
    return {
      etapa: e.id,
      texto: cumplido ? queFue[e.id] : queFalta[e.id],
      // Con datos de la web, la fecha real (o ninguna, si no quedó registrada); sin ellos, la estimada del demo.
      fecha: !cumplido ? undefined : e.id === 'nuevo' ? c.fecha : fechasWeb ? fechasWeb[cumplidoEnWeb[e.id] ?? ''] : suma(c.fecha, diasPorEtapa[e.id]),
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
  /** Qué puede hacer ahora: que no se quede sin salida. Sin valor, no se le sugiere nada. */
  sugerencia?: string
  /** No recontratable o lista negra: ni otras vacantes ni invitación a volver a postularse. */
  sinSugerencias?: boolean
  /** Quién cerró el proceso: cambia si la fecha se cuenta como aviso nuestro o suyo. */
  quien?: 'nosotros' | 'tu'
  /** Cómo se llama en la etiqueta (por omisión «No seguiste»). */
  etiqueta?: string
}

/** Procesos que no se dieron, por id de candidato. */
const rechazos: Record<string, Rechazo> = {
  c13: {
    fecha: alDia('2026-10-24'),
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
    horario: h ? horarioDicho(h) : '—',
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
export const ingresoDe = (c: Proceso, inicioWeb?: string) => inicioWeb ?? suma(c.fecha, diasPorEtapa['contratado'])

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
  const i = pasosChamba.findIndex(e => e.id === pasoVisible(c.etapa))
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
  // RH la pasó a «Llamada»: la llamada todavía no pasa (M-18).
  if (c.etapa === 'contactado') return { texto: 'Espera nuestra llamada', pronto: true }
  if (c.etapa === 'a-alta') {
    // Ya no son solo los documentos: es todo lo que lleva al primer día.
    return { texto: 'Deja listo lo de tu primer día', pronto: true }
  }

  if (!siguiente) return { texto: 'Lo sigues aquí, en Mis procesos', pronto: false }

  const dia = suma(c.fecha, diasPorEtapa[siguiente])
  const hora = horaDe[siguiente]
  const comoSeLlama: Partial<Record<Paso, string>> = {
    'contactado': 'Te llamamos',
    'documentos': 'Verifica tu identidad',
    'entrevista': 'Entrevista y pruebas',
    'pruebas': 'Tu prueba',
    'oferta': 'Te damos respuesta',
    'firma': 'Firmas tu contrato',
  }
  const nombre = comoSeLlama[siguiente] ?? pasosChamba[i + 1].nombre
  const momento = cuando(dia)

  // Si la fecha ya se pasó, no se la inventamos: se le dice que le avisamos.
  if (dia < hoyISO()) {
    return { texto: `${nombre}: te confirmamos el día aquí`, pronto: false }
  }

  return {
    texto: hora ? `${nombre} ${momento} a las ${hora}` : `${nombre} ${momento}`,
    pronto: momento === 'hoy' || momento === 'mañana',
  }
}

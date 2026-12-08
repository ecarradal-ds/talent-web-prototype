// Lo que hace falta para llegar al primer día con todo listo: los datos que hoy se capturan
// a mano el día del alta, el contrato dicho en partes y la inducción.

/** Las tallas como se piden en la sede, no como vienen en el sistema. */
export const TALLAS = ['Ch', 'M', 'G', 'XG', '2XG']

export const PARENTESCOS = ['Mamá', 'Papá', 'Esposa o esposo', 'Hermana o hermano', 'Hija o hijo', 'Otro']

export const BANCOS = [
  'BBVA', 'Banorte', 'Santander', 'Banamex', 'HSBC', 'Scotiabank', 'Azteca', 'Nu', 'Spin', 'Otro',
]

/**
 * El contrato en partes, cada una en el idioma de la persona. No sustituye al contrato: es
 * para que llegue a firmar sabiendo qué firma, en vez de enterarse en la sede con una pluma
 * en la mano.
 */
export interface ParteContrato { titulo: string; texto: string }

export const partesContrato: ParteContrato[] = [
  {
    titulo: 'Para quién vas a trabajar',
    texto: 'Tu contrato es con Daystore, que es quien te paga y quien te da de alta en el IMSS. El cliente al que le des servicio puede cambiar; tu patrón no.',
  },
  {
    titulo: 'Qué vas a hacer y dónde',
    texto: 'El puesto, la sede y el horario que ya viste en tu oferta quedan escritos en el contrato. Si algo de eso cambia, se tiene que acordar contigo por escrito.',
  },
  {
    titulo: 'Cuánto y cuándo te pagamos',
    texto: 'El sueldo de tu oferta, depositado cada quincena en la cuenta que nos des. De ahí salen tus impuestos y tu IMSS, que vienen desglosados en tu recibo.',
  },
  {
    titulo: 'Tus prestaciones',
    texto: 'Las de ley: IMSS desde el primer día, vacaciones con su prima, aguinaldo de 15 días y reparto de utilidades. Lo que te demos de más viene aparte.',
  },
  {
    titulo: 'Tu periodo de prueba',
    texto: 'Los primeros 30 días son de prueba, para ti y para nosotros. Durante ese tiempo se te paga igual y cuentas con las mismas prestaciones.',
  },
  {
    titulo: 'Si te quieres ir',
    texto: 'Puedes renunciar cuando quieras; solo avísanos con quince días para dejar todo en orden y entregar lo que te prestamos. No hay multa ni nada que pagar.',
  },
]

/** La inducción: tres videos cortos, de lo que de verdad se necesita el primer día. */
export interface Video { id: string; titulo: string; duracion: string; deQueVa: string }

export const videos: Video[] = [
  {
    id: 'bienvenida',
    titulo: 'Bienvenida a Daystore',
    duracion: '2:10',
    deQueVa: 'Quiénes somos, qué se mueve todos los días y dónde entras tú.',
  },
  {
    id: 'seguridad',
    titulo: 'Tu seguridad en la operación',
    duracion: '3:40',
    deQueVa: 'Cómo levantar sin lastimarte, por dónde se camina y qué hacer si algo pasa.',
  },
  {
    id: 'primer-dia',
    titulo: 'Cómo es tu primer día',
    duracion: '1:50',
    deQueVa: 'A qué hora llegar, por quién preguntar y qué llevar contigo.',
  },
]

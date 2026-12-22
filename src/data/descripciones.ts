// Lo que se le cuenta al candidato de cada puesto: qué es Daystore, qué va a hacer y qué
// recibe. Va por nombre de puesto, no por id, porque el mismo puesto existe en varias sedes.
// Vive aparte del catálogo de RH: es texto para el candidato, no datos de la operación.

import { formatoMoneda } from './personas'
import type { Vacante } from './vacantes'

/** Quiénes somos. Texto de la empresa; se muestra en todas las vacantes. */
export const sobreDaystore =
  'Daystore es una startup mexicana especializada en almacenamiento y logística. Cuenta con ' +
  'más de 160 darkstores que permiten a las empresas expandir su negocio y así cumplir con ' +
  'una amplia cobertura de entrega en 18 estados de la República.'

interface Descripcion {
  /** De qué se trata el trabajo, en una frase. */
  resumen: string
  /** Qué hace la persona en su día. */
  funciones: string[]
}

const porPuesto: Record<string, Descripcion> = {
  'Operador de reparto': {
    resumen: 'Llevas los pedidos hasta la puerta del cliente, en tu zona y con tu ruta del día.',
    funciones: [
      'Recoges los pedidos en la sede y revisas que vayan completos',
      'Sigues tu ruta y entregas en el tiempo prometido',
      'Reportas cada entrega en el celular que te damos',
      'Cuidas tu unidad, tu uniforme y tu equipo',
    ],
  },
  'Chofer de reparto': {
    resumen: 'Llevas producto entre el almacén y los puntos de entrega, en camioneta.',
    funciones: [
      'Revisas la unidad y la carga antes de salir',
      'Entregas en cada punto de tu ruta',
      'Recabas firmas y evidencia de entrega',
      'Reportas cualquier incidencia del camino',
    ],
  },
  'Almacenista': {
    resumen: 'Recibes, acomodas y surtes la mercancía del almacén.',
    funciones: [
      'Descargas y revisas lo que llega',
      'Acomodas la mercancía en su lugar',
      'Surtes los pedidos que te piden del piso',
      'Mantienes limpia y ordenada tu área',
    ],
  },
  'Picker': {
    resumen: 'Juntas los productos de cada pedido para que salga a tiempo y completo.',
    funciones: [
      'Lees el pedido en el escáner y buscas los productos',
      'Revisas que el producto y la cantidad sean los correctos',
      'Dejas el pedido listo para empaque',
      'Avisas cuando falta producto',
    ],
  },
  'Empacador': {
    resumen: 'Empacas los pedidos ya surtidos para que lleguen completos y sin golpes.',
    funciones: [
      'Revisas que el pedido esté completo',
      'Empacas y etiquetas',
      'Separas lo frágil y lo que necesita cuidado',
      'Dejas el pedido en la zona de salida',
    ],
  },
  'Auxiliar de inventarios': {
    resumen: 'Cuentas y cuadras lo que hay en el almacén contra lo que dice el sistema.',
    funciones: [
      'Haces conteos por zona',
      'Registras las diferencias y las reportas',
      'Apoyas en el inventario del mes',
      'Revisas caducidades y producto dañado',
    ],
  },
  'Montacarguista': {
    resumen: 'Mueves tarima y producto con montacargas dentro del almacén.',
    funciones: [
      'Cargas y descargas camiones',
      'Acomodas tarimas en rack',
      'Revisas tu equipo antes de cada turno',
      'Sigues las reglas de seguridad',
    ],
  },
  'Supervisor de almacén': {
    resumen: 'Coordinas al equipo de tu turno para que el almacén salga a tiempo.',
    funciones: [
      'Repartes el trabajo del turno',
      'Revisas el avance y resuelves los atorones',
      'Cuidas la seguridad de tu equipo',
      'Entregas el reporte del turno',
    ],
  },
  'Supervisor de operación': {
    resumen: 'Coordinas a los operadores de tu sede para que las rutas salgan y lleguen.',
    funciones: [
      'Armas y asignas las rutas del día',
      'Das seguimiento a las entregas',
      'Atiendes las incidencias',
      'Entregas el reporte del día',
    ],
  },
  'Auxiliar de limpieza': {
    resumen: 'Mantienes limpias las áreas de la sede para que todo opere seguro.',
    funciones: [
      'Limpias áreas comunes, baños y oficinas',
      'Separas la basura',
      'Pides el material que haga falta',
      'Avisas de cualquier desperfecto',
    ],
  },
  'Capturista de datos': {
    resumen: 'Capturas y revisas la información de la operación en el sistema.',
    funciones: [
      'Capturas los datos del día',
      'Revisas que no haya errores ni duplicados',
      'Armas reportes sencillos',
      'Resguardas la documentación',
    ],
  },
  'Auxiliar de RH': {
    resumen: 'Apoyas en el alta, los documentos y el día a día del personal.',
    funciones: [
      'Recibes y revisas los documentos de ingreso',
      'Das de alta a la gente en el sistema',
      'Atiendes las dudas del personal',
      'Apoyas en entrevistas y en el seguimiento de candidatos',
    ],
  },
  'Analista de finanzas': {
    resumen: 'Analizas los números de la operación y preparas la información para decidir.',
    funciones: [
      'Preparas reportes y conciliaciones',
      'Revisas los gastos por sede',
      'Apoyas en el presupuesto',
      'Detectas desviaciones y las explicas',
    ],
  },
}

/** Si llega un puesto nuevo sin texto, no se queda en blanco. */
const generica: Descripcion = {
  resumen: 'Formas parte del equipo de la sede y apoyas en la operación del día.',
  funciones: [],
}

export const descripcionDe = (nombre: string): Descripcion => porPuesto[nombre] ?? generica

/**
 * Lo que recibe la persona, armado con lo que la vacante ya tiene en el catálogo.
 * Cada cosa va en su propio punto, incluido el equipo que se le entrega.
 */
export function queOfrecemos(v: Vacante): string[] {
  return [
    sueldoDicho(v),
    'Prestaciones de ley desde el primer día, con IMSS',
    ...v.puesto.activos.map(a => `${a} sin costo para ti`),
  ]
}

/**
 * Cómo se dice el sueldo: el rango completo si la vacante lo tiene, o la cifra si es fijo. Si RH no lo enseña, se
 * dice que se platica: callarlo del todo deja a la persona preguntándose.
 */
export const sueldoDicho = (v: Vacante) => {
  const { sueldoBase, sueldoMax, negociable } = v.puesto
  if (!v.sueldoVisible) return 'Sueldo: se platica en la entrevista'
  return negociable && sueldoMax && sueldoMax > sueldoBase
    ? `De ${formatoMoneda(sueldoBase)} a ${formatoMoneda(sueldoMax)} al mes`
    : `${formatoMoneda(sueldoBase)} al mes`
}

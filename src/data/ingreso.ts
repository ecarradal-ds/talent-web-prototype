// Lo que hace falta para llegar al primer día con todo listo: los datos que hoy se capturan
// a mano el día del alta y la inducción.

/** Las tallas como se piden en la sede, no como vienen en el sistema. */
export const TALLAS = ['Ch', 'M', 'G', 'XG', '2XG']

export const PARENTESCOS = ['Mamá', 'Papá', 'Esposa o esposo', 'Hermana o hermano', 'Hija o hijo', 'Otro']

export const BANCOS = [
  'BBVA', 'Banorte', 'Santander', 'Banamex', 'HSBC', 'Scotiabank', 'Azteca', 'Nu', 'Spin', 'Otro',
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

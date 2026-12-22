// Lo que hace falta para llegar al primer día con todo listo: los datos que hoy se capturan
// a mano el día del alta y la inducción.

/** Las tallas como se piden en la sede, no como vienen en el sistema. */
export const TALLAS = ['Ch', 'M', 'G', 'XG', '2XG']

/** Talla de calzado mexicana, de medio en medio: la que se pide para las botas. */
export const CALZADO = Array.from({ length: 19 }, (_, i) => String(22 + i / 2))

// Mismos catálogos que el expediente de People (`features/colaboradores/datosPersonales.ts`): lo que la persona
// elige aquí llega tal cual a su expediente.
export const PARENTESCOS = ['Madre', 'Padre', 'Esposa o esposo', 'Pareja', 'Hija o hijo', 'Hermana o hermano', 'Abuela o abuelo', 'Tía o tío', 'Otro']

/** Los de antes, por si alguien ya lo había guardado así. */
export const PARENTESCO_ANTERIOR: Record<string, string> = { 'Mamá': 'Madre', 'Papá': 'Padre', 'Hermana o hermano': 'Hermana o hermano', 'Hija o hijo': 'Hija o hijo' }

export const ESTADOS_CIVILES = ['Soltero(a)', 'Casado(a)', 'Unión libre', 'Divorciado(a)', 'Viudo(a)']

export const ESTADOS = [
  'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua', 'Ciudad de México',
  'Coahuila', 'Colima', 'Durango', 'Estado de México', 'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'Michoacán',
  'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa',
  'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas',
]

export const BANCOS = [
  'BBVA', 'Banorte', 'Santander', 'Banamex', 'HSBC', 'Scotiabank', 'Azteca', 'BanCoppel', 'Inbursa', 'BanBajío', 'Banregio', 'Nu', 'Spin', 'Otro',
]

/** Los 3 primeros dígitos de la CLABE dicen el banco (catálogo de Banxico, lista corta). */
const BANCO_POR_CLABE: Record<string, string> = {
  '002': 'Banamex', '012': 'BBVA', '014': 'Santander', '021': 'HSBC', '030': 'BanBajío', '036': 'Inbursa',
  '044': 'Scotiabank', '058': 'Banregio', '072': 'Banorte', '127': 'Azteca', '137': 'BanCoppel', '638': 'Nu',
}
export const bancoDeClabe = (clabe: string) => BANCO_POR_CLABE[clabe.slice(0, 3)]

/** Dígito verificador de la CLABE (pesos 3, 7, 1). */
export function clabeValida(clabe: string) {
  if (!/^\d{18}$/.test(clabe)) return false
  const pesos = [3, 7, 1]
  let suma = 0
  for (let i = 0; i < 17; i++) suma += (Number(clabe[i]) * pesos[i % 3]) % 10
  return (10 - (suma % 10)) % 10 === Number(clabe[17])
}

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

/**
 * De código postal a un punto en el mapa, para calcular qué tan lejos le queda cada sede a la persona.
 * En el prototipo es aproximado: el centro del municipio o alcaldía según cómo empieza el código. En el
 * producto lo resuelve el back con el catálogo de Sepomex. Un código que no está aquí es válido, pero sin distancia.
 */
export interface Punto { lat: number; lng: number }

const ZONAS: Record<string, [lat: number, lng: number]> = {
  // Ciudad de México, por alcaldía
  '01': [19.359, -99.226], '02': [19.484, -99.184], '03': [19.380, -99.162], '04': [19.335, -99.152],
  '05': [19.357, -99.299], '06': [19.432, -99.147], '07': [19.504, -99.116], '08': [19.396, -99.098],
  '09': [19.358, -99.059], '10': [19.312, -99.243], '11': [19.434, -99.200], '12': [19.192, -99.023],
  '13': [19.287, -99.005], '14': [19.290, -99.168], '15': [19.433, -99.099], '16': [19.257, -99.104],
  // Estado de México
  '50': [19.289, -99.655], '521': [19.254, -99.604], '527': [19.361, -99.351], '529': [19.559, -99.248],
  '53': [19.478, -99.239], '54': [19.540, -99.195], '547': [19.647, -99.215], '548': [19.672, -99.176],
  '549': [19.645, -99.169], '55': [19.601, -99.052], '557': [19.633, -99.110], '5574': [19.713, -98.968],
  '5575': [19.713, -98.968], '5576': [19.713, -98.968], '56': [19.506, -98.883], '563': [19.421, -98.950],
  '565': [19.319, -98.882], '566': [19.265, -98.898], '57': [19.400, -98.989],
  // Otras ciudades con sedes
  '31': [28.635, -106.089], '44': [20.674, -103.344], '45': [20.721, -103.391], '62': [18.924, -99.222],
  '64': [25.687, -100.316], '662': [25.657, -100.402], '664': [25.741, -100.302], '666': [25.781, -100.188],
  '67': [25.677, -100.256], '72': [19.041, -98.206], '76': [20.589, -100.390], '78': [22.157, -100.985],
  '80': [24.809, -107.394], '97': [20.967, -89.624],
}

export const cpValido = (cp?: string) => /^\d{5}$/.test(cp ?? '')

/** El punto de un código postal: gana el prefijo más largo que se conozca. */
export function puntoDeCp(cp?: string): Punto | undefined {
  if (!cpValido(cp)) return undefined
  for (const largo of [4, 3, 2]) {
    const z = ZONAS[cp!.slice(0, largo)]
    if (z) return { lat: z[0], lng: z[1] }
  }
  return undefined
}

/** Kilómetros en línea recta entre dos puntos. */
export function kmEntre(a: Punto, b: Punto) {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

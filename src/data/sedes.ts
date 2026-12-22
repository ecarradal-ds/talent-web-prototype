// Sedes, tomadas de la estructura de Odoo (réplica de prod, 2026-12-20).
// - Sedes: las ubicaciones de trabajo de Odoo con gente activa, con el nombre limpio como lo dice RH
//   («FLORIDA M ( PATRIOTISMO)» → PATRIOTISMO): sin paréntesis ni el sufijo « M».
// - Operación: la que tiene más gente en la sede, más otra si tiene 3 personas o más (Odoo, departamento).
// - Municipio y estado de Odoo (o del código de la cuenta cuando la dirección de Odoo no se llenó bien);
//   coordenadas aproximadas del municipio. El código del Backoffice (Core-BO) es de ejemplo.
// Misma lista que `people-management-prototype/src/data/sedes.ts`, sin las cuentas analíticas: este repo es
// público y Chamba no las usa. Si cambia allá, cópiala aquí sin esa columna.

export interface Sede {
  id: string; nombre: string; codigoCoreBo: string; estado: string; municipio: string
  clientes: string[]; lat: number; lng: number
  /** Dirección corta para mostrar (calle y número, CP, ciudad). */
  direccion?: string
}

const CDMX = 'Ciudad de México', MEX = 'Estado de México', NLE = 'Nuevo León', JAL = 'Jalisco', PUE = 'Puebla'
const YUC = 'Yucatán', QRO = 'Querétaro', MOR = 'Morelos', SIN = 'Sinaloa', CHH = 'Chihuahua', SLP = 'San Luis Potosí'
const claveEstado: Record<string, string> = {
  [CDMX]: 'CDMX', [MEX]: 'MEX', [NLE]: 'NLE', [JAL]: 'JAL', [PUE]: 'PUE', [YUC]: 'YUC', [QRO]: 'QRO', [MOR]: 'MOR',
  [SIN]: 'SIN', [CHH]: 'CHH', [SLP]: 'SLP',
}

type Fila = [id: string, nombre: string, municipio: string, estado: string, clientes: string[], lat: number, lng: number]

const T = ['turbo'], D = ['ds'], B = ['bat']

const filas: Fila[] = [
  // Oficina del corporativo (en Odoo, ubicación de trabajo «LAGO ONEGA»). El id se queda por los datos ya guardados.
  ['almacen-ds-corp', 'LAGO ONEGA', 'Miguel Hidalgo', CDMX, ['corporativo'], 19.437, -99.181],

  // BAT
  ['coacalco', 'COACALCO', 'Coacalco de Berriozábal', MEX, B, 19.630, -99.105],
  ['mty-bat', 'MONTERREY BAT', 'Monterrey', NLE, B, 25.701, -100.330],
  ['tol-bat', 'TOLUCA BAT', 'Toluca', MEX, B, 19.292, -99.640],

  // Daystore
  ['almacen-ds', 'ALMACÉN DS', 'Miguel Hidalgo', CDMX, D, 19.438, -99.183],
  ['tlalnepark', 'TLALNEPARK', 'Tlalnepantla de Baz', MEX, D, 19.534, -99.188],
  ['toluca-ds', 'TOLUCA DS', 'Metepec', MEX, D, 19.262, -99.604],
  ['gdl-aeropuerto', 'GDL AEROPUERTO', 'Tlajomulco de Zúñiga', JAL, D, 20.535, -103.311],
  ['santa-catarina', 'SANTA CATARINA', 'Santa Catarina', NLE, D, 25.675, -100.458],
  ['lomas-angelopolis', 'LOMAS DE ANGELÓPOLIS', 'San Andrés Cholula', PUE, D, 19.000, -98.276],
  ['calle-28', 'CALLE 28', 'Mérida', YUC, D, 21.010, -89.600],
  ['juarez', 'JUÁREZ', 'Juárez', CHH, D, 31.690, -106.424],
  ['cuernavaca', 'CUERNAVACA', 'Cuernavaca', MOR, D, 18.921, -99.234],
  ['chihuahua', 'CHIHUAHUA', 'Chihuahua', CHH, D, 28.632, -106.069],
  ['culiacan', 'CULIACÁN', 'Culiacán', SIN, D, 24.809, -107.394],
  ['slp', 'SAN LUIS POTOSÍ', 'San Luis Potosí', SLP, D, 22.152, -100.976],

  // Turbo: CEDIS
  ['tres-guerras', 'TRES GUERRAS', 'Tlalnepantla de Baz', MEX, T, 19.527, -99.205],
  ['cd-palomas', 'CD PALOMAS', 'Cuautitlán', MEX, T, 19.668, -99.178],

  // Turbo: tiendas
  ['angel-independencia', 'ÁNGEL DE LA INDEPENDENCIA', 'Cuauhtémoc', CDMX, T, 19.427, -99.168],
  ['patriotismo', 'PATRIOTISMO', 'Benito Juárez', CDMX, T, 19.389, -99.180],
  ['orinoco', 'ORINOCO', 'Benito Juárez', CDMX, T, 19.368, -99.148],
  ['manitoba', 'MANITOBA', 'Miguel Hidalgo', CDMX, T, 19.442, -99.177],
  ['santa-barbara', 'SANTA BÁRBARA', 'Miguel Hidalgo', CDMX, T, 19.443, -99.200],
  ['ajusco', 'AJUSCO', 'Coyoacán', CDMX, T, 19.320, -99.165],
  ['toriello-guerra', 'TORIELLO GUERRA', 'Coyoacán', CDMX, T, 19.298, -99.170],
  ['roma-norte', 'ROMA NORTE', 'Cuauhtémoc', CDMX, T, 19.418, -99.162],
  ['san-angel', 'SAN ÁNGEL', 'Álvaro Obregón', CDMX, T, 19.347, -99.190],
  ['avante', 'AVANTE', 'Coyoacán', CDMX, T, 19.322, -99.140],
  ['frida-kahlo', 'FRIDA KAHLO', 'Coyoacán', CDMX, T, 19.350, -99.162],
  ['picacho', 'PICACHO', 'Coyoacán', CDMX, T, 19.310, -99.200],
  ['campestre', 'CAMPESTRE', 'Iztapalapa', CDMX, T, 19.375, -99.090],
  ['presidentes', 'PRESIDENTES', 'Iztapalapa', CDMX, T, 19.340, -99.050],
  ['puente-colorado', 'PUENTE COLORADO', 'Álvaro Obregón', CDMX, T, 19.340, -99.230],
  ['zedec', 'ZEDEC', 'Álvaro Obregón', CDMX, T, 19.372, -99.252],
  ['santa-fe', 'SANTA FE', 'Cuajimalpa de Morelos', CDMX, T, 19.360, -99.265],
  ['tlalpan', 'TLALPAN', 'Tlalpan', CDMX, T, 19.290, -99.168],
  ['lindavista', 'LINDAVISTA', 'Gustavo A. Madero', CDMX, T, 19.490, -99.128],
  ['granjas', 'GRANJAS', 'Iztacalco', CDMX, T, 19.392, -99.098],
  ['agricola', 'AGRÍCOLA', 'Iztacalco', CDMX, T, 19.382, -99.115],
  ['viaducto', 'VIADUCTO', 'Cuauhtémoc', CDMX, T, 19.402, -99.145],
  ['la-raza', 'LA RAZA', 'Cuauhtémoc', CDMX, T, 19.465, -99.142],
  ['toreo', 'TOREO', 'Miguel Hidalgo', CDMX, T, 19.455, -99.215],
  ['huicholes', 'HUICHOLES', 'Naucalpan de Juárez', MEX, T, 19.478, -99.240],
  ['san-mike', 'SAN MIKE II', 'Naucalpan de Juárez', MEX, T, 19.410, -99.235],
  ['bosque-real', 'BOSQUE REAL', 'Naucalpan de Juárez', MEX, T, 19.425, -99.270],
  ['interlomas', 'INTERLOMAS', 'Huixquilucan', MEX, T, 19.398, -99.282],
  ['gustavo-baz', 'GUSTAVO BAZ', 'Tlalnepantla de Baz', MEX, T, 19.540, -99.210],
  ['constituyentes', 'CONSTITUYENTES', 'Querétaro', QRO, ['turbo', 'ds'], 20.585, -100.400],
  ['arcos-qro', 'ARCOS', 'Querétaro', QRO, T, 20.598, -100.378],
  ['la-paz', 'LA PAZ', 'Puebla', PUE, T, 19.055, -98.225],
  ['cholula', 'CHOLULA', 'Puebla', PUE, T, 19.063, -98.303],
  ['angelopolis', 'ANGELÓPOLIS', 'Puebla', PUE, T, 19.025, -98.235],
  ['sonata', 'SONATA', 'San Andrés Cholula', PUE, T, 18.995, -98.290],
  ['paseo-del-sol', 'PASEO DEL SOL', 'Zapopan', JAL, T, 20.648, -103.415],
  ['jardines-patria', 'JARDINES DE LA PATRIA', 'Zapopan', JAL, T, 20.705, -103.420],
  ['arcos-zapopan', 'ARCOS ZAPOPAN', 'Zapopan', JAL, T, 20.690, -103.430],
  ['bugambilias', 'BUGAMBILIAS', 'Zapopan', JAL, T, 20.625, -103.410],
  ['estadio-jalisco', 'ESTADIO JALISCO', 'Guadalajara', JAL, T, 20.705, -103.330],
  ['sauz', 'SAUZ', 'Guadalajara', JAL, T, 20.640, -103.375],
  ['providencia', 'PROVIDENCIA', 'Guadalajara', JAL, T, 20.695, -103.385],
  ['solares', 'SOLARES', 'Guadalajara', JAL, T, 20.660, -103.460],
  ['tapatia', 'TAPATÍA', 'Guadalajara', JAL, T, 20.672, -103.340],
  ['nueva-galicia', 'NUEVA GALICIA', 'Guadalajara', JAL, T, 20.655, -103.355],
  ['san-rafael', 'SAN RAFAEL', 'Guadalajara', JAL, T, 20.665, -103.310],
  ['medrano', 'MEDRANO', 'Guadalajara', JAL, T, 20.680, -103.315],
  ['oblatos', 'OBLATOS', 'Guadalajara', JAL, T, 20.695, -103.300],
  ['altavista', 'ALTAVISTA', 'Monterrey', NLE, T, 25.640, -100.290],
  ['leones', 'LEONES', 'Monterrey', NLE, T, 25.700, -100.360],
  ['elite', 'ELITE', 'Monterrey', NLE, T, 25.665, -100.305],
  ['eloy-cavazos', 'ELOY CAVAZOS', 'Monterrey', NLE, T, 25.665, -100.230],
  ['tucan', 'TUCÁN', 'Monterrey', NLE, T, 25.720, -100.300],
  ['la-esperanza', 'LA ESPERANZA', 'Monterrey', NLE, T, 25.650, -100.270],
  ['san-ramon', 'SAN RAMÓN', 'Mérida', YUC, T, 21.035, -89.640],
  ['el-rosario', 'EL ROSARIO', 'Mérida', YUC, T, 20.990, -89.580],
]

const porEstado: Record<string, number> = {}

/** Sedes de Daystore, en orden alfabético (así salen en los filtros). */
export const sedes: Sede[] = filas
  .map(([id, nombre, municipio, estado, clientes, lat, lng]): Sede => {
    porEstado[estado] = (porEstado[estado] ?? 0) + 1
    return {
      id, nombre, municipio, estado, clientes, lat, lng,
      codigoCoreBo: `W-${claveEstado[estado]}-${String(porEstado[estado]).padStart(3, '0')}`,
      ...(id === 'almacen-ds-corp' ? { direccion: 'Lago Onega 218, 11450, CDMX' } : {}),
    }
  })
  .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

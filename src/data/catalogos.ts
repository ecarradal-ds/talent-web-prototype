// Catálogos de ejemplo para el prototipo. Nombres de sedes y departamentos tomados de cómo se
// llaman hoy en Odoo; personas y proveedores son ficticios.
// Copiado de `src/data/catalogos.ts` de people-management-prototype.

export type EtapaId = 'E1' | 'E2' | 'E3' | 'E4' | 'E5'

export interface EmpresaPatrona { id: string; nombre: string; rfc: string }
export const empresas: EmpresaPatrona[] = [
  { id: 'dstoreco', nombre: 'DSTORECO', rfc: 'DST180101AB1' },
  { id: 'future', nombre: 'FUTURE CO & MORE', rfc: 'FCM190301CD2' },
]

export interface Cliente { id: string; nombre: string; tipo: 'cliente' | 'daystore' }
export const clientes: Cliente[] = [
  { id: 'bat', nombre: 'BAT', tipo: 'cliente' },
  { id: 'turbo', nombre: 'Turbo', tipo: 'daystore' },
  { id: 'ds', nombre: 'Daystore (corporativo)', tipo: 'daystore' },
]

export interface Sede {
  id: string; nombre: string; codigoCoreBo: string; estado: string; municipio: string
  clientes: string[]; lat: number; lng: number
}
export const sedes: Sede[] = [
  { id: 'coacalco', nombre: 'COACALCO', codigoCoreBo: 'W-MEX-015', estado: 'Estado de México', municipio: 'Coacalco', clientes: ['turbo'], lat: 19.63, lng: -99.10 },
  { id: 'mty-bat', nombre: 'MONTERREY BAT', codigoCoreBo: 'W-NLE-023', estado: 'Nuevo León', municipio: 'Monterrey', clientes: ['bat'], lat: 25.68, lng: -100.31 },
  { id: 'tol-bat', nombre: 'TOLUCA BAT', codigoCoreBo: 'W-MEX-016', estado: 'Estado de México', municipio: 'Toluca', clientes: ['bat'], lat: 19.29, lng: -99.65 },
  { id: 'almacen-ds', nombre: 'ALMACEN DS', codigoCoreBo: 'W-CDMX-035', estado: 'Ciudad de México', municipio: 'Azcapotzalco', clientes: ['ds', 'turbo'], lat: 19.48, lng: -99.18 },
  { id: 'almacen-ds-corp', nombre: 'ALMACEN DS · CORPORATIVO', codigoCoreBo: 'W-CDMX-036', estado: 'Ciudad de México', municipio: 'Azcapotzalco', clientes: ['corporativo'], lat: 19.48, lng: -99.18 },
  { id: 'patriotismo', nombre: 'PATRIOTISMO', codigoCoreBo: 'W-CDMX-012', estado: 'Ciudad de México', municipio: 'Benito Juárez', clientes: ['turbo'], lat: 19.39, lng: -99.18 },
  { id: 'ajusco', nombre: 'AJUSCO M', codigoCoreBo: 'W-CDMX-021', estado: 'Ciudad de México', municipio: 'Tlalpan', clientes: ['turbo'], lat: 19.28, lng: -99.20 },
  { id: 'toreo', nombre: 'TOREO', codigoCoreBo: 'W-MEX-008', estado: 'Estado de México', municipio: 'Naucalpan', clientes: ['turbo'], lat: 19.45, lng: -99.22 },
  { id: 'la-raza', nombre: 'LA RAZA', codigoCoreBo: 'W-CDMX-004', estado: 'Ciudad de México', municipio: 'Gustavo A. Madero', clientes: ['turbo'], lat: 19.47, lng: -99.14 },
]

export interface Departamento { id: string; nombre: string; activo: boolean; puestos: number }
export const departamentos: Departamento[] = [
  { id: 'turbo', nombre: 'TURBO', activo: true, puestos: 6 },
  { id: 'bat', nombre: 'BAT', activo: true, puestos: 4 },
  { id: 'ds', nombre: 'DS', activo: true, puestos: 3 },
  { id: 'people', nombre: 'PEOPLE', activo: true, puestos: 2 },
  { id: 'finanzas', nombre: 'FINANZAS', activo: true, puestos: 2 },
  { id: 'inventarios', nombre: 'INVENTARIOS', activo: true, puestos: 1 },
  { id: 'legal', nombre: 'LEGAL', activo: true, puestos: 1 },
  { id: 'producto-tech', nombre: 'PRODUCTO & TECH', activo: true, puestos: 2 },
]

/** Ejemplo: qué es una vertical sigue abierto (P19). */
export interface Vertical { id: string; nombre: string; descripcion: string }
export const verticales: Vertical[] = [
  { id: 'ultima-milla', nombre: 'Última milla', descripcion: 'Entregas Turbo y rutas urbanas' },
  { id: 'fulfillment', nombre: 'Fulfillment', descripcion: 'Almacenaje, surtido y empaque' },
  { id: 'distribucion', nombre: 'Distribución BAT', descripcion: 'Operación dedicada al cliente BAT' },
  { id: 'corporativo', nombre: 'Corporativo', descripcion: 'Áreas de soporte' },
]

/** En Odoo: cuentas analíticas del contrato. */
export interface CentroCosto { id: string; nombre: string; codigo: string; sede?: string; empresa: string }
export const centrosCosto: CentroCosto[] = [
  { id: 'cc-coacalco', nombre: 'COACALCO', codigo: 'Z1-EDMX-15-A', sede: 'coacalco', empresa: 'dstoreco' },
  { id: 'cc-mty', nombre: 'MONTERREY BAT', codigo: 'Z5-NLE-23-A', sede: 'mty-bat', empresa: 'dstoreco' },
  { id: 'cc-tol', nombre: 'TOLUCA BAT', codigo: 'Z1-EDMX-16-A', sede: 'tol-bat', empresa: 'dstoreco' },
  { id: 'cc-almacen', nombre: 'ALMACEN DS', codigo: 'Z1-CDMX-35-A', sede: 'almacen-ds', empresa: 'dstoreco' },
  { id: 'cc-patriotismo', nombre: 'PATRIOTISMO', codigo: 'Z1-CDMX-12-A', sede: 'patriotismo', empresa: 'dstoreco' },
  { id: 'cc-ajusco', nombre: 'AJUSCO M', codigo: 'Z1-CDMX-21-A', sede: 'ajusco', empresa: 'dstoreco' },
  { id: 'cc-toreo', nombre: 'TOREO', codigo: 'Z1-EDMX-08-A', sede: 'toreo', empresa: 'dstoreco' },
  { id: 'cc-la-raza', nombre: 'LA RAZA', codigo: 'Z1-CDMX-04-A', sede: 'la-raza', empresa: 'dstoreco' },
  { id: 'cc-soporte', nombre: 'SOPORTE TURBO', codigo: 'ZC-Soporte Turbo', empresa: 'dstoreco' },
  { id: 'cc-corp', nombre: 'CORPORATIVO', codigo: 'ZC-Corporativo', empresa: 'future' },
]

export interface Horario {
  id: string; nombre: string; dias: string; entrada: string; salida: string; comida: string
  descanso: string; horasSemana: number; puestos: number; calendarioOdoo: string
}
export const horarios: Horario[] = [
  { id: 'h1', nombre: 'Matutino L-S', dias: 'Lun a Sáb', entrada: '07:00', salida: '15:00', comida: '30 min', descanso: 'Domingo', horasSemana: 48, puestos: 5, calendarioOdoo: '48h Matutino' },
  { id: 'h2', nombre: 'Vespertino L-S', dias: 'Lun a Sáb', entrada: '14:00', salida: '22:00', comida: '30 min', descanso: 'Domingo', horasSemana: 48, puestos: 3, calendarioOdoo: '48h Vespertino' },
  { id: 'h3', nombre: 'Nocturno L-S', dias: 'Lun a Sáb', entrada: '22:00', salida: '06:00', comida: '30 min', descanso: 'Domingo', horasSemana: 42, puestos: 2, calendarioOdoo: '42h Nocturno' },
  { id: 'h4', nombre: 'Mixto L-S', dias: 'Lun a Sáb', entrada: '10:00', salida: '18:00', comida: '1 h', descanso: 'Domingo', horasSemana: 45, puestos: 1, calendarioOdoo: '45h Mixto' },
  { id: 'h5', nombre: 'Oficina L-V', dias: 'Lun a Vie', entrada: '09:00', salida: '18:00', comida: '1 h', descanso: 'Sáb y Dom', horasSemana: 40, puestos: 6, calendarioOdoo: '40h Oficina' },
  { id: 'h6', nombre: 'Matutino rotativo', dias: '6x1', entrada: '07:00', salida: '15:00', comida: '30 min', descanso: 'Rota', horasSemana: 48, puestos: 2, calendarioOdoo: '48h Rotativo' },
  { id: 'h7', nombre: 'Fin de semana', dias: 'Vie a Dom', entrada: '08:00', salida: '20:00', comida: '1 h', descanso: 'Lun a Jue', horasSemana: 33, puestos: 1, calendarioOdoo: '33h Fin de semana' },
  { id: 'h8', nombre: 'Medio tiempo', dias: 'Lun a Vie', entrada: '09:00', salida: '13:00', comida: '—', descanso: 'Sáb y Dom', horasSemana: 20, puestos: 1, calendarioOdoo: '20h Medio tiempo' },
]

export interface TipoDocumento {
  id: string; nombre: string; campos: string[]; validaciones: string[]
  seguridad: 'Normal' | 'Sensible' | 'Muy sensible'; descripcionIA: string; obligatorioEn: number
}
export const tiposDocumento: TipoDocumento[] = [
  { id: 'ine', nombre: 'INE', campos: ['Nombre', 'CURP', 'Clave de elector', 'Domicilio', 'Vigencia'], validaciones: ['Vigencia mayor a hoy', 'CURP coincide con la del alta'], seguridad: 'Sensible', descripcionIA: 'Credencial para votar, frente y reverso. Usar la vigencia del reverso.', obligatorioEn: 17 },
  { id: 'curp', nombre: 'CURP', campos: ['CURP', 'Nombre', 'Fecha de nacimiento', 'Sexo'], validaciones: ['18 caracteres', 'Dígito verificador', 'Fecha coincide con la de nacimiento'], seguridad: 'Normal', descripcionIA: 'Constancia de CURP de RENAPO.', obligatorioEn: 17 },
  { id: 'csf', nombre: 'Constancia de situación fiscal', campos: ['RFC', 'Nombre', 'CP fiscal', 'Régimen'], validaciones: ['RFC coincide con CURP', 'CP de 5 dígitos', 'Régimen 605 para asalariados'], seguridad: 'Sensible', descripcionIA: 'CSF del SAT; el nombre debe ir sin acentos y en mayúsculas como en el SAT.', obligatorioEn: 17 },
  { id: 'nss', nombre: 'Número de Seguridad Social', campos: ['NSS'], validaciones: ['11 dígitos', 'Dígito verificador'], seguridad: 'Sensible', descripcionIA: 'Constancia de NSS del IMSS.', obligatorioEn: 17 },
  { id: 'domicilio', nombre: 'Comprobante de domicilio', campos: ['Domicilio', 'CP', 'Fecha de emisión'], validaciones: ['No mayor a 3 meses'], seguridad: 'Normal', descripcionIA: 'Recibo de luz, agua o teléfono.', obligatorioEn: 17 },
  { id: 'cuenta', nombre: 'Estado de cuenta bancario', campos: ['Banco', 'CLABE', 'Titular'], validaciones: ['CLABE de 18 dígitos', 'Banco coincide con la CLABE', 'Titular es el colaborador'], seguridad: 'Muy sensible', descripcionIA: 'Carátula del estado de cuenta con la CLABE visible.', obligatorioEn: 13 },
  { id: 'acta', nombre: 'Acta de nacimiento', campos: ['Nombre', 'Fecha de nacimiento', 'Lugar'], validaciones: ['Datos coinciden con la CURP'], seguridad: 'Normal', descripcionIA: 'Acta certificada o formato de internet.', obligatorioEn: 9 },
  { id: 'licencia', nombre: 'Licencia de conducir', campos: ['Número', 'Tipo', 'Vigencia'], validaciones: ['Vigencia mayor a hoy'], seguridad: 'Sensible', descripcionIA: 'Solo para puestos de reparto.', obligatorioEn: 4 },
  { id: 'cert-montacargas', nombre: 'Certificado de montacargas', campos: ['Folio', 'Vigencia'], validaciones: ['Vigencia mayor a hoy'], seguridad: 'Normal', descripcionIA: 'Solo para puestos que manejan montacargas.', obligatorioEn: 4 },
  { id: 'contrato-prov', nombre: 'Contrato del proveedor', campos: ['Patrón', 'Fecha de inicio', 'Tipo de contrato'], validaciones: ['El patrón es el proveedor que registra'], seguridad: 'Sensible', descripcionIA: 'Contrato laboral entre el proveedor y su colaborador.', obligatorioEn: 0 },
]

export const nombre = <T extends { id: string; nombre: string }>(lista: T[], id?: string) =>
  lista.find(x => x.id === id)?.nombre ?? '—'

/** Escolaridad: del nivel más bajo al más alto (el número sirve para comparar contra el mínimo del puesto). */
export const escolaridades = [
  { id: 'primaria', nombre: 'Primaria', nivel: 1 },
  { id: 'secundaria', nombre: 'Secundaria', nivel: 2 },
  { id: 'prepa-trunca', nombre: 'Prepa trunca', nivel: 3 },
  { id: 'prepa', nombre: 'Prepa terminada', nivel: 4 },
  { id: 'lic-trunca', nombre: 'Licenciatura trunca', nivel: 5 },
  { id: 'lic', nombre: 'Licenciatura terminada', nivel: 6 },
  { id: 'posgrado', nombre: 'Posgrado', nivel: 7 },
] as const
export type EscolaridadId = (typeof escolaridades)[number]['id']
export const nombreEscolaridad = (id?: string) => escolaridades.find(e => e.id === id)?.nombre
export const nivelEscolaridad = (id?: string) => escolaridades.find(e => e.id === id)?.nivel ?? 0

/** Tiempo en una habilidad, en años con decimal: «2.5 años». */
export const textoAnios = (n: number) => `${n} ${n === 1 ? 'año' : 'años'}`

// Puestos, candidatos, colaboradores y proveedores de ejemplo. Todas las personas son ficticias.
// Copiado de `src/data/personas.ts` de people-management-prototype: Chamba y la app web de RH
// leen los mismos datos.

export interface Puesto {
  id: string; nombre: string; cliente: string; sede: string; departamento: string; vertical: string
  empresa: string; centroCosto: string; horario: string; hcAutorizado: number; hcOcupado: number
  sueldoBase: number; negociable: boolean; tthObjetivo: number; reportaA?: string
  documentos: string[]; requisitos: string[]; /** Habilidades que pide la vacante (texto libre): la persona dice cuánto tiempo lleva en cada una. */ habilidades?: string[]; /** Equipo que necesita la persona para su trabajo (se entrega al ingresar). */
  activos: string[]; abierto: boolean
}

export const puestos: Puesto[] = [
  { id: 'p-op-coacalco', nombre: 'Operador de reparto', cliente: 'turbo', sede: 'coacalco', departamento: 'turbo', vertical: 'ultima-milla', empresa: 'dstoreco', centroCosto: 'cc-coacalco', horario: 'h1', hcAutorizado: 40, hcOcupado: 37, sueldoBase: 9200, negociable: false, tthObjetivo: 14, reportaA: 'p-sup-coacalco', documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta', 'licencia'], requisitos: ['Vive a menos de 30 min', 'Licencia tipo A vigente'], activos: ['Celular', 'Uniforme', 'Botas', 'Chaleco', 'Gafete'], abierto: true },
  { id: 'p-sup-coacalco', nombre: 'Supervisor de operación', cliente: 'turbo', sede: 'coacalco', departamento: 'turbo', vertical: 'ultima-milla', empresa: 'dstoreco', centroCosto: 'cc-coacalco', horario: 'h1', hcAutorizado: 3, hcOcupado: 3, sueldoBase: 16500, negociable: true, tthObjetivo: 21, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta'], requisitos: ['2 años supervisando personal'], activos: ['Celular', 'Laptop', 'Uniforme', 'Gafete'], abierto: false },
  { id: 'p-alm-mty', nombre: 'Almacenista', cliente: 'bat', sede: 'mty-bat', departamento: 'bat', vertical: 'distribucion', empresa: 'dstoreco', centroCosto: 'cc-mty', horario: 'h2', hcAutorizado: 25, hcOcupado: 21, sueldoBase: 9800, negociable: false, tthObjetivo: 14, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta', 'acta'], requisitos: ['Vive a menos de 30 min', '6 meses en almacén'], activos: ['Uniforme', 'Botas', 'Chaleco', 'Faja', 'Gafete'], abierto: true },
  { id: 'p-mont-tol', nombre: 'Montacarguista', cliente: 'bat', sede: 'tol-bat', departamento: 'bat', vertical: 'distribucion', empresa: 'dstoreco', centroCosto: 'cc-tol', horario: 'h3', hcAutorizado: 8, hcOcupado: 8, sueldoBase: 11500, negociable: true, tthObjetivo: 21, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta', 'acta'], requisitos: ['Certificación de montacargas'], activos: ['Uniforme', 'Botas', 'Casco', 'Chaleco', 'Gafete'], abierto: false },
  { id: 'p-pick-alm', nombre: 'Picker', cliente: 'ds', sede: 'almacen-ds', departamento: 'ds', vertical: 'fulfillment', empresa: 'dstoreco', centroCosto: 'cc-almacen', horario: 'h1', hcAutorizado: 30, hcOcupado: 29, sueldoBase: 8900, negociable: false, tthObjetivo: 10, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta'], requisitos: ['Vive a menos de 30 min'], activos: ['Uniforme', 'Botas', 'Escáner', 'Gafete'], abierto: true },
  { id: 'p-op-patri', nombre: 'Operador de reparto', cliente: 'turbo', sede: 'patriotismo', departamento: 'turbo', vertical: 'ultima-milla', empresa: 'dstoreco', centroCosto: 'cc-patriotismo', horario: 'h2', hcAutorizado: 18, hcOcupado: 18, sueldoBase: 9200, negociable: false, tthObjetivo: 14, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta', 'licencia'], requisitos: ['Licencia tipo A vigente'], activos: ['Celular', 'Uniforme', 'Botas', 'Chaleco', 'Gafete'], abierto: false },
  { id: 'p-aux-rh', nombre: 'Auxiliar de RH', cliente: 'ds', sede: 'almacen-ds', departamento: 'people', vertical: 'corporativo', empresa: 'future', centroCosto: 'cc-corp', horario: 'h5', hcAutorizado: 2, hcOcupado: 1, sueldoBase: 14000, negociable: true, tthObjetivo: 30, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta', 'acta'], requisitos: ['Licenciatura en RH o afín'], activos: ['Laptop', 'Gafete'], abierto: true },
  { id: 'p-analista-fin', nombre: 'Analista de finanzas', cliente: 'ds', sede: 'almacen-ds', departamento: 'finanzas', vertical: 'corporativo', empresa: 'future', centroCosto: 'cc-corp', horario: 'h5', hcAutorizado: 2, hcOcupado: 2, sueldoBase: 19000, negociable: true, tthObjetivo: 30, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta', 'acta'], requisitos: ['Licenciatura en finanzas o contaduría'], activos: ['Laptop', 'Gafete'], abierto: false },
  // Puesto recién creado y todavía sin nadie: sirve para mostrar el borrado de puestos.
  { id: 'p-capturista-alm', nombre: 'Capturista de datos', cliente: 'ds', sede: 'almacen-ds', departamento: 'ds', vertical: 'fulfillment', empresa: 'dstoreco', centroCosto: 'cc-almacen', horario: 'h1', hcAutorizado: 2, hcOcupado: 0, sueldoBase: 10500, negociable: false, tthObjetivo: 14, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta'], requisitos: ['Prepa terminada'], activos: ['Gafete'], abierto: true },
  // Reclutamiento masivo: la operación trae muchas plazas abiertas a la vez. Estas llenan la
  // bolsa para que la lista de Chamba se vea como en temporada alta.
  { id: 'p-op-ajusco', nombre: 'Operador de reparto', cliente: 'turbo', sede: 'ajusco', departamento: 'turbo', vertical: 'ultima-milla', empresa: 'dstoreco', centroCosto: 'cc-ajusco', horario: 'h1', hcAutorizado: 20, hcOcupado: 14, sueldoBase: 9200, negociable: false, tthObjetivo: 14, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta', 'licencia'], requisitos: ['Vive a menos de 30 min', 'Licencia tipo A vigente'], activos: ['Celular', 'Uniforme', 'Botas', 'Chaleco', 'Gafete'], abierto: true },
  { id: 'p-op-toreo', nombre: 'Operador de reparto', cliente: 'turbo', sede: 'toreo', departamento: 'turbo', vertical: 'ultima-milla', empresa: 'dstoreco', centroCosto: 'cc-toreo', horario: 'h2', hcAutorizado: 15, hcOcupado: 11, sueldoBase: 9200, negociable: false, tthObjetivo: 14, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta', 'licencia'], requisitos: ['Licencia tipo A vigente'], activos: ['Celular', 'Uniforme', 'Botas', 'Chaleco', 'Gafete'], abierto: true },
  { id: 'p-op-raza', nombre: 'Operador de reparto', cliente: 'turbo', sede: 'la-raza', departamento: 'turbo', vertical: 'ultima-milla', empresa: 'dstoreco', centroCosto: 'cc-la-raza', horario: 'h1', hcAutorizado: 18, hcOcupado: 13, sueldoBase: 9200, negociable: false, tthObjetivo: 14, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta', 'licencia'], requisitos: ['Vive a menos de 30 min', 'Licencia tipo A vigente'], activos: ['Celular', 'Uniforme', 'Botas', 'Chaleco', 'Gafete'], abierto: true },
  { id: 'p-pack-alm', nombre: 'Empacador', cliente: 'ds', sede: 'almacen-ds', departamento: 'ds', vertical: 'fulfillment', empresa: 'dstoreco', centroCosto: 'cc-almacen', horario: 'h2', hcAutorizado: 20, hcOcupado: 15, sueldoBase: 8700, negociable: false, tthObjetivo: 10, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta'], requisitos: ['Sin experiencia: aquí te enseñamos'], activos: ['Uniforme', 'Botas', 'Gafete'], abierto: true },
  { id: 'p-aux-inv-alm', nombre: 'Auxiliar de inventarios', cliente: 'ds', sede: 'almacen-ds', departamento: 'inventarios', vertical: 'fulfillment', empresa: 'dstoreco', centroCosto: 'cc-almacen', horario: 'h1', hcAutorizado: 4, hcOcupado: 2, sueldoBase: 11200, negociable: false, tthObjetivo: 14, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta'], requisitos: ['Prepa terminada', '6 meses en almacén'], activos: ['Uniforme', 'Botas', 'Escáner', 'Gafete'], abierto: true },
  { id: 'p-sup-almacen', nombre: 'Supervisor de almacén', cliente: 'ds', sede: 'almacen-ds', departamento: 'ds', vertical: 'fulfillment', empresa: 'dstoreco', centroCosto: 'cc-almacen', horario: 'h2', hcAutorizado: 3, hcOcupado: 1, sueldoBase: 15800, negociable: true, tthObjetivo: 21, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta'], requisitos: ['2 años supervisando personal'], activos: ['Celular', 'Uniforme', 'Botas', 'Gafete'], abierto: true },
  { id: 'p-chofer-tol', nombre: 'Chofer de reparto', cliente: 'bat', sede: 'tol-bat', departamento: 'bat', vertical: 'distribucion', empresa: 'dstoreco', centroCosto: 'cc-tol', horario: 'h1', hcAutorizado: 10, hcOcupado: 7, sueldoBase: 12500, negociable: false, tthObjetivo: 21, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta', 'licencia'], requisitos: ['Licencia tipo B vigente', '1 año manejando camioneta'], activos: ['Celular', 'Uniforme', 'Botas', 'Chaleco', 'Gafete'], abierto: true },
  // Sin sueldo publicado todavía (sueldoBase 0): así se ve una vacante que no lo menciona.
  { id: 'p-limp-coacalco', nombre: 'Auxiliar de limpieza', cliente: 'turbo', sede: 'coacalco', departamento: 'turbo', vertical: 'ultima-milla', empresa: 'dstoreco', centroCosto: 'cc-coacalco', horario: 'h4', hcAutorizado: 4, hcOcupado: 2, sueldoBase: 8600, negociable: true, tthObjetivo: 10, documentos: ['ine', 'curp', 'csf', 'nss', 'domicilio', 'cuenta'], requisitos: ['Sin experiencia: aquí te enseñamos'], activos: ['Uniforme', 'Botas', 'Gafete'], abierto: true },
]

export type EtapaSeleccion = 'nuevo' | 'contactado' | 'documentos' | 'entrevista' | 'pruebas' | 'oferta' | 'a-alta'
export const etapasSeleccion: { id: EtapaSeleccion; nombre: string }[] = [
  { id: 'nuevo', nombre: 'Nuevo' },
  { id: 'contactado', nombre: 'Contactado' },
  { id: 'documentos', nombre: 'Documentos' },
  { id: 'entrevista', nombre: 'Entrevista' },
  { id: 'pruebas', nombre: 'Pruebas' },
  { id: 'oferta', nombre: 'Oferta' },
  { id: 'a-alta', nombre: 'Pasa a alta' },
]

export interface Candidato {
  id: string; nombre: string; telefono: string; municipio: string; distanciaMin: number
  experiencia: string; origen: 'Facebook' | 'Link directo' | 'Referido' | 'Reingreso'
  puesto?: string; etapa: EtapaSeleccion; fecha: string; alerta?: 'lista-negra' | 'reingreso'
}
export const candidatos: Candidato[] = [
  { id: 'c1', nombre: 'Luis Alberto Mendoza Ríos', telefono: '55 1234 5678', municipio: 'Coacalco', distanciaMin: 12, experiencia: '2 años en reparto', origen: 'Facebook', puesto: 'p-op-coacalco', etapa: 'entrevista', fecha: '2026-10-24' },
  { id: 'c2', nombre: 'Karla Daniela Ortiz Vega', telefono: '55 2345 6789', municipio: 'Tultitlán', distanciaMin: 22, experiencia: '1 año en almacén', origen: 'Link directo', puesto: 'p-op-coacalco', etapa: 'pruebas', fecha: '2026-10-22' },
  { id: 'c3', nombre: 'Jorge Iván Salinas Cruz', telefono: '81 3456 7890', municipio: 'Monterrey', distanciaMin: 18, experiencia: '8 meses montacargas', origen: 'Facebook', puesto: 'p-alm-mty', etapa: 'oferta', fecha: '2026-10-20' },
  { id: 'c4', nombre: 'María Fernanda Luna Pérez', telefono: '81 4567 8901', municipio: 'Guadalupe', distanciaMin: 25, experiencia: 'Sin experiencia', origen: 'Referido', puesto: 'p-alm-mty', etapa: 'nuevo', fecha: '2026-10-28' },
  { id: 'c5', nombre: 'Ricardo Emilio Torres Nava', telefono: '55 5678 9012', municipio: 'Azcapotzalco', distanciaMin: 9, experiencia: '3 años en picking', origen: 'Reingreso', puesto: 'p-pick-alm', etapa: 'a-alta', fecha: '2026-10-19', alerta: 'reingreso' },
  { id: 'c6', nombre: 'Ana Sofía Herrera Campos', telefono: '55 6789 0123', municipio: 'Ecatepec', distanciaMin: 35, experiencia: '1 año en reparto', origen: 'Facebook', puesto: 'p-op-coacalco', etapa: 'contactado', fecha: '2026-10-26' },
  { id: 'c7', nombre: 'Héctor Manuel Pacheco Gil', telefono: '55 7890 1234', municipio: 'Tlalnepantla', distanciaMin: 20, experiencia: '2 años en almacén', origen: 'Facebook', puesto: 'p-pick-alm', etapa: 'entrevista', fecha: '2026-10-25', alerta: 'lista-negra' },
  { id: 'c8', nombre: 'Valeria Ximena Rojas León', telefono: '72 8901 2345', municipio: 'Metepec', distanciaMin: 15, experiencia: 'Auxiliar administrativo', origen: 'Link directo', puesto: 'p-aux-rh', etapa: 'entrevista', fecha: '2026-10-23' },
  { id: 'c9', nombre: 'Diego Armando Fuentes Solís', telefono: '55 9012 3456', municipio: 'Coacalco', distanciaMin: 6, experiencia: '6 meses en reparto', origen: 'Facebook', puesto: 'p-op-coacalco', etapa: 'nuevo', fecha: '2026-10-29' },
  { id: 'c10', nombre: 'Paola Guadalupe Castro Ruiz', telefono: '81 0123 4567', municipio: 'San Nicolás', distanciaMin: 28, experiencia: '1 año en almacén', origen: 'Facebook', puesto: 'p-alm-mty', etapa: 'contactado', fecha: '2026-10-27' },
  // Miguel Ángel (e2) ya trabaja aquí y se está moviendo de puesto: es el empleado que trae
  // Chamba en la demo, y así sus dos procesos se ven igual aquí y en People.
  { id: 'c11', nombre: 'Miguel Ángel Flores Díaz', telefono: '55 3344 5566', municipio: 'Coacalco', distanciaMin: 10, experiencia: '1 año en reparto en Daystore', origen: 'Referido', puesto: 'p-capturista-alm', etapa: 'oferta', fecha: '2026-11-18' },
  { id: 'c12', nombre: 'Miguel Ángel Flores Díaz', telefono: '55 3344 5566', municipio: 'Coacalco', distanciaMin: 10, experiencia: '1 año en reparto en Daystore', origen: 'Referido', puesto: 'p-pick-alm', etapa: 'a-alta', fecha: '2026-11-25' },
  // Un proceso que no se dio: sirve para mostrar cómo se le explica a la persona.
  { id: 'c13', nombre: 'Miguel Ángel Flores Díaz', telefono: '55 3344 5566', municipio: 'Coacalco', distanciaMin: 10, experiencia: '1 año en reparto en Daystore', origen: 'Referido', puesto: 'p-sup-almacen', etapa: 'entrevista', fecha: '2026-10-15' },
]

export type EstadoColaborador = 'Activo' | 'En proceso de baja' | 'Baja' | 'Suspendido'
export interface Colaborador {
  id: string; numero: string; nombre: string; curp: string; rfc: string; nss: string
  puesto: string; tenant: string; estado: EstadoColaborador; ingreso: string; sueldo: number
  odoo: 'Sincronizado' | 'Pendiente' | 'No aplica' | 'Error'; documentosCompletos: boolean
}
export const colaboradores: Colaborador[] = [
  { id: 'e1', numero: 'DS-10231', nombre: 'Juan Carlos Ramírez Ortega', curp: 'RAOJ900512HMCMRN04', rfc: 'RAOJ900512KX3', nss: '12169012345', puesto: 'p-sup-coacalco', tenant: 'daystore', estado: 'Activo', ingreso: '2023-03-15', sueldo: 17800, odoo: 'Sincronizado', documentosCompletos: true },
  { id: 'e2', numero: 'DS-10877', nombre: 'Miguel Ángel Flores Díaz', curp: 'FODM950220HMCLZG09', rfc: 'FODM950220T41', nss: '21149512345', puesto: 'p-op-coacalco', tenant: 'daystore', estado: 'Activo', ingreso: '2025-11-02', sueldo: 9800, odoo: 'Sincronizado', documentosCompletos: true },
  { id: 'e3', numero: 'DS-11042', nombre: 'Laura Patricia Gómez Silva', curp: 'GOSL980714MNLMLR02', rfc: 'GOSL980714PA2', nss: '43169812345', puesto: 'p-alm-mty', tenant: 'daystore', estado: 'Activo', ingreso: '2026-02-10', sueldo: 9800, odoo: 'Sincronizado', documentosCompletos: false },
  { id: 'e4', numero: 'DS-11210', nombre: 'Óscar Eduardo Vargas Peña', curp: 'VAPO920303HMCRXS01', rfc: 'VAPO920303MZ8', nss: '15119212345', puesto: 'p-mont-tol', tenant: 'daystore', estado: 'En proceso de baja', ingreso: '2024-06-01', sueldo: 12100, odoo: 'Sincronizado', documentosCompletos: true },
  { id: 'e5', numero: 'DS-11388', nombre: 'Daniela Alejandra Ruiz Méndez', curp: 'RUMD000101MDFZNN06', rfc: 'RUMD000101QW5', nss: '32170012345', puesto: 'p-pick-alm', tenant: 'daystore', estado: 'Activo', ingreso: '2026-09-28', sueldo: 8900, odoo: 'Pendiente', documentosCompletos: true },
  { id: 'e6', numero: 'DS-11401', nombre: 'Fernando Javier Morales Cano', curp: 'MOCF970808HDFRNR03', rfc: 'MOCF970808HT2', nss: '18149712345', puesto: 'p-op-patri', tenant: 'daystore', estado: 'Activo', ingreso: '2026-10-05', sueldo: 9200, odoo: 'Error', documentosCompletos: true },
  { id: 'e7', numero: 'DS-09875', nombre: 'Gabriela Isabel Navarro Soto', curp: 'NASG880415MDFVTB07', rfc: 'NASG880415LM9', nss: '27108812345', puesto: 'p-aux-rh', tenant: 'daystore', estado: 'Activo', ingreso: '2022-01-17', sueldo: 15200, odoo: 'Sincronizado', documentosCompletos: true },
  { id: 'e8', numero: 'DS-10544', nombre: 'Roberto Iván Castillo Lara', curp: 'CALR910930HMCSRB05', rfc: 'CALR910930AB4', nss: '33119112345', puesto: 'p-analista-fin', tenant: 'daystore', estado: 'Activo', ingreso: '2024-08-12', sueldo: 20500, odoo: 'Sincronizado', documentosCompletos: true },
  { id: 'e9', numero: 'PR-00112', nombre: 'Alejandro Benítez Uribe', curp: 'BEUA960612HMCNRL08', rfc: 'BEUA960612XY1', nss: '41149612345', puesto: 'p-pick-alm', tenant: 'logistica-agil', estado: 'Activo', ingreso: '2026-07-01', sueldo: 0, odoo: 'No aplica', documentosCompletos: true },
  { id: 'e10', numero: 'PR-00113', nombre: 'Brenda Lizbeth Aguilar Mora', curp: 'AUMB990902MMCGRR04', rfc: 'AUMB990902FG7', nss: '52179912345', puesto: 'p-pick-alm', tenant: 'logistica-agil', estado: 'Activo', ingreso: '2026-08-15', sueldo: 0, odoo: 'No aplica', documentosCompletos: false },
  { id: 'e11', numero: 'PR-00204', nombre: 'Carlos Humberto Estrada Vela', curp: 'EAVC930127HNLSLR02', rfc: 'EAVC930127JK3', nss: '61139312345', puesto: 'p-alm-mty', tenant: 'talento-operativo', estado: 'Activo', ingreso: '2026-05-20', sueldo: 0, odoo: 'No aplica', documentosCompletos: true },
  { id: 'e12', numero: 'DS-08761', nombre: 'Sergio Adrián Domínguez Rey', curp: 'DORS850320HMCMYR09', rfc: 'DORS850320PQ6', nss: '11108512345', puesto: 'p-op-coacalco', tenant: 'daystore', estado: 'Baja', ingreso: '2021-04-12', sueldo: 9200, odoo: 'Sincronizado', documentosCompletos: true },
]

export interface Proveedor {
  id: string; nombre: string; servicio: string; sedes: string[]; implants: number
  documentosCompletos: number; contacto: string
}
export const proveedores: Proveedor[] = [
  { id: 'logistica-agil', nombre: 'Logística Ágil SA de CV', servicio: 'Surtido y empaque en temporada alta', sedes: ['almacen-ds'], implants: 24, documentosCompletos: 91, contacto: 'contacto@logisticaagil.example' },
  { id: 'talento-operativo', nombre: 'Talento Operativo MX', servicio: 'Carga y descarga', sedes: ['mty-bat', 'tol-bat'], implants: 16, documentosCompletos: 75, contacto: 'rh@talentoop.example' },
  { id: 'servicios-norte', nombre: 'Servicios Integrales del Norte', servicio: 'Limpieza y mantenimiento', sedes: ['mty-bat'], implants: 6, documentosCompletos: 100, contacto: 'admin@sinorte.example' },
]

export const formatoMoneda = (n: number) =>
  n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })

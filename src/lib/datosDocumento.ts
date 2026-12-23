// Los datos que People necesita de cada documento: cuáles son, cómo se revisan y cómo se toman de lo que leyó el OCR.
// Si el OCR no puede, son los mismos campos que la persona o RH llenan a mano.
// Este archivo es igual en People y en Chamba (`src/lib/datosDocumento.ts`): si lo cambias, cópialo allá.

export type CampoDoc =
  | 'nombres' | 'apellidoPaterno' | 'apellidoMaterno' | 'curp' | 'rfc' | 'cpFiscal' | 'nss' | 'lugarNacimiento'
  | 'calle' | 'numExterior' | 'numInterior' | 'colonia' | 'cp' | 'municipio' | 'estado' | 'clabe' | 'titular'
export type ValoresDoc = Partial<Record<CampoDoc, string>>

/** Lo que quedó guardado de un documento. */
export interface DatosDocumento {
  /** El archivo del que salieron. Si se sube otro, se vuelven a leer. Sin valor: RH los escribió sin archivo. */
  archivo?: string
  valores: ValoresDoc
  /** `ocr`: tal como se leyeron. `mano`: alguien los escribió o los corrigió. */
  origen: 'ocr' | 'mano'
  por: 'persona' | 'rh'
  /** Cuándo (ms): entre lo de la persona y lo de RH, vale lo último. */
  ms: number
}

export interface DefCampoDoc { campo: CampoDoc; etiqueta: string; opcional?: boolean; digitos?: number; mayusculas?: boolean; max?: number; opciones?: string[] }

export const ESTADOS_MX = [
  'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua', 'Ciudad de México',
  'Coahuila', 'Colima', 'Durango', 'Estado de México', 'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'Michoacán',
  'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa',
  'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas',
]
const EXTRANJERO = 'Nació en el extranjero'

const NOMBRE: DefCampoDoc[] = [
  { campo: 'nombres', etiqueta: 'Nombre(s)' },
  { campo: 'apellidoPaterno', etiqueta: 'Apellido paterno' },
  { campo: 'apellidoMaterno', etiqueta: 'Apellido materno', opcional: true },
]
const CURP: DefCampoDoc = { campo: 'curp', etiqueta: 'CURP', mayusculas: true, max: 18 }

/** Id del documento (el mismo en las dos apps) → sus datos. Los que no están aquí solo se guardan. */
export const CAMPOS_DOC: Record<string, DefCampoDoc[]> = {
  ine: [...NOMBRE, CURP],
  curp: [CURP],
  csf: [{ campo: 'rfc', etiqueta: 'RFC', mayusculas: true, max: 13 }, { campo: 'cpFiscal', etiqueta: 'Código postal fiscal', digitos: 5 }],
  nss: [{ campo: 'nss', etiqueta: 'Número de seguridad social', digitos: 11 }],
  acta: [{ campo: 'lugarNacimiento', etiqueta: 'Estado donde nació', opciones: [...ESTADOS_MX, EXTRANJERO] }],
  domicilio: [
    { campo: 'calle', etiqueta: 'Calle' },
    { campo: 'numExterior', etiqueta: 'Número exterior (o S/N)', max: 10 },
    { campo: 'numInterior', etiqueta: 'Número interior', opcional: true, max: 10 },
    { campo: 'colonia', etiqueta: 'Colonia' },
    { campo: 'cp', etiqueta: 'Código postal', digitos: 5 },
    { campo: 'municipio', etiqueta: 'Municipio o alcaldía' },
    { campo: 'estado', etiqueta: 'Estado', opciones: ESTADOS_MX },
  ],
  cuenta: [{ campo: 'clabe', etiqueta: 'CLABE', digitos: 18 }, { campo: 'titular', etiqueta: 'A nombre de', opcional: true }],
}
export const camposDe = (doc: string): DefCampoDoc[] => CAMPOS_DOC[doc] ?? []

// ─── Revisión: las mismas reglas con las que Odoo acepta el alta ────────────

const ALFA_CURP = '0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'
const ALFA_RFC = '0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ Ñ'
const suma = (t: string, f: (c: string, i: number) => number) => [...t].reduce((s, c, i) => s + f(c, i), 0)

const curpBien = (v: string) => /^[A-Z][AEIOUX][A-Z]{2}\d{6}[HM][A-Z]{5}[A-Z\d]\d$/.test(v)
  && (10 - (suma(v.slice(0, 17), (c, i) => ALFA_CURP.indexOf(c) * (18 - i)) % 10)) % 10 === Number(v[17])
const rfcBien = (v: string) => /^[A-ZÑ&]{4}\d{6}[A-Z\d]{3}$/.test(v)
  && ALFA_RFC[(((11 - suma(v.slice(0, 12), (c, i) => ALFA_RFC.indexOf(c) * (13 - i))) % 11) + 11) % 11] === v[12]
const nssBien = (v: string) => {
  const s = suma([...v.slice(0, 10)].reverse().join(''), (c, i) => { const n = Number(c) * (i % 2 ? 1 : 2); return n > 9 ? n - 9 : n })
  return (10 - (s % 10)) % 10 === Number(v[10])
}
const clabeBien = (v: string) => (10 - (suma(v.slice(0, 17), (c, i) => (Number(c) * [3, 7, 1][i % 3]) % 10) % 10)) % 10 === Number(v[17])

/** Qué está mal en un dato, o undefined si está bien. */
export function errorDato(def: DefCampoDoc, valor?: string): string | undefined {
  const v = (valor ?? '').trim()
  if (!v) return def.opcional ? undefined : 'Falta este dato'
  if (def.digitos && !new RegExp(`^\\d{${def.digitos}}$`).test(v)) return `Lleva ${def.digitos} números; van ${v.replace(/\D/g, '').length}`
  if (def.campo === 'curp' && !curpBien(v)) return v.length === 18 ? 'Esa CURP no existe: revisa letra por letra' : `Lleva 18 caracteres; van ${v.length}`
  if (def.campo === 'rfc' && !rfcBien(v)) return v.length === 13 ? 'Ese RFC no existe: revisa letra por letra' : `Con homoclave lleva 13 caracteres; van ${v.length}`
  if (def.campo === 'nss' && !nssBien(v)) return 'Ese número no existe: revisa que no falte o sobre un número'
  if (def.campo === 'clabe' && !clabeBien(v)) return 'Esa CLABE no existe: revisa que no falte o sobre un número'
  if (def.opciones && !def.opciones.includes(v)) return 'Elige una opción'
}
export const erroresDe = (doc: string, v: ValoresDoc) =>
  Object.fromEntries(camposDe(doc).flatMap(d => { const e = errorDato(d, v[d.campo]); return e ? [[d.campo, e]] : [] })) as ValoresDoc
export const completo = (doc: string, v: ValoresDoc) => Object.keys(erroresDe(doc, v)).length === 0

/** Lo que se escribe en un campo, ya con su forma (solo números, mayúsculas). */
export function limpiarDato(def: DefCampoDoc, texto: string): string {
  if (def.digitos) return texto.replace(/\D/g, '').slice(0, def.digitos)
  const t = def.mayusculas ? texto.toUpperCase().replace(/\s/g, '') : texto
  return def.max ? t.slice(0, def.max) : t
}

// ─── Del OCR a estos campos ─────────────────────────────────────────────────

const DEL_OCR: Record<string, Partial<Record<CampoDoc, string>>> = {
  ine: { nombres: 'given_names', apellidoPaterno: 'paternal_surname', apellidoMaterno: 'maternal_surname', curp: 'curp' },
  curp: { curp: 'curp' },
  csf: { rfc: 'rfc', cpFiscal: 'tax_postal_code' },
  nss: { nss: 'nss' },
  acta: { lugarNacimiento: 'birth_state' },
  domicilio: {
    calle: 'address.street', numExterior: 'address.exterior_number', numInterior: 'address.interior_number', colonia: 'address.neighborhood',
    cp: 'postal_code', municipio: 'address.municipality', estado: 'address.state',
  },
  cuenta: { clabe: 'clabe', titular: 'holder' },
}

const plano = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim()
const APODOS: Record<string, string> = {
  CDMX: 'Ciudad de México', 'C D M X': 'Ciudad de México', DF: 'Ciudad de México', 'D F': 'Ciudad de México', 'DISTRITO FEDERAL': 'Ciudad de México',
  MEXICO: 'Estado de México', MEX: 'Estado de México', 'EDO DE MEXICO': 'Estado de México', 'EDO MEX': 'Estado de México', EDOMEX: 'Estado de México',
  'NUEVO LEON': 'Nuevo León', NL: 'Nuevo León', 'N L': 'Nuevo León', 'COAHUILA DE ZARAGOZA': 'Coahuila', 'MICHOACAN DE OCAMPO': 'Michoacán',
  'VERACRUZ DE IGNACIO DE LA LLAVE': 'Veracruz', 'NACIDO EN EL EXTRANJERO': EXTRANJERO,
}
export const estadoMx = (t: string): string => ESTADOS_MX.find(e => plano(e) === plano(t)) ?? APODOS[plano(t)] ?? ''

const en = (o: Record<string, unknown>, ruta: string): unknown =>
  ruta.split('.').reduce<unknown>((x, k) => (x && typeof x === 'object' ? (x as Record<string, unknown>)[k] : undefined), o)

/** Los campos de este documento con lo que leyó el OCR. Lo que no se leyó no viene. */
export function desdeOcr(doc: string, datos: Record<string, unknown>): ValoresDoc {
  const v: ValoresDoc = {}
  for (const def of camposDe(doc)) {
    const leido = en(datos, DEL_OCR[doc]?.[def.campo] ?? '')
    if (typeof leido !== 'string' && typeof leido !== 'number') continue
    const texto = def.opciones ? estadoMx(String(leido)) : limpiarDato(def, String(leido).trim())
    if (texto) v[def.campo] = texto
  }
  return v
}

/** Todo lo leído de una persona, junto. Si un dato viene en dos documentos (la CURP), vale el suyo. */
export function valoresJuntos(datos?: Record<string, DatosDocumento>): ValoresDoc {
  const orden = ['ine', 'acta', 'cuenta', 'domicilio', 'nss', 'csf', 'curp']
  return Object.assign({}, ...orden.map(d => datos?.[d]?.valores ?? {})) as ValoresDoc
}

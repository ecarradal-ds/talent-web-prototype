// Los documentos que se le piden a la persona al quedar, dichos como se los diría alguien
// que la quiere ayudar. El catálogo de RH ya dice cuáles pide cada puesto y qué son; aquí
// está cómo se los explicamos y dónde los consigue.

import { tiposDocumento, type TipoDocumento } from './catalogos'
import type { Puesto } from './personas'

/** Qué es y de dónde se saca, en un renglón. */
export const comoConseguirlo: Record<string, string> = {
  'cert-montacargas': 'Te lo da el curso de operador de montacargas. Si no lo tienes, avísale a RH.',
  ine: 'Tu credencial para votar, de los dos lados y que se lea bien tu nombre.',
  curp: 'La hoja de tu CURP. Se baja gratis de la página del gobierno.',
  csf: 'Tu constancia de situación fiscal, la que trae el código QR. Se baja del SAT con tu RFC y contraseña.',
  nss: 'Tu número de seguridad social. Se baja de la página del IMSS.',
  domicilio: 'Un recibo de luz, agua o teléfono de los últimos tres meses. De ahí sale tu domicilio.',
  cuenta: 'La carátula de tu estado de cuenta, donde se vea tu CLABE.',
  acta: 'Tu acta de nacimiento. Sirve la que se baja de internet.',
  licencia: 'Tu licencia de conducir vigente.',
}

/** Para qué lo queremos, cuando el documento es de los delicados. */
export const paraQue: Record<string, string> = {
  cuenta: 'Solo la usamos para depositarte tu sueldo.',
  nss: 'Es para darte de alta en el IMSS.',
  csf: 'Es para tu alta ante el SAT.',
}

/**
 * Lo único que se pide para pasar a entrevista (D-37, CH-14): la foto de su INE (RH la revisa a mano). La CURP viene en ella.
 * La constancia fiscal, de donde sale su RFC, se pide al contratar (ahí se lee su QR en el SAT), con el acta, el
 * comprobante, el NSS y la cuenta.
 */
export function documentosEsenciales(): TipoDocumento[] {
  return ['ine']
    .map(id => tiposDocumento.find(t => t.id === id))
    .filter((t): t is TipoDocumento => Boolean(t))
}

/** Los de todo ingreso de fábrica, mientras People no mande los suyos. */
export const IDS_INGRESO = ['csf', 'curp', 'acta', 'domicilio', 'nss', 'cuenta']

/** Lo que RH eligió en People (Configuración › Documentos). Mismo contrato que `DocumentosPuente` de People. */
export interface DocumentoPedido { id: string; nombre: string; obligatorio: boolean }
export interface DocumentosPedidos { ingreso: DocumentoPedido[]; puesto: DocumentoPedido[] }
let pedidos: DocumentosPedidos | undefined
export const fijarDocumentosPedidos = (d?: DocumentosPedidos) => { pedidos = d }

const comoTipo = (d: DocumentoPedido): TipoDocumento =>
  ({ ...(tiposDocumento.find(t => t.id === d.id) ?? { campos: [], validaciones: [], seguridad: 'Normal', descripcionIA: '', obligatorioEn: 0 }), id: d.id, nombre: d.nombre })

export const documentosDeIngreso = (): TipoDocumento[] => pedidos
  ? pedidos.ingreso.map(comoTipo)
  : IDS_INGRESO.map(id => tiposDocumento.find(t => t.id === id)).filter((t): t is TipoDocumento => Boolean(t))

/** Los que elige el puesto al crearlo (licencia, certificados…), fuera de los esenciales y los de todo ingreso. */
export function documentosDelPuesto(puesto: Puesto): TipoDocumento[] {
  if (pedidos) return pedidos.puesto.filter(d => puesto.documentos.includes(d.id)).map(comoTipo)
  const fuera = [...documentosEsenciales().map(d => d.id), ...IDS_INGRESO]
  return documentosDe(puesto).filter(d => !fuera.includes(d.id))
}

/** Un opcional se ofrece, pero no cuenta en lo que falta ni frena el ingreso. */
export const esOpcional = (id: string) => [...(pedidos?.ingreso ?? []), ...(pedidos?.puesto ?? [])].some(d => d.id === id && !d.obligatorio)

/** Lo que se pide ya en el ingreso: los de todo ingreso más los del puesto. Incluye los opcionales. */
export const documentosExtras = (puesto: Puesto): TipoDocumento[] => [...documentosDeIngreso(), ...documentosDelPuesto(puesto)]
/** De esos, los que sí tiene que entregar. */
export const documentosObligatorios = (puesto: Puesto): TipoDocumento[] => documentosExtras(puesto).filter(d => !esOpcional(d.id))

/** Los documentos que pide este puesto, en el orden en que conviene pedirlos. */
export function documentosDe(puesto: Puesto): TipoDocumento[] {
  return puesto.documentos
    .map(id => tiposDocumento.find(t => t.id === id) ?? creadoPorRH(id))
    .filter((t): t is TipoDocumento => Boolean(t))
}

/** RH puede crear documentos al armar la vacante; llegan como `nuevo:<nombre>`. */
function creadoPorRH(id: string): TipoDocumento | undefined {
  if (!id.startsWith('nuevo:')) return undefined
  return { id, nombre: id.slice(6), campos: [], validaciones: [], seguridad: 'Normal', descripcionIA: '', obligatorioEn: 0 }
}

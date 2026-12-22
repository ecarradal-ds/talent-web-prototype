// Qué claves de `localStorage` se comparten en la base (lo que hace cada candidato, visible para RH
// y para quien abra Chamba en otro teléfono) y cuáles se quedan en este navegador.
// Las del candidato van por teléfono o por id de solicitud, así que no chocan entre personas.

const COMPARTIDAS = new Set([
  'chamba-solicitudes', 'chamba-ofertas', 'chamba-documentos', 'chamba-ingreso', 'chamba-entrevistas', 'chamba-reagendar',
  'chamba-etapas', 'chamba-cerrados', 'chamba-perfiles', 'chamba-preguntas', 'chamba-cuentas',
  // Lo que hizo con las acciones que RH le pidió (src/lib/acciones.ts).
  'chamba-acciones',
])

export const esCompartida = (clave: string) => COMPARTIDAS.has(clave)

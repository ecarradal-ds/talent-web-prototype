import type { ProcesoPuente } from './puente'

// La verificación de identidad antes de la entrevista (retro de Eduardo, 2026-12-21): la persona solo sube la foto de
// su INE. La CURP ya viene ahí y el RFC sale de su constancia fiscal, así que no se le pide escribir ninguno. RH ve la
// foto en People y revisa que el nombre y los apellidos coincidan: pasa, se la regresa con el motivo o la rechaza.

/**
 * En qué va su verificación de identidad, visto desde Chamba:
 * - `corregir`: RH le regresó su INE (con el motivo en `identidadMotivo`).
 * - `verificada`: RH la aprobó en People. Lo siguiente es su entrevista.
 * - `revisando`: ya la mandó y RH la está viendo.
 * - `pendiente`: todavía no la manda.
 */
export type EstadoIdentidad = 'pendiente' | 'revisando' | 'verificada' | 'corregir'

export function estadoIdentidad(o: { web?: ProcesoPuente; enviado: boolean }): EstadoIdentidad {
  if (o.web?.docs?.ine === 'revisar') return 'corregir'
  if (o.web?.identidadValidada || o.web?.docs?.ine === 'validado') return 'verificada'
  return o.enviado ? 'revisando' : 'pendiente'
}

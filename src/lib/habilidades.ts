import type { Puesto } from '@/data/personas'

/** Una habilidad que pide la vacante y, si RH lo puso, los años mínimos de experiencia en ella. */
export interface HabilidadPedida { nombre: string; anios?: number }

/**
 * Las habilidades del puesto con sus años mínimos (`habilidadesAnios`, lo publica People por el
 * puente). Los puestos de antes no traen años: salen solo con el nombre.
 */
export function habilidadesDe(puesto: Puesto): HabilidadPedida[] {
  return (puesto.habilidades ?? []).map(nombre => {
    const anios = puesto.habilidadesAnios?.[nombre]
    return { nombre, anios: typeof anios === 'number' && anios > 0 ? anios : undefined }
  })
}

/** «4+ años», «1+ año», «6+ meses». */
export function textoAnios(anios: number) {
  if (anios < 1) return `${Math.max(1, Math.round(anios * 12))}+ meses`
  return anios === 1 ? '1+ año' : `${anios}+ años`
}

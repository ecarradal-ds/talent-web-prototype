// Los datos de ejemplo se armaron alrededor del martes 24/11/2026. Para que no se vean viejos, sus fechas
// recientes se recorren los días que han pasado desde entonces: las distancias entre una y otra no cambian.

const BASE_DEMO = '2026-11-24'

const aUTC = (iso: string) => {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number)
  return Date.UTC(a, m - 1, d)
}
const deUTC = (t: number) => new Date(t).toISOString().slice(0, 10)

/** Días que han pasado desde el día base del demo (nunca negativo). */
export const DESFASE_DEMO = Math.max(0, Math.round((aUTC(new Date().toLocaleDateString('en-CA')) - aUTC(BASE_DEMO)) / 86400000))

/** Una fecha de ejemplo ('aaaa-mm-dd', con o sin ' hh:mm') recorrida al día de hoy. */
export const alDia = (iso: string) => deUTC(aUTC(iso) + DESFASE_DEMO * 86400000) + iso.slice(10)

// Formulario de retro del prototipo: el mismo de People (Google Forms «Prototipo de People · Tu
// retro», creado el 2026-12-08). Copiado de `src/components/proto/retro.ts` de
// people-management-prototype: si allá cambian el id, los entry o las opciones, cámbialos aquí.

export const FORMULARIO_RETRO = {
  id: '1FAIpQLSdb0Tx-f8LakGU-fj7-zvATImh37UUo8xM_R4d2MwTlQCtyHw',
  entradas: {
    pantalla: 'entry.658688114',
    liga: 'entry.2010247300',
  },
}

/**
 * Opción de «¿En qué pantalla estabas?» para todo Chamba, con el texto exacto del formulario.
 * El formulario todavía no tiene una opción de Chamba, así que va como «Otra»; la liga que se
 * prellena dice la ruta exacta. Cuando el formulario tenga la suya, se cambia solo aquí.
 */
export const PANTALLA_CHAMBA = 'Otra'

export function pantallaDeRuta(ruta: string): string {
  void ruta // hoy todas las rutas de Chamba van a la misma opción
  return PANTALLA_CHAMBA
}

/** Liga al formulario con la pantalla y la liga ya escritas. Sin nombre: quien entra a Chamba no es del equipo. */
export function ligaRetro(opts: { ruta: string; liga: string }) {
  const { id, entradas } = FORMULARIO_RETRO
  const p = new URLSearchParams({ usp: 'pp_url' })
  p.set(entradas.pantalla, pantallaDeRuta(opts.ruta))
  p.set(entradas.liga, opts.liga)
  return `https://docs.google.com/forms/d/e/${id}/viewform?${p.toString()}`
}

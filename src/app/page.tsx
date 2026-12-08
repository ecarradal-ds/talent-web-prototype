import { redirect } from 'next/navigation'

/** Chamba abre en Vacantes: es lo primero que el candidato viene a ver. */
export default function RaizPage() {
  redirect('/vacantes')
}

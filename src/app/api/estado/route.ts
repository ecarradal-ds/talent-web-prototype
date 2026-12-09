import { COL } from '@/lib/servidor/mongo'
import { guardarEstado, leerEstado } from '@/lib/servidor/estado'

export const dynamic = 'force-dynamic'

export const GET = (req: Request) => leerEstado(COL.estado, req)
export const PUT = (req: Request) => guardarEstado(COL.estado, req)

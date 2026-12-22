'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, Check, CheckCircle2, RefreshCw, ScanFace, X } from 'lucide-react'
import { Badge, Button, Card, Dialog, DialogContent, DialogTitle } from '@/components/ds'
import { guardarPerfil, usePerfil } from '@/lib/perfil'
import { ALTO, ANCHO, ARREGLO, CONDICIONES_SELFIE, revisarFoto, selfieDeMuestra, type CondicionSelfie } from '@/lib/selfie'
import { fecha } from '@/data/vacantes'

/**
 * La tarjeta de la selfie. Vive en dos lugares: en sus datos, opcional, para mejorar sus posibilidades; y en
 * sus documentos del ingreso, donde es obligatoria para cerrar su alta. Es la misma foto: si ya la tomó, cuenta.
 */
export function TuSelfie({ obligatoria = false }: { obligatoria?: boolean }) {
  const perfil = usePerfil()
  const [abierta, setAbierta] = useState(false)
  const selfie = perfil.selfie

  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        {selfie ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={selfie.foto} alt="Tu selfie" className="h-20 w-16 shrink-0 rounded-lg object-cover" />
        ) : (
          <span className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <ScanFace className="h-8 w-8" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
            Tu selfie
            {selfie
              ? <Badge size="sm" variant="success">Lista</Badge>
              : <Badge size="sm" variant={obligatoria ? 'warning' : 'default'}>{obligatoria ? 'Obligatoria' : 'Opcional'}</Badge>}
          </p>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {selfie
              ? `La tomaste el ${fecha(selfie.tomada)}. Es la foto de tu expediente y con la que checas tu entrada.`
              : obligatoria
                ? 'La necesitamos para tu alta: es la foto de tu expediente y con la que checas tu entrada.'
                : 'Si la tomas ahora, el día que quedes ya no te la pedimos.'}
          </p>
        </div>
      </div>
      <Button
        variant={selfie ? 'secondary' : 'primary'} size="lg" fullWidth
        leftIcon={selfie ? <RefreshCw aria-hidden="true" /> : <Camera aria-hidden="true" />}
        onClick={() => setAbierta(true)}
      >
        {selfie ? 'Tomar otra' : 'Tomar mi selfie'}
      </Button>
      {abierta && (
        <TomarSelfie
          cerrar={() => setAbierta(false)}
          listo={foto => { guardarPerfil({ selfie: { foto, tomada: new Date().toLocaleDateString('en-CA') } }); setAbierta(false) }}
        />
      )}
    </Card>
  )
}

type Paso = 'reglas' | 'camara' | 'tomada' | 'revisada'

/**
 * Tomar la selfie: primero las cuatro reglas, luego la cámara frontal en vivo con un óvalo. Al tomarla la ve y
 * la manda revisar con «Verificar foto» (M-27): sale «Tu foto cumple» y entonces «Usar esta foto», o qué
 * arreglar y «Tomar otra». No se guarda sin pasar la revisión. No hay botón para subir una foto: solo la cámara.
 * Qué se revisa solo y qué necesita un detector de rostro: ver el encabezado de `src/lib/selfie.ts`.
 */
function TomarSelfie({ cerrar, listo }: { cerrar: () => void; listo: (foto: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const flujo = useRef<MediaStream | null>(null)
  const [paso, setPaso] = useState<Paso>('reglas')
  const [sinCamara, setSinCamara] = useState(false)
  const [foto, setFoto] = useState('')
  const [fallas, setFallas] = useState<CondicionSelfie[]>([])
  const [intentos, setIntentos] = useState(0)
  // La foto tal como salió de la cámara, para revisarla al picar «Verificar foto».
  const lienzo = useRef<CanvasRenderingContext2D | null>(null)

  const apagar = () => { flujo.current?.getTracks().forEach(t => t.stop()); flujo.current = null }
  useEffect(() => apagar, [])
  // El video se vuelve a montar al repetir la foto: se le reconecta la cámara que ya estaba prendida.
  useEffect(() => {
    if (paso === 'camara' && flujo.current && video.current && video.current.srcObject !== flujo.current) {
      video.current.srcObject = flujo.current
      void video.current.play().catch(() => {})
    }
  }, [paso])

  const prender = async () => {
    setPaso('camara')
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 720 } }, audio: false })
      flujo.current = s
      if (video.current) { video.current.srcObject = s; await video.current.play().catch(() => {}) }
    } catch {
      // Sin cámara (o sin permiso) el prototipo simula: el primer intento sale mal para que se vea el aviso.
      setSinCamara(true)
    }
  }

  const tomar = () => {
    const n = intentos + 1
    setIntentos(n)
    if (sinCamara || !video.current) {
      setFoto(selfieDeMuestra())
      lienzo.current = null
      setFallas([])
      setPaso('tomada')
      return
    }
    const v = video.current
    const c = document.createElement('canvas')
    c.width = ANCHO; c.height = ALTO
    const ctx = c.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    // Se recorta al centro con la proporción de la foto y se guarda como se ve en el espejo.
    const escala = Math.max(ANCHO / v.videoWidth, ALTO / v.videoHeight)
    const w = ANCHO / escala, h = ALTO / escala
    ctx.translate(ANCHO, 0); ctx.scale(-1, 1)
    ctx.drawImage(v, (v.videoWidth - w) / 2, (v.videoHeight - h) / 2, w, h, 0, 0, ANCHO, ALTO)
    lienzo.current = ctx
    setFallas([])
    setFoto(c.toDataURL('image/jpeg', 0.72))
    setPaso('tomada')
  }

  /** «Verificar foto»: corre la revisión. Sin cámara se simula: el primer intento sale mal para que se vea el aviso. */
  const verificar = () => {
    setFallas(lienzo.current ? revisarFoto(lienzo.current, ANCHO, ALTO) : intentos === 1 ? ['luz', 'accesorios'] : [])
    setPaso('revisada')
  }

  const otra = () => { setFoto(''); setFallas([]); setPaso('camara') }
  const salir = () => { apagar(); cerrar() }

  return (
    <Dialog open onOpenChange={a => { if (!a) salir() }}>
      <DialogContent size="sm" showClose={false} className="flex flex-col gap-4">
        <DialogTitle>Tu selfie</DialogTitle>

        {paso === 'reglas' && (
          <>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Es la foto de tu expediente y con la que te reconoce el reloj checador. Para que salga bien:
            </p>
            <ul className="flex flex-col gap-2">
              {CONDICIONES_SELFIE.map(c => (
                <li key={c.id} className="flex items-start gap-2 text-base text-slate-700 dark:text-slate-200">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  {c.texto}
                </li>
              ))}
            </ul>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Se toma con tu cámara en este momento. No se puede subir una foto que ya tengas.
            </p>
          </>
        )}

        {paso !== 'reglas' && (
          <div className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-xl bg-slate-900">
            {(paso === 'tomada' || paso === 'revisada') && foto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={foto} alt="La selfie que tomaste" className="h-full w-full object-cover" />
            ) : sinCamara ? (
              <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-white/80">
                Prototipo sin cámara: la foto se simula.
              </p>
            ) : (
              <video ref={video} playsInline muted className="h-full w-full -scale-x-100 object-cover" />
            )}
            {/* El óvalo: dónde va la cara. Cambia de color según salió la revisión. */}
            <div
              aria-hidden="true"
              className={
                'pointer-events-none absolute left-1/2 top-[45%] h-[60%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 ' +
                (paso !== 'revisada' ? 'border-dashed border-white/80' : fallas.length ? 'border-amber-400' : 'border-emerald-400')
              }
            />
          </div>
        )}

        {paso === 'tomada' && (
          <p className="text-base text-slate-600 dark:text-slate-300">
            Revisamos que tu foto cumpla antes de guardarla.
          </p>
        )}

        {paso === 'revisada' && (
          fallas.length === 0 ? (
            <p role="status" className="flex items-center gap-2 text-base font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" /> Tu foto cumple
            </p>
          ) : (
            <div role="status" className="flex flex-col gap-2">
              <p className="text-base font-semibold text-amber-700 dark:text-amber-300">Tu foto no cumple. Tómala otra vez:</p>
              {fallas.map(f => (
                <p key={f} className="flex items-start gap-2 text-base text-slate-700 dark:text-slate-200">
                  <X className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  {ARREGLO[f]}
                </p>
              ))}
            </div>
          )
        )}

        <div className="flex flex-col gap-2">
          {paso === 'reglas' && <Button size="lg" fullWidth leftIcon={<Camera aria-hidden="true" />} onClick={prender}>Abrir la cámara</Button>}
          {paso === 'camara' && <Button size="lg" fullWidth leftIcon={<Camera aria-hidden="true" />} onClick={tomar}>Tomar la foto</Button>}
          {paso === 'tomada' && <Button size="lg" fullWidth leftIcon={<ScanFace aria-hidden="true" />} onClick={verificar}>Verificar foto</Button>}
          {paso === 'tomada' && <Button variant="ghost" size="lg" fullWidth onClick={otra}>Tomar otra</Button>}
          {paso === 'revisada' && (fallas.length === 0
            ? <Button size="lg" fullWidth leftIcon={<Check aria-hidden="true" />} onClick={() => { apagar(); listo(foto) }}>Usar esta foto</Button>
            : <Button size="lg" fullWidth leftIcon={<RefreshCw aria-hidden="true" />} onClick={otra}>Tomar otra</Button>)}
          {paso === 'revisada' && fallas.length === 0 && <Button variant="ghost" size="lg" fullWidth onClick={otra}>Tomar otra</Button>}
          <Button variant="ghost" size="lg" fullWidth onClick={salir}>Cancelar</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

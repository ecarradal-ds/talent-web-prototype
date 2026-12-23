'use client'

import { useState } from 'react'
import { Alert, Button, Checkbox, Input, Select } from '@/components/ds'
import { BANCOS, CALZADO, ESTADOS, ESTADOS_CIVILES, PARENTESCO_ANTERIOR, PARENTESCOS, TALLAS, bancoDeClabe, clabeValida } from '@/data/ingreso'
import { escolaridades, nombreEscolaridad, tiposDocumento } from '@/data/catalogos'
import { SubirDocumento } from '@/components/proto/SubirDocumento'
import { archivoDe, datosDe, documentoListo, guardarDatos, ponerDocumento, useEntregas } from '@/lib/documentos'
import { SUBIDO } from '@/lib/ocr'
import { guardarIngreso, type Domicilio, type Ingreso } from '@/lib/ingreso'
import { guardarPerfil, usePerfil } from '@/lib/perfil'
import { formatoTelefono, soloDigitos } from '@/data/usuario'
import { cn } from '@/lib/utils'
import { useUsuario } from '@/context/UsuarioContext'
import { guardarCorreo, VerificarCorreo } from '@/components/proto/VerificarCorreo'

/** Lo que eligió antes con otro nombre («Mamá») se muestra con el de hoy («Madre»). */
const parentescoDeHoy = (p?: string) => (p ? PARENTESCO_ANTERIOR[p] ?? p : '')

/**
 * Los datos que se llenan en el momento: su correo, sobre ti, su domicilio, a quién llamamos (y su
 * beneficiario), dónde depositamos y sus tallas. Se llenan ahí mismo, sin cambiar de pantalla. Son los
 * que ningún documento trae (o que se confirman, como el domicilio, que sale de su comprobante), con los mismos catálogos
 * del expediente de People.
 */
export function DatosDeIngreso({
  que, proceso, ingreso, cerrar,
}: { que: string; proceso: string; ingreso: Ingreso; cerrar: () => void }) {
  const perfil = usePerfil()
  const entregas = useEntregas()
  const cuentaLeida = datosDe(entregas, proceso, 'cuenta')
  const clabeLeida = cuentaLeida?.valores.clabe
  const [nombre, setNombre] = useState(ingreso.emergencia?.nombre ?? '')
  const [parentesco, setParentesco] = useState(parentescoDeHoy(ingreso.emergencia?.parentesco))
  const [mismoBeneficiario, setMismoBeneficiario] = useState(
    !ingreso.beneficiario || ingreso.beneficiario.nombre === ingreso.emergencia?.nombre,
  )
  const [benNombre, setBenNombre] = useState(ingreso.beneficiario?.nombre ?? '')
  const [benParentesco, setBenParentesco] = useState(parentescoDeHoy(ingreso.beneficiario?.parentesco))
  const [estadoCivil, setEstadoCivil] = useState(ingreso.personales?.estadoCivil ?? '')
  // La escolaridad que puso en su perfil al postularse ya viene elegida.
  const [escolaridad, setEscolaridad] = useState(
    ingreso.personales?.escolaridad ?? nombreEscolaridad(perfil.escolaridad) ?? '',
  )
  const [carrera, setCarrera] = useState(ingreso.personales?.carrera ?? '')
  const d0 = ingreso.domicilio
  const [calle, setCalle] = useState(d0?.calle ?? '')
  const [numExt, setNumExt] = useState(d0?.numExterior ?? '')
  const [numInt, setNumInt] = useState(d0?.numInterior ?? '')
  // La colonia que puso en su perfil (para saber qué tan lejos vive) ya viene escrita.
  const [colonia, setColonia] = useState(d0?.colonia ?? perfil.colonia ?? '')
  const [cp, setCp] = useState(d0?.cp ?? '')
  const [municipio, setMunicipio] = useState(d0?.municipio ?? '')
  const [estado, setEstado] = useState(d0?.estado ?? '')
  const [corrigiendo, setCorrigiendo] = useState(false)
  const comprobante = archivoDe(entregas, proceso, 'domicilio')
  const docDomicilio = tiposDocumento.find(t => t.id === 'domicilio')
  // Lo que se leyó del comprobante. Sin OCR es simulado: calle y código postal de ejemplo, con la colonia de su perfil.
  const real = datosDe(entregas, proceso, 'domicilio')?.valores
  const leido: Domicilio = real ? {
    calle: real.calle ?? '', numExterior: real.numExterior ?? '', ...(real.numInterior ? { numInterior: real.numInterior } : {}),
    colonia: real.colonia ?? '', cp: real.cp ?? '', municipio: real.municipio ?? '', estado: real.estado ?? '', pais: 'México',
  } : {
    calle: 'Calle Morelos', numExterior: '12', colonia: perfil.colonia?.trim() || 'Centro', cp: '55700',
    municipio: 'Coacalco de Berriozábal', estado: 'Estado de México', pais: 'México',
  }
  const [telefono, setTelefono] = useState(ingreso.emergencia?.telefono ?? '')
  const [banco, setBanco] = useState(ingreso.cuenta?.banco ?? '')
  const [clabe, setClabe] = useState(ingreso.cuenta?.clabe ?? clabeLeida ?? '')
  const [titular, setTitular] = useState(ingreso.cuenta?.titular ?? cuentaLeida?.valores.titular ?? '')
  const [talla, setTalla] = useState(ingreso.talla ?? '')
  const [calzado, setCalzado] = useState(ingreso.calzado ?? '')
  const { sesion } = useUsuario()

  // El correo ya no se pide al postularse (M-13): aquí es obligatorio para el alta.
  if (que === 'correo') {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Por ahí te mandamos tu contrato y tus recibos de nómina.
        </p>
        <VerificarCorreo onVerificado={c => { guardarCorreo(sesion?.telefono ?? '', c); cerrar() }} />
      </div>
    )
  }

  if (que === 'emergencia') {
    const digitos = soloDigitos(telefono)
    // Lo que apaga el botón se dice (M-22): nunca un «Guardar» gris sin saber por qué.
    const falta = nombre.trim().length <= 2 ? 'Escribe su nombre y apellido'
      : !parentesco ? 'Elige qué es tuyo'
      : digitos.length !== 10 ? `Su celular lleva 10 números; llevas ${digitos.length}`
      : digitos === soloDigitos(sesion?.telefono ?? '') ? 'Pon el celular de otra persona, no el tuyo'
      : !mismoBeneficiario && benNombre.trim().length <= 2 ? 'Escribe el nombre de tu beneficiario'
      : !mismoBeneficiario && !benParentesco ? 'Elige qué es tuyo tu beneficiario'
      : undefined
    const puede = !falta
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Es por si te pasa algo en el trabajo. No le vamos a llamar por otra cosa.
        </p>
        <Input
          label="¿Cómo se llama?"
          size="lg"
          value={nombre}
          onChange={e => setNombre(e.target.value)}
          placeholder="Nombre y apellido"
        />
        <Select
          label="¿Qué es tuyo?"
          options={PARENTESCOS.map(p => ({ value: p, label: p }))}
          value={parentesco}
          onChange={setParentesco}
          placeholder="Elige"
        />
        <Input
          label="Su celular"
          size="lg"
          inputMode="numeric"
          value={formatoTelefono(telefono)}
          onChange={e => setTelefono(soloDigitos(e.target.value).slice(0, 10))}
          placeholder="55 1234 5678"
        />
        <p className="mt-2 text-base font-medium text-slate-900 dark:text-slate-100">Tu beneficiario</p>
        <p className="-mt-2 text-sm text-slate-500 dark:text-slate-400">
          Quien recibiría tu seguro de vida y lo que se te deba pagar si algo te pasa.
        </p>
        <Checkbox
          size="lg"
          label="Es la misma persona"
          checked={mismoBeneficiario}
          onChange={e => setMismoBeneficiario(e.target.checked)}
        />
        {!mismoBeneficiario && (
          <>
            <Input
              label="¿Cómo se llama tu beneficiario?"
              size="lg"
              value={benNombre}
              onChange={e => setBenNombre(e.target.value)}
              placeholder="Nombre y apellidos"
            />
            <Select
              label="¿Qué es tuyo?"
              options={PARENTESCOS.map(p => ({ value: p, label: p }))}
              value={benParentesco}
              onChange={setBenParentesco}
              placeholder="Elige"
            />
          </>
        )}
        {falta && <p className="text-sm text-slate-500 dark:text-slate-400">{falta}.</p>}
        <Button
          size="lg"
          fullWidth
          disabled={!puede}
          onClick={() => {
            const emergencia = { nombre: nombre.trim(), parentesco, telefono: digitos }
            const beneficiario = mismoBeneficiario
              ? { nombre: emergencia.nombre, parentesco }
              : { nombre: benNombre.trim(), parentesco: benParentesco }
            guardarIngreso(proceso, { emergencia, beneficiario })
            cerrar()
          }}
        >
          Guardar
        </Button>
      </div>
    )
  }

  if (que === 'cuenta') {
    const digitos = soloDigitos(clabe)
    // El banco sale de los 3 primeros números de la CLABE; si no lo conocemos, lo elige.
    const deLaClabe = digitos.length >= 3 ? bancoDeClabe(digitos) : undefined
    const bancoFinal = deLaClabe ?? banco
    const falta = digitos.length !== 18 ? `Tu CLABE lleva 18 números; llevas ${digitos.length}`
      : !clabeValida(digitos) ? 'Esa CLABE no existe: revisa que no falte o sobre un número'
      : !bancoFinal ? 'Elige tu banco'
      : undefined
    const puede = !falta
    // Ya la leímos de su estado de cuenta (o ya la guardó): solo la confirma, no la vuelve a escribir.
    if (!corrigiendo && puede && (ingreso.cuenta || clabeLeida)) {
      return (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">{ingreso.cuenta ? 'Aquí te depositamos tu sueldo.' : 'Esta cuenta salió de tu estado de cuenta. Confírmala.'}</p>
          <dl className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
            {([['CLABE', digitos], ['Banco', bancoFinal], ['A nombre de', titular]] as const).filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className={k === 'Banco' ? undefined : 'col-span-2'}>
                <dt className="text-xs text-slate-500 dark:text-slate-400">{k}</dt>
                <dd className="break-words text-base text-slate-900 dark:text-slate-100">{v}</dd>
              </div>
            ))}
          </dl>
          <Alert variant="warning">Revísala bien: si está mal, no te podremos pagar.</Alert>
          <Button size="lg" fullWidth onClick={() => { if (!ingreso.cuenta) guardarIngreso(proceso, { cuenta: { banco: bancoFinal, clabe: digitos, ...(titular.trim() ? { titular: titular.trim() } : {}) } }); cerrar() }}>Confirmar</Button>
          <Button size="sm" variant="ghost" className="self-center" onClick={() => setCorrigiendo(true)}>No es mi cuenta</Button>
        </div>
      )
    }
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          La CLABE son 18 números y viene en tu app del banco o en tu estado de cuenta. Solo la
          usamos para depositarte tu sueldo.
        </p>
        <Input
          label="Tu CLABE"
          size="lg"
          inputMode="numeric"
          value={digitos}
          onChange={e => setClabe(soloDigitos(e.target.value).slice(0, 18))}
          hint={deLaClabe ? `${digitos.length} de 18 números · Banco: ${deLaClabe}` : `${digitos.length} de 18 números`}
          placeholder="012345678901234567"
        />
        {digitos.length >= 3 && !deLaClabe && (
          <Select
            label="¿En qué banco?"
            options={BANCOS.map(b => ({ value: b, label: b }))}
            value={banco}
            onChange={setBanco}
            placeholder="Elige tu banco"
          />
        )}
        <Input label="¿A nombre de quién está? (opcional)" size="lg" value={titular} onChange={e => setTitular(e.target.value)} placeholder="Nombre y apellidos" />
        {falta && <p className="text-sm text-slate-500 dark:text-slate-400">{falta}.</p>}
        <Button
          size="lg"
          fullWidth
          disabled={!puede}
          onClick={() => {
            const quien = titular.trim() ? { titular: titular.trim() } : {}
            guardarIngreso(proceso, { cuenta: { banco: bancoFinal, clabe: digitos, ...quien } })
            // Lo leído queda igual a lo que corrigió: no hay dos versiones.
            if (cuentaLeida) guardarDatos(proceso, 'cuenta', { ...cuentaLeida, valores: { clabe: digitos, ...quien }, origen: 'mano', por: 'persona', ms: Date.now() })
            cerrar()
          }}
        >
          Guardar
        </Button>
      </div>
    )
  }

  // Lo que ningún documento dice: estado civil y escolaridad (la del perfil ya viene elegida).
  if (que === 'personales') {
    const conCarrera = /licenciatura|posgrado/i.test(escolaridad)
    const falta = !estadoCivil ? 'Elige tu estado civil' : !escolaridad ? 'Elige hasta dónde estudiaste' : undefined
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Lo pide el IMSS para tu alta y no viene en tus documentos.
        </p>
        <Select
          label="Estado civil"
          options={ESTADOS_CIVILES.map(e => ({ value: e, label: e }))}
          value={estadoCivil}
          onChange={setEstadoCivil}
          placeholder="Elige"
        />
        <Select
          label="¿Hasta dónde estudiaste?"
          options={escolaridades.map(e => ({ value: e.nombre, label: e.nombre }))}
          value={escolaridad}
          onChange={setEscolaridad}
          placeholder="Elige"
        />
        {conCarrera && (
          <Input
            label="¿Qué carrera? (opcional)"
            size="lg"
            value={carrera}
            onChange={e => setCarrera(e.target.value)}
            placeholder="Por ejemplo, Administración"
          />
        )}
        {falta && <p className="text-sm text-slate-500 dark:text-slate-400">{falta}.</p>}
        <Button
          size="lg"
          fullWidth
          disabled={Boolean(falta)}
          onClick={() => {
            guardarIngreso(proceso, { personales: { estadoCivil, escolaridad, ...(conCarrera && carrera.trim() ? { carrera: carrera.trim() } : {}) } })
            // Su perfil queda al día con la misma escolaridad.
            const id = escolaridades.find(e => e.nombre === escolaridad)?.id
            if (id && id !== perfil.escolaridad) guardarPerfil({ escolaridad: id })
            cerrar()
          }}
        >
          Guardar
        </Button>
      </div>
    )
  }

  // El domicilio no se captura: sale de su comprobante. Lo sube, ve lo que se leyó y lo confirma o lo corrige.
  if (que === 'domicilio') {
    if ((!comprobante || !documentoListo(entregas, proceso, 'domicilio')) && !d0) {
      return (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">Sube tu comprobante y de ahí tomamos tu domicilio. Tú solo lo confirmas.</p>
          {docDomicilio && <SubirDocumento doc={docDomicilio} proceso={proceso} archivo={comprobante} cambiar={a => ponerDocumento(proceso, 'domicilio', a)} />}
        </div>
      )
    }
    if (!corrigiendo) {
      const d = d0 ?? leido
      return (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">{d0 ? 'Este es tu domicilio.' : 'Esto leímos de tu comprobante. Confírmalo o corrígelo.'}</p>
          <dl className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
            {([['Calle y número', `${d.calle} ${d.numExterior}${d.numInterior ? ` int. ${d.numInterior}` : ''}`], ['Colonia', d.colonia], ['Código postal', d.cp], ['Municipio o alcaldía', d.municipio], ['Estado', d.estado]] as const).map(([k, v]) => (
              <div key={k} className={k === 'Calle y número' ? 'col-span-2' : undefined}>
                <dt className="text-xs text-slate-500 dark:text-slate-400">{k}</dt>
                <dd className="text-base text-slate-900 dark:text-slate-100">{v}</dd>
              </div>
            ))}
          </dl>
          {!d0 && !SUBIDO.test(comprobante ?? '') && <p className="text-xs text-slate-500 dark:text-slate-400">Prototipo: la lectura es de ejemplo.</p>}
          <Button size="lg" fullWidth onClick={() => { if (!d0) guardarIngreso(proceso, { domicilio: leido }); cerrar() }}>Confirmar</Button>
          <Button
            size="lg" fullWidth variant="outline"
            onClick={() => {
              setCalle(d.calle); setNumExt(d.numExterior); setNumInt(d.numInterior ?? ''); setColonia(d.colonia)
              setCp(d.cp); setMunicipio(d.municipio); setEstado(d.estado); setCorrigiendo(true)
            }}
          >
            Corregir
          </Button>
        </div>
      )
    }
    const cpDig = soloDigitos(cp)
    const falta = calle.trim().length < 3 ? 'Escribe tu calle'
      : !numExt.trim() ? 'Escribe tu número exterior (o S/N)'
      : colonia.trim().length < 3 ? 'Escribe tu colonia'
      : cpDig.length !== 5 ? `Tu código postal lleva 5 números; llevas ${cpDig.length}`
      : municipio.trim().length < 3 ? 'Escribe tu municipio o alcaldía'
      : !estado ? 'Elige tu estado'
      : undefined
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Corrige lo que no coincida con tu comprobante.
        </p>
        <Input label="Calle" size="lg" value={calle} onChange={e => setCalle(e.target.value)} placeholder="Calle Morelos" autoComplete="address-line1" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Número exterior" size="lg" value={numExt} onChange={e => setNumExt(e.target.value.slice(0, 10))} placeholder="12 o S/N" />
          <Input label="Interior (opcional)" size="lg" value={numInt} onChange={e => setNumInt(e.target.value.slice(0, 10))} placeholder="3B" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Código postal" size="lg" inputMode="numeric" value={cpDig} onChange={e => setCp(soloDigitos(e.target.value).slice(0, 5))} placeholder="55700" autoComplete="postal-code" />
          <Input label="Colonia" size="lg" value={colonia} onChange={e => setColonia(e.target.value)} placeholder="Centro" />
        </div>
        <Input label="Municipio o alcaldía" size="lg" value={municipio} onChange={e => setMunicipio(e.target.value)} placeholder="Coacalco" autoComplete="address-level2" />
        <Select
          label="Estado"
          options={ESTADOS.map(e => ({ value: e, label: e }))}
          value={estado}
          onChange={setEstado}
          placeholder="Elige tu estado"
        />
        {falta && <p className="text-sm text-slate-500 dark:text-slate-400">{falta}.</p>}
        <Button
          size="lg"
          fullWidth
          disabled={Boolean(falta)}
          onClick={() => {
            const valores = {
              calle: calle.trim(), numExterior: numExt.trim(), ...(numInt.trim() ? { numInterior: numInt.trim() } : {}),
              colonia: colonia.trim(), cp: cpDig, municipio: municipio.trim(), estado,
            }
            guardarIngreso(proceso, { domicilio: { ...valores, pais: 'México' } })
            // Lo leído queda igual a lo que corrigió: no hay dos versiones.
            const leidoAntes = datosDe(entregas, proceso, 'domicilio')
            if (leidoAntes) guardarDatos(proceso, 'domicilio', { ...leidoAntes, valores, origen: 'mano', por: 'persona', ms: Date.now() })
            cerrar()
          }}
        >
          Guardar
        </Button>
      </div>
    )
  }

  // Las dos tallas se piden a todos, aunque el puesto no dé uniforme ni botas: sirven para eventos (M-26).
  if (que === 'talla') {
    const falta = !talla ? 'Elige tu talla de uniforme' : !calzado ? 'Elige tu talla de calzado' : undefined
    return (
      <div className="flex flex-col gap-3">
        <p className="text-base font-medium text-slate-900 dark:text-slate-100">Talla de uniforme</p>
        <p className="-mt-2 text-sm text-slate-500 dark:text-slate-400">
          La que usas normalmente de playera. Si te queda duda, pide una más grande.
        </p>
        <div className="flex flex-wrap gap-2">
          {TALLAS.map(t => (
            <button
              key={t}
              type="button"
              aria-pressed={talla === t}
              onClick={() => setTalla(t)}
              className={cn(
                'min-h-11 min-w-14 cursor-pointer rounded-full border px-4 text-base transition-colors',
                talla === t
                  ? 'border-blue-500 bg-blue-500 font-medium text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200',
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <Select
          label="Talla de calzado"
          options={CALZADO.map(c => ({ value: c, label: c }))}
          value={calzado}
          onChange={setCalzado}
          placeholder="Elige tu talla"
        />
        {falta && <p className="text-sm text-slate-500 dark:text-slate-400">{falta}.</p>}
        <Button
          size="lg"
          fullWidth
          disabled={Boolean(falta)}
          onClick={() => { guardarIngreso(proceso, { talla, calzado }); cerrar() }}
        >
          Guardar
        </Button>
      </div>
    )
  }

  return null
}

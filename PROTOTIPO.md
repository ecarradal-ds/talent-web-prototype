# Chamba · reglas del prototipo

Chamba es la app del candidato de Daystore: busca vacante, se postula y sigue su proceso.
Prototipo navegable. **Solo front con datos de ejemplo**: sin backend, sin base de datos,
sin llamadas de red. Nada se guarda (a lo mucho estado de React y `localStorage`).

## Stack

- Next.js 16 (App Router) · React 19 · Tailwind v4 · TypeScript.
- Todas las páginas son client components (`'use client'` en la primera línea).
- En páginas cliente los parámetros de ruta se leen con `useParams()`, no por props.

## Qué hay y dónde

Chamba es **PWA mobile first**: se usa desde el navegador del celular o de la computadora y,
si la persona quiere, la instala. Es responsiva: en pantalla grande se ve como web (menú de
lado) y en el celular, con el menú abajo. No hay selector de vista (2026-12-09).

`/` manda a `/vacantes`, que también es el `start_url` del manifest.

## Quién usa Chamba

Se entra **sin contraseña**: con el celular y un código de cuatro números por WhatsApp
(`/entrar`). El celular, el código, y —si ese número no tiene cuenta— el ofrecimiento de
crearla: «No encontramos una cuenta. ¿La creamos?», con «Crear mi cuenta» o «Usar otro
número». No se le crea una a la callada a quien se equivocó de número.

En todos los pasos hay un **«Cambié de celular»** que explica qué hacer cuando ya no tienes
el número con el que te registraste, que con este público pasa seguido
(`src/components/proto/CambieDeCelular.tsx`).

Lo que hace interesante el registro es que no crea a nadie de cero: busca el celular en los
datos que ya compartimos con RH (`identificar` en `src/data/usuario.ts`).

| Quién marca | Qué pasa |
|---|---|
| El celular del empleado (55 3344 5566) | Entra como Miguel Ángel, con sus tres procesos |
| Un celular de la bolsa de candidatos | Entra como esa persona, con sus postulaciones |
| Un celular que acaba de postularse | Entra con el nombre que puso en su solicitud, sin que se lo volvamos a pedir |
| Cualquier otro | Le pedimos su nombre; entra sin procesos y ve el estado vacío |

Las solicitudes que manda la persona se guardan en `src/lib/solicitudes.ts`, con su celular.
De ahí salen dos cosas: **aparecen en Mis procesos** junto a lo que ya traía el catálogo de
RH (`src/lib/misProcesos.ts` junta las dos), y quien se postula y luego entra encuentra su
celular ya escrito y se salta la pantalla del nombre, porque ya nos lo dijo. El celular no
viaja en la URL.

Una solicitud local se convierte en un `Candidato` (`comoCandidato`), así que las tarjetas,
las etapas y las fechas no tienen que saber de dónde salió. Entra en etapa **Nuevo**, con la
fecha de hoy. Como todo esto vive en `localStorage`, se borra al limpiar el navegador: el
día que haya backend, es lo único que cambia.

Sin sesión se ven las vacantes y **sí se puede postular**: lo que pide cuenta es seguir el
proceso. El menú de abajo está siempre, y cambia con la sesión: sin ella son **Vacantes** y
**Ayuda**; con ella, Vacantes, Mis procesos y Ayuda; y quien ya trabaja en Daystore tiene además
**Mi trabajo**, antes que todo lo demás. La ayuda está en los dos, porque la duda
suele ser antes de postularse.

**Entrar** y **Mi perfil** no están en la lista: los dos son de quién eres, y viven al pie
del menú, en la cuenta —quien no entró ve «Entrar» ahí, y quien entró, su nombre y su
celular—. Si no, lo mismo aparecía dos veces en la misma columna. `SoloConCuenta`
(`src/components/proto/SoloConCuenta.tsx`) cuida `/mis-procesos` y `/mi-perfil`: quien llega
ahí por la URL ve «Entra con tu celular» y regresa a donde estaba.

La sesión vive en `src/context/UsuarioContext.tsx` y se guarda en `localStorage`. La barra
amarilla (`src/components/proto/CambiarUsuario.tsx`) se queda como atajo del prototipo —
entrar como el empleado sin pasar por el código, o salir— y **se va cuando el registro sea de
verdad**. En el prototipo no sale ningún WhatsApp y cualquier código de seis dígitos entra;
la pantalla lo dice con todas sus letras.

## Las pantallas

| Ruta | Pantalla | Quién la ve |
|---|---|---|
| `/entrar` | Entrar con el celular: código por WhatsApp y, si es alguien nuevo, su nombre | Los dos |
| `/vacantes` | Buscador, cuántas vacantes hay y la lista con sueldo y horario | Los dos |
| `/vacantes/[id]` | La vacante: sueldo, horario, escucharla, descripción, qué vas a hacer, experiencia y habilidades, qué necesitas, qué te ofrecemos, cómo es el proceso y «Me interesa» | Los dos |
| `/vacantes/[id]/postularme` | La solicitud: a qué te postulas (con sueldo y horario), escolaridad y años en cada habilidad (opcionales), nombre, celular y código; sueldo deseado al mes y CV o nota de voz, opcionales | Los dos |
| `/mis-procesos` | Cada postulación, en qué va y cuándo empezó | Empleado |
| `/mis-procesos/[id]` | El proceso: qué sigue o por qué no siguió, y cada etapa con su fecha | Con cuenta |
| `/mis-procesos/[id]/documentos` | Los papeles del alta, uno por uno, con su avance | Con cuenta |
| `/mis-procesos/[id]/ingreso` | Tu primer día: lo que falta para entrar, con su avance | Con cuenta |
| `/mis-procesos/[id]/contrato` | El contrato por partes, y dónde se firma | Con cuenta |
| `/mis-procesos/[id]/induccion` | Los tres videos de la inducción | Con cuenta |
| `/mi-trabajo` | Tu puesto, lugar, horario, jefe, quién te aprueba, número y equipo. Solo informa; sin sueldo | Quien ya trabaja en Daystore |
| `/mi-perfil` | Lo que cuentas de ti y tus datos | Con cuenta |
| `/mi-perfil/datos` | Lo que contaste (arriba) y, plegado, «Adelanta tus papeles (opcional)» | Con cuenta |
| `/ayuda` | Las dudas que más llegan | Los dos |

Arriba de la lista va una sola línea con cuántos empleos hay («13 empleos»). Con ubicación y
ordenada por «Lo más cerca de mí», la lista va **por sucursal**, de la más cerca a la más
lejos; cada encabezado dice el municipio y cuántos empleos tiene, y cada tarjeta su distancia
y sus minutos. Agrupado no se pagina: partir una sucursal a la mitad confunde más de lo que ayuda. Sin
ubicación es una lista sola, de diez en diez, con páginas abajo que se reinician al cambiar
la búsqueda. El catálogo trae 13 vacantes abiertas; en `src/data/personas.ts` están marcadas
con un comentario.

Al lado del buscador va el ícono de filtros (`src/components/proto/FiltroVacantes.tsx`), que
abre un panel con tres grupos; la lista se actualiza al elegir, sin botón de «aplicar», y el
ícono lleva un punto azul cuando hay algo distinto a lo de siempre:

| Grupo | Opciones |
|---|---|
| Ordenar por | Lo más cerca de mí (solo con ubicación), lo más nuevo, mejor sueldo, más lugares disponibles |
| Sucursal | Todas, o una sucursal, de la más cerca a la más lejos |
| Turno | Cualquiera, Mañana, Tarde, Noche o Fin de semana |
| Tipo de trabajo | Cualquiera, Reparto, Almacén, Supervisión, Oficina o Limpieza |

Las opciones se sacan de las vacantes que existen, para no ofrecer filtros que no llevan a
nada. El turno y el tipo no están en el catálogo de RH —que guarda horarios y verticales—,
así que se derivan en `src/data/filtros.ts`: el turno, de la hora de entrada; el tipo, del
puesto. Sin ubicación, «cerca de mí» no se ofrece, lo de siempre pasa a ser lo más nuevo y
el grupo de sucursales enseña toda la ciudad. «Lo más nuevo» usa `publicada` de `src/data/vacantes.ts`.

La primera vez que alguien entra a vacantes, un diálogo le pregunta si puede usar su
ubicación (`src/components/proto/PermisoUbicacion.tsx`):

- **Acepta**: cada vacante enseña su distancia y sus minutos, y «Lo más cerca de mí» ordena por
  ahí. **La distancia es aproximada** (D-54, 2026-12-22; antes era inventada): `kmDe` en
  `src/data/vacantes.ts` mide en línea recta del código postal de la persona a la sede
  (`src/lib/codigoPostal.ts`, centro de la alcaldía o municipio) y, si no lo dio, de su ubicación,
  que en el prototipo es fija. Es la misma que se enseña en la lista, en la vacante, en «Otros empleos», y la que llega a RH al postularse.
- **Rechaza**: ve todas las vacantes igual, sin distancias. Nada se esconde por decir que no.
  Debajo del conteo le queda un «Usar mi ubicación» por si cambia de opinión.

La respuesta se guarda en `localStorage` (`chamba-ubicacion`) y vive en
`src/context/UbicacionContext.tsx`. No se le pide nada al navegador: cuando exista la
ubicación de verdad, se cambia ahí y lo demás queda igual.

### En el teléfono y en la computadora

Es la misma app en los dos lados, con el mismo design system: lo que cambia es dónde cae el
menú y cuánto aire tiene alrededor (`src/app/(chamba)/layout.tsx`).

- **En el celular** (debajo de `lg`) va a pantalla completa y el menú son **pestañas abajo**, al
  alcance del pulgar (`BarraInferior`). Como abajo no hay pie donde poner la cuenta, **Mi perfil** y
  **Entrar** van en las pestañas, y el encabezado enseña el logo; arriba van además el
  **buscador** —solo donde hay una lista que filtrar: empleos en Vacantes, «Busca un proceso» en
  Mis procesos—, lo que la pantalla ofrezca —en Vacantes, el **filtro**— y el cambio de tema. Las
  barras de acción se pegan al fondo, encima de las pestañas.
- **De `lg` para arriba** se arma como la app de RH: un **menú de un lado** de ancho completo,
  con el logo arriba y, al pie, **quién está usando la app** —su nombre y su celular, y al
  tocarlo su perfil, el tema y salir (`UsuarioLateral`)—, como en las consolas de Daystore.
  Los destinos son los mismos y con las mismas palabras que el del teléfono (`BarraLateral`), y el contenido sobre fondo gris en una columna de
  `max-w-4xl`. **No hay barra de arriba** en las pantallas del menú: el menú ya dice dónde
  está y el título ya está en la pantalla. Tampoco en las de adentro, y en el teléfono igual: ahí la
  flecha de regreso va **junto al título de la pantalla** —no en una barra aparte, que sería
  decir dos veces dónde estás— y ese renglón se queda pegado arriba mientras se recorre
  (`src/components/proto/TituloPantalla.tsx`). La barra de arriba se queda solo en las
  pantallas del menú del teléfono, donde lleva el menú, el buscador y el tema: una vacante no se lee mejor por ocupar 1600 píxeles.
  El menú se encoge a **solo iconos** con el botón de su esquina, y se queda así
  (`chamba-menu`); encogido, cada icono dice su nombre al pasar el ratón y lo lleva en su
  `aria-label`. Las pantallas no se reescribieron; el marco centra su `main` con variantes de
  Tailwind (`lg:[&_main]:max-w-4xl`), y lo que es solo de la vista web se cuelga de
  `.vista-web`.
- **En tableta** el menú sigue abajo.

En la web, cada empleo de la lista enseña además **de qué se trata en una frase, su horario y
cuántos lugares hay**; en el teléfono eso se queda fuera a propósito, porque ahí la tarjeta
tiene que caber en el pulgar, y se cuenta al abrir la vacante.

**Escuchar** es siempre una bocina, nunca un botón con su palabra, y va junto a lo que va a
leer: en la vacante, al lado de «Descripción del empleo»; en la oferta, en la esquina de la
tarjeta. Así el icono se entiende por dónde está.

**La vacante en la web** (2026-12-09) es una página de empleo y no una columna de teléfono: el
detalle a la izquierda y, a la derecha, una columna que se queda a la vista al recorrer con el
sueldo, el horario, los lugares y la acción («Me interesa» o «Ver mi proceso»), y debajo **los
otros empleos** abiertos, los de cerca primero (`src/components/proto/OtrosEmpleos.tsx`): una
vacante sola es un callejón —o te interesa o te regresas—. El contenido ocupa el ancho de la
ventana, centrado con el relleno, así la barra para recorrer queda en la orilla. En el
teléfono no cambia: el resumen arriba y «Me interesa» pegado abajo, arriba de las pestañas.

**Experiencia y habilidades**: RH puede pedir años mínimos por habilidad (`habilidadesAnios` en
el puesto que publica People por el puente, junto a `habilidades`). La vacante las enseña antes
de «Qué necesitas» («Gestión de equipos · 4+ años»; sin años, solo el nombre), y la solicitud
pregunta «Tu experiencia: ¿cuántos años de experiencia tienes en cada una?» con lo que piden
debajo de cada una («Piden 4+ años»). Lo contestado viaja igual que antes
(`habilidades: {nombre, anios}[]` en la solicitud). `src/lib/habilidades.ts`.

**Ya no hay selector de vista** (2026-12-09, decisión de Eduardo): se quitaron la barra ámbar
con «Web / Menú abajo», el marco de teléfono y el menú de lado del celular (`MenuLateral`). El
que decide es el ancho de la pantalla, en `MarcoChamba` (`src/components/proto/MarcoChamba.tsx`).

## Qué vacantes se ven

A Chamba solo salen las **publicadas desde Plazas**: estar abierta y tener plazas por cubrir
no basta. La publicación vive en `publicadas` de `src/data/vacantes.ts`, y un puesto sin
fecha ahí no se le muestra a nadie. En la demo, **Auxiliar de RH** está abierta pero sin
publicar, así que no aparece: son 12, no 13.

Enseñar el sueldo también lo decide quien publica (`sueldoVisible` en esa misma entrada), y
**por omisión no se enseña**:

- En la **tarjeta de la lista**, si va oculto no se dice nada: ni la cifra ni una etiqueta de
  que no hay. Si se enseña, dice **«Hasta $9,200 al mes»** o el rango,
  **«De $8,000 a $9,200 al mes»**. El audio lo lee en pesos mexicanos.
- En el **detalle** siempre se dice algo: la cifra, o **«Sueldo: se platica en la
  entrevista»**. Callarlo ahí dejaría a la persona preguntándose.

Las dos frases salen de `sueldoDicho` en `src/data/descripciones.ts`, para que nunca se
digan distinto en dos pantallas.

## Datos de ejemplo

Chamba lee **los mismos datos que la app web de RH**: lo que hace el candidato se ve en
People y al revés. Los archivos vienen de `people-management-prototype`:

| Archivo | De dónde viene |
|---|---|
| `src/data/catalogos.ts` | `src/data/catalogos.ts` — sedes, horarios, documentos |
| `src/data/personas.ts` | `src/data/personas.ts` — puestos, candidatos, colaboradores |
| `src/data/vacantes.ts` | `src/features/bolsa/datos.ts` — vacantes, distancias |
| `src/data/usuario.ts` | Propio de Chamba: quién abrió la app y cómo se le explica cada etapa |

El empleado de la demo es **Miguel Ángel Flores Díaz** (`e2`), operador de reparto en
Coacalco, con dos postulaciones en la bolsa de RH (`c11` y `c12`): se está moviendo de puesto.

El texto que se le cuenta al candidato de cada puesto —de qué se trata, qué va a hacer y qué
recibe— vive en `src/data/descripciones.ts`, aparte del catálogo de RH, porque es texto para
el candidato y no datos de la operación. Va por nombre de puesto, no por id, porque el mismo
puesto existe en varias sedes, y hay una descripción genérica por si llega uno nuevo. El
«Qué te ofrecemos» se arma con lo que el puesto ya trae: sueldo, prestaciones y equipo.

En el detalle hay **una sola acción principal**, «Me interesa», pegada arriba del menú: no
hay que llegar al final de la descripción para poder postularse.

Debajo de los datos va **«Escuchar la vacante»**
(`src/components/proto/EscucharVacante.tsx`): lee en voz alta lo mismo que está escrito, con
la voz que ya trae el teléfono, así que no pide permisos ni descarga nada. Mientras habla, el
botón dice «Parar». Donde el navegador no tenga voces, el botón no se pinta.

Al final, **«Cómo es el proceso»** enumera lo que viene después de postularse. Sale de
`comoEsElProceso` en `src/data/procesos.ts`, que reusa los textos de Mis procesos: lo que le
prometemos aquí es lo mismo que va a leer allá.

## Seguir un proceso

**Lo que le toca hacer va dentro de su paso** (M-21, revisión del 2026-12-15): verificar su
identidad, aceptar su entrevista, contestar su oferta y dejar listo su ingreso salen dentro del
paso que toca en «Tu proceso», siempre en el mismo lugar; no como aviso arriba ni barra pegada
abajo. Arriba solo queda el estado (proceso cerrado, «Ya trabajas en Daystore» o «Qué sigue»
mientras no le toca nada). Al pasar a «Llamada» dice «Espera nuestra llamada»; «Tuviste tu
llamada con RH» sale hasta que RH la pasa al siguiente paso (M-18). 

**La INE la revisa RH (2026-12-21).** Antes de la entrevista solo se pide la **foto de su INE**, sin CURP ni RFC. Al
mandarla dice «Ya mandaste tu INE»; RH compara nombre y apellidos y la pasa, la rechaza o pide otra foto. Si pide
otra, el paso dice «Manda otra foto de tu INE» con el motivo (`identidadMotivo` del puente). Quién decide:
`estadoIdentidad` en `src/lib/identidad.ts`.

**«No puedo en esa fecha»** en la entrevista: puede decir cuándo sí, el paso queda en «Pediste otra fecha» y RH le
manda otra propuesta (`src/lib/entrevistas.ts`, clave `chamba-reagendar`).

**Abre en Mis procesos** si tiene algo por hacer (`src/lib/queHacer.ts`, `AbrirEnMisProcesos.tsx`), solo al abrir la app.

Cuando el proceso llega a la oferta, el paso «Oferta» trae **la oferta misma**
(`src/components/proto/TuOferta.tsx`): puesto, sueldo, horario, dónde, cuándo empieza y qué
se le entrega. La fecha límite para contestar la pone RH y es opcional; sin ella solo dice que responda. **Siempre con cifra**: en una oferta el
sueldo ya está decidido, así que ningún puesto llega aquí sin él. Sin bocina en el título (M-24).

Arriba de la oferta, debajo de la fecha límite, las tres salidas:

- **Acepto**: el proceso pasa a «Ya quedaste», y en el tablero de RH a «Pasa a alta».
- **No puedo**: pregunta por qué, con cuatro razones de un toque y espacio para escribir otra.
  El proceso se cierra y se cuenta como cualquier otro que no se dio, pero diciendo que el
  aviso fue suyo, no nuestro.
- **Tengo una duda**: escribe su pregunta y le llega a quien lleva su proceso. No contesta la
  oferta: se queda en pie mientras le responden en su proceso, y arriba se ve lo que preguntó
  con su fecha. Sin esta salida, «¿el horario se puede recorrer?» acabaría en «No puedo».

Los números salen del catálogo (`ofertaDe` en `src/data/procesos.ts`), la respuesta se guarda
en `src/lib/ofertas.ts` y las preguntas en `src/lib/preguntas.ts`. En la demo, el proceso de
Capturista de datos está parado en la oferta.

Lo que contesta se ve del otro lado: la bolsa (`src/lib/bolsa.ts`) aplica su respuesta y las
preguntas salen en su renglón del tablero. Su respuesta manda sobre la etapa que forzaron las
flechas del prototipo, porque llegó después; volver a moverlas borra lo contestado.

### Los documentos del alta

Al llegar a «Ya quedaste», el «Qué sigue» se cambia por la tarjeta de **Tus documentos**, con
cuántos lleva y el botón para subirlos. La pantalla
(`/mis-procesos/[id]/documentos`) los pide de uno en uno: cada documento dice qué es y de
dónde se saca —«La hoja de tu CURP. Se baja gratis de la página del gobierno»— y los
delicados dicen para qué los queremos: «Solo la usamos para depositarte tu sueldo».

**Constancia fiscal hasta el ingreso (CH-14).** La constancia de situación fiscal (validada con
el SAT leyendo su QR) se pide solo aquí, a quien ya se va a contratar: así no se consulta al SAT por cada
postulante. El RFC no se escribe: sale de la constancia (2026-12-21). Si ya los adelantó en su perfil y la constancia quedó validada, aquí salen listos.

Los **documentos base** —INE, CURP, NSS y constancia de situación fiscal— no se piden aquí:
son de la persona, no del proceso, y viven en su perfil. Va en las dos direcciones: los suba
donde los suba, quedan en el perfil y cuentan en los dos lados. Lo que un teléfono tenga
guardado contra un proceso de antes se acomoda solo la primera vez que abre la app
(`acomodar` en `src/lib/documentos.ts`). Si los adelantó, ya están puestos el
día del alta; si no, es el perfil el que se los pide. Los demás —licencia, estado de cuenta—
sí son de este puesto y salen aquí. `dondeVive` en `src/lib/documentos.ts` es quien decide.

Cuáles se piden sale del catálogo: cada puesto trae su lista y `tiposDocumento` dice qué es
cada uno. Las explicaciones para el candidato están en `src/data/documentos.ts` y lo que va
subiendo, en `src/lib/documentos.ts`. Se puede dejar a medias y seguir después; «Mandar mis
documentos» se prende hasta que están todos, y arriba del botón dice qué falta. Igual en cada
campo que lo apaga: la CURP y el RFC a medias dicen cuántos caracteres faltan (M-22).

La **selfie**, después de tomarla, se manda revisar con **«Verificar foto»** (M-27): dice «Tu foto
cumple» y entonces «Usar esta foto», o qué arreglar. Qué se revisa solo y qué necesita un detector
de rostro en el producto está en el encabezado de `src/lib/selfie.ts`.

Cada documento se puede **tomar con la cámara**, y ese es el botón de arriba: casi nadie trae
el archivo en el teléfono, trae el papel. La cámara sale con un **marco** y, al tomarla, le
dice en el momento **«Se ve bien»** o **«No se ve bien»** con qué arreglar, en vez de que se
entere tres días después de que la foto estaba cortada. La revisión es simulada
(`src/components/proto/TomarFoto.tsx`): pasa a la primera; solo rechaza una foto
casi negra (2026-12-21, para que la prueba no se atore).

Nada se sube: igual que con el CV, solo se queda el nombre del archivo.

### Tu primer día

Al quedar, su proceso deja de ser una espera y se vuelve una lista: `/mis-procesos/[id]/ingreso`,
que se llama **«Datos faltantes»** mientras falte algo y «Tu primer día» cuando ya no.
Son **sus documentos y su selfie** (un solo renglón, M-25: los dos se suben en la misma pantalla),
**su correo** (obligatorio aquí; al postularse ya no se pide, M-13), a quién llamamos si algo pasa,
dónde se le deposita y **sus tallas de uniforme y de calzado** (a todos, aunque el puesto no dé
uniforme ni botas, M-26), con su avance y dichas como se dicen:
**«Te falta 1 cosa para tu primer día»** (`comoVaElIngreso` en `src/lib/ingreso.ts`). Lo que
ya está se palomea y deja de estorbar.

Esto es lo que hoy se captura a mano el día del alta, con la persona parada enfrente. Lo que
son dos datos —el contacto, la cuenta, la talla— se llena **ahí mismo**, sin cambiar de
pantalla (`src/components/proto/DatosDeIngreso.tsx`). La CLABE se pide de 18 dígitos y se
dice para qué: «Solo la usamos para depositarte tu sueldo».

**Datos del expediente (2026-12-17).** Se suman los datos que pide el expediente del colaborador en People
y que ningún documento trae, con los **mismos catálogos** que allá (`src/data/ingreso.ts`):
- **«Sobre ti»**: estado civil y escolaridad (la de su perfil ya viene elegida; carrera opcional si es licenciatura o posgrado).
- **«Tu domicilio»**: formato estándar (calle, número exterior e interior, código postal, colonia, municipio o alcaldía,
  estado; país México). No se captura de cero (2026-12-21): sube su comprobante, ve lo que se leyó (simulado) y elige
  «Está bien» o «Corregir».
- **Emergencia y beneficiario** en una sola pantalla, con «Es la misma persona» marcado; el celular de emergencia no puede ser el suyo.
- **Cuenta**: el banco sale de los 3 primeros dígitos de la CLABE y se valida su dígito verificador; solo si el banco no se
  reconoce se elige de la lista.

Todo viaja a People por el puente (`detalleIngreso`: `personales`, `domicilio`, `beneficiario`) y llega a su expediente
(Ficha → Expediente → Datos personales). Relación dato-documento: artifact «Datos del colaborador por documento».

El **contrato** se lee por partes (`/mis-procesos/[id]/contrato`), cada una en su idioma: para
quién va a trabajar, qué va a hacer y dónde, cuánto y cuándo se le paga, sus prestaciones, su
periodo de prueba y cómo irse si quiere. Va palomeando lo que lee. Y dice, donde acaba de
leerlo, que **se firma en la sede**, con día, hora y dirección, y que ese día se le da el
contrato completo impreso: no se queda esperando un botón que no existe.

La **inducción** son tres videos cortos (`/mis-procesos/[id]/induccion`), ocho minutos en
total, porque se ven en el camión y muchas veces con datos; si no tiene, en la sede hay wifi.
En el prototipo no hay video: el reproductor es una caja que se palomea.

Cuando termina, el tablero de RH lo ve en **«Completar el ingreso»**: «Listo para alta», la
lista palomeada y los datos que ya no hay que capturar. Ese es el punto de la historia: que
el día del alta no se teclee nada.

### Firmar y entrar

El recorrido del candidato no termina donde termina la selección de RH. Después de que sus
documentos quedan, vienen dos pasos más, que viven en Chamba y no en el catálogo (`Paso` y
`pasosChamba` en `src/data/procesos.ts`):

- **Firma de contrato**: la tarjeta dice el día, la hora y la sede con su municipio, y que
  lleve su INE original. Es presencial a propósito: no se firma desde el teléfono.
- **Contratado**: «Ya trabajas en Daystore», con la fecha de su primer día.

### Mi trabajo, cuando ya trabaja aquí

Al activarse su ingreso en People, a la persona le aparece **Mi trabajo** en el menú y la app abre ahí
(si no tiene algo por hacer en un proceso). Es **solo informativo** y **nunca enseña el sueldo**. Sale de
su vacante de hoy en People (`empleados` en el puente; `src/lib/miTrabajo.ts`), así que si se mueve de
puesto cambia solo. Se le reconoce por el id de su postulación, no por su nombre. Con la salida iniciada
dice «Salida en proceso»; cuando la salida se cierra, la sección desaparece. Si People todavía no manda
su registro, se enseña lo que ya se sabe por su proceso y lo demás dice «Por confirmar».

### Mi perfil, lo que sube tu match

El perfil no es una ficha de solo lectura: es lo que la persona cuenta de sí misma, y **nada
es obligatorio**. Mientras falte algo, arriba va **la invitación** (CH-02, `InvitaPerfil`):
«Completa tus datos y consigue chamba más rápido: RH ve primero los perfiles completos», con su
barra de avance; toda la tarjeta lleva a «Mis datos». Es la misma invitación del «¡Listo!» al
postularse y del pie de Mis procesos (solo mientras busca chamba): **una por pantalla**, nunca
dos. Cuando está completo, la invitación se va y queda «Tu perfil está completo» con la tarjeta
«Mis datos y documentos · Ver mis datos».

**Mis datos más corto (CH-22).** Arriba solo lo que ayuda a encontrarle chamba: dónde vive, su
experiencia (voz, CV o «No tengo experiencia») y en qué ha trabajado, escolaridad y el aviso de que los
turnos rotan, con espacio para una situación particular. Al pie, **«Guardar y finalizar»** dice qué falta y qué
sigue (`CierrePerfil.tsx`); lo mismo al salir con pendientes. Lo demás —correo,
selfie, INE, la hoja de la CURP, NSS y la constancia fiscal— va plegado en **«Adelanta tus papeles
(opcional)»**. Ahí la constancia dice «Valida tu identidad y destaca con RH»: si la valida con el
SAT, el ingreso ya no se la pide. Al quedar en una vacante, el bloque se abre solo y se llama
«Tus papeles para el ingreso».

**El formulario no vive en el perfil**: la puerta a `/mi-perfil/datos` es la invitación mientras falte
algo y, ya completo, una tarjeta **«Mis datos y documentos»** como las de la app de RH, con su icono y
«Ver mis datos». En la web lleva además una
línea de qué hay adentro; en el teléfono no, porque ahí ocuparía media pantalla para decir lo
que el título ya dice. Así el perfil es una pantalla corta —quién eres, cómo vas, tu contacto
y tus avisos— y llenar es un trabajo aparte, con su propia pantalla
(`src/components/proto/MisDatos.tsx`), así que no hay dos versiones del perfil que mantener.

Los oficios se eligen **a toques**, sin teclado, porque esto se llena
en el teléfono y muchas veces de pie. La experiencia vive en **una sola sección**: se graba
hasta cinco minutos o se sube el CV, con una de las dos basta y por eso cuenta una vez en la
barra. En cuanto da una de las dos, los botones se van y queda solo lo que
dio con su bote de basura: para cambiarlo, lo borra y pone otro. Así no se acumulan dos
versiones de lo mismo ni hay que decidir cuál vale. Y los documentos base —INE, NSS y
constancia de situación fiscal— viven aquí, en **«Adelanta tus papeles (opcional)»**: no
hay una sección aparte de Documentos.

Son opcionales mientras nadie se los pida. Cuando RH da el **visto bueno** y el proceso llega
a «Ya quedaste», el bloque se abre solo, se llama «Tus papeles para el ingreso», avisa cuántos faltan, y
Mis procesos manda «Para seguir, completa tus documentos en tu perfil» **al perfil**, no
a otra pantalla: son los mismos de siempre y están en el mismo lugar de siempre. El renglón de cada documento es el
mismo de las dos pantallas (`src/components/proto/SubirDocumento.tsx`).

#### Adelantar lo que piden al quedar

Dentro de «Mis datos y documentos», después de los base, están **«Otros que a veces se
piden»** —comprobante de domicilio, acta de nacimiento, carátula del estado de cuenta y
licencia—, que dependen del puesto, y **«Para cuando quedes»**, con los tres datos que hoy se
capturan el día del alta en la sede: contacto de emergencia, dónde te depositamos y la talla
de uniforme. Cada uno se abre ahí mismo, con la misma pieza que usa el ingreso
(`src/components/proto/DatosDeIngreso.tsx`).

Esos tres **no son de una vacante, son de la persona**: se guardan contra la clave `PERSONA`
de `src/lib/ingreso.ts`, y `datosIngreso` los pone de base en cualquier proceso, así que el
día que queda ya aparecen palomeados en «Datos faltantes» sin haber entrado ahí. Lo que
escriba dentro de un proceso manda sobre lo del perfil, porque puede querer otra cuenta para
esa chamba. Con los documentos pasa lo mismo: `archivoDe` cae al perfil si el proceso no lo
tiene, y borrar uno lo quita de los dos lados, para que no quede marcado como entregado algo
que ya no está.

Lo que dio **al postularse** ya está aquí: al mandar la solicitud, su nota de voz y su CV se
guardan en el perfil, que es de ella y no de esa vacante. Y al revés, la postulación llega
con lo que el perfil ya tenía, así que no se lo pedimos dos veces.

Todo se guarda contra su celular en `chamba-perfil` (`src/lib/perfil.ts`), y el tablero de RH
lo muestra como **«Lo que nos contó»** en el renglón del candidato: es lo único de esto que
no se ve desde el teléfono.

Al llegar a Contratado, **el perfil se actualiza solo**: la persona deja de estar «buscando
chamba» y pasa a «Ya trabajas aquí», con el puesto, la sede y la fecha de entrada de ese
proceso. A quien ya era empleado le cambia el puesto y la sede, que es lo que pasa en un
movimiento interno.

### Ayuda, para no tener que llamar

`/ayuda` son ocho dudas de las que llegan todos los días —«¿Cuándo me llaman?», «¿Necesito
CV?», «¿Necesito correo electrónico?», «¿Qué papeles me van a pedir?», «¿Me cuesta algo?»,
«¿Me puedo postular a más de una vacante?», «¿Qué pasa si no quedo?», «Cambié de número»—
contestadas en una o dos frases, sin palabras de reclutador. Se abren de una en una
(`Accordion`) y viven en `src/data/ayuda.ts`, separadas de la pantalla.

Una de ellas no es una duda, es un cuidado: **aquí nunca se paga** por una vacante, ni por el
examen ni por el uniforme. Va además como aviso al final de la pantalla, porque a quien busca
chamba operativa es lo que más le cuesta cuando le pasa.

**Sin WhatsApp** (2026-12-09): WhatsApp no está integrado, así que Chamba no promete avisos ni
ofrece escribir por ahí. Lo que pasa se sigue en Mis procesos (y la cita y la oferta, por
correo); para lo demás, «díselo a tu reclutador». Lo único que queda con WhatsApp es el
código para entrar o crear la cuenta.

La ayuda está **en el menú y con su palabra**, no como un signo de interrogación en una
esquina, y no pide cuenta: la duda suele ser antes de postularse, no después.

### Mover la etapa para enseñar el recorrido

Dentro de un proceso, la barra amarilla **Prototipo · etapa** lo mueve con flechas por las
ocho etapas, con la flecha circular lo regresa a como venía en los datos, y con **«Cerrar
este proceso»** lo cierra como si no hubiera quedado —con el mismo mensaje cálido que ve
cualquiera— para poder enseñar esa pantalla sin tocar los datos
(`src/components/proto/CambiarEtapa.tsx`, `src/lib/etapas.ts`, `src/lib/cierre.ts`).

Las flechas mandan: mover la etapa borra lo que haya contestado a la oferta, **reabre** lo
que se haya cerrado a mano, y un proceso que en los datos venía cerrado deja de verse cerrado
mientras esté movido. Todo se guarda en
`localStorage` y, como lo demás del prototipo, se va cuando las etapas vengan de un backend.

Las etapas se llaman como las llama RH, menos la última: «Pasa a alta» es palabra de oficina,
así que a la persona se le dice **«Ya quedaste»** y su paso en la línea de tiempo, «Quedaste:
empezó tu contratación» (`comoSeLeDice` en `src/data/usuario.ts`). El catálogo de RH no se
toca: allá sigue diciendo lo que dice.

Todavía no existe la pantalla de los documentos que se le piden en esa etapa; el texto ya la
anuncia.

La lista de `/mis-procesos` deja cada postulación en un renglón —puesto, sede, en qué va y
**qué le toca ahora**: «Entrevista hoy a las 16:00», «Contesta tu oferta antes del 03/12»,
«Sube tus documentos»—. Lo que es hoy o mañana sale resaltado. Las fechas se calculan desde
el día en que se postuló (`proximoPaso` en `src/data/procesos.ts`), y si una ya se pasó no se
inventa: dice que se la confirmamos aquí.

Lo que le pedimos no va en una tarjeta aparte arriba: cada renglón ya dice qué le toca y
cuándo, y repetirlo una línea más arriba solo llenaba la pantalla.

Un proceso se cierra por cuatro razones, y las cuatro se cuentan igual (`src/lib/cierre.ts`):
RH lo cerró, ella no aceptó la oferta, **ya quedó en otra vacante** —las demás dicen
«Quedaste en Picker, así que este proceso se cerró», nombrando la que de verdad las cerró y
no la última de todas— o **se cambió de puesto**.

### Cambiar de puesto sin empezar de cero

Quien ya trabaja aquí también se mueve. Un proceso que empezó **después** de que ya había
quedado no compite con aquel: es un cambio de puesto y **no se cierra**. Cerrárselo sería
decirle que por haber entrado ya no se puede crecer, que es justo lo contrario de para qué
existe esto.

Mientras va, su proceso lo dice: «Es un cambio de puesto. Mientras tanto sigues en Picker; el
día que entres aquí, esa plaza queda libre». Y del otro lado,
en el puesto que tiene hoy: «Te estás cambiando a Operador de reparto. Mientras no entres
allá, esta sigue siendo tu chamba. Si aquello no se da, aquí no pasa nada».

Y así es: **nada se mueve hasta que el cambio termina**. Donde está hoy solo se cierra cuando
el nuevo llega a **Contratado**, con **«Te cambiaste a Operador de reparto, así que aquí ya no
estás: tu plaza quedó libre»**; si el nuevo se cierra o la rechazan, se queda donde estaba
como si nada. Un proceso cerrado no cuenta para esto (`useProcesosVivos`), que es lo que
impide que un cambio que no se dio le quite su chamba.

El tablero de RH lo marca en su renglón: «Es un cambio de puesto: al entrar deja libre su
plaza de Picker». Importa porque un cambio no suma una plaza: mueve una y libera otra.

Qué cuenta como «después»: **la hora en que quedó**, no la de la otra postulación. Entre
postularse y quedar pasan días, así que comparar postulación contra postulación cerraba
procesos que no debía y dejaba abiertos otros que sí competían. El prototipo guarda cuándo
aceptó su oferta y cuándo las flechas la movieron a «ya quedaste» (`useQuedadas`), y lo
compara con la hora que trae el id de la solicitud; donde no hay esas horas —lo que ya venía
del catálogo de RH— se cae a comparar las fechas de postulación. Con backend sería la fecha
de su alta. Todo vive en `src/lib/cierre.ts`.

Al abrir uno se cuenta lo demás:

- **Qué sigue**, con la explicación de la etapa en la que está.
- **Tu proceso**: cada etapa con su fecha, y las que faltan en gris como «Todavía no pasa».
- Si no se dio: **Este proceso se cerró**, con un mensaje corto y cálido, el recordatorio de
  que su perfil sigue activo, la fecha, y debajo **otras vacantes para ella**. La línea de
  tiempo se corta ahí; no se le anuncian etapas que ya no van.

El **motivo interno nunca se le enseña**: el `Rechazo` guarda `motivoInterno` como nota de
RH, y lo que se ve es `mensaje`. Decirle «no cumples los dos años supervisando» no la ayuda y
sí la expone.

Las **vacantes parecidas** (`src/components/proto/VacantesParecidas.tsx`) son del mismo tipo
de trabajo y las más cercanas primero; si no hay de lo mismo, lo dice y enseña las de cerca.
Nunca sale una a la que ya se postuló.

Las fechas se calculan en `src/data/procesos.ts` a partir del día en que se postuló, y ahí
mismo están los motivos de rechazo. En la demo, `c13` (Supervisor de almacén) es el proceso
que no se dio.

## El tablero de RH

`/tablero` enseña la bolsa como la vería quien recluta: los candidatos que ya traía el
catálogo, más los que acaban de aplicar desde Chamba, marcados **Nueva** y con lo que
pidieron ganar al mes. Se llega desde la barra amarilla de prototipo.

Está para poder ver el único criterio que no se aprecia desde el teléfono: que la postulación
**llega al instante**. Con las dos pantallas abiertas en pestañas distintas, aplicar en una
actualiza la otra sin recargar, porque las solicitudes escuchan el evento `storage`.

No es el tablero de verdad —ese vive en People— y **se va cuando esto hable con un backend**.

## Postularse

«Me interesa» lleva a `/vacantes/[id]/postularme`. **Postularse = nombre + celular + código de
WhatsApp** (CH-02, prueba del 2026-12-18): con eso queda la solicitud y la cuenta. Lo demás es
opcional, salvo lo que pidió RH el 2026-12-22 (D-54): dónde vive, su experiencia y la casilla de
privacidad. Va en dos pantallas con barra de avance:

1. **Te postulas a**: la vacante, la sede, el sueldo y **el horario**, que dice primero si es
   «Turno nocturno» o «Turno rotativo» (`horarioDicho` en `src/data/catalogos.ts`; «6x1» se dice
   «6 días y 1 de descanso»). Por eso **ya no se pregunta qué turno quiere**: se avisa que rotan
   (`TurnosRotativos.tsx`) y puede contar una situación particular. Debajo, su
   **escolaridad** (viene puesta si ya la dio) y **sus años en cada habilidad** que pide la vacante:
   **solo números enteros** (teclado numérico, paso 1, sin punto ni decimales; 0 si aún no tiene).
2. **Tus datos**: nombre y apellido y celular con WhatsApp (10 dígitos). **Ya no hay estado ni
   ciudad**: cambiaban la vacante sin avisar; se postula a la vacante que abrió y a ninguna otra.
   **¿Dónde vives?**: código postal (o usar su ubicación) y colonia opcional (`DondeVives.tsx`).
   **¿Cuánto esperas ganar al mes?**: Mínimo aceptable y Máximo deseado, **siempre al mes** (CH-01),
   opcional y sin mencionar lo que paga la vacante. Luego su **experiencia, que no se deja en blanco**:
   CV, nota de voz o «No tengo experiencia laboral». Al final, la **casilla** del aviso de privacidad
   (nunca viene marcada; texto provisional de Legal). Si algo falta, dice qué.
3. **El código**, de cuatro números, que confirma el celular y crea la cuenta. A quien ya entró
   con ese mismo celular no se le pide: el botón dice «Aplicar con mi perfil».

**Con cuenta, los datos ya vienen puestos**: en el paso 2 sale «Usamos tu perfil de Chamba» con su
nombre y su celular, un «Cambiar mis datos» y el sueldo deseado al mes. El correo no se pide al
postularse: es opcional en su perfil y obligatorio en su ingreso (M-13).

**A la misma vacante no se postula dos veces.** Si ya lo hizo, tanto la vacante como la
solicitud lo dicen y la llevan a su proceso; y si ese proceso ya se cerró, también se lo
dicen (`useProcesoDeVacante` en `src/lib/misProcesos.ts`). En la lista de vacantes, la tarjeta
lleva «Ya te postulaste» (o «Ya quedaste») y abre su proceso en vez de la vacante
(`useProcesosPorVacante`, la misma fuente).

Al confirmar se ve **«¡Listo!»** con a qué se postuló, lo que pidió ganar **al mes** si lo dijo,
la invitación a completar su perfil (si le falta algo) y **qué sigue**: los tres pasos que vienen,
con el celular al que le vamos a escribir. De ahí se va directo a Mis procesos. Nada se envía:
**la grabación es simulada** y del CV solo se queda el nombre del archivo.

## UX de Chamba

Los usuarios son operativos (reparto, almacén, tienda), muchas veces sin CV ni correo y poco
tecnológicos. De ahí las reglas:

- Un paso por pantalla. Letra grande (`text-base` de piso) y botones `size="lg"`.
- Textos cálidos y cortos, de tú, sin palabras de oficina.
- Sin contraseña: celular con WhatsApp y código.
- Documentos solo cuando hacen falta, no antes.
- Poder escuchar en vez de leer.
- Glosario (P-01): **vacante** (no «puesto» ni «plaza» como objeto), **sede** (no «sucursal»), **lugares** (no
  «plazas»), **verificación de identidad**, **ingreso**. Sin jerga interna para el candidato (Dayclock → «reloj
  checador», códigos de decisión, Odoo).

## Arreglos al design system

El design system se copia tal cual; si algo se corrige aquí, hay que mandarlo de vuelta a
`people-management-prototype`:

- `Toast.tsx`: el contenedor del `Toaster` no tenía ancho, así que en el celular el aviso
  salía en una columna de dos palabras.

## Design system (`src/components/ds`)

Copiado de `people-management-prototype`. Reglas:

- Nunca colores hex: solo clases de token (`blue-500` marca, `amber-400` acento, `slate-*` superficies).
- Light-first: cada superficie y cada texto llevan su pareja `dark:`.
- Íconos solo de `lucide-react`.
- Nada de `<button>` ni `<select>` crudos: usa `Button`, `Dropdown`, `Badge`.
- Clases condicionales con `cn()` de `@/lib/utils`.
- No agregues dependencias.

Revisa las props de cada componente en su archivo antes de usarlo; no las inventes.

## Dónde va cada cosa

| Carpeta | Qué |
|---|---|
| `src/app/` | Una carpeta por pantalla, cada una con su `page.tsx` |
| `src/components/ds/` | Design system (no lo edites salvo para corregirlo) |
| `src/components/proto/` | Piezas propias del prototipo (encabezados, navegación) |
| `src/data/` | Datos de ejemplo compartidos |
| `src/features/<pantalla>/` | Lógica y datos de una sola pantalla |

## Reglas de UX

- Una acción principal por pantalla; ≤4 indicadores; ≤6 columnas por tabla.
- Lo secundario, detrás de «Ver detalle»; las explicaciones, en un ícono (i).
- Renglón completo clicable, con la acción del siguiente paso como botón interno.
- Manita y hover en todo lo clicable.
- Cada pantalla debe verse real: varias filas, estados con color y texto, vacíos explicados.
- En móvil: botones de 44 px de alto mínimo, `min-h-dvh` (no `min-h-screen`),
  `inputMode` correcto en campos numéricos, y nunca desactives el zoom.

## App instalable en el teléfono (PWA)

La web se instala desde el navegador: Chrome en Android ofrece «Instalar», y en iOS se
agrega con «Compartir → Agregar a la pantalla de inicio». Una vez instalada abre a
pantalla completa, sin barra de direcciones.

| Archivo | Qué hace |
|---|---|
| `src/app/manifest.ts` | Nombre, íconos, color y `display: standalone`. Se sirve en `/manifest.webmanifest`. |
| `public/icono*.png`, `public/icono.svg` | Isologo de Daystore sobre navy `#0f4a76`. El `maskable` es a sangre, para que Android lo recorte sin comerse el carrito. |
| `public/apple-touch-icon.png` | 180×180, el que usa iOS en la pantalla de inicio. |
| `public/sw.js` | Service worker: red primero, caché de respaldo. Sin él Chrome no ofrece instalar. |
| `src/components/proto/RegistraSW.tsx` | Lo registra, **solo en producción**. |

El `viewport` del layout usa `viewport-fit=cover` y las barras respetan
`env(safe-area-inset-*)`, para que el notch y la barra de gestos no tapen nada.
No se desactiva el zoom.

Para probar la instalación hay que correr la versión de producción, no `npm run dev`:

```bash
npm run build && npm start
```

Al cambiar el contenido de `public/sw.js`, súbele la versión a `CACHE` para que el
teléfono tire la caché vieja.

## Verificación

```bash
npm run dev          # http://localhost:3000
npm run build        # compila; también revisa los tipos
npx tsc --noEmit     # sin errores
npm run lint
```

## Feedback (retro de la prueba con RH)

En todas las pantallas hay un botón **«Feedback»** (verde lima, abajo a la derecha) (`src/components/proto/BotonRetro.tsx`,
copiado del de People) que abre el formulario de Google de la retro en una ventana a un lado,
con la pantalla y la liga ya escritas (`src/components/proto/retro.ts`, el mismo formulario y
los mismos `entry` que People). No lleva nombre: quien entra a Chamba no es del equipo. Toda
ruta va a la opción **«Chamba (app del candidato)»** del formulario (`PANTALLA_CHAMBA`);
la liga dice la ruta exacta.

Es verde lima a propósito, para que se note que es del prototipo y no de la app. En la web va en
la esquina inferior derecha; en el teléfono, a la derecha y arriba de lo que esté pegado abajo:
las pestañas y la barra de acción de la pantalla, marcadas con `data-pie`.
Dentro de un iframe (Chamba en el modal de RH) no sale.

**Documentos del ingreso (D-53, 2026-12-22):** cuáles se piden y cuáles son opcionales lo decide RH en People y llega por el puente (`documentos`, `src/data/documentos.ts`). Un opcional se muestra con «Opcional» y no cuenta en lo que falta. `IDS_INGRESO` solo es el respaldo si People no ha mandado los suyos.

# DayClock

La asistencia de Daystore, en Flutter, con el **mismo design system** que Chamba y la app de
RH: los colores de `src/app/globals.css` están copiados a `lib/ds/tema.dart`, con los mismos
radios (12 en controles, 16 en tarjetas, 20 en modales), Inter y la misma forma de decir las
cosas.

## Un aparato, muchas personas

DayClock es un checador de sede: el teléfono está en la entrada y por él pasan todos. Por eso
hay dos momentos. Primero **quién eres**: tecleas tu número y entras. Luego **lo tuyo**: con
qué te tiene dado de alta el sistema —departamento, sucursal y número— y una sola decisión,
entrada o salida. Al quedar registrada la checada, la sesión se
cierra sola y el aparato vuelve a quedar en blanco para el que viene atrás: nadie tiene que
acordarse de salir. Abajo del todo hay un **«Salir de mi sesión»** para quien entró y no va a
checar —se equivocó de número, o está probando el aparato—, que no tiene por qué dejarla
abierta. Arriba, con sesión abierta, solo está el icono del historial, que es lo
único suyo que queda por ver. Sin sesión, el Historial está bajo candado.

Externos y Enrolar son aparte: no dependen de que alguien haya entrado.

Abajo hay tres secciones —**Asistencia**, **Externos** y **Ayuda**—, y nada más: el historial
no es del aparato, es de cada quien, así que su puerta es el icono de arriba, que solo aparece
en Asistencia y con sesión abierta. En Externos y en Ayuda la barra va sin iconos: el
historial no es del proveedor que viene a dejar mercancía ni de quien está leyendo, y enrolar
es cosa de RH.

Mientras hay cámara abierta no hay barra: la foto se toma en su propia pantalla, a pantalla
completa, y solo se sale al tomarla o con la flecha de regreso. Con el teléfono pegado a la
cara, una barra abajo es un botón que se pica sin querer.

## Qué hace

| Pantalla | Qué pasa ahí |
|---|---|
| **Asistencia** | Sin sesión, «Menú de asistencia» y un solo campo con la huella: tu ID de empleado, y el botón de «Ingresar», en una tarjeta al centro bajo el carrito de la marca. Tocando fuera se baja el teclado, que el numérico de iOS no trae tecla de cerrar. Con sesión, es lo tuyo: tu departamento, tu sucursal y tu ID —el nombre ya está arriba, en la barra, y repetirlo no dice nada nuevo—, y debajo la tarjeta de la decisión: **Entrada · Inicio** («Acabas de llegar y empiezas tu turno») y **Salida · Fin** («Terminaste tu turno y ya te vas»), una debajo de la otra para que cada una quepa con su explicación. El aparato marca con «Te toca» la que sigue por tu última checada, pero decides tú. Al final, «Salir de mi sesión», por si entraste y no vas a checar. |
| **Validación de rostro** | Cuatro fotos, cada una con algo distinto que hacer: voltear a la izquierda, sonreír, voltear a la derecha y parpadear. Los dos giros no los hace una foto impresa, y la sonrisa y el parpadeo tampoco un video que no sabe qué se le va a pedir. Sin las cuatro no hay checada. |
| **Tu evidencia** | La última de las cuatro es la que se queda, y aquí se ve antes de mandarla, con todo lo que va sellado: tipo de registro (Entrada · Inicio o Salida · Fin), fecha y hora, ID de empleado, sucursal y coordenadas. Abajo, un solo botón: **Enviar evidencia**. Arriba, el icono de repetir, que vuelve a empezar desde la primera foto —no desde elegir entrada o salida, que eso ya lo decidió—, porque una foto sin sus cuatro movimientos no prueba nada. La barra de avance viene corrida desde la validación y cierra en «4 de 4 · Revísala y envíala». |
| **Externos** | Para quien no trabaja aquí. La sección abre directo en el menú: una sola tarjeta con los dos caminos —la misma forma que la de asistencia: icono de color, el momento al que va y qué le piden allá— y, debajo y en voz baja, de quién es el apartado. Cada camino abre su propia pantalla, con el qué-se-hace-aquí detrás del signo de interrogación de la barra. **Entrada**: busca o filtra su sucursal, toca el turno que viene a cubrir —entonces la lista se quita y quedan el turno, su rostro y su INE— y manda su entrada. **Salida**: solo su foto, que ya la registra; la sede sale de la última entrada de externo en el aparato. No se pide nombre: el registro queda con la sede, el turno y la hora. |
| **Mi historial** | Desde el icono de arriba, con sesión abierta: **tus** checadas por día, de la más nueva a la más vieja. |
| **Ayuda** | Un WebView: la ayuda vive en la web para que RH la cambie sin publicar una versión. |
| **Entrar → Enrolar** | Desde el icono de arriba, que solo sale en Asistencia y sin sesión abierta. Detrás de usuario y contraseña: número de empleado, nombre, puesto, departamento, sucursal y las mismas cuatro fotos de la puerta. |

## Correrlo

```
cd dayclock
flutter pub get
flutter run
```

## Lo que es de prototipo

- **No hay servidor.** Todo vive en memoria (`lib/datos/almacen.dart`) y se va al cerrar la
  app. Viene un solo empleado enrolado, el **1234**, y es el único ID que entra en el menú de
  asistencia: cualquier otro número rebota con «No encontramos ese número». Es corto a
  propósito, para teclearlo de memoria en una demo. Quien se enrole desde el icono de arriba
  entra también con su número, mientras la app siga abierta.
- **No hay comparación de rostros.** La prueba de vida pide los cuatro movimientos y los
  cuenta, pero no los mide: eso lo hará el servicio de rostro. La pantalla lo dice.
- **Las coordenadas son las de la sucursal**, no las del GPS: están en el catálogo
  (`lib/datos/modelos.dart`) y se sellan por el nombre de la sede. El teléfono vive clavado
  en la puerta y no se mueve, así que sirven para la demo; el día que haya permiso de
  ubicación, se cambia de dónde salen y la pantalla no se entera.
- **Sin cámara, la foto se simula** y el visor lo avisa. Así la demo corre en el simulador.
- **Enrolar entra con cualquier usuario** y una contraseña de 4 o más.
- **La liga de Ayuda** (`lib/pantallas/ayuda.dart`) todavía apunta a una página que no
  existe; cámbiala por la de verdad y el WebView ya la abre.

Usa `package:material_ui/material_ui.dart`, no `package:flutter/material.dart`, que está
marcado como obsoleto en Flutter 3.50.

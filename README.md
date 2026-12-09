# Chamba · app del candidato

Chamba by Daystore: el candidato busca vacante, se postula, sube sus documentos,
acepta su entrevista, responde la oferta y deja listo su ingreso. Es **solo front con datos de ejemplo**: sin backend ni base de datos.
Hace parte del prototipo de People Management; el contexto completo está en el
[README de la raíz](../README.md).

Es una PWA mobile first. En la computadora se dibuja dentro de un marco de teléfono para ver
cómo le llega al candidato.

## Cómo correrla

```bash
npm install
npm run dev -- -p 3001      # desde movil/
```

Se corre todo desde la raíz con `npm run dev`. Abrir Chamba directo en el 3001 te manda a http://localhost:3000/movil,
donde Chamba vive dentro de la web de RH y se hablan por `postMessage`.

## Cómo se guarda la información

Todo en `localStorage` (claves `chamba-*`, detalle en el README de la raíz). Los archivos no se suben: se simulan y solo queda el nombre. El perfil, los
documentos base y los datos de ingreso son **por celular**: cada persona ve solo lo suyo.

Las reglas del prototipo (menú, datos, design system y UX) están en [PROTOTIPO.md](PROTOTIPO.md).

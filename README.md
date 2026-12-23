# Chamba · app del candidato

Chamba by Daystore: el candidato busca vacante, se postula, sube sus documentos, acepta su
entrevista, responde la oferta y deja listo su ingreso. Es el prototipo de la app del candidato
de **People Management**; la web de RH vive en su propio repo,
[`people-management-prototype`](https://github.com/ecarradal-ds/people-management-prototype).

Es una **PWA mobile first** (manifest en `src/app/manifest.ts`, `public/sw.js`, íconos en `public/`).
Es responsiva: en pantalla grande se ve como web (menú de lado) y en el celular con el menú abajo.

## Cómo correrla

Requiere el Mongo local, que vive en el repo de People (`npm run db:up` allá; puerto 27018).

```bash
cp .env.example .env.local   # MONGODB_URI, la misma base que People
npm install
npm run dev                  # http://localhost:3001
```

`npm run build && npm start` da la versión de producción (ahí se registra el service worker).

## Lectura de documentos (OCR)

Con `OCR_URL` en `.env.local` (ver `.env.example`), el OCR lee los documentos y sus datos se guardan
solos; el archivo no se guarda. Si algo no se lee, la app pide escribirlo. Sin `OCR_URL`, la subida es simulada. El detalle está en el README de People.

## Cómo se guarda la información

- Backend dentro de Next.js (`src/app/api/`): `/api/estado` (colección `chamba_estado`) y
  `/api/puente` (colección `puente`), contra Mongo (`src/lib/servidor/mongo.ts`).
- Las pantallas siguen usando `localStorage`; `src/lib/sincronia.ts` sube cada cambio de las claves
  compartidas (`src/lib/claves.ts`: solicitudes, ofertas, documentos, ingreso, entrevistas, perfiles…)
  y baja lo que cambió en otros teléfonos cada 2.5 s. Sesión, ubicación, tema y vista se quedan en
  el teléfono.
- **Puente con People** (`src/components/proto/PuenteWeb.tsx`): Chamba publica lo que hace la persona
  en el doc `chamba` y lee lo que publica RH (vacantes, puestos, procesos, invitaciones, bajas) del doc `web`.
- Los archivos no se guardan: solo queda el nombre. El perfil y los documentos base son
  **por celular**.

**Publicar (Vercel):** un proyecto con `MONGODB_URI` (el Mongo de Memo) en sus variables.

En todas las pantallas hay un botón **«Feedback»** (verde lima, abajo a la derecha) que abre el formulario de retro de la prueba
con RH (el mismo de People), con la pantalla y la liga ya escritas.

Las reglas del prototipo (menú, datos, design system y UX) están en [PROTOTIPO.md](PROTOTIPO.md).

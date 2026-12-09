@AGENTS.md

# CLAUDE.md · talent-web-prototype (Chamba)

Prototipo de **Chamba**, la app del candidato de People Management (PWA mobile first, Next.js 16).
Se separó del repo del prototipo de People el 2026-12-09 (historial conservado con `git subtree split`).
Contexto general del proyecto: `../people-management/CLAUDE.md`.

- `npm run dev` → http://localhost:3001. Necesita el Mongo local del repo de People (`npm run db:up` allá, puerto 27018) y `.env.local` desde `.env.example`.
- Backend en `src/app/api/` (`estado`, `puente`) contra Mongo (`src/lib/servidor/mongo.ts`). Las pantallas usan `localStorage` y `src/lib/sincronia.ts` lo sincroniza con la base; qué claves se comparten: `src/lib/claves.ts`. Si agregas un store nuevo en `localStorage`, decide si va ahí y haz que su `suscribir` escuche el evento `storage`.
- Puente con People: `src/components/proto/PuenteWeb.tsx` (publica el doc `chamba`, lee el doc `web` de la colección `puente`).
- Reglas del prototipo: `PROTOTIPO.md`. Commit o push solo cuando Eduardo lo pida, mensajes en español.

## Entrar (login del prototipo, 2026-12-09)

- La llave es el **celular** (10 dígitos). `/entrar` pide solo el celular, sin código: si hay cuenta (o una solicitud con ese número, de cualquier teléfono) entra como esa persona; si no, pide el nombre y la crea.
- Cuentas en `src/lib/cuentas.ts`, clave compartida `chamba-cuentas` (va a Mongo, ver `src/lib/claves.ts`). Toda sesión que se abre (al entrar o al postularse) queda registrada como cuenta.
- Para probar con varias personas: menú de la cuenta → «Cambiar de persona», o la lista «Personas de la prueba» en `/entrar`. La sesión (`chamba-sesion`) es de cada navegador.

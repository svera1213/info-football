# InfoFootball — Setup y contribución

Resumen rápido: este repositorio contiene el esqueleto de la aplicación InfoFootball (cliente React + Cloud Functions stubs). Usa `VITE_USE_MOCKS` para desarrollo rápido con datos locales.

**Nota:** para las convenciones de commits se usa *Truck Based Development* (ramas cortas, merges frecuentes a la rama principal). Ver la sección "Flujo de commits" abajo.

## Requisitos

- Node.js 18+ (recomendado 18.x LTS)
- npm 8/10 (según tu entorno)
- Firebase CLI (opcional para emuladores): `npm install -g firebase-tools`

## Primeros pasos (local)

1. Clona el repo:

```bash
git clone <repo-url>
cd info-football
```

2. Copia variables de entorno de ejemplo y ajústalas:

```bash
cp .env.local.example .env.local
# editar .env.local si quieres ejecutar contra Firestore real
```

3. Instala dependencias (cliente + funciones):

```bash
# cliente
npm install
# functions
cd functions
npm install
cd ..
```

## Ejecutar en modo desarrollo (con mocks)

Por defecto el proyecto viene configurado para desarrollo con mocks. Para levantar el dev server:

```bash
# en la raíz
npm run dev
```

Con `VITE_USE_MOCKS=true` (ver `.env.local.example`) los `services/` retornan los JSON en `mocks/` sin tocar Firestore.

## Ejecutar con emuladores de Firebase (lectura desde Firestore)

Si quieres probar lectura desde Firestore local, inicia los emuladores:

```bash
# en la raíz
firebase emulators:start --only firestore,functions
```

Asegúrate de poner `VITE_USE_MOCKS=false` en `.env.local` y que `src/lib/firebase.js` conecte al emulador en `DEV`.

## Build (producción)

```bash
npm run build
```

El resultado se escribe en `dist/` y está listo para servir desde Firebase Hosting o cualquier servidor estático.

## Cloud Functions (stubs)

Los stubs de funciones programadas viven en `functions/src/` y están documentados pero no implementan llamadas externas a la API-Football.

- Variables de ejemplo: `functions/.env.example`
- Para instalar dependencias de `functions/`: `cd functions && npm install`
- Tests: `cd functions && npm test` (por ahora placeholder)

## Tests y lint

- Cliente: `npm run test`
- Lint: `npm run lint`

## Soporte Offline

La app habilita persistencia offline de Firestore en `src/lib/firebase.js` mediante `persistentLocalCache` (IndexedDB). En entorno de emulador se usa `memoryLocalCache`.

## Flujo de commits — Truck Based Development

Este proyecto usa Truck Based Development: ramas cortas, merges frecuentes a la rama principal (`main`/`master`) y commits atómicos. Reglas prácticas:

- Trabaja en ramas cortas: `feature/ISSUE-123-descripcion`
- Mantén los commits pequeños y atómicos (un cambio lógico por commit).
- Abre Pull Request (PR) hacia `main` con descripción clara y referencias a la issue/ticket.
- Rebasear localmente para mantener historia lineal si es necesario:

```bash
# crear rama
git checkout -b feature/ISSUE-123-nombre
# trabajar y commitear
git add .
git commit -m "feat(ISSUE-123): agregar hook useFixtures"
# mantener rama actualizada
git fetch origin
git rebase origin/main
# push
git push --set-upstream origin feature/ISSUE-123-nombre
```

- Mensajes de commit sugeridos (breve guía de estilo):
  - `feat(...)`: nueva funcionalidad
  - `fix(...)`: corrección de bug
  - `chore(...)`: tareas de mantenimiento
  - `docs(...)`: cambios en documentación

- Evita branches de larga vida. Si una feature requiere coordinación mayor, dividir en subtareas pequeñas.

## Contribuir

1. Verifica que tu branch está basada en `main` actualizado.
2. Mantén PRs pequeños y enfocados.
3. Incluye una descripción clara y screenshots o pasos para reproducir si aplica.

## Recursos útiles

- Docs de Firebase Emulator Suite: https://firebase.google.com/docs/emulator-suite
- Guía de persistencia de Firestore: https://firebase.google.com/docs/firestore/manage-data/enable-offline

---
# Requerimientos Técnicos

Este documento define las restricciones técnicas no negociables del sistema InfoFootball. Cualquier implementación que viole estos requerimientos es inválida.

## Visión General del Sistema

InfoFootball es una web app responsive para información, estadísticas y predicciones de partidos de fútbol. Consume datos de API-Football a través de Firebase Cloud Functions y los presenta en una SPA React servida desde Firebase Hosting.

### Principio Técnico Central

El cliente React es stateless respecto a datos de servidor. Toda persistencia, caché y comunicación con APIs externas ocurre en Cloud Functions. El cliente solo renderiza lo que recibe.

### Principio de Ejecución

El sistema opera dentro del free tier de Firebase. Cualquier implementación que incremente el consumo de invocaciones de Cloud Functions, lecturas/escrituras de Firestore o llamadas a API-Football más allá de lo necesario es inválida.

---

# Arquitectura del Sistema

Tres capas con responsabilidades estrictas:

| Capa | Tecnología | Responsabilidad |
|---|---|---|
| Cliente | React 19.2 + Vite | Renderizado, navegación, estado de UI |
| Servidor | Firebase Cloud Functions (Node.js 18) | Ingesta de datos, caché, lógica de negocio |
| Persistencia | Firebase Firestore | Almacenamiento y caché de datos de API-Football |

La capa cliente (vía services) accede directamente a Firestore para lectura de datos cacheados. La escritura y la comunicación con API-Football ocurre exclusivamente en Cloud Functions.

---

# Arquitectura de Componentes

```
src/
  pages/        → una por ruta; llaman hooks; manejan loading/error/data
  components/   → UI puro; reciben props; no llaman servicios ni hooks de datos
  hooks/        → encapsulan fetch + estado { loading, data, error }
  services/     → acceden a Firestore via Firebase SDK para lectura de datos cacheados
  utils/        → funciones puras de transformación y formato
  lib/          → inicialización de Firebase SDK (una sola instancia)
```

Regla de oro de componentes: si un archivo en `components/` importa algo de `hooks/` o `services/`, la arquitectura está rota.

---

# Arquitectura de Infraestructura

- **Firebase Hosting**: sirve el build estático de Vite. Rewrite `**` → `index.html` obligatorio para SPA.
- **Cloud Functions**: región `us-central1`. Funciones callable HTTPS (no REST). Una función por dominio de datos: `getFixtures`, `getFixtureStatistics`, `getFixturePrediction`, `getFixturePlayers`.
- **Firestore**: colecciones `fixtures`, `statistics`, `predictions`, `playerStatistics`. Documento key: `fixtureId` (string). Campo `cachedAt` (timestamp) en cada documento para validación de TTL.
- **Variables de entorno**: `API_FOOTBALL_KEY` y `API_FOOTBALL_BASE_URL` solo en `functions/.env`. Nunca en `src/` ni en el repositorio.

---

# Requerimientos de Comunicación

- El cliente llama a Cloud Functions exclusivamente mediante `httpsCallable` del SDK de Firebase — no fetch directo a URLs de functions.
- Las Cloud Functions llaman a `https://v3.football.api-sports.io` con autenticación por header `x-apisports-key`.
- No hay comunicación directa cliente → API-Football bajo ninguna circunstancia.
- Para desarrollo local: Firebase Emulator Suite (`firebase emulators:start`) emula Functions y Firestore. El cliente apunta al emulador via `connectFunctionsEmulator` / `connectFirestoreEmulator`.

---

# Requerimientos de Rendimiento

- **TTL de caché por colección**:
  - `fixtures`: 60 min (partidos en vivo: 1 min, detectado por `status.short === 'LIVE'`)
  - `statistics`: 60 min
  - `predictions`: 24 h
  - `playerStatistics`: 60 min
- **Bundle**: el build de Vite no debe superar 500 KB gzipped para el chunk principal. Usar `React.lazy` + `Suspense` para páginas si se supera este límite.
- **Perceived performance**: usar skeleton components (no spinners) en estados de carga para mantener layout estable en móvil.

---

# Requerimientos de Seguridad

- La API key de API-Football nunca se incluye en el bundle del cliente ni en variables de entorno con prefijo `VITE_`.
- Las reglas de Firestore (`firestore.rules`) deben denegar escritura desde el cliente: solo Cloud Functions escriben en Firestore.
- El archivo `functions/.env` está en `.gitignore` y nunca se commitea.
- No hay autenticación de usuario en el MVP — las Cloud Functions son públicas pero no exponen la API key.

---

# Requerimientos de Rendimiento Visual

- **Mobile-first**: breakpoint base 375px. Breakpoints de expansión: `md:` 768px, `lg:` 1280px.
- Sin valores de ancho fijo sin breakpoint correspondiente (`min-w-[400px]` sin `md:` equivalente es inválido).
- Los colores de estado de partido (`live`, `finished`, `upcoming`) se definen como tokens en `tailwind.config.js` — no como clases hardcodeadas en componentes.

---

# Requerimientos de Versión y Herramientas

| Herramienta | Versión requerida |
|---|---|
| Node.js | 18 LTS |
| React | 19.2 |
| Vite | 5.x |
| Tailwind CSS | 3.x |
| Firebase SDK (cliente) | 10.x |
| Firebase Functions SDK | 4.x |
| Vitest | 1.x |
| Jest (functions) | 29.x |
| ESLint | 8.x |
| Prettier | 3.x |

El archivo `package.json` usa versiones exactas (sin `^` ni `~`) para dependencias de producción.

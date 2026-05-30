# Especificación de Diseño

## Nombre de la Funcionalidad

**tt-info-football-react-web-app** — Esqueleto completo de la aplicación React

---

## Planteamiento del Problema

InfoFootball necesita una base de código estructurada y lista para escalar feature por feature. El objetivo de esta sesión es definir y crear el esqueleto completo de la aplicación: todas las capas del sistema con sus archivos vacíos correctamente ubicados, contratos entre módulos definidos, configuración de Firebase/Vite/Tailwind lista y tokens de diseño establecidos. **No se implementa lógica de negocio** — solo la estructura.

### Modelo de Backend: Scheduled Write / Direct Read

El backend sigue el patrón **"fetch programado → Firestore como fuente de verdad → cliente lee Firestore directamente"**:

1. Cloud Functions **programadas** (pubsub/cron) corren 1-2 veces al día y escriben los datos de API-Football en Firestore.
2. El cliente React **lee Firestore directamente** via SDK — cero llamadas externas por visita de usuario.
3. La API key vive exclusivamente en las Cloud Functions (variables de entorno del servidor).

Esto elimina las callable functions on-demand y desacopla completamente la cuota de API-Football del tráfico de usuarios.

---

## Alcance

### Incluido
- Estructura de directorios completa (`src/`, `functions/`)
- Archivos de configuración: `vite.config.js`, `tailwind.config.js`, `firebase.json`, `.firebaserc`, `index.html`, `firestore.rules`
- `package.json` (cliente) y `functions/package.json` con dependencias exactas (sin `^` ni `~`)
- `src/lib/firebase.js` — inicialización del SDK con soporte para emuladores
- `src/main.jsx` — entry point con Router y providers
- `src/App.jsx` — definición de rutas
- Todas las páginas en `src/pages/` como stubs con estado `{ loading, data, error }`
- Todos los componentes en `src/components/` como stubs que reciben props
  - `fixtures/` y `predictions/` — **placeholder, no implementación final**
- Todos los hooks en `src/hooks/` con contratos definidos y retorno `{ loading, data, error }`
  - `useFixtures`, `useFixtureDetail`, `usePrediction` — **placeholder, no implementación final**
- Todos los services en `src/services/` con firmas definidas, leen Firestore via SDK (`getDoc`/`getDocs`)
  - `fixturesService`, `predictionsService` — **placeholder, no implementación final**
- Todos los mappers en `src/utils/` como funciones puras con firma definida
  - `predictionMapper` — **placeholder, no implementación final**
- Cloud Functions **programadas** (pubsub) en `functions/src/` como stubs con patrón scheduled-write definido
  - `scheduledFixtures`, `scheduledPredictions` — **placeholder, no implementación final**
- `functions/src/config.js` — leagues configuradas y parámetros del schedule
- `functions/index.js` que solo reexporta
- Tokens de color en `tailwind.config.js` para estados de partido: `live`, `finished`, `upcoming`
- `.env.local.example` y `functions/.env.example` documentando variables requeridas
- `VITE_USE_MOCKS` flag en servicios: cuando está activo, los services retornan los JSON de `mocks/` sin llamar a Firestore
- Persistencia offline nativa de Firestore (`persistentLocalCache` / IndexedDB) habilitada en `src/lib/firebase.js`

### Excluido
- Lógica real de fetch a API-Football
- UI implementada (estilos, layout real)
- Lógica de escritura real en Firestore (solo el patrón comentado en los stubs)
- Tests (se escribirán feature por feature)
- Autenticación de usuario
- Componentes de `statistics/` (StatBar, StatRow, TeamStats) — se diseñarán en una sesión dedicada
- Componentes de `players/` (PlayerCard, PlayerStatRow) — se diseñarán en una sesión dedicada
- Services, mappers y scheduled functions asociados a statistics y players

---

## Detalles de Implementación

### 1. Estructura de Directorios

```
info-football/
├── index.html
├── vite.config.js
├── tailwind.config.js
├── firebase.json
├── .firebaserc
├── firestore.rules
├── .env.local.example
├── package.json
├── src/
│   ├── main.jsx                          # Entry point: Router + LeagueProvider
│   ├── App.jsx                           # Rutas: /, /fixture/:id, *
│   ├── lib/
│   │   └── firebase.js                   # initializeApp + initializeFirestore (persistentLocalCache) + connectEmulators (dev)
│   ├── pages/
│   │   ├── Home.jsx                      # Lista de fixtures por liga/fecha
│   │   ├── Fixture.jsx                   # Detalle: stats + predicción + jugadores
│   │   └── NotFound.jsx                  # 404
│   ├── components/
│   │   ├── ui/
│   │   │   ├── NavBar.jsx                # Barra de navegación superior
│   │   │   ├── LoadingSkeleton.jsx       # Skeleton de carga (mobile-stable)
│   │   │   └── ErrorMessage.jsx          # Presentación de errores
│   │   ├── fixtures/
│   │   │   ├── FixtureCard.jsx           # Tarjeta de un partido
│   │   │   ├── FixtureList.jsx           # Lista de FixtureCards
│   │   │   ├── ScoreBadge.jsx            # Marcador (goles home - away)
│   │   │   └── StatusBadge.jsx           # Estado del partido (live/FT/NS)
│   │   └── predictions/
│   │       ├── PredictionCard.jsx        # Tarjeta de predicción completa
│   │       ├── FormBadge.jsx             # Racha reciente (W/D/L)
│   │       └── PercentBar.jsx            # Barra home/draw/away %
│   ├── hooks/
│   │   ├── useFixtures.js                # { loading, data: FixtureSummary[], error }
│   │   ├── useFixtureDetail.js           # { loading, data: FixtureDetail, error }
│   │   └── usePrediction.js              # { loading, data: PredictionData, error }
│   ├── services/
│   │   ├── fixturesService.js            # getFixtures({ leagueId, date })
│   │   └── predictionsService.js         # getFixturePrediction(fixtureId)
│   └── utils/
│       ├── dateFormatter.js              # formatMatchDate(isoString) → string legible
│       └── predictionMapper.js           # toPredictionData(response) → PredictionData
└── functions/
    ├── index.js                          # Solo reexporta; sin lógica
    ├── package.json
    ├── .env.example
    └── src/
        ├── config.js                     # LEAGUES (IDs configuradas), DAYS_AHEAD, TTLs
        ├── scheduledFixtures.js          # pubsub: corre 2x/día → escribe fixtures/{date_leagueId}
        └── scheduledPredictions.js       # pubsub: corre 1x/día → escribe predictions/{fixtureId}
```

---

### 2. Contratos entre Módulos

#### Páginas → Hooks

| Página | Hook | Parámetros |
|---|---|---|
| `Home.jsx` | `useFixtures(leagueId, date)` | leagueId: string, date: string ISO |
| `Fixture.jsx` | `useFixtureDetail(fixtureId)` | fixtureId: string |
| `Fixture.jsx` | `usePrediction(fixtureId)` | fixtureId: string |

#### Hooks → Services

| Hook | Service | Función |
|---|---|---|
| `useFixtures` | `fixturesService` | `getFixtures({ leagueId, date })` |
| `useFixtureDetail` | `fixturesService` | `getFixtureById(fixtureId)` |
| `usePrediction` | `predictionsService` | `getFixturePrediction(fixtureId)` |

#### Shapes de retorno de Hooks

```js
// useFixtures
{ loading: bool, data: FixtureSummary[] | null, error: Error | null }

// FixtureSummary
{
  id: number,
  date: string,        // ISO
  status: string,      // 'FT' | 'LIVE' | 'NS' | ...
  league: { id, name, logo },
  home: { name, logo, goals: number | null },
  away: { name, logo, goals: number | null },
  venue: { name, city }
}

// useFixtureDetail
{ loading: bool, data: FixtureSummary | null, error: Error | null }

// usePrediction
{ loading: bool, data: PredictionData | null, error: Error | null }

// PredictionData
{
  winner: { id, name, comment },
  percent: { home: string, draw: string, away: string },
  advice: string,
  form: { home: string, away: string }   // últimos 5: 'WWLDW'
}
```

#### Páginas → Componentes (props clave)

| Componente | Props requeridas |
|---|---|
| `FixtureCard` | `{ fixture: FixtureSummary, onClick: fn }` |
| `FixtureList` | `{ fixtures: FixtureSummary[], onSelect: fn }` |
| `ScoreBadge` | `{ home: number \| null, away: number \| null }` |
| `StatusBadge` | `{ status: string }` — aplica token de color |
| `PredictionCard` | `{ prediction: PredictionData }` |
| `FormBadge` | `{ form: string }` — 'WWLDW', renderiza chips |
| `PercentBar` | `{ home: string, draw: string, away: string }` |
| `LoadingSkeleton` | `{ rows?: number }` |
| `ErrorMessage` | `{ error: Error }` |

#### Services → Firestore (lectura directa)

Todos los servicios leen documentos de Firestore via `getDoc`/`getDocs` del Firebase SDK cliente. Cuando `VITE_USE_MOCKS=true`, retornan los JSON de `mocks/` directamente sin acceder a Firestore.

```js
// fixturesService.js — lee fixtures/{YYYY-MM-DD_leagueId}
export async function getFixtures({ leagueId, date }) { ... }   // retorna FixtureSummary[]
export async function getFixtureById(fixtureId) { ... }         // retorna FixtureSummary

// predictionsService.js — lee predictions/{fixtureId}
export async function getFixturePrediction(fixtureId) { ... }   // retorna PredictionData raw
```

**Clave de documento Firestore por colección:**

| Colección | Clave de documento | Escrito por |
|---|---|---|
| `fixtures` | `{YYYY-MM-DD}_{leagueId}` | `scheduledFixtures` |
| `predictions` | `{fixtureId}` | `scheduledPredictions` |

#### Mappers (funciones puras en `utils/`)

```js
// dateFormatter.js
export function formatMatchDate(isoString) → string    // 'Hoy', 'Mañana', 'Mié 28 May'

// predictionMapper.js
export function toPredictionData(response) → PredictionData
```

#### Cloud Functions (scheduled — patrón fetch-and-store)

Funciones programadas con `onSchedule` (Firebase Functions v2 / pubsub). Cada función:
1. Lee `config.js` para saber qué ligas/fixtures procesar.
2. Llama a API-Football con la API key del entorno.
3. Escribe el JSON de respuesta completo en Firestore con `fetchedAt: Date.now()`.
4. **No verifica caché antes de escribir** — el schedule es el rate limiter.

```js
// config.js
export const LEAGUES = ['39', '140', '78', '135', '61'];  // Premier, La Liga, Bundesliga, Serie A, Ligue 1
export const DAYS_AHEAD = 2;                               // hoy + mañana

// scheduledFixtures.js — '0 6,18 * * *' (2x/día, UTC)
export const scheduledFixtures = onSchedule('0 6,18 * * *', async () => { ... })
// → Para cada liga en LEAGUES × días en DAYS_AHEAD:
//   GET /fixtures?league={id}&date={YYYY-MM-DD}
//   db.collection('fixtures').doc('{date}_{leagueId}').set({ response, fetchedAt })

// scheduledPredictions.js — '0 7 * * *' (1x/día)
export const scheduledPredictions = onSchedule('0 7 * * *', async () => { ... })
// → Para cada fixtureId en fixtures del día:
//   GET /predictions?fixture={id}
//   db.collection('predictions').doc('{fixtureId}').set({ response, fetchedAt })

```

---

### 3. Estado y Contexto

| Estado | Tipo | Ubicación | Justificación |
|---|---|---|---|
| Liga seleccionada | `Context` | `LeagueContext` en `main.jsx` | Cruza `Home` y `NavBar`; no es local a una sola página |
| Fecha seleccionada | `useState` local | `Home.jsx` | Solo la usa `Home` |
| Estado de carga/error/data | `useState` | Cada hook | Patrón estándar del proyecto |
| Fixture activo | URL param | React Router `:fixtureId` | La URL es la fuente de verdad |

---

### 4. Tokens de Tailwind (colores de estado de partido)

```js
// tailwind.config.js — extend.colors
{
  status: {
    live:     { bg: '#EF4444', text: '#FFFFFF' },   // rojo
    finished: { bg: '#6B7280', text: '#FFFFFF' },   // gris
    upcoming: { bg: '#3B82F6', text: '#FFFFFF' },   // azul
  }
}
```

Uso en componentes: `bg-status-live`, `bg-status-finished`, `bg-status-upcoming`. **Nunca** colores hardcodeados en JSX.

---

### 5. Configuración Firebase

```js
// firebase.json
{
  "hosting": { "public": "dist", "rewrites": [{ "source": "**", "destination": "/index.html" }] },
  "functions": { "source": "functions", "runtime": "nodejs18" },
  "firestore": { "rules": "firestore.rules" },
  "emulators": { "functions": { "port": 5001 }, "firestore": { "port": 8080 }, "pubsub": { "port": 8085 }, "ui": { "enabled": true } }
}
```

```js
// firestore.rules
// Cliente puede LEER todas las colecciones (datos pre-cargados por scheduled functions).
// Escritura: solo via Admin SDK en Cloud Functions.
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read: if true;
      allow write: if false;   // Solo Cloud Functions (Admin SDK) escriben
    }
  }
}
```

**Nota de desarrollo local**: para simular el scheduled fetch sin correr las funciones, pre-cargar los documentos en el emulador de Firestore desde los archivos de `mocks/` usando `firebase emulators:exec` o manualmente via la UI del emulador.

---

### 6. Variables de Entorno

```bash
# .env.local.example (cliente)
VITE_USE_MOCKS=true                     # true → services retornan mocks/; false → leen Firestore
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=

# functions/.env.example (servidor — NUNCA commitear)
API_FOOTBALL_KEY=
API_FOOTBALL_BASE_URL=https://v3.football.api-sports.io
LEAGUES=39,140,78,135,61               # Ligas a sincronizar (sobreescribe config.js en runtime)
```

---

### 7. Routing

```
/                        → Home.jsx       (fixtures del día, liga por defecto)
/fixture/:fixtureId      → Fixture.jsx    (stats + predicción + jugadores)
*                        → NotFound.jsx
```

React Router v6. `<BrowserRouter>` en `main.jsx`. Navegación desde `FixtureCard` via `useNavigate`.

---

### 8. Soporte Offline (Firestore Offline Persistence)

Se habilita la persistencia offline nativa del Firebase SDK (IndexedDB). No requiere Service Worker ni lógica adicional: todos los documentos leídos quedan cacheados automáticamente en IndexedDB y se sirven desde ahí cuando no hay conexión.

> PWA completa (vite-plugin-pwa + Workbox) queda fuera del alcance de este esqueleto; se diseñará en una sesión dedicada una vez que el shell de UI esté estable.

#### Implementación en `src/lib/firebase.js`

Usar `initializeFirestore` con `persistentLocalCache` en lugar de `getFirestore`:

```js
import { initializeFirestore, persistentLocalCache, memoryLocalCache, connectFirestoreEmulator } from 'firebase/firestore';

const useEmulator = import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS !== 'true';
const db = initializeFirestore(app, {
  localCache: useEmulator ? memoryLocalCache() : persistentLocalCache(),
});
if (useEmulator) connectFirestoreEmulator(db, 'localhost', 8080);
```

**`package.json`** — sin cambios; `persistentLocalCache` y `memoryLocalCache` están incluidos en `firebase` SDK 10.x.

> `persistentLocalCache` no es compatible con `connectFirestoreEmulator` en el mismo inicializador — por eso se usa `memoryLocalCache` en el emulador local.

**Comportamiento en la app**:
- Primera visita con conexión: Firestore descarga y cachea los documentos en IndexedDB.
- Visitas posteriores sin conexión: los hooks devuelven los datos cacheados; `state.loading` resuelve normalmente.
- Reconexión: Firestore sincroniza automáticamente si los documentos cambiaron.
- Sin datos en caché y sin conexión: el hook devuelve `state.error` con el error de Firestore — la página renderiza `<ErrorMessage />`.

---

## Plan de Pruebas

El esqueleto no requiere tests. Cuando se implemente cada feature:

| Capa | Framework | Cobertura mínima |
|---|---|---|
| `utils/` | Vitest | 100% |
| `services/` | Vitest | 80% |
| `functions/` | Jest | 80% |
| Componentes | Vitest + Testing Library | loading / data / error |

Los mappers se testearán con los archivos de `mocks/` como fixtures de entrada.

---

## Riesgos / Casos Límite

| Riesgo | Mitigación |
|---|---|
| Emuladores de Firebase no disponibles en dev | `connectEmulators` solo si `VITE_USE_MOCKS !== 'true'`; en modo mocks el cliente no toca Firestore |
| Datos de Firestore desactualizados si el schedule falla | El front-end siempre lee Firestore directamente; la actualización de datos es responsabilidad exclusiva de las Cloud Functions (proyecto separado). El cliente puede mostrar "datos al {fecha}" leyendo el campo `fetchedAt` del documento. |
| `useFixtureDetail` hace 3 lecturas Firestore en paralelo — si un doc no existe, retorna `null` | Los services manejan doc inexistente retornando `null` explícito; el hook lo propaga en `state.error` |
| Las scheduled functions consumen las ~150 llamadas/día de API-Football en un solo batch | Fuera del alcance de este proyecto front-end; es responsabilidad del proyecto de Cloud Functions gestionar el límite de cuota y el orden de prioridad de las llamadas. |
| Partidos en vivo no se actualizan en tiempo real | Fuera del alcance del MVP; el schedule de 2x/día es suficiente para el esqueleto |
| Bundle > 500 KB | Implementar `React.lazy` en páginas si se supera al avanzar features; el esqueleto es liviano |

---

## Preguntas Abiertas

Todas las preguntas abiertas quedan fuera del alcance de esta sesión de diseño y se resolverán en sesiones posteriores.

1. ¿Hay una liga por defecto al cargar `Home.jsx`? ¿O el usuario siempre elige? — *Fuera de alcance.*
2. ¿La simulación de partidos es una vista separada o una sección dentro de `Fixture.jsx`? — *Fuera de alcance.*
3. ¿Cuáles son las ligas iniciales a sincronizar? — *Fuera de alcance; corresponde al proyecto de Cloud Functions.*
4. ¿El despliegue es en el proyecto Firebase existente o se crea uno nuevo? — *Fuera de alcance.*
5. ~~¿La app requiere soporte offline?~~ — *Resuelto: se implementa persistencia offline nativa de Firestore. Ver sección 8.*

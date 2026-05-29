# Visión General de la Arquitectura

## Propósito

Este documento es la guía de orientación rápida para ingenieros y agentes de IA que trabajan en este repositorio. Explica los límites del sistema, la arquitectura de componentes, cómo fluyen los datos, cómo ejecutar/probar localmente y cuáles son los modos de fallo más comunes.

Es intencionalmente práctico: dónde viven los componentes, cómo fluyen los datos, cómo ejecutar/probar localmente y cuáles son los modos de fallo más comunes.

## Contexto del Sistema

**InfoFootball** es una web app responsive (mobile-first) para consultar información, estadísticas y predicciones de partidos de fútbol. El usuario final accede desde móvil o laptop; no hay autenticación de usuario en el MVP.

La fuente de datos es **API-Football** (api-sports.io). Los datos se consumen desde Cloud Functions (para evitar exponer la API key en el cliente) y se cachean en Firestore para minimizar llamadas a la API externa y mantenerse en el free tier de Firebase.

### Flujos de negocio

1. **Ver partidos del día / por liga** → el usuario selecciona una liga y fecha → se muestran fixtures con resultado o estado en vivo.
2. **Ver estadísticas de un partido** → el usuario toca un fixture → se muestran stats por equipo (posesión, tiros, pases, tarjetas, etc.) y stats individuales de jugadores.
3. **Ver predicción de un partido** → en la vista de fixture se muestra el pronóstico: ganador probable, porcentajes home/draw/away, consejo y forma reciente de cada equipo.

---

## Decisiones de Diseño Principales

### Decisión 1: Firebase como backend completo (sin servidor propio)

Se eligió Firebase (Firestore + Cloud Functions + Hosting) para operar dentro del free tier y eliminar la gestión de infraestructura. Cloud Functions actúan como proxy hacia API-Football, añaden caché en Firestore y son el único lugar donde vive la API key.

Consecuencia: toda la lógica de negocio del servidor vive en `functions/`. El cliente React nunca llama directamente a API-Football.

### Decisión 2: Caché en Firestore por fixture ID

Los datos de fixtures, statistics, predictions y playerStatistics se guardan en Firestore con el `fixture.id` como documento key. Antes de llamar a API-Football, la Cloud Function verifica si el documento existe y no está expirado (TTL configurable por tipo de dato). Esto protege la cuota de la API externa.

### Decisión 3: Mobile-first con Tailwind CSS

Todo el layout se diseña primero para 375px y se expande con breakpoints `md:` y `lg:`. No se usa ninguna librería de componentes UI; los componentes son propios con clases Tailwind.

---

## Estructura de Directorios

```
info-football/
├── src/
│   ├── components/        # Componentes React reutilizables (UI puro, sin lógica de negocio)
│   │   ├── fixtures/      # FixtureCard, FixtureList, ScoreBadge, StatusBadge
│   │   ├── statistics/    # StatBar, StatRow, TeamStats
│   │   ├── predictions/   # PredictionCard, FormBadge, PercentBar
│   │   └── players/       # PlayerStatRow, PlayerCard
│   ├── pages/             # Vistas enrutadas (una por ruta)
│   │   ├── Home.jsx       # Lista de fixtures por liga/fecha
│   │   ├── Fixture.jsx    # Detalle: stats + predicción + jugadores
│   │   └── NotFound.jsx
│   ├── hooks/             # Custom hooks (useFixtures, useFixtureDetail, usePrediction)
│   ├── services/          # Llamadas a Cloud Functions (firebase callable functions)
│   ├── lib/               # Configuración de Firebase (initializeApp)
│   └── utils/             # Formatters de fecha, mappers de stats, helpers
├── functions/             # Cloud Functions (Node.js)
│   ├── src/
│   │   ├── fixtures.js    # getFixtures, getFixtureById
│   │   ├── statistics.js  # getFixtureStatistics
│   │   ├── predictions.js # getFixturePrediction
│   │   └── players.js     # getFixturePlayers
│   └── index.js           # Exporta todas las functions
├── mocks/                 # Respuestas JSON de API-Football para desarrollo local
│   ├── fixtures.json
│   ├── statistics.json
│   ├── predictions.json
│   └── playerStatistics.json
├── docs/                  # Documentación del proyecto
├── public/
├── index.html
├── vite.config.js
├── tailwind.config.js
└── firebase.json
```

### Dirección de dependencias

```
pages → hooks → services → Cloud Functions → Firestore / API-Football
pages → components   (solo props, sin lógica)
utils  (sin dependencias internas)
lib    (solo Firebase SDK, sin lógica de negocio)
```

Las dependencias van en una sola dirección: hacia abajo. Los componentes no importan hooks; los hooks no importan páginas.

---

## Flujo de Datos

```
Usuario
  │
  ▼
React Page (pages/)
  │  llama custom hook
  ▼
Custom Hook (hooks/)
  │  llama service function
  ▼
Service (services/)
  │  Firebase callable function
  ▼
Cloud Function (functions/)
  │  verifica caché
  ├─── HIT ──▶ Firestore → devuelve datos cacheados
  └─── MISS ─▶ API-Football (api-sports.io)
                  │  guarda en Firestore con TTL
                  └─▶ devuelve datos frescos
```

**Shapes de datos clave** (basados en `mocks/`):

- `fixture`: `{ fixture: { id, date, status, venue }, league, teams, goals, score }`
- `statistics`: `{ team, statistics: [{ type, value }] }` — por equipo, array de métricas
- `prediction`: `{ predictions: { winner, percent: { home, draw, away }, advice }, teams: { home.last_5, away.last_5 } }`
- `playerStatistics`: `{ team, players: [{ player: { id, name, photo }, statistics: [{ games, goals, passes, cards, ... }] }] }`

---

## Patrones Clave

### Patrón 1: Custom Hook como única fuente de verdad por vista

Cada página tiene un hook dedicado (`useFixtures`, `useFixtureDetail`) que encapsula loading, error y data. Los componentes solo reciben props; nunca llaman a servicios directamente.

```js
// hooks/useFixtureDetail.js
export function useFixtureDetail(fixtureId) {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  useEffect(() => {
    getFixtureDetail(fixtureId)
      .then(data => setState({ loading: false, data, error: null }))
      .catch(error => setState({ loading: false, data: null, error }));
  }, [fixtureId]);
  return state;
}
```

### Patrón 2: Caché en Firestore con TTL por colección

Cada Cloud Function sigue el mismo patrón: leer Firestore → si fresco, retornar → si no, llamar API → guardar con `cachedAt` → retornar.

```
Colecciones Firestore:
  fixtures/{fixtureId}           TTL: 60 min (partidos en vivo: 1 min)
  statistics/{fixtureId}         TTL: 60 min
  predictions/{fixtureId}        TTL: 24 h
  playerStatistics/{fixtureId}   TTL: 60 min
```

### Patrón 3: Mocks para desarrollo local

Durante desarrollo, los servicios en `src/services/` pueden apuntar a los archivos en `mocks/` en lugar de llamar a Cloud Functions. Esto evita consumir cuota de API-Football y permite trabajar offline.

---

## Puntos de Integración

| Integración | Dirección | Dónde vive | Notas |
|---|---|---|---|
| API-Football (api-sports.io) | Saliente | `functions/` | API key solo en variables de entorno de Cloud Functions |
| Firebase Firestore | Lectura/Escritura | `functions/` y `src/lib/` | Cliente solo lee; escritura solo desde functions |
| Firebase Cloud Functions | Callable | `src/services/` | Funciones callable HTTPS, no REST directo |
| Firebase Hosting | Despliegue | `firebase.json` | SPA con rewrite `**` → `index.html` |

---

## Entorno de Desarrollo

**Requisitos:** Node.js 18+, Firebase CLI (`npm i -g firebase-tools`)

```bash
# Instalar dependencias
npm install
cd functions && npm install && cd ..

# Desarrollo local (Vite + emuladores Firebase)
firebase emulators:start          # Firestore + Functions en local
npm run dev                       # Vite en localhost:5173

# Build de producción
npm run build

# Deploy
firebase deploy
```

**Variables de entorno:**

```
# functions/.env  (nunca commitear)
API_FOOTBALL_KEY=<tu_api_key>
API_FOOTBALL_BASE_URL=https://v3.football.api-sports.io
```

Para desarrollo local con mocks, establecer `VITE_USE_MOCKS=true` en `.env.local`.

---

## Estrategia de Testing

### Tests Unitarios

- Cubrir `utils/` (formatters, mappers) con Vitest.
- Cubrir custom hooks con `@testing-library/react` + mocks de servicios.
- Cubrir Cloud Functions con Jest mockeando `axios` y el SDK de Firestore.

```bash
npm run test          # Vitest (cliente)
cd functions && npm test  # Jest (functions)
```

### Tests de Integración

- Usar Firebase Emulator Suite para probar el flujo completo: hook → service → Cloud Function → Firestore emulado.
- Usar los archivos en `mocks/` como fixtures de test para validar que los mappers producen el shape correcto.

### Quality Gate

Antes de merge, verificar (ver checklists completos en los documentos de convenciones):

- [ ] `npm run build` sin errores ni warnings de TypeScript/ESLint
- [ ] Tests unitarios pasan (`npm run test`)
- [ ] Responsive verificado en 375px (móvil) y 1280px (laptop)
- [ ] No hay llamadas directas a API-Football desde el cliente (`src/`)
- [ ] API key no aparece en ningún archivo commiteado
- [ ] Nuevas Cloud Functions tienen caché implementado

---

## Arquitectura de Despliegue

```
Firebase Hosting (CDN global)
  └── React SPA (build estático de Vite)
        │  Firebase callable HTTPS
        ▼
  Cloud Functions (Node.js 18, región us-central1)
        │
        ├── Firestore (caché de datos)
        └── API-Football (fuente externa)
```

Todo en el proyecto Firebase `info-football`. Free tier de Firebase cubre: 1M invocaciones/mes de Functions, 1 GiB de Firestore, hosting ilimitado de archivos estáticos.

---

## Errores Comunes

### Error 1: API key expuesta en el cliente

**Síntoma:** La API key de API-Football aparece en el bundle de Vite o en variables `VITE_*`.  
**Causa:** Llamar a API-Football directamente desde `src/services/` en lugar de pasar por Cloud Functions.  
**Solución:** Toda llamada a API-Football debe ir a través de una Cloud Function. Las variables `VITE_*` son públicas en el bundle.

### Error 2: Cuota de API-Football agotada

**Síntoma:** Las Cloud Functions devuelven error 429 o los datos dejan de actualizarse.  
**Causa:** TTL de caché demasiado corto o caché no implementado en una función nueva.  
**Solución:** Verificar que todas las functions lean Firestore antes de llamar a la API. Revisar TTLs en la tabla de colecciones.

### Error 3: SPA no carga rutas directas en producción

**Síntoma:** Navegar directamente a `/fixture/123` devuelve 404 en Firebase Hosting.  
**Causa:** Falta el rewrite en `firebase.json`.  
**Solución:** Asegurarse de que `firebase.json` tenga `"rewrites": [{ "source": "**", "destination": "/index.html" }]`.

### Error 4: Layout roto en móvil

**Síntoma:** Componentes se desbordan o se superponen en pantallas < 400px.  
**Causa:** Usar valores fijos de ancho (`w-96`, `min-w-[400px]`) sin breakpoints.  
**Solución:** Diseñar primero para 375px. Usar `w-full` como base y `md:w-auto` para expandir.

---

## Lectura Adicional

- [docs/development/workflows/README.md](../development/workflows/README.md) — Flujos de trabajo de desarrollo y atajos.
- [docs/golden_rules.md](../golden_rules.md) — Reglas de oro de ingeniería (no negociables).
- [docs/definition_of_done.md](../definition_of_done.md) — Checklist de completitud de features.
- [docs/technical_requirements.md](../technical_requirements.md) — Requisitos técnicos del sistema.
- [docs/development/languages/javascript/effective_javascript.md](../development/languages/javascript/effective_javascript.md) — Convenciones JavaScript/React del proyecto.
- [docs/development/languages/javascript/effective_react.md](../development/languages/javascript/effective_react.md) — Convenciones React + Vite del proyecto.

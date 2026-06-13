# Especificación de Diseño

## Nombre de la Funcionalidad

`feat-home-screen-dark` — Home Screen en modo oscuro (browser desktop + mobile browser)

---

## Planteamiento del Problema

La pantalla Home (`/`) es el punto de entrada de InfoFootball. Actualmente tiene stubs sin estilo. Se requiere implementar el diseño visual completo en modo oscuro permanente (toda la app es dark), alineado con los diseños de referencia `footystats_match_feed_dark/` (desktop) y `footystats_match_feed_mobile_dark/` (mobile), consumiendo datos de `mocks/`.

---

## Alcance

### Incluido
- Paleta de colores dark en `tailwind.config.js` — única fuente de verdad visual.
- Fuentes tipográficas: Hanken Grotesk (headings), Inter (body), JetBrains Mono (labels/caps) vía Google Fonts.
- Iconografía: Material Symbols Outlined vía Google Fonts.
- `<html class="dark">` declarado permanentemente en `index.html`.
- **NavBar desktop**: sticky, logo InfoFootball, links (Home / Matches / Predictions), iconos search + notification.
- **BottomNavBar mobile**: barra inferior fija con tabs Home / Matches / Predict (oculta en `md:`).
- **Sección Live Now**: scroll horizontal de `LiveFixtureCard` para fixtures con status LIVE.
- **Sección Upcoming Fixtures**: lista vertical de `FixtureCard` (dark row) con hora | liga | local vs visitante | estado.
- Fallback visual de escudos: si falla la carga del logo de equipo, usar `src/assets/default-team-logo.svg`.
- **Sidebar desktop (col-span-4)**: muestra la predicción del primer fixture disponible en mocks.
- Skeleton de carga y mensaje de error ya alineados al dark theme.
- `fixtureMapper.js` (nuevo) para normalizar el shape raw de API-Football al shape de UI.

### Excluido
- Toggle de tema (light mode) — la app es solo dark.
- Autenticación / sesiones de usuario.
- Sección "Trending Alerts" (bento grid mobile) — se omite en v1; puede añadirse sin tocar los módulos existentes.
- Odds de apuestas — el diseño de referencia las muestra; se excluyen por no estar en el modelo de datos actual.
- Búsqueda global funcional — el input de búsqueda se renderiza pero no tiene lógica en esta iteración.

---

## Detalles de Implementación

### 1. Estructura de archivos — nuevos y modificados

```
tailwind.config.js                           MOD  — Paleta dark + tokens tipográficos
index.html                                   MOD  — class="dark", fonts Google, Material Icons
src/index.css                                MOD  — .hide-scrollbar, .glow-shadow-active
src/utils/fixtureMapper.js                   NEW  — Mapper raw → FixtureSummary UI shape
src/components/ui/NavBar.jsx                 MOD  — TopNav desktop + mobile top bar
src/components/ui/BottomNavBar.jsx           NEW  — Bottom nav mobile (md:hidden)
src/components/fixtures/LiveFixtureCard.jsx  NEW  — Tarjeta de fixture LIVE (horizontal scroll)
src/components/fixtures/FixtureCard.jsx      MOD  — Row dark para upcoming fixtures
src/components/fixtures/FixtureList.jsx      MOD  — Sección con header + lista de FixtureCard
src/pages/Home.jsx                           MOD  — Layout 12-col desktop / mobile stack
```

### 2. Contratos entre módulos

#### `fixtureMapper.js`
```js
// Entrada: ítem raw de API-Football (fixtures.json response[])
// Salida: FixtureSummary
toPredictionData(raw) → {
  id: number,
  date: string,           // ISO — para formatMatchDate
  time: string,           // 'HH:MM' UTC
  league: { id, name, logo },
  home: { id, name, logo },
  away: { id, name, logo },
  status: { short, elapsed },  // short: 'NS'|'1H'|'HT'|'2H'|'FT'|'AET'|...
  goals: { home: number|null, away: number|null },
}
```
> Nota: `fixtureMapper.js` ya existe como `predictionMapper.js`; el nuevo mapper es específico de fixtures.

#### `BottomNavBar` (nuevo)
```jsx
// Sin props — navegación estática
// Usa useLocation() para marcar tab activo
<BottomNavBar />
```

#### `LiveFixtureCard` (nuevo)
```jsx
// Props: { fixture: FixtureSummary }
// Sin estado interno — puro
<LiveFixtureCard fixture={fixtureSummary} />
```

#### `FixtureCard` (mod)
```jsx
// Props: { fixture: FixtureSummary, onClick: () => void }
// Sin estado interno — puro
// Logo fallback: onError => default-team-logo.svg
<FixtureCard fixture={fixtureSummary} onClick={fn} />
```

#### `FixtureList` (mod)
```jsx
// Props: { fixtures: FixtureSummary[], onSelect: (fixture) => void }
// Separa internamente liveFixtures y upcomingFixtures
// Renderiza sección "Live Now" (scroll horizontal) + sección "Upcoming Fixtures" (lista)
<FixtureList fixtures={fixtures} onSelect={fn} />
```

#### `NavBar` (mod)
```jsx
// Sin props — lee ruta activa con useLocation()
// Desktop: sticky top nav
// Mobile: top app bar compacto (sin links, solo logo + iconos)
<NavBar />
```

#### `Home.jsx` (mod)
```jsx
// Layout:
// desktop → <NavBar /> + <main grid-cols-12> (col-span-8 feed + col-span-4 sidebar)
// mobile  → <NavBar /> + <main flex-col> + <BottomNavBar />
// Estado propio: leagueId (desde LeagueContext), date (useState local)
// Hook: useFixtures(leagueId, date) → { loading, data, error }
// Mapper: data.map(toFixtureSummary) aplicado en el render antes de pasar a FixtureList
```

### 3. Paleta de colores (tokens Tailwind)

Extraída directamente de los diseños de referencia:

| Token | Hex |
|---|---|
| `primary` | `#a1d494` |
| `secondary` | `#9ed493` |
| `background` / `surface` | `#10131a` |
| `surface-container` | `#1d2026` |
| `surface-container-low` | `#191c22` |
| `surface-container-high` | `#272a31` |
| `surface-container-highest` | `#32353c` |
| `surface-container-lowest` | `#0b0e14` |
| `surface-variant` | `#32353c` |
| `surface-bright` | `#363940` |
| `on-surface` | `#e1e2eb` |
| `on-surface-variant` | `#c2c9bb` |
| `on-background` | `#e1e2eb` |
| `primary-container` | `#2d5a27` |
| `on-primary-container` | `#9dd090` |
| `secondary-container` | `#20511e` |
| `on-secondary-container` | `#8dc383` |
| `tertiary-container` | `#4b5058` |
| `outline` | `#8c9387` |
| `outline-variant` | `#42493e` |
| `error` | `#ffb4ab` |
| `error-container` | `#93000a` |
| `inverse-surface` | `#e1e2eb` |
| `inverse-on-surface` | `#2e3037` |

### 4. Tipografía (tokens Tailwind)

| Token | Familia | Tamaño | Peso |
|---|---|---|---|
| `font-display-lg` / `text-display-lg` | Hanken Grotesk | 48px / lh 56px | 700 |
| `font-headline-lg` / `text-headline-lg` | Hanken Grotesk | 32px / lh 40px | 600 |
| `font-headline-lg-mobile` / `text-headline-lg-mobile` | Hanken Grotesk | 24px / lh 32px | 600 |
| `font-body-md` / `text-body-md` | Inter | 16px / lh 24px | 400 |
| `font-body-sm` / `text-body-sm` | Inter | 14px / lh 20px | 400 |
| `font-label-caps` / `text-label-caps` | JetBrains Mono | 12px / lh 16px / ls 0.05em | 500 |

### 5. Dirección de dependencias — validación

```
Home (page)
  → useFixtures (hook) → fixturesService (service)
  → NavBar, BottomNavBar, FixtureList (components — solo props)

FixtureList
  → LiveFixtureCard, FixtureCard (components — solo props)

Home (render) → toFixtureSummary (utils/fixtureMapper) — función pura, sin dependencias internas
```
✅ Ninguna flecha invierte la dirección establecida en golden_rules.md

### 6. Estado

| Estado | Ubicación | Justificación |
|---|---|---|
| `leagueId` | `LeagueContext` (ya existe) | Compartido entre páginas |
| `date` | `useState` local en `Home.jsx` | Solo Home lo usa |
| `{ loading, data, error }` | `useFixtures` | Encapsula fetch + estado async |
| Tab activo bottom nav | Derivado de `useLocation()` | Estado de routing, no de componente |

### 7. Lógica de separación live/upcoming (en `FixtureList`)

```js
const LIVE_STATUSES = ['1H', '2H', 'HT', 'ET', 'BT', 'P', 'INT', 'LIVE']
const liveFixtures = fixtures.filter(f => LIVE_STATUSES.includes(f.status.short))
const upcomingFixtures = fixtures.filter(f => !LIVE_STATUSES.includes(f.status.short))
```
Esta constante vive en un archivo `src/utils/fixtureStatus.js` para ser reutilizable sin duplicación.

---

## Plan de Pruebas

- `toFixtureSummary` (mapper): unit test con fixture raw — verificar defaults para campos `null`.
- `FixtureCard` render: snapshot con fixture live vs upcoming vs finished.
- `FixtureList` render: verifica que fixtures live aparecen en sección "Live Now" y el resto en "Upcoming".

---

## Riesgos / Casos Límite

| Riesgo | Mitigación |
|---|---|
| Mocks contienen fixtures FT (terminados), no NS/LIVE — la sección "Live Now" quedará vacía | `FixtureList` renderiza la sección solo si `liveFixtures.length > 0` |
| Logos de equipos pueden fallar (CDN api-sports) | `<img>` con `onError` fallback a `src/assets/default-team-logo.svg` |
| Tipografías de Google Fonts bloqueantes en offline/dev | Añadir `display=swap` en URLs de fonts |
| `useLocation` en `NavBar` requiere que esté dentro de `<Router>` | `App.jsx` ya envuelve todo en `<Routes>` bajo `BrowserRouter` en `main.jsx` |

---

## Preguntas Abiertas

Todas resueltas antes del diseño:
- ✅ Solo dark mode (sin toggle)
- ✅ Sin autenticación
- ✅ Datos desde `mocks/` (modo local)
- ✅ Diseños de referencia: `footystats_match_feed_dark/` (desktop) + `footystats_match_feed_mobile_dark/` (mobile)

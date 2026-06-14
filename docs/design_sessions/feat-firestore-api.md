# Especificación de Diseño: feat-firestore-api

## Nombre de la Funcionalidad
Integración completa con Firestore para consumo de datos de fixtures, estadísticas, predicciones y jugadores.

---

## Planteamiento del Problema
Actualmente, la aplicación depende en gran medida de datos estáticos (mocks) o implementaciones parciales de Firestore. Se requiere una integración robusta que consuma datos de una instancia de Firestore actualizada por un proceso externo, siguiendo el patrón de acceso por ID de fixture.

---

## Alcance

### Incluido
- Implementación de servicios de lectura para las colecciones: `fixtures`, `playerStatistics`, `predictions`, `statistics`.
- Creación de mappers para normalizar los datos crudos de Firestore hacia el estado de la UI.
- Creación de hooks personalizados para gestionar el estado de carga y error en las vistas.
- Implementación de lógica de fallback "No data, please reload" cuando no se encuentren documentos.
- Refactorización de `Fixture.jsx` para mostrar toda la información del partido.

### Excluido
- Lógica de escritura en Firestore (gestionada por otro proyecto).
- Actualización en tiempo real (se usará `getDoc` en lugar de `onSnapshot` por ahora, según los requerimientos técnicos de "stateless regarding server data").

---

## Detalles de Implementación

### 1. Estructura de Colecciones e IDs (Firestore)
| Colección | Patrón de ID del Documento | Contenido |
|---|---|---|
| `fixtures` | `${fixtureId}` | Datos generales del partido |
| `statistics` | `${fixtureId}-${teamId}` | Estadísticas de un equipo específico |
| `predictions` | `${fixtureId}` | Pronóstico y probabilidades |
| `playerStatistics` | `${fixtureId}-${teamId}` | Stats individuales por equipo |

### 2. Nuevos Archivos y Contratos

#### Servicios (`src/services/`)
- **`statisticsService.js`**: `getFixtureStatistics(fixtureId, teamIds[])` -> Realiza fetch paralelo de los documentos por equipo (`${fixtureId}-${teamId}`).
- **`playersService.js`**: `getFixturePlayers(fixtureId, teamIds[])` -> Realiza fetch paralelo de los documentos por equipo (`${fixtureId}-${teamId}`).
- **`predictionsService.js`**: (Actualizar) `getFixturePrediction(fixtureId)` -> Retorna objeto de predicción.

#### Mappers (`src/utils/`)
- **`statisticsMapper.js`**: `toTeamStats(rawDocs[])` -> Combina y transforma los documentos de ambos equipos a un objeto indexado por equipo.
- **`playerMapper.js`**: `toPlayerStats(rawDocs[])` -> Combina y normaliza las stats de los jugadores de ambos equipos.

#### Hooks (`src/hooks/`)
- **`useFixtureStats(fixtureId, teamIds)`**: `{ loading, data, error }`
- **`useFixturePlayers(fixtureId, teamIds)`**: `{ loading, data, error }`

### 3. Flujo de Datos
`Page (Fixture.jsx)` -> `Hooks (useFixtureDetail, useFixtureStats, etc.)` -> `Services` -> `Firestore`.

---

## Plan de Pruebas
- Verificar que la aplicación consume correctamente los datos desde la instancia de producción de Firestore.
- Validar el mensaje de fallback "No data, please reload" manejando estados donde no existen documentos.
- Pruebas unitarias para los nuevos mappers usando los archivos de `mocks/` como entrada.

---

## Riesgos / Casos Límite
- **IDs Compuestos**: El ID de `playerStatistics` requiere conocer los `teamId`. Estos se obtendrán primero del servicio de `fixtures`.
- **Inconsistencia de Datos**: Si un documento existe pero el campo `response` está vacío. Manejar con defaults en los mappers.

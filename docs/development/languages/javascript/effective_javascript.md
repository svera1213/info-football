# JavaScript Efectivo (Estándar del Proyecto)

Este documento cubre las convenciones de **JavaScript puro** aplicables a todo el proyecto: `src/utils/`, `src/services/`, `src/hooks/`, `src/lib/` y `functions/`. Las convenciones específicas de React (JSX, componentes, estado) están en [`effective_react.md`](effective_react.md).

---

## 1) Principios Fundamentales

- **Explícito sobre implícito.** Nombres descriptivos, sin abreviaciones crípticas.
- **Funciones pequeñas y de propósito único.** Una función hace una cosa; si necesita un comentario para explicar qué hace, es demasiado grande.
- **Sin efectos secundarios ocultos.** Las funciones puras son la norma; los efectos secundarios se aislan en capas de servicio o hooks.
- **Falla rápido y ruidoso.** Lanzar errores explícitos antes que retornar `null` silencioso.

---

## 2) Versión y Módulos

- **ES2022+** en todo el proyecto. No usar `var`; usar `const` por defecto, `let` solo cuando la reasignación es necesaria.
- **ESModules** (`import`/`export`) en `src/`. Cloud Functions usan CommonJS (`require`/`module.exports`) si el entorno Node lo requiere, o ESM con `"type": "module"` en `functions/package.json`.
- Un módulo exporta una responsabilidad. No crear archivos `utils.js` genéricos; preferir `dateFormatter.js`, `statsMapper.js`, etc.

---

## 3) Nomenclatura y Organización

| Elemento | Convención | Ejemplo |
|---|---|---|
| Variables y funciones | `camelCase` | `fixtureId`, `formatDate` |
| Constantes de módulo | `UPPER_SNAKE_CASE` | `DEFAULT_TTL_MS` |
| Archivos de utilidad | `camelCase.js` | `dateFormatter.js` |
| Archivos de servicio | `camelCase.js` | `fixturesService.js` |
| Archivos de Cloud Function | `camelCase.js` | `fixtures.js` |

- Agrupar exports relacionados en el mismo archivo solo si son cohesivos (mismo dominio).
- El archivo `index.js` de `functions/` solo reexporta; no contiene lógica.

---

## 4) Estándares de Asincronía

- Usar siempre `async/await`. Prohibido mezclar `.then()` con `await` en la misma función.
- Envolver llamadas externas (API-Football, Firestore) en `try/catch` explícito.
- Propagar errores con contexto: `throw new Error(\`getFixture(\${id}): \${err.message}\`)`.

```js
// ✅ correcto
async function getFixture(id) {
  try {
    const doc = await db.collection('fixtures').doc(id).get();
    return doc.exists ? doc.data() : null;
  } catch (err) {
    throw new Error(`getFixture(${id}): ${err.message}`);
  }
}

// ❌ incorrecto
function getFixture(id) {
  return db.collection('fixtures').doc(id).get().then(doc => doc.data());
}
```

---

## 5) Diseño de Funciones

- **Máximo 3 parámetros.** Si se necesitan más, usar un objeto de opciones.
- **Sin parámetros booleanos posicionales.** Usar objeto: `{ includeStats: true }` en lugar de `getFixture(id, true)`.
- **Retorno consistente.** Una función siempre retorna el mismo tipo o lanza; nunca retorna `string | null | undefined` según el caso.
- Las funciones de transformación/mapeo son puras: misma entrada → misma salida, sin acceso a estado externo.

```js
// ✅ mapper puro
function toFixtureSummary({ fixture, teams, goals }) {
  return {
    id: fixture.id,
    date: fixture.date,
    status: fixture.status.short,
    home: { name: teams.home.name, logo: teams.home.logo, goals: goals.home },
    away: { name: teams.away.name, logo: teams.away.logo, goals: goals.away },
  };
}
```

---

## 6) Datos y Validación

- Validar en el borde del sistema (entrada de Cloud Functions, respuesta de API-Football). No validar en capas internas.
- Usar desestructuración con valores por defecto para datos opcionales de la API:

```js
const { extra = null, elapsed = 0 } = fixture.status;
```

- No mutar objetos recibidos como parámetros. Usar spread o `Object.assign` para transformar.
- Los mappers de `src/utils/` deben manejar `null`/`undefined` sin lanzar: retornar un valor por defecto explícito.

---

## 7) Estándares de Testing

- Framework: **Vitest** para `src/`; **Jest** para `functions/`.
- Nombrar tests: `describe('nombreFunción') > it('descripción del comportamiento esperado')`.
- Un test por comportamiento, no por línea de código.
- Mockear dependencias externas (Firestore SDK, axios) en el nivel más cercano a la llamada.

```js
// src/utils/dateFormatter.test.js
describe('formatMatchDate', () => {
  it('returns "Hoy" when date is today', () => { ... });
  it('returns formatted date string for other dates', () => { ... });
});
```

- Cobertura mínima obligatoria: **utils/ al 100%**, **services/ al 80%**, **functions/ al 80%**.

---

## 8) Documentación y Comentarios

- Los comentarios explican **por qué**, no qué. El código explica el qué.
- JSDoc solo en funciones públicas de `services/` y `functions/` que tengan parámetros no obvios:

```js
/**
 * @param {string} fixtureId
 * @param {number} [ttlMs=3600000] - Tiempo de vida del caché en ms
 * @returns {Promise<FixtureData | null>}
 */
async function getCachedFixture(fixtureId, ttlMs = 3_600_000) { ... }
```

- No comentar código muerto. Si no se usa, se elimina.

---

## 9) Estilo y Herramientas Base

- **ESLint** con `eslint:recommended` + reglas de `eslint-plugin-import`.
- **Prettier** con configuración del proyecto (ver `.prettierrc`): `singleQuote: true`, `semi: false`, `printWidth: 100`.
- **No deshabilitar reglas de ESLint** con `// eslint-disable` sin comentario explicativo en la misma línea.
- Imports ordenados: 1) librerías externas, 2) alias internos (`@/`), 3) relativos. Línea en blanco entre grupos.

```js
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

import { toFixtureSummary } from '@/utils/fixtureMapper'

import { DEFAULT_TTL_MS } from './constants'
```

---

## 10) Anti-Patrones a Evitar

| Anti-patrón | Por qué | Alternativa |
|---|---|---|
| `any` implícito / sin validar respuesta de API | Rompe en producción silenciosamente | Desestructurar con defaults, validar en el borde |
| `console.log` en producción | Ruido en logs de Cloud Functions | Usar logger estructurado o eliminar antes de merge |
| Lógica de negocio en `index.js` de functions | Viola responsabilidad única | Mover a módulo dedicado |
| Callbacks anidados | Ilegible, difícil de testear | `async/await` |
| Mutar parámetros de función | Efectos secundarios ocultos | Retornar nuevo objeto |
| `utils.js` genérico | Acumula deuda técnica | Archivos por dominio (`dateFormatter.js`) |

---

## Checklist Rápido (Antes de Merge)

- [ ] Solo `const`/`let`, sin `var`
- [ ] Toda asincronía usa `async/await` con `try/catch`
- [ ] Funciones con máximo 3 parámetros
- [ ] Mappers son funciones puras (sin efectos secundarios)
- [ ] Sin `console.log` en código de producción
- [ ] Tests pasan: `npm run test` (src) y `cd functions && npm test`
- [ ] Imports ordenados y sin imports no usados
- [ ] Sin reglas de ESLint deshabilitadas sin justificación

# React Efectivo (Estándar del Proyecto)

Este documento cubre las convenciones específicas de **React 19 + Vite** para este proyecto. Las convenciones de JavaScript puro (asincronía, naming, testing de utils) están en [`effective_javascript.md`](effective_javascript.md).

---

## 1) Principios Fundamentales

- **Componentes tontos, hooks inteligentes.** Los componentes solo renderizan; la lógica vive en hooks.
- **Un componente, una responsabilidad.** Si un componente necesita más de ~80 líneas de JSX, dividirlo.
- **Props explícitas.** No pasar objetos enteros cuando solo se necesitan 2 campos.
- **Sin estado global innecesario.** Preferir estado local y composición antes de Context o cualquier store externo.

---

## 2) Versión y Configuración

- **React 19.2** con Vite. Usar el nuevo compilador de React 19 (React Compiler) si está habilitado en `vite.config.js`; en ese caso, **no agregar `useMemo`/`useCallback` manualmente** — el compilador los infiere.
- JSX transform automático activo (`"jsx": "react-jsx"` en `tsconfig`/`vite.config`). No importar `React` en cada archivo.
- Archivos de componentes: `.jsx`. Archivos de lógica pura: `.js`.

---

## 3) Nomenclatura y Organización

| Elemento | Convención | Ejemplo |
|---|---|---|
| Componentes | `PascalCase` | `FixtureCard`, `StatBar` |
| Archivos de componente | `PascalCase.jsx` | `FixtureCard.jsx` |
| Custom hooks | `use` + `PascalCase` | `useFixtureDetail` |
| Archivos de hook | `camelCase.js` | `useFixtureDetail.js` |
| Props booleanas | sin valor = `true` | `<StatBar compact />` |

Estructura de carpeta por componente cuando tiene variantes o subcomponentes:

```
components/fixtures/
  FixtureCard.jsx
  FixtureList.jsx
  ScoreBadge.jsx
  StatusBadge.jsx
```

No crear `index.js` de barrel exports a menos que el directorio tenga más de 5 archivos exportados.

---

## 4) Componentes

- **Solo function components.** Sin class components.
- Desestructurar props en la firma:

```jsx
// ✅
function FixtureCard({ homeTeam, awayTeam, score, status }) { ... }

// ❌
function FixtureCard(props) { return <div>{props.homeTeam.name}</div> }
```

- Definir `defaultProps` con valores por defecto en la desestructuración, no con el atributo `defaultProps` (deprecado en React 19).
- Extraer JSX repetido a componente solo cuando se reutiliza en ≥2 lugares o supera ~15 líneas.
- Los componentes de página (`pages/`) son los únicos que llaman hooks de datos. Los componentes de `components/` reciben todo por props.

---

## 5) Hooks

### Hooks de datos (custom hooks)

Cada vista tiene su propio hook que encapsula loading/error/data:

```js
// hooks/useFixtureDetail.js
export function useFixtureDetail(fixtureId) {
  const [state, setState] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    let cancelled = false;
    getFixtureDetail(fixtureId)
      .then(data => { if (!cancelled) setState({ loading: false, data, error: null }) })
      .catch(error => { if (!cancelled) setState({ loading: false, data: null, error }) });
    return () => { cancelled = true };
  }, [fixtureId]);

  return state;
}
```

- Siempre limpiar efectos con flag `cancelled` o `AbortController` para evitar setState en componente desmontado.
- El hook retorna `{ loading, data, error }` — shape consistente en todos los hooks de datos.

### Reglas de hooks

- No llamar hooks dentro de condicionales, loops o funciones anidadas.
- `useEffect` con dependencias explícitas y completas. Si el linter de exhaustive-deps reporta una advertencia, corregirla — no suprimirla.
- En React 19, preferir `use()` para leer promesas/contextos cuando el componente está dentro de un `Suspense`.

---

## 6) Estado y Datos

- Estado local con `useState` para UI (loading, toggles, inputs).
- Estado derivado: calcularlo en el render, no guardarlo en estado separado.
- Para estado compartido entre páginas (ej. liga seleccionada), usar `Context` con un hook de acceso:

```js
// Solo si el estado cruza múltiples páginas
const LeagueContext = createContext(null);
export function useLeague() {
  const ctx = useContext(LeagueContext);
  if (!ctx) throw new Error('useLeague must be used within LeagueProvider');
  return ctx;
}
```

- No usar `useReducer` para estado simple. Usarlo solo cuando hay ≥3 transiciones de estado relacionadas.

---

## 7) Tailwind CSS (Mobile-first)

- **Base siempre mobile (375px).** Breakpoints `md:` (768px) y `lg:` (1280px) para expandir.
- No usar valores arbitrarios (`w-[347px]`) salvo casos excepcionales documentados con comentario.
- Clases condicionales con template literal o librería `clsx`:

```jsx
import clsx from 'clsx'

<div className={clsx('rounded px-3 py-2', isWinner && 'bg-green-600', !isWinner && 'bg-gray-700')} />
```

- No mezclar estilos inline (`style={{}}`) con Tailwind. Elegir uno.
- Colores de estado de partido: definir en `tailwind.config.js` como tokens semánticos (`match-live`, `match-finished`, `match-upcoming`) en lugar de hardcodear `text-green-500` en cada componente.

---

## 8) Manejo de Estados de Carga y Error

Todo componente de página debe manejar los tres estados explícitamente:

```jsx
export default function Fixture({ params }) {
  const { loading, data, error } = useFixtureDetail(params.id);

  if (loading) return <FixtureSkeleton />;
  if (error)   return <ErrorMessage message={error.message} />;
  return <FixtureDetail fixture={data} />;
}
```

- Usar componentes de skeleton (no spinners genéricos) para loading states — mejora la percepción de velocidad en móvil.
- `ErrorMessage` es un componente reutilizable; no inline el mensaje de error en cada página.

---

## 9) Estándares de Testing

- Framework: **Vitest** + `@testing-library/react`.
- Testear comportamiento visible, no implementación interna. No testear nombres de funciones internas ni estado.
- Mockear servicios en el nivel del módulo:

```js
vi.mock('@/services/fixturesService', () => ({
  getFixtures: vi.fn().mockResolvedValue([mockFixture]),
}));
```

- Un test de componente cubre: render sin errores, estado loading, estado con datos, estado de error.
- No testear estilos de Tailwind. Testear que el contenido correcto se renderiza.

---

## 10) Anti-Patrones a Evitar

| Anti-patrón | Por qué | Alternativa |
|---|---|---|
| Lógica de negocio en JSX | Ilegible, no testeable | Mover a hook o util |
| `useEffect` para estado derivado | Causa renders extra | Calcular en el render |
| Props drilling > 2 niveles | Acoplamiento frágil | Context o composición |
| `key={index}` en listas dinámicas | Bugs de reconciliación | `key={item.id}` |
| Componente que llama servicio directamente | Viola separación de capas | Usar hook intermediario |
| `useMemo`/`useCallback` preventivo | Complejidad sin beneficio medido | Dejar al React Compiler; agregar solo si hay problema de perf medido |
| Estado en Context para datos de servidor | Duplica caché | El hook de datos es la fuente de verdad |

---

## Checklist Rápido (Antes de Merge)

- [ ] Componentes de `components/` no llaman hooks de datos ni servicios
- [ ] Todos los `useEffect` tienen cleanup y dependencias completas
- [ ] Cada página maneja loading, error y data
- [ ] Layout base diseñado para 375px; breakpoints `md:`/`lg:` para expandir
- [ ] Sin `key={index}` en listas con items que pueden reordenarse o eliminarse
- [ ] Sin `useMemo`/`useCallback` agregados manualmente sin justificación de performance medida
- [ ] Tests de componentes cubren los tres estados (loading, data, error)
- [ ] Sin `React` importado explícitamente (JSX transform automático activo)

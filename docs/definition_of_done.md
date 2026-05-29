# Definición de Terminado (Definition of Done)

Criterios obligatorios que toda funcionalidad DEBE cumplir para considerarse completa. Si algún criterio no se cumple, la funcionalidad NO está lista para entrega.

---

## 1. Arquitectura

- [ ] Las dependencias fluyen en una sola dirección: `pages → hooks → services → functions`
- [ ] Los componentes en `components/` no importan hooks de datos ni servicios
- [ ] Toda llamada a API-Football pasa por una Cloud Function — ningún archivo en `src/` llama a la API directamente
- [ ] Nuevas Cloud Functions implementan el patrón caché-primero en Firestore antes de llamar a la API externa
- [ ] Los archivos nuevos están en la capa correcta según su responsabilidad (ver estructura en `docs/architecture/README.md`)

---

## 2. Responsabilidad Única

- [ ] Cada archivo tiene una sola responsabilidad: un componente renderiza, un hook gestiona datos, un mapper transforma, un service llama
- [ ] El archivo `functions/index.js` solo reexporta — sin lógica de negocio
- [ ] No hay archivos `utils.js` genéricos; los helpers están agrupados por dominio

---

## 3. Extensibilidad

- [ ] Los mappers en `src/utils/` son funciones puras — pueden testearse y reutilizarse sin modificar su entorno
- [ ] Los hooks retornan `{ loading, data, error }` — shape consistente que permite cambiar la fuente de datos sin tocar los componentes
- [ ] Los tokens de color de estado de partido están definidos en `tailwind.config.js`, no hardcodeados en componentes

---

## 4. Estilo Funcional

- [ ] Los mappers y transformaciones no mutan sus parámetros — retornan nuevos objetos
- [ ] El estado derivado se calcula en el render, no se guarda en `useState`
- [ ] Sin efectos secundarios ocultos en funciones de transformación

---

## 5. Sin Duplicación

- [ ] No hay lógica de fetch duplicada entre hooks — si dos vistas necesitan el mismo dato, comparten el hook
- [ ] No hay clases de Tailwind repetidas en múltiples componentes para el mismo patrón visual — extraer a componente compartido
- [ ] Los archivos en `mocks/` se usan como fixtures de test — no se duplican datos de prueba inline

---

## 6. Simplicidad

- [ ] Ninguna función supera 3 parámetros posicionales
- [ ] No se usa `useReducer` donde `useState` es suficiente
- [ ] No se usa `Context` donde el estado es local a una sola página
- [ ] No se agregan `useMemo`/`useCallback` sin un problema de performance medido (el React Compiler los infiere)

---

## 7. Nomenclatura

- [ ] Componentes en `PascalCase.jsx`, hooks en `camelCase.js`, utils en `camelCase.js`
- [ ] Custom hooks comienzan con `use`
- [ ] Constantes de módulo en `UPPER_SNAKE_CASE`
- [ ] Nombres descriptivos sin abreviaciones crípticas — legible en menos de 30 segundos

---

## 8. Manejo de Errores

- [ ] Toda llamada a Firestore o API-Football está envuelta en `try/catch` con mensaje de error contextual
- [ ] Los hooks capturan errores en `state.error` — los componentes de página nunca hacen `try/catch` en JSX
- [ ] Cada página renderiza `<ErrorMessage />` cuando `state.error` está presente
- [ ] Sin `null` silencioso como señal de error — lanzar explícito o retornar valor por defecto documentado

---

## 9. Integridad de Datos

- [ ] La validación ocurre en el borde del sistema: entrada de Cloud Functions y respuesta de API-Football
- [ ] Los mappers manejan campos `null`/`undefined` de la API sin lanzar — usan desestructuración con defaults
- [ ] La API key de API-Football no aparece en ningún archivo de `src/` ni en variables `VITE_*`
- [ ] Los TTLs de caché en Firestore son correctos para el tipo de dato (ver tabla en `docs/architecture/README.md`)

---

## 10. Testing

- [ ] `npm run test` pasa sin errores (Vitest — cliente)
- [ ] `cd functions && npm test` pasa sin errores (Jest — Cloud Functions)
- [ ] Cobertura: `utils/` al 100%, `services/` al 80%, `functions/` al 80%
- [ ] Tests de componentes cubren los tres estados: loading, data y error
- [ ] Los mappers se testean con datos reales de `mocks/` como fixtures de entrada

---

## 11. Compatibilidad

- [ ] Layout verificado en 375px (móvil) y 1280px (laptop)
- [ ] Sin valores de ancho fijo sin breakpoint correspondiente
- [ ] `npm run build` completa sin errores ni warnings de ESLint

---

## 12. Control de Versiones

- [ ] Sin archivos `.env` ni `functions/.env` commiteados
- [ ] Sin `console.log` en código de producción
- [ ] Sin reglas de ESLint deshabilitadas sin comentario justificativo en la misma línea
- [ ] Solo archivos relacionados con la funcionalidad en el commit — sin cambios no relacionados

---

## 13. Diseño y Documentación

- [ ] Si se agrega una nueva colección de Firestore, la tabla de TTLs en `docs/architecture/README.md` está actualizada
- [ ] Si se agrega un nuevo flujo de negocio, el diagrama de flujo de datos en `docs/architecture/README.md` está actualizado
- [ ] Los comentarios en el código explican el **por qué**, no el qué
- [ ] JSDoc presente en funciones públicas de `services/` y `functions/` con parámetros no obvios

---

## Proceso de Verificación

La verificación se ejecuta mediante el flujo `$deliver`, que lanza un sub-agente independiente para revisar todos estos criterios sin sesgo de confirmación. Solo después de la aprobación del revisor y confirmación manual del usuario se procede con la entrega.

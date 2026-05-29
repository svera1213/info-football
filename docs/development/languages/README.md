# Índice de Guías de Lenguaje

Esta carpeta contiene guías de desarrollo específicas por lenguaje para contribuidores y agentes de IA.

El objetivo es proporcionar un punto de entrada ligero para que los agentes puedan descubrir rápidamente qué estándares de lenguaje están disponibles, y luego cargar solo los documentos relevantes durante la implementación.

---

## Lenguajes Disponibles

- **JavaScript / React**:
  - [`javascript/effective_javascript.md`](javascript/effective_javascript.md) — Convenciones del lenguaje JavaScript: sintaxis, nomenclatura, patrones funcionales, manejo de errores, testing y herramientas (ESLint, Prettier, Vitest).
  - [`javascript/effective_react.md`](javascript/effective_react.md) — Convenciones React 19 + Vite: estructura de componentes, hooks, manejo de estado, patrones de datos, Tailwind CSS y anti-patrones específicos de React.

---

## Notas de Uso para Agentes

1. Leer este archivo primero para descubrir los paquetes de lenguaje disponibles.
2. Cargar solo la carpeta del lenguaje necesario para la tarea actual.
3. Para cualquier tarea de UI/componentes: cargar `effective_react.md`.
4. Para lógica pura, utils, Cloud Functions o scripts: cargar `effective_javascript.md`.
5. Para tareas que involucren ambos (hooks, services, pages): cargar los dos.
6. Preferir convenciones concisas y deterministas al generar o modificar código.
7. Si no existe guía de lenguaje para el stack solicitado, pedir dirección antes de inventar estándares.

---

## Modelo de Expansión

Al agregar un nuevo lenguaje, crear una subcarpeta dedicada e incluir:

- Una guía general de convenciones del lenguaje
- Guía(s) enfocadas en framework según sea necesario
- Documentos resumen opcionales para consumo rápido

Mantener las guías prácticas, orientadas a implementación, y fáciles de aplicar tanto para humanos como para agentes.

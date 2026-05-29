# Sesión de Implementación ($implementation-session)

**Atajo**: `$implementation-session <nombre-feature>`

**Descripción**: Ejecuta un flujo de trabajo enfocado en la implementación de una funcionalidad específica.

**Argumentos:**
* `[nombre-feature]`: Nombre de la funcionalidad tal como se especifica en el documento de sesión de diseño creado. El nombre de la funcionalidad se encontrará en `docs/design_sessions`

**Precondiciones:**
* El `[nombre-feature]` debe existir con un documento de sesión de diseño equivalente.
* El usuario debe haber aprobado el diseño en el paso anterior (sesión de diseño).

**Dependencias de Contexto:**
Cargar las siguientes dependencias de contexto para la sesión de desarrollo actual.
* El documento de diseño en `docs/design_sessions` basado en el `nombre-feature`
* `@docs/development/languages/javascript/effective_javascript.md`
* `@docs/development/languages/javascript/effective_react.md`

## Comando

`$implementation-session <nombre-feature>`

## Instrucciones
Ejecutar los siguientes pasos para implementar una funcionalidad:

1. Activar los agentes de desarrollo apropiados según el trabajo involucrado:
   - Usualmente los agentes `engineer` y `javascript_pro` son los ideales.

2. Encontrar y leer la sesión de diseño en `docs/design_sessions/` buscando un archivo que coincida con `*-{nombre-feature}.md`.

3. Inicializar el entorno de desarrollo:
   - Instalar dependencias
   - Configurar los servicios requeridos (bases de datos, colas de mensajes, etc.) según los requisitos técnicos especificados.

4. Implementar el diseño:
   - Si existe una sección de `Detalles de Implementación`, seguir el plan de implementación para implementar el diseño según lo especificado en el registro de diseño
     - Si falta algo del plan de implementación que está en el diseño, preguntar al usuario
   - Si no hay plan de implementación, implementar el diseño según lo especificado en el documento de sesión de diseño
   - Seguir todas las reglas en `docs/golden_rules.md`
   - Seguir la arquitectura en `docs/architecture/` y `docs/technical_requirements.md`
   - Usar las convenciones de lenguaje apropiadas de `docs/development/languages/` si aplica

5. Manejar la ambigüedad:
   - Si hay alguna ambigüedad en el diseño, NO ser creativo
   - En su lugar, preguntar al usuario para aclaración

## Notas

Este flujo de trabajo debe alinearse con la misma disciplina de carga de contexto y alcance utilizada por `$prepare`.
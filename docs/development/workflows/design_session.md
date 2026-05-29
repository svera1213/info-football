# Sesión de Diseño ($design-session)

**Atajo**: `$design-session <feature-name>`

**Descripción**: Inicia un flujo de trabajo de diseño enfocado para una funcionalidad específica.
**Agente:** `@architect`
**Revisor:** `@architect-reviewer`


**Argumentos:**
* `[feature-name]`: (Opcional) Nombre de la funcionalidad. Por defecto: `active-design`.

**Dependencias de Contexto:**
Cargar las siguientes dependencias de contexto para la sesión de desarrollo actual.
* `@docs/golden_rules.md`
* `@docs/technical_requirements.md`

## Comando

`$design-session <feature-name>`

## Instrucciones

1.  **Adoptar Persona:** Cargar instrucciones desde `@docs/development/agents/architect.md`.
2.  **Configuración:**
    * Determinar nombre de archivo: `@docs/design_sessions/[feature-name].md`.
    * Verificar si el archivo existe. Si existe, leerlo. Si no, crearlo usando `@docs/design_sessions/TEMPLATE.md`.
3.  **Entrevista de Contexto (Interactiva):**
    * **Acción:** Preguntar al usuario: *"¿Cuáles son los requisitos para [feature-name]? Por favor describe los datos de entrada, las reglas de puntuación y la salida esperada."*
    * **Acción:** Esperar la respuesta del usuario.
    * **Acción:** Refinar iterativamente el esquema JSON y la lógica en el archivo markdown según las respuestas del usuario.
4.  **Revisión:**
    * Validar el borrador contra `@docs/golden_rules.md`.
    * Asegurar que NO se proponga lógica codificada en duro (hard-coded).
5.  **Finalizar:**
    * Preguntar: *"¿Está este diseño listo para implementación?"*
    * **DETENERSE.** No escribir código aún.

## Notas

Este flujo de trabajo debe alinearse con la misma disciplina de carga de contexto y alcance utilizada por `$prepare`.
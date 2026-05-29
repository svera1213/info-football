# Entrega ($deliver)

**Atajo**: `$deliver`

**Descripción**: Ejecuta el flujo de trabajo final de entrega para validar y resumir el trabajo completado.

## Comando

`$deliver`

## Instrucciones

Ejecutar los siguientes pasos para preparar una funcionalidad para entrega:

### 1. Lanzar un sub-agente de revisión independiente

Lanzar un sub-agente para realizar la revisión. El sub-agente elimina el sesgo de confirmación al revisar los cambios con contexto fresco — no tiene memoria de las decisiones de implementación.

El sub-agente debe:

1. Ejecutar el flujo de trabajo `$prepare` para cargar todos los documentos del proyecto, ADRs, reglas de oro, etc.
2. Hacer diff de la rama actual contra la rama base (`main`) usando `git diff $(git merge-base HEAD main)..HEAD`
3. Leer todos los archivos modificados completos (no solo el diff) para contexto completo
4. Revisar cada cambio contra:
   - `/docs/golden_rules.md` (reglas no negociables)
   - `/docs/definition_of_done.md` (criterios de completitud)
   - Todos los ADRs y documentos de diseño cargados
5. Auditar el registro de diseño contra la implementación real:
   - Cruzar cada sección del registro de diseño contra el diff
   - Señalar secciones que describen comportamiento no presente en la implementación
   - Señalar comportamiento implementado no documentado en el registro de diseño
   - Señalar detalles obsoletos: rutas de archivo incorrectas, nombres desactualizados, flujos incorrectos
   - Señalar problemas de formato: listas mal numeradas, referencias rotas
   - Señalar contenido verboso o redundante que reduce la legibilidad
6. Devolver un reporte de revisión estructurado:
   - **Definición de Terminado**: aprobado/reprobado para cada elemento
   - **Violaciones de Reglas de Oro**: cualquier violación encontrada
   - **Auditoría de Sesiones de Diseño**: discrepancias entre diseño e implementación
   - **Problemas**: lista de problemas con rutas de archivo y descripciones
   - **Resumen**: evaluación general

### 2. Presentar hallazgos de la revisión al usuario

El sub-agente es un revisor, no un editor. Reporta lo que encontró — el usuario decide qué acción tomar.

- Mostrar el reporte completo de revisión del sub-agente
- NO corregir automáticamente problemas ni modificar archivos
- El usuario decidirá para cada hallazgo si:
  - Pedir a la IA que haga el cambio
  - Corregirlo manualmente
  - Descartarlo como aceptable

### 3. Preguntar al usuario si la revisión manual ha sido realizada

**DETENERSE aquí y esperar a que el usuario confirme que la revisión manual está completa y aprobada antes de continuar.** No continuar al siguiente paso hasta que el usuario confirme explícitamente.

### 4. Hacer push de la rama de funcionalidad al repositorio remoto

## Puertas de Calidad

Este flujo de trabajo aplica puertas de calidad de:
- `/docs/golden_rules.md` (reglas no negociables)


## Notas

Este flujo de trabajo debe alinearse con la misma carga de contexto y verificaciones de calidad utilizadas por `$prepare`.

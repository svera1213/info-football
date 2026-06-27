# Especificación de Diseño: fix-firestore-data-integration

## Nombre de la Funcionalidad
Corrección de integración de datos en Firestore y paginación en Home.

---

## Planteamiento del Problema
Se identificaron inconsistencias en la recuperación de datos en `src/services/fixturesService.js` debido a un esquema de Firestore que utiliza un documento por fixture en la colección `fixtures`. 

Se requirió que `getFixtures` obtuviera todos los IDs de los fixtures disponibles sin depender de filtros iniciales. Además, se implementó paginación en la página `Home` y se corrigió el flujo de dependencias para permitir lecturas directas desde el cliente hacia Firestore.

---

## Alcance

### Incluido
- Corregir `getFixtures` en `src/services/fixturesService.js` para devolver un array de IDs desde la colección `fixtures`.
- Adaptar el hook `useFixtures` para recuperar datos completos a partir de los IDs.
- Implementar paginación (bloques de 10) y ordenamiento descendente por fecha en `Home.jsx`.
- Actualizar la arquitectura del proyecto (`golden_rules.md`) para permitir el acceso directo a Firestore para lecturas desde la capa de servicios.

### Excluido
- Cambios en las Cloud Functions (escritura e ingesta).
- Implementación de filtros de UI (liga/fecha) — estructura preparada para futura implementación.

---

## Detalles de Implementación

### 1. Refactorización de `fixturesService.js`
- **`getFixtures`**: Consulta la colección completa y devuelve los datos de los documentos directamente para evitar consultas N+1 posteriores.
  ```javascript
  export async function getFixtures() {
    const snapshot = await getDocs(collection(db, 'fixtures'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }
  ```
- **Acceso Directo**: Se determinó que los servicios pueden usar el SDK de Firestore directamente para lecturas, eliminando la necesidad de pasar por Cloud Functions para obtener datos ya cacheados.

### 2. Adaptación de `useFixtures.js`
- El hook obtiene los datos completos directamente desde `getFixtures`, eliminando la necesidad de iterar con `getFixtureById`.
- Retorna el estado `{ loading, data, error }` de forma consistente.
- Implementado con manejo de cancelación para evitar fugas de memoria.

### 3. Paginación y Ordenamiento en `Home.jsx`
- **Ordenamiento**: Se aplica un `.sort()` descendente por el campo `date` antes de la paginación para mostrar primero los partidos más recientes.
- **Paginación**: Uso de un estado `visibleCount` (inicial 10) y un botón "Load More" que incrementa este valor.
- **Filtrado**: Se dejó una función `applyFilters` preparada para inyectar lógica de filtrado por liga o fecha en el futuro.

---

## Plan de Pruebas
- **Prueba 1**: Verificar que `Home` muestra inicialmente 10 partidos ordenados por fecha descendente.
- **Prueba 2**: Verificar que "Load More" carga 10 partidos adicionales.
- **Prueba 3**: Confirmar que la navegación a `Fixture.jsx` usa el ID correcto del fixture seleccionado.

---

## Riesgos / Casos Límite
- **Rendimiento N+1**: La resolución de datos en el hook puede generar múltiples lecturas si no se optimiza el snapshot.
- **Arquitectura**: El cambio a lectura directa de Firestore requiere mantener las reglas de seguridad actualizadas (`firestore.rules`).
- **Volumen**: Con una colección muy grande, la descarga inicial de todos los IDs puede impactar el tiempo de carga.

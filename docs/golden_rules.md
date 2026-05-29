# Reglas de Oro - Principios Fundamentales de Ingeniería

Estas reglas son NO NEGOCIABLES.

Protegen la integridad del sistema de InfoFootball y garantizan flujos de trabajo deterministas para IA, corrección arquitectónica y reproducibilidad.

Si alguna regla se viola: DETENER la implementación y escalar al flujo `@architect-reviewer`.

---

# 1) Arquitectura por Capas y Dirección de Dependencias

Las dependencias fluyen en una sola dirección, sin excepciones:

```
pages → hooks → services → Cloud Functions → Firestore / API-Football
pages → components  (solo props, sin lógica)
utils               (sin dependencias internas)
lib                 (solo Firebase SDK)
```

**Violación bloqueante**: cualquier import que invierta esta dirección — un componente que importa un servicio, un hook que importa una página, un util que importa un hook.

---

# 2) Regla SOLID: Responsabilidad Única

Cada módulo tiene exactamente una razón para cambiar:

- Un componente cambia cuando cambia la UI que renderiza.
- Un hook cambia cuando cambia la lógica de obtención o transformación de datos.
- Un mapper cambia cuando cambia el shape de la API.
- Una Cloud Function cambia cuando cambia la lógica de servidor o caché.

**Violación bloqueante**: lógica de fetch dentro de un componente, lógica de UI dentro de un hook, lógica de negocio en `functions/index.js`.

---

# 3) Regla SOLID: Abierto/Cerrado

El sistema debe poder extenderse con nuevos flujos (nueva liga, nueva estadística, nueva vista) sin modificar los módulos existentes que ya funcionan.

- Los mappers reciben el shape completo de la API y extraen solo lo necesario — agregar un campo nuevo no rompe los mappers existentes.
- Los hooks retornan `{ loading, data, error }` — agregar un nuevo hook no requiere cambiar los componentes que usan otros hooks.
- Los tokens de color en `tailwind.config.js` permiten cambiar el tema sin tocar los componentes.

**Violación bloqueante**: modificar un mapper existente para acomodar un caso especial de una vista nueva en lugar de crear un mapper específico.

---

# 4) La API Key Nunca Toca el Cliente

La clave de API-Football vive exclusivamente en las variables de entorno de Cloud Functions (`functions/.env`). Nunca en `src/`, nunca en variables `VITE_*`, nunca en el repositorio.

**Violación bloqueante**: cualquier archivo en `src/` que contenga o referencie la API key, o cualquier llamada directa a `v3.football.api-sports.io` desde el cliente.

---

# 5) Caché Obligatorio en Cloud Functions

Toda Cloud Function que llame a API-Football DEBE verificar Firestore antes de hacer la llamada externa. No hay excepciones. El free tier de Firebase y la cuota de API-Football dependen de este patrón.

Orden obligatorio: leer Firestore → si fresco, retornar → si no, llamar API → guardar en Firestore → retornar.

**Violación bloqueante**: una Cloud Function que llama a API-Football sin verificar el caché primero.

---

# 6) Falla Rápido y Ruidoso

Los errores se propagan con contexto, no se silencian:

- Las Cloud Functions lanzan con el nombre de la función y el ID del recurso en el mensaje.
- Los servicios propagan el error sin transformar.
- Los hooks capturan en `state.error` — nunca retornan `null` como señal de fallo.
- Los mappers manejan `null`/`undefined` de la API con defaults explícitos, no con `try/catch` silencioso.

**Violación bloqueante**: retornar `null` o `undefined` como señal de error donde se espera un dato válido, sin que el llamador pueda distinguir "dato vacío" de "error".

---

# 7) El Código es la Documentación

Cada función debe ser comprensible por cualquier ingeniero (o agente de IA) en menos de 30 segundos. Si no lo es, refactorizar hasta que lo sea. Los comentarios explican el **por qué**, nunca el qué.

**Violación bloqueante**: funciones de más de ~20 líneas sin una razón justificada, nombres de variables de una letra fuera de iteradores triviales, lógica condicional anidada de más de 2 niveles sin extracción.

---

# Principio Final

Cuando exista duda entre dos enfoques, elegir el más simple, más explícito y más testeable. El código debe ser comprensible por cualquier ingeniero (o agente de IA) en menos de 30 segundos por función. Si no lo es, refactorizar hasta que lo sea.

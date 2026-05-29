# Primeros Pasos ($prepare)

**Acceso directo**: `$prepare`

**Descripción**: Lee todos los archivos necesarios para obtener el contexto de desarrollo.

## Comando

`$prepare`

## Instrucciones

Ejecute los siguientes pasos para prepararse para el desarrollo:

1. Lea los archivos en la carpeta `docs` para comprender el estado del proyecto.

2. **NO LEA** ningún código fuente. El código debe leerse bajo demanda según las necesidades del usuario y el flujo de desarrollo.

3. **DEBE** leer la carpeta `docs/architecture`. Esto es crítico y no puede ignorarse.

4. **DEBE** leer el archivo `docs/golden_rules.md`. Esto es crítico y no puede ignorarse.

5. No lea todo el contenido de `docs/development/languages`. Los lenguajes deben cargarse durante el desarrollo. Sin embargo, es necesario saber qué lenguajes están disponibles.

6. Lea `docs/development/agents/README.md`; contiene una lista de los Agentes disponibles. No lea ni cargue los AGENTES individuales, solo deben usarse cuando sea necesario durante el desarrollo.

7. Si encuentra información faltante, pregunte al usuario.


## Notas

Este flujo de trabajo está optimizado para cargar solo lo necesario:
- Los archivos de agentes solo se cargan bajo demanda cuando es necesario.
- Las convenciones específicas de cada lenguaje solo se cargan cuando se necesitan.
- El código fuente se lee bajo demanda al trabajar en flujos de trabajo específicos.
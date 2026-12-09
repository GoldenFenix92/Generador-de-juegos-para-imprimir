# Auditoría Obligatoria y Exclusiva de Versionado (SemVer)

Después de **cualquier cambio** funcional, arquitectónico, corrección de errores o antes de compilar/publicar un release, es **obligatorio** ejecutar esta auditoría de versionado para garantizar que la versión del proyecto sea siempre coherente y nunca vuelvan a ocurrir desfases, bucles de actualización o numeraciones arbitrarias.

## 1. Fuente Única de Verdad (`package.json` version)

- El campo `version` en `package.json` en la raíz del repositorio es la **única fuente de verdad** para la versión de la aplicación.
- Debe cumplir estrictamente con SemVer canónico:
  - Estable: `MAJOR.MINOR.PATCH` (ejemplo: `2.0.0`, `2.1.3`)
  - Pre-release: `MAJOR.MINOR.PATCH-(alpha|beta|rc)[.N]` (ejemplo: `2.0.0-beta`, `2.0.0-beta.2`, `2.1.0-rc.1`)
- **Prohibido** hardcodear versiones en componentes, utilidades o scripts de build. Todos deben leer la versión exclusivamente a través de `package.json`.

## 2. Reglas de Incremento de Versión por Tipo de Cambio

Antes de cerrar un cambio o preparar un release, evalúa el alcance de los cambios desde el último tag/release:

| Tipo de cambio | Qué incrementar | Ejemplo |
|---|---|---|
| **Arquitectónico / Breaking** (cambio de framework UI, ruptura de esquema de datos/config) | `MAJOR` (reinicia `MINOR` y `PATCH` a `0`) | `1.x.x` -> `2.0.0-beta` o `2.0.0` |
| **Nueva funcionalidad** (`feat:` — nuevo juego, comando o capacidad visible retrocompatible) | `MINOR` (reinicia `PATCH` a `0`) | `2.0.0` -> `2.1.0` |
| **Corrección / ajuste menor** (`fix:`, seguridad, pulido UI sin nuevas funciones) | `PATCH` | `2.1.0` -> `2.1.1` |
| **Nueva iteración Beta antes de estable** | Sufijo pre-release (`.N`) | `2.0.0-beta` -> `2.0.0-beta.2` |
| **Paso de Beta a Estable** | Quitar sufijo `-beta` | `2.0.0-beta.2` -> `2.0.0` |
| **Solo docs / tests / chore interno** | Sin incremento obligatorio (hasta publicar release) | Mantiene `version` |

## 3. Reglas del Build y Auto-Actualizador

1. El script de build (`vite build` / `tsc -b`) debe tomar la versión de `package.json`.
2. Si existe un mecanismo de auto-actualización o telemetría, debe comparar versiones **únicamente** con comparación semántica válida:
   - Nunca usar `!=` o comparación de cadenas cruda.
   - Debe retornar `False` ante versiones iguales (`v2.0.0-beta` vs `2.0.0-beta`) y ante versiones remotas menores (sin downgrades).

## 4. Checklist Obligatoria de Auditoría de Versión

Antes de declarar completado un cambio o crear un tag/release:

1. Confirmar que `package.json` contiene una cadena SemVer válida y coherente con el alcance de los cambios.
2. Ejecutar `npm test` y `npm run build` y confirmar **0 errores y 0 fallos**.
3. Si se prepara un release:
   - Verificar que el tag de Git coincida exactamente con `v<version>` (ejemplo: `v2.0.0-beta`).
   - Confirmar que el build de producción se genere correctamente.
4. Si cualquier punto falla o hay desfase entre `package.json`, el build o el tag de Git, corregir inmediatamente antes de continuar.

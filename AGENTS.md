# Reglamentos del Proyecto — Generador-de-juegos-para-imprimir

Este archivo resume las reglas obligatorias que deben seguir todos los agentes de IA y desarrolladores que trabajen en este repositorio. Las reglas detalladas viven en `.agents/rules/`.

## Reglas Obligatorias

| Regla | Archivo | Descripción |
|-------|---------|-------------|
| **Auditoría de calidad post-cambio** | `.agents/rules/post-change-quality-audit.md` | Después de cualquier cambio de código, es obligatorio pasar `npm test` y `npm run build` con 0 errores antes de declarar la tarea terminada o hacer commit. |
| **Guías de UI** | `.agents/rules/ui-guidelines.md` | Principio de integración sobre fragmentación para nuevos juegos/componentes. Sistema de diseño y estructura de carpetas. |
| **Auditoría de versionado (SemVer)** | `.agents/rules/version-audit.md` | `package.json` es la fuente única de verdad. Reglas de incremento MAJOR/MINOR/PATCH y checklist antes de releases. |
| **Prevención de bucles infinitos** | `.agents/rules/infinite-loop-prevention.md` | Verificar que todos los bucles, recursión y operaciones async tengan condiciones de parada claras y seguras. |
| **Delegación a subagentes** | `.agents/rules/subagent-delegation.md` | Reglas para delegar tareas complejas, largas o especializadas a subagentes dedicados. |

## Tecnologías del Proyecto

- React 19 + TypeScript 6
- Vite 8 (bundler)
- Tailwind CSS v4 (sistema crystal glass)
- React Router v7
- Zustand (estado global)
- @react-pdf/renderer (PDFs)
- Vitest (tests unitarios)
- GitHub Pages (deploy)

## Scripts Disponibles

```bash
npm run dev        # Inicia servidor de desarrollo
npm run build      # Compila para producción (tsc -b && vite build)
npm run preview    # Previsualiza el build de producción
npm run test       # Ejecuta tests con Vitest
npm run lint       # Ejecuta ESLint
npm run format     # Formatea código con Prettier
```

## Estructura de Componentes de Juegos

Cada juego bajo `src/components/games/<game>/` debe seguir:

- `<Game>.tsx` — Componente principal con modo impresión (export default)
- `<Game>Online.tsx` — Wrapper interactivo online (export default)
- `types.ts` — Tipos TypeScript (config, output, clues)
- `generate.ts` — Lógica de generación del puzle

## Juegos Disponibles

- **Sopa de Letras** — WordSearch (3 modos, 4 dificultades, modo online con drag-to-select)
- **Sudoku** — Sudoku (4 dificultades, modo online con numpad)
- **Laberinto** — Maze (4 dificultades, modo online trazado de camino)
- **Tres en Raya** — TicTacToe (2 jugadores)
- **Crucigrama** — Crossword (modo online con 5 opciones por celda, auto-avance, teclado)

## Skills Disponibles (`.agents/skills/`)

Los siguientes skills están disponibles para tareas especializadas:

| Skill | Uso recomendado |
|-------|-----------------|
| **frontend-design** | Diseño visual distintivo, tipografía, paleta de colores, evitar "AI slop" en UI |
| **webapp-testing** | Tests E2E con Playwright, verificar funcionalidad del frontend, capturar screenshots |
| **pdf** | Procesar PDFs (extraer texto, unir, dividir, crear, OCR, llenar formularios) |
| **web-artifacts-builder** | Crear artefactos HTML multi-componente con React + Tailwind + shadcn/ui |
| **brand-guidelines** | Aplicar guías de marca corporativa (colores, tipografía, formato visual) |

## Regla de Reparación Inmediata (Ciclo Cerrado)

Si **cualquier** verificación de la auditoría falla, muestra advertencias inesperadas o presenta un comportamiento incorrecto:

1. **NO** declarar la tarea completada ni avanzar al commit.
2. Diagnosticar la causa raíz del problema.
3. Volver al código para repararlo completamente.
4. Repetir la auditoría de calidad desde el paso 1 hasta confirmar que **todo** funcione correctamente.

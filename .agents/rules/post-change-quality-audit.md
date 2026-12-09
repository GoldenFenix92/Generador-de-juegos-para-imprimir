---
name: post-change-quality-audit
description: Mandatory post-change quality audit and repair loop after every modification in Generador-de-juegos-para-imprimir.
trigger: always_on
---

# Auditoría Obligatoria de Calidad Post-Cambio

Después de realizar **cualquier cambio** de código, interfaz, configuración o componentes, es **obligatorio** ejecutar una auditoría de calidad antes de reportar la tarea como terminada o realizar un commit.

## Checklist de Auditoría Post-Cambio

1. **Suite Completa de Pruebas Automatizadas**:
   - Ejecutar `npm test` y confirmar **0 errores y 0 fallos**.
   - Si el cambio introduce lógica nueva o corrige un bug, agregar o actualizar pruebas unitarias que cubran el comportamiento nuevo y los casos borde.

2. **Compilación de TypeScript y Vite**:
   - Ejecutar `npm run build` y confirmar **0 errores de compilación** (`tsc` y `vite build`).
   - No debe quedar ningún `any` sin justificar, variables no usadas, importaciones sin usar o tipos implícitos.

3. **Higiene y Seguridad del Código**:
   - Cero emojis decorativos en código/UI.
   - Cero variables o imports no usados.
   - Todos los componentes deben tener tipos TypeScript explícitos en props y estado.
   - Los event listeners deben tiparse correctamente (`as unknown as EventListener` cuando sea necesario).
   - No usar `console.log` en producción sin justificación.

4. **Integridad de Componentes y Juegos**:
   - Verificar que todos los juegos (Crossword, WordSearch, Sudoku, Maze, TicTacToe) sigan funcionando correctamente tras el cambio.
   - Confirmar que el modo online interactivo mantenga su mecánica (5 opciones por celda, auto-avance, teclado, etc.).
   - Confirmar que el diseño responsive (`useResponsiveCell`) funcione en mobile/tablet/desktop.
   - Confirmar que los modos claro y oscuro sigan siendo distinguibles.

5. **Verificación Funcional / Visual**:
   - Confirmar que los cambios de UI no generen regresiones en funciones existentes.
   - Confirmar que los PDFs generados (`@react-pdf/renderer`) sigan siendo válidos.

## Regla de Reparación Inmediata (Ciclo Cerrado)

- Si **cualquier** verificación de la auditoría falla, muestra advertencias inesperadas o presenta un comportamiento incorrecto:
  1. **NO** declarar la tarea completada ni avanzar al commit.
  2. Diagnosticar la causa raíz del problema.
  3. Volver al código para repararlo completamente.
  4. Repetir la auditoría de calidad desde el paso 1 hasta confirmar que **todo** funcione correctamente.

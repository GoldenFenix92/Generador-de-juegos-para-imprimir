---
name: ui-guidelines
description: Rules for building new UI tools, games, and components for Generador-de-juegos-para-imprimir.
---

# UI Guidelines for Generador-de-juegos-para-imprimir

When requested to create or add a new game, tool, or component to this project, follow this primary design principle:

**Integration over Fragmentation:**

- **Primary Rule**: Every new game/component MUST be integrated natively into the main app navigation by default.
- **Implementation Flow**: Implement the game logic as TypeScript components under `src/components/games/<game>/`, following the existing patterns (Crossword, WordSearch, Sudoku, Maze, TicTacToe). Each game must support both print mode (PDF) and online interactive mode.
- **Exception**: Do NOT create standalone popup windows or separate UI flows for new tools UNLESS it is absolutely necessary (e.g., highly complex data entry, tabular viewers, or specialized dashboards) or explicitly suggested and approved as a more viable option. Even then, prefer using the main app's existing layout and navigation.

## Design System

- **Estilo:** Crystal glass semi-transparente (inspirado en Spatial UI / VisionOS)
- **Paleta:** Indigo (#6366F1) + Teal (#2DD4BF) + Rose (#EC4899)
- **Tipografía:** Montserrat (Google Fonts)
- **Modo oscuro/claro:** Detección automática + selector manual tipo slider
- **Responsive:** Grillas adaptables con `useResponsiveCell`, layout fluido, navbar con hamburger menu en mobile

## Component Structure

Each game under `src/components/games/<game>/` should follow this structure:
- `<Game>.tsx` — Main component with print mode (default export)
- `<Game>Online.tsx` — Online interactive wrapper (default export)
- `types.ts` — TypeScript types for config, output, and clues
- `generate.ts` — Puzzle generation logic

import { useMemo, useState, useCallback, useRef, useEffect } from "react";
import { useResponsiveCell } from "../../../lib/useResponsiveCell";
import type { CrosswordOutput, CrosswordClue } from "./types";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getOptionsForCell(correctLetter: string): string[] {
  const distractors = shuffleArray(LETTERS.filter((l: string) => l !== correctLetter)).slice(0, 4);
  return shuffleArray([correctLetter, ...distractors]);
}

function getMaxCell(size: number): number {
  if (size <= 7) return 56;
  if (size <= 9) return 48;
  if (size <= 11) return 40;
  if (size <= 13) return 34;
  return 30;
}

export function OnlineGrid({ data, onComplete }: { data: CrosswordOutput; onComplete?: () => void }) {
  const size = data.width;
  const maxCell = getMaxCell(size);
  const { ref: gridRef, cellPx } = useResponsiveCell(size, maxCell, 2);

  const [playerGrid, setPlayerGrid] = useState<string[][]>(() =>
    Array.from({ length: size }, () => Array(size).fill("")),
  );
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [currentDirection, setCurrentDirection] = useState<"across" | "down">("across");
  const [showOptions, setShowOptions] = useState(false);
  const [focusedOptionIndex, setFocusedOptionIndex] = useState(0);
  const [lockedCells, setLockedCells] = useState<Set<string>>(new Set());
  const completedRef = useRef(false);

  const options = useMemo(() => {
    if (!selectedCell) return [];
    const [r, c] = selectedCell;
    if (data.blocks[r][c]) return [];
    if (lockedCells.has(`${r},${c}`)) return [];
    const correct = data.grid[r][c];
    return getOptionsForCell(correct);
  }, [selectedCell, data.blocks, data.grid, lockedCells]);

  const isComplete = useMemo(() => {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (data.blocks[r][c]) continue;
        if (playerGrid[r][c] !== data.grid[r][c]) return false;
      }
    }
    return true;
  }, [playerGrid, data.grid, data.blocks, size]);

  if (isComplete && !completedRef.current) {
    completedRef.current = true;
    setTimeout(() => onComplete?.(), 500);
  }

  function checkWordComplete(grid: string[][], clue: CrosswordClue): boolean {
    const { row, col, direction, word } = clue;
    for (let i = 0; i < word.length; i++) {
      const r = direction === "across" ? row : row + i;
      const c = direction === "across" ? col + i : col;
      if (grid[r]?.[c] !== data.grid[r]?.[c]) return false;
    }
    return true;
  }

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      if (data.blocks[r][c]) return;
      if (lockedCells.has(`${r},${c}`)) return;
      if (selectedCell && selectedCell[0] === r && selectedCell[1] === c) {
        setCurrentDirection((d) => (d === "across" ? "down" : "across"));
      } else {
        setSelectedCell([r, c]);
        setShowOptions(true);
        setFocusedOptionIndex(0);
      }
    },
    [selectedCell, data.blocks, lockedCells],
  );

  const handleOptionSelect = useCallback(
    (letter: string) => {
      if (!selectedCell) return;
      const [r, c] = selectedCell;
      const isCorrect = letter === data.grid[r][c];

      const nextGrid = playerGrid.map((row) => [...row]);
      nextGrid[r][c] = letter;
      setPlayerGrid(nextGrid);

      if (isCorrect) {
        setShowOptions(false);

        const newLocked = new Set(lockedCells);
        let wordCompleted = false;
        for (const clue of data.clues) {
          if (checkWordComplete(nextGrid, clue)) {
            wordCompleted = true;
            const { row, col, direction, word } = clue;
            for (let i = 0; i < word.length; i++) {
              const wr = direction === "across" ? row : row + i;
              const wc = direction === "across" ? col + i : col;
              newLocked.add(`${wr},${wc}`);
            }
          }
        }
        if (wordCompleted) {
          setLockedCells(newLocked);
          setSelectedCell(null);
          return;
        }

        if (currentDirection === "across") {
          let nc = c + 1;
          while (nc < size && (data.blocks[r][nc] || newLocked.has(`${r},${nc}`))) nc++;
          if (nc < size) setSelectedCell([r, nc]);
        } else {
          let nr = r + 1;
          while (nr < size && (data.blocks[nr][c] || newLocked.has(`${nr},${c}`))) nr++;
          if (nr < size) setSelectedCell([nr, c]);
        }
      } else {
        setFocusedOptionIndex(0);
      }
    },
    [selectedCell, currentDirection, data.grid, data.blocks, size, lockedCells, playerGrid],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowOptions(false);
        setSelectedCell(null);
        return;
      }

      if (showOptions) {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault();
          setFocusedOptionIndex((i) => (i + 1) % options.length);
          return;
        }
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          setFocusedOptionIndex((i) => (i - 1 + options.length) % options.length);
          return;
        }
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOptionSelect(options[focusedOptionIndex]);
          return;
        }
        return;
      }

      if (!selectedCell) return;
      const [r, c] = selectedCell;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        let nc = c + 1;
        while (nc < size && (data.blocks[r][nc] || lockedCells.has(`${r},${nc}`))) nc++;
        if (nc < size) setSelectedCell([r, nc]);
        setCurrentDirection("across");
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        let nc = c - 1;
        while (nc >= 0 && (data.blocks[r][nc] || lockedCells.has(`${r},${nc}`))) nc--;
        if (nc >= 0) setSelectedCell([r, nc]);
        setCurrentDirection("across");
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        let nr = r + 1;
        while (nr < size && (data.blocks[nr][c] || lockedCells.has(`${nr},${c}`))) nr++;
        if (nr < size) setSelectedCell([nr, c]);
        setCurrentDirection("down");
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        let nr = r - 1;
        while (nr >= 0 && (data.blocks[nr][c] || lockedCells.has(`${nr},${c}`))) nr--;
        if (nr >= 0) setSelectedCell([nr, c]);
        setCurrentDirection("down");
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!data.blocks[r][c] && !lockedCells.has(`${r},${c}`)) {
          setShowOptions(true);
          setFocusedOptionIndex(0);
        }
        return;
      }
      if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        if (lockedCells.has(`${r},${c}`)) return;
        setPlayerGrid((prev) => {
          const next = prev.map((row) => [...row]);
          if (next[r][c] !== "") {
            next[r][c] = "";
          } else {
            if (currentDirection === "across") {
              let nc = c - 1;
              while (nc >= 0 && (data.blocks[r][nc] || lockedCells.has(`${r},${nc}`))) nc--;
              if (nc >= 0) {
                next[r][nc] = "";
                setSelectedCell([r, nc]);
              }
            } else {
              let nr = r - 1;
              while (nr >= 0 && (data.blocks[nr][c] || lockedCells.has(`${nr},${c}`))) nr--;
              if (nr >= 0) {
                next[nr][c] = "";
                setSelectedCell([nr, c]);
              }
            }
          }
          return next;
        });
        return;
      }

      const key = e.key.toUpperCase();
      if (key.length === 1 && key >= "A" && key <= "Z") {
        e.preventDefault();
        setShowOptions(true);
        setFocusedOptionIndex(0);
      }
    },
    [showOptions, options, focusedOptionIndex, selectedCell, currentDirection, data.blocks, data.grid, size, handleOptionSelect, lockedCells],
  );

  useEffect(() => {
    if (showOptions) {
      document.addEventListener("keydown", handleKeyDown as unknown as EventListener);
    }
    return () => document.removeEventListener("keydown", handleKeyDown as unknown as EventListener);
  }, [showOptions, handleKeyDown]);

  useEffect(() => {
    const el = gridRef.current;
    const handleClickOutside = (e: MouseEvent) => {
      if (!el?.contains(e.target as Node)) {
        setShowOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [gridRef]);

  const acrossClues = useMemo(
    () => data.clues.filter((c) => c.direction === "across"),
    [data.clues],
  );
  const downClues = useMemo(
    () => data.clues.filter((c) => c.direction === "down"),
    [data.clues],
  );

  function activeClueForCell(): CrosswordClue | null {
    if (!selectedCell) return null;
    const [r, c] = selectedCell;
    for (const clue of data.clues) {
      const { row, col, direction, word } = clue;
      if (direction === currentDirection) {
        if (direction === "across" && r === row && c >= col && c < col + word.length) {
          return clue;
        }
        if (direction === "down" && c === col && r >= row && r < row + word.length) {
          return clue;
        }
      }
    }
    for (const clue of data.clues) {
      const { row, col, direction, word } = clue;
      if (direction === "across" && r === row && c >= col && c < col + word.length) {
        return clue;
      }
      if (direction === "down" && c === col && r >= row && r < row + word.length) {
        return clue;
      }
    }
    return null;
  }

  const activeClue = activeClueForCell();



  return (
    <div className="flex flex-col items-center gap-6 w-full" onKeyDown={handleKeyDown}>
      <div className="glass-card px-5 py-4 w-full max-w-md">
        <p className="mb-1 font-medium text-primary">Instrucciones:</p>
        <ol className="list-inside list-decimal space-y-1 text-muted text-sm">
          <li>Toca una celda para seleccionarla. Vuelve a tocar para cambiar dirección.</li>
          <li>Aparecerán 5 opciones: 1 correcta y 4 incorrectas. Elige la correcta.</li>
          <li>Usa las flechas del teclado para navegar entre celdas.</li>
          <li>Presiona Enter/Espacio para abrir las opciones, Escape para cerrar.</li>
        </ol>
      </div>

      {activeClue && (
        <div className="glass-card px-4 py-2 w-full max-w-md text-center">
          <p className="text-sm font-medium text-primary">
            {activeClue.number}. {activeClue.clue}
          </p>
          <p className="text-xs text-muted">
            {activeClue.direction === "across" ? "Horizontal" : "Vertical"} — {activeClue.word.length} letras
          </p>
        </div>
      )}

      <div
        ref={gridRef}
        tabIndex={0}
        className="glass-card !p-2 w-full sm:w-fit overflow-hidden outline-none"
        style={{ margin: "0 auto" }}
      >
        <div
          className="grid gap-px select-none touch-none"
          style={{
            gridTemplateColumns: `repeat(${size}, ${cellPx}px)`,
            justifyContent: "center",
            backgroundColor: "var(--card-border)",
          }}
        >
          {Array.from({ length: size }, (_, r) =>
            Array.from({ length: size }, (_, c) => {
              const isBlock = data.blocks[r][c];
              const isLocked = lockedCells.has(`${r},${c}`);
              const isSelected = selectedCell?.[0] === r && selectedCell?.[1] === c;
              const letter = playerGrid[r][c] || "";
              const num = data.numbers[r][c];
              const isCorrect = isLocked || (letter && letter === data.grid[r][c]);
              const isIncorrect = letter && letter !== data.grid[r][c];

              let bg = "var(--card-bg)";
              if (isBlock) bg = "#111827";
              else if (isLocked) bg = "rgba(16, 185, 129, 0.25)";
              else if (isSelected) bg = "rgba(167, 139, 250, 0.4)";

              let textColor = "transparent";
              if (isLocked) textColor = "rgb(34, 197, 94)";
              else if (isCorrect) textColor = "var(--accent)";
              else if (isIncorrect) textColor = "var(--color-error)";
              else if (letter) textColor = "var(--text-primary)";

              return (
                <button
                  key={`${r},${c}`}
                  onClick={() => handleCellClick(r, c)}
                  style={{
                    width: cellPx,
                    height: cellPx,
                    backgroundColor: bg,
                    cursor: isBlock || isLocked ? "default" : "pointer",
                  }}
                  className="flex items-center justify-center relative"
                  disabled={isBlock || isLocked}
                  aria-label={isBlock ? "Celda bloqueada" : `Celda ${r + 1},${c + 1}${letter ? `, letra ${letter}` : ", vacía"}`}
                >
                  {!isBlock && (
                    <span
                      className="font-bold select-none"
                      style={{
                        fontSize: cellPx * 0.45,
                        color: textColor,
                      }}
                    >
                      {letter || "·"}
                    </span>
                  )}
                  {!isBlock && num ? (
                    <span
                      className="absolute select-none"
                      style={{
                        top: 1,
                        left: 2,
                        fontSize: Math.max(cellPx * 0.25, 8),
                        lineHeight: 1,
                        color: "var(--text-muted)",
                      }}
                    >
                      {num}
                    </span>
                  ) : null}
                </button>
              );
            }),
          )}
        </div>
      </div>

      {showOptions && selectedCell && options.length > 0 && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          onClick={() => setShowOptions(false)}
        >
          <div
            className="glass-card p-3 rounded-xl shadow-xl flex gap-2"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Opciones de letra"
          >
            {options.map((opt, idx) => (
              <button
                key={opt}
                onClick={() => handleOptionSelect(opt)}
                onMouseEnter={() => setFocusedOptionIndex(idx)}
                className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold transition-all ${
                  idx === focusedOptionIndex
                    ? "ring-2 ring-indigo-500 scale-105 bg-white/20"
                    : "bg-white/10"
                }`}
                style={{ color: "var(--text-primary)" }}
                aria-label={`Opción ${idx + 1}: ${opt}`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {data.clues.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-6 w-full max-w-lg">
          {acrossClues.length > 0 && (
            <div className="flex-1">
              <p className="mb-1 text-sm font-bold text-primary">Horizontales:</p>
              <ol className="list-inside list-decimal space-y-0.5 text-xs text-muted">
                {acrossClues.map((clue) => (
                  <li key={clue.number}>
                    <span className="font-medium text-primary">{clue.clue}</span>
                    <span className="text-xs text-muted"> ({clue.word.length})</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {downClues.length > 0 && (
            <div className="flex-1">
              <p className="mb-1 text-sm font-bold text-primary">Verticales:</p>
              <ol className="list-inside list-decimal space-y-0.5 text-xs text-muted">
                {downClues.map((clue) => (
                  <li key={clue.number}>
                    <span className="font-medium text-primary">{clue.clue}</span>
                    <span className="text-xs text-muted"> ({clue.word.length})</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}

      {isComplete && (
        <div className="glass-card p-4 text-center w-full max-w-md">
          <p className="text-lg font-bold" style={{ color: "var(--accent)" }}>
            ¡Crucigrama completado!
          </p>
        </div>
      )}
    </div>
  );
}

export default function Crossword({ data }: { data: CrosswordOutput }) {
  const size = data.width;
  const maxCell = getMaxCell(size);
  const { ref, cellPx } = useResponsiveCell(size, maxCell, 2);

  const acrossClues = useMemo(
    () => data.clues.filter((c) => c.direction === "across"),
    [data.clues],
  );
  const downClues = useMemo(
    () => data.clues.filter((c) => c.direction === "down"),
    [data.clues],
  );

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <div
        ref={ref}
        className="glass-card !p-2 w-full sm:w-fit overflow-hidden"
        style={{ margin: "0 auto" }}
      >
        <div
          className="grid gap-px"
          style={{
            gridTemplateColumns: `repeat(${size}, ${cellPx}px)`,
            justifyContent: "center",
            backgroundColor: "var(--card-border)",
          }}
        >
          {Array.from({ length: size }, (_, r) =>
            Array.from({ length: size }, (_, c) => {
              const isBlock = data.blocks[r][c];
              const letter = data.grid[r][c];
              const num = data.numbers[r][c];
              const isEmpty = !isBlock && !letter;

              return (
                <div
                  key={`${r},${c}`}
                  style={{
                    width: cellPx,
                    height: cellPx,
                    backgroundColor: isBlock ? "#111827" : "var(--card-bg)",
                  }}
                  className="flex items-center justify-center relative"
                >
                  {!isBlock && letter ? (
                    <span
                      className="font-bold select-none"
                      style={{
                        fontSize: cellPx * 0.45,
                        color: "var(--text-primary)",
                      }}
                    >
                      {letter}
                    </span>
                  ) : isEmpty ? (
                    <span
                      className="select-none"
                      style={{ fontSize: cellPx * 0.45, color: "var(--text-muted)" }}
                    >
                      {""}
                    </span>
                  ) : null}
                  {!isBlock && num ? (
                    <span
                      className="absolute select-none"
                      style={{
                        top: 1,
                        left: 2,
                        fontSize: Math.max(cellPx * 0.25, 8),
                        lineHeight: 1,
                        color: "var(--text-muted)",
                      }}
                    >
                      {num}
                    </span>
                  ) : null}
                </div>
              );
            }),
          )}
        </div>
      </div>

      {data.clues.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-6 w-full max-w-lg">
          {acrossClues.length > 0 && (
            <div className="flex-1">
              <p className="mb-1 text-sm font-bold text-primary">Horizontales:</p>
              <ol className="list-inside list-decimal space-y-0.5 text-xs text-muted">
                {acrossClues.map((clue) => (
                  <li key={clue.number}>
                    <span className="font-medium text-primary">{clue.clue}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {downClues.length > 0 && (
            <div className="flex-1">
              <p className="mb-1 text-sm font-bold text-primary">Verticales:</p>
              <ol className="list-inside list-decimal space-y-0.5 text-xs text-muted">
                {downClues.map((clue) => (
                  <li key={clue.number}>
                    <span className="font-medium text-primary">{clue.clue}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export { generateCrossword } from "./generate";
export type { CrosswordOutput } from "./types";
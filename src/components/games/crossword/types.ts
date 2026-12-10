export type CrosswordMode = "online" | "print";
export type GenerationMode = "random" | "themed" | "custom";
export type ThemeId = string;

export const CROSSWORD_THEMES = [
  { id: "general", label: "General" },
  { id: "naturaleza", label: "Naturaleza" },
  { id: "autos", label: "Autos" },
  { id: "valores", label: "Valores" },
  { id: "animales", label: "Animales" },
  { id: "colores", label: "Colores" },
  { id: "comida", label: "Comida" },
  { id: "deportes", label: "Deportes" },
  { id: "profesiones", label: "Profesiones" },
  { id: "musica", label: "Musica" },
  { id: "viajes", label: "Viajes" },
  { id: "casa", label: "Casa" },
  { id: "ropa", label: "Ropa" },
  { id: "espacio", label: "Espacio y Astronomia" },
  { id: "tecnologia", label: "Tecnologia e Informatica" },
  { id: "historia", label: "Historia y Mitologia" },
  { id: "geografia", label: "Geografia y Paises" },
  { id: "fantasia", label: "Fantasia y Cuentos" },
  { id: "escuela", label: "Escuela y Educacion" },
  { id: "cuerpo_humano", label: "Cuerpo Humano y Salud" },
  { id: "arte_cine", label: "Arte, Cine y Teatro" },
  { id: "musica_vivas", label: "Musica Viva" },
  { id: "programacion", label: "Programacion" },
  { id: "historia_mundial", label: "Historia Mundial" },
  { id: "animales_exoticos", label: "Animales Exoticos" },
  { id: "frutas_tropicales", label: "Frutas Tropicales" },
] as const;

export interface CrosswordConfig {
  size: number;
  difficulty: "easy" | "medium" | "hard" | "expert";
  wordCount: number;
  mode?: CrosswordMode;
  generationMode: GenerationMode;
  theme?: ThemeId;
  customWords?: string[];
  sheetCount?: number;
  showSolution?: boolean;
  showSolutionInPDF?: boolean;
}

export interface CrosswordPlacedWord {
  word: string;
  row: number;
  col: number;
  direction: "across" | "down";
}

export interface CrosswordClue {
  number: number;
  direction: "across" | "down";
  word: string;
  clue: string;
  row: number;
  col: number;
}

export interface CrosswordOutput {
  grid: string[][];
  blocks: boolean[][];
  width: number;
  height: number;
  placedWords: CrosswordPlacedWord[];
  numbers: (number | null)[][];
  clues: CrosswordClue[];
}

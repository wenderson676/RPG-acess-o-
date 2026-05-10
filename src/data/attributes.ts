export type AttrId = "vitality" | "intellect" | "balance" | "discipline" | "expression";

export interface AttrDef {
  id: AttrId;
  name: string;
  short: string;
  description: string;
  colorVar: string; // CSS var name without `--`
  icon: string; // emoji shorthand
}

export const ATTRS: Record<AttrId, AttrDef> = {
  vitality: {
    id: "vitality",
    name: "Vitalidade Física",
    short: "Vitalidade",
    description: "Corpo, energia, treino, sono, movimento.",
    colorVar: "attr-vitality",
    icon: "💪",
  },
  intellect: {
    id: "intellect",
    name: "Capacidade Intelectual",
    short: "Intelecto",
    description: "Estudo, leitura, raciocínio, aprendizado.",
    colorVar: "attr-intellect",
    icon: "🧠",
  },
  balance: {
    id: "balance",
    name: "Equilíbrio Emocional",
    short: "Equilíbrio",
    description: "Meditação, respiração, terapia, gratidão.",
    colorVar: "attr-balance",
    icon: "🧘",
  },
  discipline: {
    id: "discipline",
    name: "Disciplina Operacional",
    short: "Disciplina",
    description: "Rotina, organização, foco, hábitos.",
    colorVar: "attr-discipline",
    icon: "⚙️",
  },
  expression: {
    id: "expression",
    name: "Expressão Criativa",
    short: "Expressão",
    description: "Arte, escrita, criação, comunicação.",
    colorVar: "attr-expression",
    icon: "🎨",
  },
};

export const ATTR_LIST = Object.values(ATTRS);

export const DIFFICULTY_LABEL = ["Trivial", "Fácil", "Médio", "Difícil", "Muito Difícil"] as const;
export const DIFFICULTY_COLOR = ["#86efac", "#a7f3d0", "#fcd34d", "#fb923c", "#ef4444"];

export function calcXp(difficulty: number, attrs: AttrId[]) {
  const base = [5, 10, 20, 35, 60][Math.max(0, Math.min(4, difficulty - 1))];
  return base * Math.max(1, attrs.length);
}
export function calcGold(difficulty: number) {
  return [3, 6, 12, 22, 38][Math.max(0, Math.min(4, difficulty - 1))];
}
export function calcAttrGain(difficulty: number) {
  return [1, 2, 3, 5, 8][Math.max(0, Math.min(4, difficulty - 1))];
}

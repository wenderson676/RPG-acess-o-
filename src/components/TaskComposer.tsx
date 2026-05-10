import { useState } from "react";
import { Plus } from "lucide-react";
import { ATTR_LIST, DIFFICULTY_COLOR, DIFFICULTY_LABEL, calcGold, calcXp, type AttrId } from "@/data/attributes";
import { cn } from "@/lib/utils";
import { playClick } from "@/lib/audio";

interface Props {
  onAdd: (title: string, difficulty: number, attrs: AttrId[]) => void;
}

export function TaskComposer({ onAdd }: Props) {
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState(2);
  const [attrs, setAttrs] = useState<AttrId[]>(["discipline"]);

  const toggleAttr = (id: AttrId) => {
    playClick();
    setAttrs((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const submit = () => {
    if (!title.trim() || attrs.length === 0) return;
    onAdd(title.trim(), difficulty, attrs);
    setTitle("");
    setDifficulty(2);
    setAttrs(["discipline"]);
  };

  const xpPreview = calcXp(difficulty, attrs);
  const goldPreview = calcGold(difficulty);
  const diffColor = DIFFICULTY_COLOR[difficulty - 1];

  return (
    <div className="surface-card mb-4 space-y-3 rounded-2xl p-3">
      <div className="flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Nova missão…"
          className="flex-1 rounded-xl bg-muted/40 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40"
        />
        <button
          onClick={submit}
          disabled={!title.trim() || attrs.length === 0}
          className="rounded-xl bg-primary p-2.5 text-primary-foreground hover:brightness-110 disabled:opacity-40"
          aria-label="Adicionar missão"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div>
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Atributos que evoluem
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ATTR_LIST.map((a) => {
            const on = attrs.includes(a.id);
            return (
              <button
                key={a.id}
                onClick={() => toggleAttr(a.id)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-semibold transition",
                  on
                    ? "text-foreground"
                    : "border-border bg-card/40 text-muted-foreground hover:text-foreground"
                )}
                style={
                  on
                    ? {
                        borderColor: `var(--${a.colorVar})`,
                        background: `color-mix(in oklab, var(--${a.colorVar}) 18%, transparent)`,
                        boxShadow: `0 0 10px color-mix(in oklab, var(--${a.colorVar}) 35%, transparent)`,
                      }
                    : undefined
                }
              >
                <span aria-hidden className="mr-1">{a.icon}</span>
                {a.short}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Dificuldade</p>
          <span className="text-[11px] font-bold tabular-nums" style={{ color: diffColor }}>
            {DIFFICULTY_LABEL[difficulty - 1]}
          </span>
        </div>
        <input
          type="range" min={1} max={5} step={1}
          value={difficulty}
          onChange={(e) => setDifficulty(Number(e.target.value))}
          className="w-full accent-primary"
          style={{ accentColor: diffColor }}
        />
        <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
          <span>+{xpPreview} XP</span>
          <span>+{goldPreview} 🪙</span>
        </div>
      </div>
    </div>
  );
}

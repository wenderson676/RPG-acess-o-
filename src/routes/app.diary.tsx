import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Sparkles } from "lucide-react";
import { useGame } from "@/store/game-store";
import { ATTRS, type AttrId } from "@/data/attributes";
import { playJournalChime } from "@/lib/audio";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/diary")({
  head: () => ({
    meta: [
      { title: "Diário — Human Ascension" },
      { name: "description", content: "Anote sua jornada e ganhe XP por cultivar o hábito." },
    ],
  }),
  component: DiaryPage,
});

const QUOTES = [
  "Quem escreve a própria história não a esquece.",
  "Pequenos passos diários movem montanhas inteiras.",
  "O herói não nasce pronto. Ele se anota.",
  "A página em branco é o primeiro inimigo. Vença-o hoje.",
  "Disciplina é amor pelo seu eu futuro.",
  "Toda jornada épica começa com uma linha.",
  "Anote o que sentiu — você vai querer lembrar.",
];

function DiaryPage() {
  const { journal, addJournalEntry, journalDailyXp } = useGame();
  const [content, setContent] = useState("");
  const [attrs, setAttrs] = useState<AttrId[]>(["discipline", "expression"]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const quote = QUOTES[new Date().getDate() % QUOTES.length];

  const submit = () => {
    if (!content.trim()) return;
    const r = addJournalEntry(content.trim(), attrs);
    playJournalChime();
    setFeedback(r.capped ? "Cap diário atingido — entrada salva sem XP." : `+${r.gainedXp} XP por anotar!`);
    setContent("");
    setTimeout(() => setFeedback(null), 2400);
  };

  const toggleAttr = (id: AttrId) =>
    setAttrs((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="space-y-5 px-5 pt-8">
      <header className="flex items-center gap-3">
        <BookOpen className="h-5 w-5" style={{ color: "var(--amber)" }} />
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Diário do Herói</p>
          <h1 className="mt-0.5 font-display text-2xl font-bold">Sua jornada em palavras</h1>
        </div>
      </header>

      {/* The Amber Tome */}
      <div className="relative">
        <div
          className="rounded-3xl p-1.5"
          style={{ background: "linear-gradient(135deg, var(--amber) 0%, var(--amber-deep) 100%)", boxShadow: "0 20px 50px -20px var(--amber-deep), 0 0 40px color-mix(in oklab, var(--amber) 30%, transparent)" }}
        >
          <div
            className="grid gap-0 rounded-[1.4rem] p-4 md:grid-cols-2"
            style={{ background: "var(--paper)", color: "var(--paper-ink)", backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 23px, color-mix(in oklab, var(--paper-ink) 12%, transparent) 24px)" }}
          >
            {/* spine */}
            <div className="absolute left-1/2 top-4 hidden h-[calc(100%-2rem)] w-px -translate-x-1/2 md:block" style={{ background: "color-mix(in oklab, var(--amber-deep) 35%, transparent)" }} />
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--amber-deep)" }}>
                <Sparkles className="h-3.5 w-3.5" /> Inspiração de hoje
              </div>
              <p className="mt-2 font-display text-lg italic leading-snug">"{quote}"</p>

              <div className="mt-4">
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--amber-deep)" }}>
                  O que esta entrada alimenta
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {Object.values(ATTRS).map((a) => {
                    const on = attrs.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        onClick={() => toggleAttr(a.id)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                          on ? "text-white" : "text-[color:var(--paper-ink)]"
                        )}
                        style={
                          on
                            ? { background: `var(--${a.colorVar})`, borderColor: `var(--${a.colorVar})` }
                            : { borderColor: "color-mix(in oklab, var(--paper-ink) 25%, transparent)", background: "transparent" }
                        }
                      >
                        {a.icon} {a.short}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-3 md:mt-0">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Hoje eu..."
                rows={6}
                className="w-full resize-none rounded-xl border-0 bg-transparent px-2 py-1 font-display text-base leading-relaxed outline-none placeholder:opacity-50"
                style={{ color: "var(--paper-ink)" }}
              />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[11px]" style={{ color: "var(--amber-deep)" }}>
                  XP de diário hoje: {journalDailyXp}/50
                </span>
                <button
                  onClick={submit}
                  disabled={!content.trim() || attrs.length === 0}
                  className="rounded-full px-4 py-2 text-xs font-bold uppercase tracking-widest text-white disabled:opacity-40"
                  style={{ background: "linear-gradient(135deg, var(--amber-deep), var(--amber))", boxShadow: "0 6px 16px -6px var(--amber-deep)" }}
                >
                  Selar página
                </button>
              </div>
              {feedback && (
                <p className="mt-2 animate-fade-in text-[11px] font-semibold" style={{ color: "var(--amber-deep)" }}>
                  {feedback}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <section>
        <h2 className="mb-2 font-display text-base font-semibold">Páginas anteriores</h2>
        {journal.length === 0 ? (
          <p className="text-xs text-muted-foreground">Sua primeira entrada vai aparecer aqui.</p>
        ) : (
          <ul className="space-y-2">
            {journal.map((j) => (
              <li key={j.id} className="surface-card rounded-2xl p-3">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-muted-foreground">
                  <span>{new Date(j.createdAt).toLocaleDateString()}</span>
                  <span className="text-primary">+{j.xpAwarded} XP</span>
                </div>
                <p className="mt-1 whitespace-pre-wrap text-sm">{j.content}</p>
                <div className="mt-1 flex gap-1">
                  {j.attrs.map((a) => (
                    <span key={a} className="text-xs">{ATTRS[a].icon}</span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

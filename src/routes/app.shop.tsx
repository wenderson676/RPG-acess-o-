import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Coins } from "lucide-react";
import { useGame } from "@/store/game-store";
import { ITEMS } from "@/data/items";
import { CLASSES } from "@/data/classes";
import { ItemCard } from "@/components/ItemCard";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/shop")({
  head: () => ({
    meta: [
      { title: "Loja — Human Ascension" },
      { name: "description", content: "Equipamentos, relíquias, auras e cosméticos para sua classe." },
    ],
  }),
  component: ShopPage,
});

type Filter = "all" | "mine" | "universal";

function ShopPage() {
  const { classId, gold, ownedItems, buyItem } = useGame();
  const [filter, setFilter] = useState<Filter>("all");

  const items = useMemo(() => {
    if (filter === "mine") return ITEMS.filter((i) => i.classId === classId);
    if (filter === "universal") return ITEMS.filter((i) => i.classId === "any");
    return ITEMS;
  }, [filter, classId]);

  return (
    <div className="px-5 pt-8">
      <header className="flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Loja</p>
          <h1 className="mt-0.5 font-display text-2xl font-bold">Evolua sua aparência</h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 text-sm font-semibold text-gradient-gold backdrop-blur">
          <Coins className="h-3.5 w-3.5 text-[var(--gold)]" />
          <span className="tabular-nums">{gold}</span>
        </div>
      </header>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        <FilterPill active={filter === "all"} onClick={() => setFilter("all")}>
          Tudo
        </FilterPill>
        <FilterPill active={filter === "mine"} onClick={() => setFilter("mine")}>
          {classId ? CLASSES[classId].name : "Minha classe"}
        </FilterPill>
        <FilterPill active={filter === "universal"} onClick={() => setFilter("universal")}>
          Universais
        </FilterPill>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3">
        {items.map((it) => {
          const owned = ownedItems.includes(it.id);
          const cant = !owned && gold < it.price;
          return (
            <ItemCard
              key={it.id}
              item={it}
              owned={owned}
              disabled={owned || cant}
              actionLabel={owned ? "Adquirido" : cant ? "Insuficiente" : "Comprar"}
              onAction={() => buyItem(it.id, it.price)}
            />
          );
        })}
      </div>
    </div>
  );
}

function FilterPill({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition",
        active
          ? "bg-primary text-primary-foreground glow-primary"
          : "border border-border bg-card/60 text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

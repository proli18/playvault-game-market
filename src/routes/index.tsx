import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Flame, Percent, Trophy } from "lucide-react";
import { useStore } from "@/lib/store";
import { GAMES, getGame } from "@/lib/games";
import { GameCard } from "@/components/GameCard";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { tv } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => pageHead("Inicio", "Promociones, ranking y los juegos más vendidos para PC, consolas y móvil."),
  component: Index,
});

type Tab = "promo" | "ranking" | "best";

function Index() {
  const { t, state, priceOf } = useStore();
  const [tab, setTab] = useState<Tab>("promo");
  const promo = state.promo;
  const promoGame = getGame(promo.gameId) ?? GAMES[0]!;

  // Contabiliza únicamente las compras y alquileres reales registrados en las transacciones de usuarios
  const userSalesOf = (gameId: string) =>
    state.transactions
      .flatMap((tx) => tx.items)
      .filter((item) => item.gameId === gameId)
      .reduce((acc, item) => acc + item.qty, 0);

  const list =
    tab === "promo"
      ? GAMES.filter((g) => priceOf(g.id, "buy") < g.price).concat(GAMES.filter((g) => priceOf(g.id, "buy") >= g.price))
      : tab === "ranking"
        ? [...GAMES].sort((a, b) => b.rating - a.rating)
        : [...GAMES].sort((a, b) => userSalesOf(b.id) - userSalesOf(a.id));

  const tabs: { id: Tab; label: string; icon: typeof Flame }[] = [
    { id: "promo", label: t("promotions"), icon: Percent },
    { id: "ranking", label: t("ranking"), icon: Trophy },
    { id: "best", label: t("bestSellers"), icon: Flame },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-3 gap-3">
        {tabs.map((x) => (
          <button key={x.id} onClick={() => setTab(x.id)}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 font-display text-sm font-bold transition ${tab === x.id ? "border-transparent bg-gradient-brand text-primary-foreground shadow-glow" : "border-border bg-card hover:border-primary"}`}>
            <x.icon className="h-4 w-4" /> {x.label}
          </button>
        ))}
      </div>

      {promo.active && (
        <section className="relative overflow-hidden rounded-2xl border border-border">
          <img src={promoGame.screenshots[0] ?? promoGame.cover} alt={promoGame.title} fetchPriority="high" className="h-72 w-full object-cover md:h-96" />
          <div className="absolute inset-0 bg-linear-to-r from-background via-background/70 to-transparent" />
          <div className="absolute inset-0 flex max-w-xl flex-col justify-center gap-4 p-8">
            <span className="w-fit rounded-full bg-success px-3 py-1 text-xs font-bold text-accent-foreground">
              -{promo.discount}% {promo.genre === "all" ? "" : tv(state.lang, promo.genre)}
            </span>
            <h1 className="font-display text-3xl font-black md:text-5xl">{promo.title}</h1>
            <p className="text-muted-foreground">{promo.subtitle}</p>
            <div className="flex gap-3">
              <Button asChild size="lg"><Link to="/game/$id" params={{ id: promoGame.id }}>{t("viewOffer")}</Link></Button>
              <Button asChild size="lg" variant="secondary"><Link to="/catalog">{t("explore")}</Link></Button>
            </div>
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-4 font-display text-xl font-bold">{tabs.find((x) => x.id === tab)?.label} · {t("popular")}</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {list.map((g, i) => <GameCard key={g.id} game={g} {...(tab !== "promo" ? { rank: i + 1 } : {})} />)}
        </div>
      </section>
    </div>
  );
}
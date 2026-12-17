import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Flame, Percent, Trophy } from "lucide-react";
import { GAMES, getGame } from "@/lib/games";
import { useStore } from "@/lib/store";
import { tv } from "@/lib/i18n";
import { GameCard } from "@/components/GameCard";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/")({
  head: () => pageHead("Inicio", "Compra y alquila videojuegos al mejor precio en i-GAMERS."),
  component: Home,
});

function Home() {
  const { state, t } = useStore();
  const [tab, setTab] = useState<"promos" | "ranking" | "best">("promos");
  const isEn = state.lang === "en";

  const promo = state.promo;
  const promoGame = promo.targetType === "game" ? getGame(promo.gameId) : undefined;
  const heroImage =
    promoGame?.screenshots?.[0] ?? promoGame?.cover ?? GAMES[0]!.cover;

  const targetName =
    promo.targetType === "game"
      ? promoGame?.title ?? promo.gameId
      : tv(state.lang, promo.genre);

  const bannerTitle = isEn
    ? promo.gameId === "gta-vi"
      ? `Launch Offer: -${promo.discount}% off ${targetName}`
      : `Featured Offer: -${promo.discount}% off ${targetName}`
    : promo.title;

  const bannerSubtitle = isEn
    ? promo.gameId === "gta-vi"
      ? `Get ${targetName} with an exclusive launch discount on i-GAMERS.`
      : `Save ${promo.discount}% on ${targetName} for a limited time on i-GAMERS.`
    : promo.subtitle;

  const visibleGames =
    tab === "ranking"
      ? [...GAMES].sort((a, b) => b.rating - a.rating)
      : tab === "best"
        ? [...GAMES].sort((a, b) => b.year - a.year)
        : GAMES;

  return (
    <div className="space-y-8">
      {/* Pestañas superiores */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setTab("promos")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
            tab === "promos"
              ? "border-transparent bg-gradient-brand text-primary-foreground shadow-lg"
              : "border-border bg-card text-foreground hover:border-primary/50"
          }`}
        >
          <Percent className="h-4 w-4" />
          {isEn ? "Promotions" : "Promociones"}
        </button>
        <button
          type="button"
          onClick={() => setTab("ranking")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
            tab === "ranking"
              ? "border-transparent bg-gradient-brand text-primary-foreground shadow-lg"
              : "border-border bg-card text-foreground hover:border-primary/50"
          }`}
        >
          <Trophy className="h-4 w-4" />
          {isEn ? "Ranking" : "Ranking"}
        </button>
        <button
          type="button"
          onClick={() => setTab("best")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
            tab === "best"
              ? "border-transparent bg-gradient-brand text-primary-foreground shadow-lg"
              : "border-border bg-card text-foreground hover:border-primary/50"
          }`}
        >
          <Flame className="h-4 w-4" />
          {isEn ? "Best Sellers" : "Más Vendidos"}
        </button>
      </div>

      {/* Banner principal dinámico con traducción automática */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card">
        <img
          src={heroImage}
          alt={bannerTitle}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative z-10 max-w-2xl space-y-4 bg-gradient-to-r from-background/90 via-background/70 to-transparent p-8 sm:p-12">
          <span className="inline-block rounded-full bg-success px-3 py-1 text-xs font-bold text-success-foreground">
            -{promo.discount}%
          </span>
          <h1 className="font-display text-3xl font-black tracking-tight sm:text-5xl">
            {bannerTitle}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            {bannerSubtitle}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            {promo.targetType === "game" && promoGame ? (
              <Button asChild size="lg" className="bg-gradient-brand font-bold">
                <Link to="/game/$id" params={{ id: promoGame.id }}>
                  {isEn ? "View offer" : "Ver oferta"}
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg" className="bg-gradient-brand font-bold">
                <Link to="/catalog">
                  {isEn ? "View offer" : "Ver oferta"}
                </Link>
              </Button>
            )}
            <Button asChild size="lg" variant="secondary" className="font-bold">
              <Link to="/catalog">{t("explore")}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Sección de juegos */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">
          {tab === "promos"
            ? isEn
              ? "Promotions · Popular Games"
              : "Promociones · Juegos populares"
            : tab === "ranking"
              ? isEn
                ? "Ranking · Top Rated"
                : "Ranking · Mejor valorados"
              : isEn
                ? "Best Sellers · Latest Releases"
                : "Más Vendidos · Últimos lanzamientos"}
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {visibleGames.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      </section>
    </div>
  );
}
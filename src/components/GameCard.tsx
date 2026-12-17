import { Link } from "@tanstack/react-router";
import { Heart, Star } from "lucide-react";
import type { Game } from "@/lib/games";
import { useStore } from "@/lib/store";
import { formatEUR } from "@/lib/pricing";
import { tv } from "@/lib/i18n";

export function GameCard({ game }: { game: Game }) {
  const { state, priceOf, toggleWish } = useStore();
  const buy = priceOf(game.id, "buy");
  const isFree = buy <= 0 || game.categories.includes("Free-to-play");
  const discountPct = !isFree && game.price > 0 ? Math.round((1 - buy / game.price) * 100) : 0;
  const wished = state.wishlist.includes(game.id);

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-0.5 hover:border-primary/50">
      <Link to="/game/$id" params={{ id: game.id }} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <img
            src={game.cover}
            alt={game.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          {discountPct > 0 && (
            <span className="absolute bottom-2 left-2 rounded-full bg-success px-2.5 py-0.5 text-xs font-bold text-success-foreground shadow">
              -{discountPct}%
            </span>
          )}
        </div>

        <div className="space-y-1.5 p-3">
          <h3 className="truncate font-display text-base font-bold">{game.title}</h3>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate">
              {tv(state.lang, game.genre)} · {game.platforms.map((p) => tv(state.lang, p)).join(", ")}
            </span>
            <span className="flex shrink-0 items-center gap-1 font-semibold text-foreground">
              <Star className="h-3.5 w-3.5 fill-warning text-warning" /> {game.rating.toFixed(1)}
            </span>
          </div>
          <div className="flex items-baseline gap-2 pt-1">
            <span className="font-display text-lg font-black text-accent">
              {isFree ? formatEUR(0, state.lang) : formatEUR(buy, state.lang)}
            </span>
            {discountPct > 0 && (
              <span className="text-xs text-muted-foreground line-through">
                {formatEUR(game.price, state.lang)}
              </span>
            )}
          </div>
        </div>
      </Link>

      <button
        type="button"
        aria-label={wished ? "Quitar de la lista de deseos" : "Añadir a la lista de deseos"}
        onClick={(e) => {
          e.preventDefault();
          toggleWish(game.id);
        }}
        className="absolute right-2.5 top-2.5 rounded-full bg-background/75 p-2 text-foreground backdrop-blur-sm transition hover:bg-background"
      >
        <Heart className={`h-4 w-4 ${wished ? "fill-primary text-primary" : ""}`} />
      </button>
    </div>
  );
}
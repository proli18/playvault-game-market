import { Link } from "@tanstack/react-router";
import { Heart, Star } from "lucide-react";
import type { Game } from "@/lib/games";
import { useStore } from "@/lib/store";
import { formatEUR } from "@/lib/pricing";
import { tv } from "@/lib/i18n";

export function GameCard({ game, rank }: { game: Game; rank?: number }) {
  const { priceOf, state, toggleWish } = useStore();
  const final = priceOf(game.id, "buy");
  const discounted = final < game.price;
  const wished = state.wishlist.includes(game.id);
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-glow">
      <Link to="/game/$id" params={{ id: game.id }} className="block">
        <div className="relative aspect-[3/4] overflow-hidden">
          <img src={game.cover} alt={game.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          {rank !== undefined && <span className="absolute left-2 top-2 rounded-md bg-gradient-brand px-2 py-0.5 font-display text-sm font-bold text-primary-foreground">#{rank}</span>}
          {discounted && <span className="absolute bottom-2 left-2 rounded-md bg-success px-2 py-0.5 text-xs font-bold text-accent-foreground">-{state.promo.discount}%</span>}
        </div>
        <div className="space-y-1 p-3">
          <h3 className="truncate font-semibold">{game.title}</h3>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{tv(state.lang, game.genre)} · {game.platforms.slice(0, 3).join(", ")}</span>
            <span className="flex items-center gap-0.5"><Star className="h-3 w-3 fill-warning text-warning" />{game.rating}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-accent">{formatEUR(final, state.lang)}</span>
            {discounted && <span className="text-xs text-muted-foreground line-through">{formatEUR(game.price, state.lang)}</span>}
          </div>
        </div>
      </Link>
      <button aria-label="Lista de deseos" onClick={() => toggleWish(game.id)} className="absolute right-2 top-2 rounded-full bg-background/70 p-2 backdrop-blur-sm">
        <Heart className={wished ? "h-4 w-4 fill-primary text-primary" : "h-4 w-4"} />
      </button>
    </div>
  );
}

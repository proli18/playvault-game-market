import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { getGame } from "@/lib/games";
import { formatEUR } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/wishlist")({
  head: () => pageHead("Lista de Deseos", "Los juegos que quieres conseguir."),
  component: Wishlist,
});

function Wishlist() {
  const { t, state, toggleWish, addToCart, priceOf } = useStore();
  if (!state.wishlist.length) return <div className="py-20 text-center"><p>{t("wishlist")}: 0</p><Button asChild className="mt-4"><Link to="/catalog">{t("explore")}</Link></Button></div>;
  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl font-bold">{t("wishlist")}</h1>
      {state.wishlist.map((id) => {
        const g = getGame(id);
        if (!g) return null;
        return (
          <div key={id} className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-border bg-card p-3">
            <img src={g.cover} alt="" className="h-18 w-14 rounded object-cover" />
            <div className="min-w-0"><Link to="/game/$id" params={{ id }} className="truncate font-semibold hover:text-primary">{g.title}</Link><p className="text-sm text-accent">{formatEUR(priceOf(id, "buy"), state.lang)}</p></div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => { addToCart(id, "buy"); toggleWish(id); toast.success(`${g.title} → ${t("cart")}`); }}>{t("moveToCart")}</Button>
              <Button size="sm" variant="ghost" onClick={() => toggleWish(id)}>{t("remove")}</Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

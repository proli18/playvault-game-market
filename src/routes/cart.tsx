import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { getGame } from "@/lib/games";
import { formatEUR } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/cart")({
  head: () => pageHead("Carrito", "Revisa tus compras y alquileres."),
  component: Cart,
});

function Cart() {
  const { t, state, priceOf, setQty, removeFromCart, cartTotal, user, openAuth } = useStore();
  const navigate = useNavigate();
  const proceed = () => (user ? navigate({ to: "/checkout" }) : openAuth(() => navigate({ to: "/checkout" })));
  if (state.cart.length === 0)
    return <div className="py-20 text-center"><p className="text-lg">{t("emptyCart")}</p><Button asChild className="mt-4"><Link to="/catalog">{t("explore")}</Link></Button></div>;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-3">
        <h1 className="font-display text-2xl font-bold">{t("cart")}</h1>
        {state.cart.map((c) => {
          const g = getGame(c.gameId);
          if (!g) return null;
          const unit = priceOf(c.gameId, c.type);
          return (
            <div key={c.gameId + c.type} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-border bg-card p-3">
              <img src={g.cover} alt="" className="h-20 w-16 rounded-md object-cover" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{g.title}</p>
                <span className={`mt-1 inline-block rounded px-2 py-0.5 text-xs font-semibold ${c.type === "buy" ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent"}`}>{c.type === "buy" ? t("purchase") : t("rental")}</span>
                <p className="mt-1 text-sm text-muted-foreground">{formatEUR(unit, state.lang)}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-1">
                  <Button size="icon" variant="secondary" aria-label="Menos" onClick={() => setQty(c.gameId, c.type, c.qty - 1)}><Minus className="h-3 w-3" /></Button>
                  <span className="w-6 text-center">{c.qty}</span>
                  <Button size="icon" variant="secondary" aria-label="Más" onClick={() => setQty(c.gameId, c.type, c.qty + 1)}><Plus className="h-3 w-3" /></Button>
                </div>
                <button className="flex items-center gap-1 text-xs text-destructive" onClick={() => removeFromCart(c.gameId, c.type)}><Trash2 className="h-3 w-3" />{t("remove")}</button>
              </div>
            </div>
          );
        })}
      </div>
      <aside className="h-fit space-y-4 rounded-2xl border border-border bg-card p-6">
        <div className="flex justify-between text-lg font-bold"><span>{t("total")}</span><span className="text-accent">{formatEUR(cartTotal, state.lang)}</span></div>
        {cartTotal > 0 && <p className="text-xs text-muted-foreground">{t("vatIncl")}</p>}
        <Button size="lg" className="w-full bg-gradient-brand font-bold" onClick={proceed}>{t("checkout")}</Button>
      </aside>
    </div>
  );
}

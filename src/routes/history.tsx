import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { formatEUR } from "@/lib/pricing";
import { RequireUser } from "@/components/AppShell";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/history")({
  head: () => pageHead("Historial", "Tus recibos y transacciones."),
  component: () => <RequireUser><History /></RequireUser>,
});

function History() {
  const { t, state, user } = useStore();
  const txs = state.transactions
    .filter((x) => x.userId === user?.id)
    .sort((a, b) => b.date - a.date);

  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl font-bold">{t("history")}</h1>
      {!txs.length && <p className="text-muted-foreground">Sin transacciones todavía.</p>}
      {txs.map((tx) => (
        <div key={tx.id} className="rounded-xl border border-border bg-card p-4">
          <div className="flex justify-between text-sm">
            <span className="font-semibold">Recibo {tx.id}</span>
            <span className="text-muted-foreground">{new Date(tx.date).toLocaleString(state.lang === "es" ? "es-ES" : "en-GB")}</span>
          </div>
          <ul className="mt-2 space-y-1 text-sm">
            {tx.items.map((i) => (
              <li key={i.gameId + i.type} className="flex justify-between">
                <span>{i.title} ×{i.qty} · {i.type === "buy" ? t("purchase") : t("rental")}</span>
                <span>{formatEUR(i.unit * i.qty, state.lang)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex justify-between border-t border-border pt-2 text-sm font-bold">
            <span>
              {t("total")} {tx.total > 0 ? `(${t("vatIncl")}) · •••• ${tx.card}` : "· Pedido gratuito"}
            </span>
            <span>{formatEUR(tx.total, state.lang)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { CheckCircle2, Cloud, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { getGame } from "@/lib/games";
import { formatEUR } from "@/lib/pricing";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { RequireUser } from "@/components/AppShell";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/downloads")({
  validateSearch: (s: Record<string, unknown>): { receipt?: string } => (typeof s["receipt"] === "string" ? { receipt: s["receipt"] } : {}),
  head: () => pageHead("Descargas", "Gestiona las descargas de tus juegos."),
  component: () => <RequireUser><Downloads /></RequireUser>,
});

function Downloads() {
  const { t, state, tickDownloads, uninstallGame } = useStore();
  const { receipt } = Route.useSearch();
  const tx = receipt ? state.transactions.find((x) => x.id === receipt) : undefined;
  const hasRentalsInTx = tx?.items.some((i) => i.type === "rent");
  const pending = state.downloads.some((d) => d.progress < 100);

  useEffect(() => {
    if (!pending) return;
    const iv = setInterval(tickDownloads, 300);
    return () => clearInterval(iv);
  }, [pending, tickDownloads]);

  return (
    <div className="space-y-6">
      {tx && (
        <div className="rounded-2xl border border-success/50 bg-success/10 p-6">
          <h1 className="flex items-center gap-2 font-display text-xl font-bold">
            <CheckCircle2 className="h-6 w-6 text-success" /> ¡Pago confirmado!
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Recibo {tx.id} · {formatEUR(tx.total, state.lang)} {tx.total > 0 ? `· tarjeta •••• ${tx.card}` : "· Pedido gratuito"}. Tus juegos ya están disponibles en {t("library")}.
          </p>
          {hasRentalsInTx && (
            <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-accent">
              <Cloud className="h-4 w-4" /> Los juegos alquilados no requieren descarga: se juegan directamente en la nube desde {t("library")}.
            </p>
          )}
        </div>
      )}
      <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><Download className="h-6 w-6 text-primary" /> {t("downloads")}</h2>
      {state.downloads.length === 0 && <p className="text-muted-foreground">No hay descargas locales activas. <Link to="/library" className="text-primary underline">{t("library")}</Link></p>}
      <div className="space-y-3">
        {[...state.downloads].reverse().map((d) => {
          const g = getGame(d.gameId);
          if (!g) return null;
          const done = d.progress >= 100;
          return (
            <div key={d.gameId} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-border bg-card p-3">
              <img src={g.cover} alt="" className="h-16 w-12 rounded object-cover" />
              <div className="min-w-0 space-y-2">
                <p className="truncate font-semibold">{g.title}</p>
                <Progress value={d.progress} aria-label={`Progreso ${g.title}`} />
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-right text-sm ${done ? "text-success" : "text-muted-foreground"}`}>{done ? "Instalado ✓" : `${Math.floor(d.progress)}%`}</span>
                {done && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      uninstallGame(g.id);
                      toast.info(`${g.title} desinstalado`);
                    }}
                  >
                    <Trash2 className="mr-1 h-3.5 w-3.5" /> Desinstalar
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {tx && <Button asChild variant="secondary"><Link to="/library">{t("library")}</Link></Button>}
    </div>
  );
}
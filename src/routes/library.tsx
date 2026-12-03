import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Gamepad2, Play, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { getGame, type Game } from "@/lib/games";
import { rentalRemaining } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { RequireUser } from "@/components/AppShell";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/library")({
  head: () => pageHead("Mi Biblioteca", "Tus juegos comprados y alquilados."),
  component: () => <RequireUser><Library /></RequireUser>,
});

function Library() {
  const { t, state, user, startDownload, uninstallGame, addToCart } = useStore();
  const [now, setNow] = useState(() => Date.now());
  const [runningGame, setRunningGame] = useState<Game | null>(null);

  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(iv);
  }, []);

  const entries = state.library.filter((l) => l.userId === user?.id);

  const launchGame = (game: Game) => {
    if (game.id === "rocket-league") {
      toast.success(`Iniciando ${game.title}...`, {
        description: "Abriendo Rocket League en Epic Games Launcher.",
      });
      // Lanza Rocket League directamente en Epic Games
      const link = document.createElement("a");
      link.href = "com.epicgames.launcher://apps/Sugar?action=launch&silent=true";
      link.click();
    } else {
      // Simula la ejecución del juego dentro de i-GAMERS para el resto de títulos
      setRunningGame(game);
    }
  };

  if (!entries.length) {
    return (
      <div className="py-20 text-center">
        <p>{t("emptyLib")}</p>
        <Button asChild className="mt-4">
          <Link to="/catalog">{t("explore")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 font-display text-2xl font-bold">{t("library")}</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {entries.map((l) => {
          const g = getGame(l.gameId);
          if (!g) return null;
          const r = l.expiresAt ? rentalRemaining(l.expiresAt, now) : null;
          const dl = state.downloads.find((d) => d.gameId === g.id);
          const isInstalled = dl && dl.progress >= 100;
          const isDownloading = dl && dl.progress < 100;

          return (
            <div key={l.gameId} className="overflow-hidden rounded-xl border border-border bg-card">
              <Link to="/game/$id" params={{ id: g.id }}>
                <img
                  src={g.cover}
                  alt={g.title}
                  loading="lazy"
                  className={`aspect-[3/4] w-full object-cover ${r?.expired ? "opacity-40 grayscale" : ""}`}
                />
              </Link>
              <div className="space-y-2 p-3">
                <p className="truncate font-semibold">{g.title}</p>
                <span
                  className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                    !r
                      ? "bg-success/20 text-success"
                      : r.expired
                        ? "bg-destructive/20 text-destructive"
                        : "bg-accent/20 text-accent"
                  }`}
                >
                  {!r ? t("owned") : r.expired ? t("expired") : `Alquiler: ${r.days} días ${r.hours}h ${t("remaining")}`}
                </span>

                {r?.expired ? (
                  <Button size="sm" variant="secondary" className="w-full" onClick={() => addToCart(g.id, "rent")}>
                    {t("rent")}
                  </Button>
                ) : isInstalled ? (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 bg-success text-success-foreground hover:bg-success/90"
                      onClick={() => launchGame(g)}
                    >
                      <Play className="mr-1 h-4 w-4" /> Jugar
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      aria-label="Desinstalar"
                      onClick={() => {
                        uninstallGame(g.id);
                        toast.info(`${g.title} desinstalado`);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ) : isDownloading ? (
                  <Button size="sm" variant="secondary" className="w-full" asChild>
                    <Link to="/downloads">Descargando ({Math.floor(dl.progress)}%)...</Link>
                  </Button>
                ) : (
                  <Button size="sm" className="w-full" asChild>
                    <Link to="/downloads" onClick={() => startDownload(g.id)}>
                      {t("downloadNow")}
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal de simulación de ejecución para cualquier juego distinto a Rocket League */}
      {runningGame && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            <div className="relative h-48">
              <img src={runningGame.screenshots[0] ?? runningGame.cover} alt={runningGame.title} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
              <button
                onClick={() => setRunningGame(null)}
                aria-label="Cerrar juego"
                className="absolute right-3 top-3 rounded-full bg-background/80 p-1.5 text-foreground hover:bg-background"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/20 text-success">
                <Gamepad2 className="h-6 w-6 animate-pulse" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold">{runningGame.title} en ejecución</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Sesión iniciada correctamente con tu licencia de i-GAMERS ({runningGame.developer}).
                </p>
              </div>
              <Button variant="destructive" className="w-full" onClick={() => setRunningGame(null)}>
                Cerrar juego
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
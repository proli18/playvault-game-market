import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CalendarClock, Cloud, Gamepad2, Lock, Play, RotateCcw, Trash2, X } from "lucide-react";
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
  const { t, state, user, startDownload, uninstallGame, addToCart, advanceDays, resetSimulatedTime } = useStore();
  const [tick, setTick] = useState(0);
  const [runningGame, setRunningGame] = useState<{ game: Game; isCloud: boolean } | null>(null);

  useEffect(() => {
    const iv = setInterval(() => setTick((x) => x + 1), 60_000);
    return () => clearInterval(iv);
  }, []);

  // Hora actual sumando el desplazamiento del simulador de días
  const now = Date.now() + (state.simOffsetMs ?? 0) + tick * 0;
  const simDays = Math.round((state.simOffsetMs ?? 0) / 86_400_000);

  const entries = state.library.filter((l) => l.userId === user?.id);

  const launchGame = (game: Game, isCloud: boolean) => {
    if (!isCloud && game.id === "rocket-league") {
      toast.success(`Iniciando ${game.title}...`, {
        description: "Abriendo Rocket League en Epic Games Launcher.",
      });
      const link = document.createElement("a");
      link.href = "com.epicgames.launcher://apps/Sugar?action=launch&silent=true";
      link.click();
    } else {
      setRunningGame({ game, isCloud });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold">{t("library")}</h1>
          <p className="text-xs text-muted-foreground">
            Fecha simulada del sistema: <span className="font-semibold text-foreground">{new Date(now).toLocaleDateString("es-ES")}</span>
            {simDays > 0 && <span className="ml-2 rounded bg-accent/20 px-1.5 py-0.5 text-accent">+{simDays} {simDays === 1 ? "día" : "días"}</span>}
          </p>
        </div>

        {/* Simulador de paso de días para probar caducidad de alquileres */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
            <CalendarClock className="h-4 w-4 text-primary" /> Simular tiempo:
          </span>
          <Button size="sm" variant="outline" onClick={() => { advanceDays(1); toast.info("Simulación: +1 día"); }}>
            +1 día
          </Button>
          <Button size="sm" variant="outline" onClick={() => { advanceDays(3); toast.info("Simulación: +3 días"); }}>
            +3 días
          </Button>
          <Button size="sm" variant="outline" onClick={() => { advanceDays(7); toast.info("Simulación: +7 días"); }}>
            +7 días
          </Button>
          {simDays > 0 && (
            <Button size="sm" variant="ghost" onClick={() => { resetSimulatedTime(); toast.info("Fecha restablecida al día actual"); }}>
              <RotateCcw className="mr-1 h-3.5 w-3.5" /> Hoy
            </Button>
          )}
        </div>
      </div>

      {!entries.length ? (
        <div className="py-20 text-center">
          <p>{t("emptyLib")}</p>
          <Button asChild className="mt-4">
            <Link to="/catalog">{t("explore")}</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {entries.map((l) => {
            const g = getGame(l.gameId);
            if (!g) return null;
            const isRental = l.type === "rent";
            const r = isRental && l.expiresAt ? rentalRemaining(l.expiresAt, now) : null;
            const dl = state.downloads.find((d) => d.gameId === g.id);
            const isInstalled = !isRental && dl && dl.progress >= 100;
            const isDownloading = !isRental && dl && dl.progress < 100;

            return (
              <div
                key={l.gameId}
                className={`overflow-hidden rounded-xl border bg-card transition ${
                  r?.expired ? "border-destructive/50 opacity-75" : "border-border"
                }`}
              >
                <div className="relative">
                  <Link to="/game/$id" params={{ id: g.id }}>
                    <img
                      src={g.cover}
                      alt={g.title}
                      loading="lazy"
                      className={`aspect-[3/4] w-full object-cover ${r?.expired ? "opacity-35 grayscale" : ""}`}
                    />
                  </Link>
                  {isRental && !r?.expired && (
                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-accent/90 px-2 py-0.5 text-xs font-bold text-accent-foreground backdrop-blur-sm">
                      <Cloud className="h-3 w-3" /> Cloud Gaming
                    </span>
                  )}
                  {r?.expired && (
                    <span className="absolute inset-0 grid place-items-center bg-background/60 p-3 text-center">
                      <span className="flex flex-col items-center gap-1 rounded-lg bg-destructive px-3 py-1.5 text-xs font-bold text-destructive-foreground">
                        <Lock className="h-4 w-4" /> Alquiler caducado
                      </span>
                    </span>
                  )}
                </div>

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
                    {!r
                      ? t("owned")
                      : r.expired
                        ? "Desactivado · Expirado"
                        : `Alquiler: ${r.days} días ${r.hours}h ${t("remaining")}`}
                  </span>

                  {/* Alquileres: solo se juegan en la nube (nunca descarga local) */}
                  {isRental ? (
                    r?.expired ? (
                      <div className="space-y-1.5">
                        <Button size="sm" variant="secondary" disabled className="w-full">
                          <Lock className="mr-1 h-3.5 w-3.5" /> Juego desactivado
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full border-accent text-accent"
                          onClick={() => {
                            addToCart(g.id, "rent");
                            toast.success(`${g.title} añadido al carrito (+7 días)`);
                          }}
                        >
                          Renovar alquiler (+7 días)
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <Button
                          size="sm"
                          className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                          onClick={() => launchGame(g, true)}
                        >
                          <Cloud className="mr-1.5 h-4 w-4" /> Jugar en la nube
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-full text-xs text-muted-foreground hover:text-accent"
                          onClick={() => {
                            addToCart(g.id, "rent");
                            toast.success(`+7 días de alquiler de ${g.title} añadidos al carrito`);
                          }}
                        >
                          + Ampliar 7 días
                        </Button>
                      </div>
                    )
                  ) : isInstalled ? (
                    /* Juegos comprados e instalados localmente */
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-success text-success-foreground hover:bg-success/90"
                        onClick={() => launchGame(g, false)}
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
      )}

      {/* Modal de ejecución en la nube (alquileres) o simulada (comprados) */}
      {runningGame && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            <div className="relative h-48">
              <img src={runningGame.game.screenshots[0] ?? runningGame.game.cover} alt={runningGame.game.title} className="h-full w-full object-cover" />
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
              <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${runningGame.isCloud ? "bg-accent/20 text-accent" : "bg-success/20 text-success"}`}>
                {runningGame.isCloud ? <Cloud className="h-6 w-6 animate-pulse" /> : <Gamepad2 className="h-6 w-6 animate-pulse" />}
              </div>
              <div>
                <h2 className="font-display text-xl font-bold">
                  {runningGame.game.title} {runningGame.isCloud ? "(Streaming en la nube)" : "en ejecución"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {runningGame.isCloud
                    ? "Ejecutándose en los servidores Cloud de i-GAMERS sin instalación local en tu equipo."
                    : `Sesión iniciada correctamente con tu licencia en propiedad (${runningGame.game.developer}).`}
                </p>
              </div>
              <Button variant="destructive" className="w-full" onClick={() => setRunningGame(null)}>
                Cerrar sesión de juego
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
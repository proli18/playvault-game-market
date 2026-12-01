import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { getGame } from "@/lib/games";
import { rentalRemaining } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { RequireUser } from "@/components/AppShell";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/library")({
  head: () => pageHead("Mi Biblioteca", "Tus juegos comprados y alquilados."),
  component: () => <RequireUser><Library /></RequireUser>,
});

function Library() {
  const { t, state, user, startDownload, addToCart } = useStore();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const iv = setInterval(() => setNow(Date.now()), 60_000); return () => clearInterval(iv); }, []);
  const entries = state.library.filter((l) => l.userId === user?.id);
  if (!entries.length) return <div className="py-20 text-center"><p>{t("emptyLib")}</p><Button asChild className="mt-4"><Link to="/catalog">{t("explore")}</Link></Button></div>;
  return (
    <div>
      <h1 className="mb-4 font-display text-2xl font-bold">{t("library")}</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {entries.map((l) => {
          const g = getGame(l.gameId);
          if (!g) return null;
          const r = l.expiresAt ? rentalRemaining(l.expiresAt, now) : null;
          return (
            <div key={l.gameId} className="overflow-hidden rounded-xl border border-border bg-card">
              <Link to="/game/$id" params={{ id: g.id }}><img src={g.cover} alt={g.title} loading="lazy" className={`aspect-[3/4] w-full object-cover ${r?.expired ? "opacity-40 grayscale" : ""}`} /></Link>
              <div className="space-y-2 p-3">
                <p className="truncate font-semibold">{g.title}</p>
                <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${!r ? "bg-success/20 text-success" : r.expired ? "bg-destructive/20 text-destructive" : "bg-accent/20 text-accent"}`}>
                  {!r ? t("owned") : r.expired ? t("expired") : `Alquiler: ${r.days} días ${r.hours}h ${t("remaining")}`}
                </span>
                {r?.expired ? (
                  <Button size="sm" variant="secondary" className="w-full" onClick={() => addToCart(g.id, "rent")}>{t("rent")}</Button>
                ) : (
                  <Button size="sm" className="w-full" asChild><Link to="/downloads" onClick={() => { if (!state.downloads.some((d) => d.gameId === g.id)) startDownload(g.id); }}>{t("downloadNow")}</Link></Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

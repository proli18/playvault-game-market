import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, PlayCircle, ShoppingCart, Star, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { getGame } from "@/lib/games";
import { useStore } from "@/lib/store";
import { formatEUR } from "@/lib/pricing";
import { tv } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/game/$id")({
  loader: ({ params }) => {
    const g = getGame(params.id);
    if (!g) throw notFound();
    return { id: g.id, title: g.title, description: g.description };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} | i-GAMERS` : "Juego | i-GAMERS";
    const desc = loaderData?.description ?? "Ficha del juego";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="p-10 text-center">
      Juego no encontrado.{" "}
      <Link to="/catalog" className="text-primary underline">
        Ir al catálogo
      </Link>
    </div>
  ),
  errorComponent: () => <div className="p-10 text-center">No se pudo cargar el juego.</div>,
  component: GamePage,
});

function GamePage() {
  const { id } = Route.useLoaderData();
  const game = getGame(id) as ReturnType<typeof getGame> & { trailerUrl?: string };
  const { t, state, user, priceOf, isOwned, addToCart, toggleWish, addReview } = useStore();
  const [shot, setShot] = useState(0);
  const [showTrailer, setShowTrailer] = useState(false);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");

  const buy = priceOf(game.id, "buy");
  const rent = priceOf(game.id, "rent");
  const isFree = buy <= 0 || game.categories.includes("Free-to-play");
  const owned = isOwned(game.id);
  const activeRental = user
    ? state.library.find(
        (l) =>
          l.userId === user.id &&
          l.gameId === game.id &&
          l.type === "rent" &&
          (l.expiresAt ?? 0) > Date.now() + (state.simOffsetMs ?? 0)
      )
    : undefined;

  const wished = state.wishlist.includes(game.id);
  const reviews = state.reviews.filter((r) => r.gameId === game.id);
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : game.rating;
  const trailerUrl = game.trailerUrl;
  const isLocalVideo = trailerUrl ? /\.(mp4|webm|ogg)$/i.test(trailerUrl) : false;

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl border border-border bg-black">
            {showTrailer && trailerUrl ? (
              isLocalVideo ? (
                <video src={trailerUrl} controls autoPlay className="aspect-video w-full object-cover" />
              ) : (
                <iframe
                  src={trailerUrl}
                  title={`Tráiler de ${game.title}`}
                  className="aspect-video w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )
            ) : (
              <img src={game.screenshots[shot] ?? game.cover} alt={game.title} className="aspect-video w-full object-cover" />
            )}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {game.screenshots.map((s, i) => (
              <button
                key={i}
                onClick={() => {
                  setShowTrailer(false);
                  setShot(i);
                }}
                className={`overflow-hidden rounded-lg border-2 ${!showTrailer && shot === i ? "border-primary" : "border-transparent"}`}
              >
                <img src={s} alt={`${t("screenshots")} ${i + 1}`} loading="lazy" className="aspect-video w-full object-cover" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                if (trailerUrl) {
                  setShowTrailer(true);
                } else {
                  toast.info("Este juego aún no tiene tráiler asignado");
                }
              }}
              className={`grid aspect-video place-items-center rounded-lg border-2 bg-secondary text-xs text-muted-foreground transition hover:text-foreground ${showTrailer ? "border-primary text-primary" : "border-transparent"}`}
            >
              <span className="flex flex-col items-center gap-1">
                <PlayCircle className="h-6 w-6" />
                {t("trailer")}
              </span>
            </button>
          </div>
        </div>

        <aside className="h-fit space-y-4 rounded-2xl border border-border bg-card p-6">
          <h1 className="font-display text-3xl font-black">{game.title}</h1>
          <div className="flex items-center gap-2 text-sm">
            <Star className="h-4 w-4 fill-warning text-warning" />
            {avg.toFixed(1)} · {reviews.length} {t("reviews").toLowerCase()}
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">{t("developer")}</dt>
            <dd>{game.developer}</dd>
            <dt className="text-muted-foreground">{t("genre")}</dt>
            <dd>{tv(state.lang, game.genre)}</dd>
            <dt className="text-muted-foreground">{t("category")}</dt>
            <dd>{game.categories.map((c) => tv(state.lang, c)).join(", ")}</dd>
            <dt className="text-muted-foreground">{t("platforms")}</dt>
            <dd>{game.platforms.map((p) => tv(state.lang, p)).join(", ")}</dd>
          </dl>
          <p className="text-sm text-muted-foreground">{game.description}</p>
          <div className="space-y-2 pt-2">
            {owned ? (
              <Button size="lg" variant="secondary" disabled className="w-full text-base font-bold">
                <CheckCircle2 className="h-5 w-5 text-success" /> {t("owned")}
              </Button>
            ) : (
              <>
                <Button
                  size="lg"
                  className="w-full bg-gradient-brand text-base font-bold"
                  onClick={() => {
                    if (addToCart(game.id, "buy")) toast.success(`${game.title} · ${t("purchase")}`);
                  }}
                >
                  <ShoppingCart className="h-5 w-5" />{" "}
                  {isFree ? formatEUR(0, state.lang) : `${t("buy")} (${formatEUR(buy, state.lang)})`}
                </Button>
                {!isFree && (
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full border-accent text-accent"
                    onClick={() => {
                      addToCart(game.id, "rent");
                      toast.success(
                        activeRental
                          ? `${game.title} · +7 días de alquiler añadidos`
                          : `${game.title} · ${t("rental")}`
                      );
                    }}
                  >
                    <Clock className="h-5 w-5" />{" "}
                    {activeRental
                      ? `Ampliar alquiler +7 días (${formatEUR(rent, state.lang)})`
                      : `${t("rent")} (${formatEUR(rent, state.lang)})`}
                  </Button>
                )}
              </>
            )}
            <Button variant="ghost" className="w-full" onClick={() => toggleWish(game.id)}>
              <Heart className={wished ? "h-4 w-4 fill-primary text-primary" : "h-4 w-4"} />{" "}
              {wished ? t("inWish") : t("addWish")}
            </Button>
            {!isFree && <p className="text-center text-xs text-muted-foreground">{t("vatIncl")}</p>}
          </div>
        </aside>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        {([["min", game.minReq], ["rec", game.recReq]] as const).map(([k, r]) => (
          <div key={k} className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-3 font-display font-bold">
              {t("requirements")} {t(k).toLowerCase()}
            </h2>
            <ul className="space-y-1 text-sm text-muted-foreground">
              {r.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="mb-4 font-display text-xl font-bold">{t("reviews")}</h2>
        <form
          className="mb-6 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim().length < 3) return;
            addReview(game.id, rating, text.trim());
            setText("");
            toast.success("¡Reseña publicada!");
          }}
        >
          <div className="flex gap-1" role="radiogroup" aria-label="Valoración">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} aria-label={`${n} estrellas`} onClick={() => setRating(n)}>
                <Star className={`h-6 w-6 ${n <= rating ? "fill-warning text-warning" : "text-muted-foreground"}`} />
              </button>
            ))}
          </div>
          <Textarea placeholder={t("writeReview")} value={text} onChange={(e) => setText(e.target.value)} />
          <Button type="submit">{t("publish")}</Button>
        </form>
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="border-t border-border pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold">{r.author}</span>
                <span className="flex">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-warning text-warning" />
                  ))}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{r.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
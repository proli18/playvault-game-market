import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CATEGORIES, GAMES, GENRES, PLATFORMS } from "@/lib/games";
import { useStore } from "@/lib/store";
import { GameCard } from "@/components/GameCard";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { formatEUR } from "@/lib/pricing";
import { pageHead } from "@/lib/head";
import { tv } from "@/lib/i18n";

export const Route = createFileRoute("/catalog")({
  head: () => pageHead("Catálogo", "Filtra juegos por plataforma, género, categoría y precio."),
  component: Catalog,
});

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function Group<T extends string>({ title, items, sel, onChange, lang }: { title: string; items: T[]; sel: T[]; onChange: (v: T[]) => void; lang: "es" | "en" }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <div className="space-y-2">
        {items.map((i) => (
          <label key={i} className="flex cursor-pointer items-center gap-2 text-sm">
            <Checkbox checked={sel.includes(i)} onCheckedChange={() => onChange(toggle(sel, i))} /> {tv(lang, i)}
          </label>
        ))}
      </div>
    </div>
  );
}

function Catalog() {
  const { t, state, priceOf } = useStore();
  const [plats, setPlats] = useState<string[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [cats, setCats] = useState<string[]>([]);
  const [range, setRange] = useState<number[]>([0, 80]);
  const [lo, hi] = [range[0] ?? 0, range[1] ?? 80];

  const res = GAMES.filter((g) => {
    const p = priceOf(g.id, "buy");
    const gameGenres = Array.isArray(g.genre) ? g.genre : [g.genre];
    const gameCats = Array.isArray(g.categories) ? g.categories : [g.categories];

    const matchPlats = !plats.length || plats.every((x) => g.platforms.includes(x as never));
const matchGenres = !genres.length || genres.every((x) => g.genre === x);
const matchCats = !cats.length || cats.every((x) => g.categories.includes(x as never));

    return matchPlats && matchGenres && matchCats && p >= lo && p <= hi;
  });

  return (
    <div className="grid gap-6 md:grid-cols-[240px_1fr]">
      <aside className="h-fit space-y-6 rounded-2xl border border-border bg-card p-5 md:sticky md:top-20">
        <h2 className="font-display font-bold">{t("filters")}</h2>
        <Group title={t("platform")} items={[...PLATFORMS]} sel={plats} onChange={setPlats} lang={state.lang} />
        <Group title={t("genre")} items={[...GENRES]} sel={genres} onChange={setGenres} lang={state.lang} />
        <Group title={t("category")} items={[...CATEGORIES]} sel={cats} onChange={setCats} lang={state.lang} />
        <div>
          <h3 className="mb-3 text-sm font-semibold">{t("price")}</h3>
          <Slider min={0} max={80} step={1} value={range} onValueChange={setRange} />
          <p className="mt-2 text-xs text-muted-foreground">{formatEUR(lo, state.lang)} – {formatEUR(hi, state.lang)}</p>
        </div>
        <Button variant="secondary" className="w-full" onClick={() => { setPlats([]); setGenres([]); setCats([]); setRange([0, 80]); }}>{t("clear")}</Button>
      </aside>
      <section>
        <h1 className="mb-4 font-display text-2xl font-bold">{t("catalog")} <span className="text-sm font-normal text-muted-foreground">({res.length} {t("results")})</span></h1>
        {res.length === 0 ? <p className="text-muted-foreground">{t("noResults")}</p> : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">{res.map((g) => <GameCard key={g.id} game={g} />)}</div>
        )}
      </section>
    </div>
  );
}
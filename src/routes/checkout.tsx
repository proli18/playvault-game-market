import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, CreditCard, Lock } from "lucide-react";
import { useStore } from "@/lib/store";
import { getGame } from "@/lib/games";
import { cvcValid, expiryValid, formatEUR, luhnValid } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RequireUser } from "@/components/AppShell";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/checkout")({
  head: () => pageHead("Pago seguro", "Pasarela de pago de i-GAMERS."),
  component: () => <RequireUser><Checkout /></RequireUser>,
});

function Checkout() {
  const { t, state, cartTotal, checkout, priceOf } = useStore();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: "", number: "", exp: "", cvc: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (state.cart.length === 0) return <div className="py-20 text-center">{t("emptyCart")} <Link to="/library" className="text-primary underline">{t("library")}</Link></div>;

  const isFreeOrder = cartTotal <= 0;

  const fmtNum = (v: string) => v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  const fmtExp = (v: string) => { const d = v.replace(/\D/g, "").slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFreeOrder) {
      const er: Record<string, string> = {};
      if (f.name.trim().length < 3) er["name"] = "Nombre del titular requerido";
      if (!luhnValid(f.number)) er["number"] = "Número de tarjeta no válido";
      if (!expiryValid(f.exp, new Date())) er["exp"] = "Fecha de caducidad no válida";
      if (!cvcValid(f.cvc)) er["cvc"] = "CVC no válido";
      setErrs(er);
      if (Object.keys(er).length) return;
    }
    setBusy(true);
    setTimeout(() => {
      const cardDigits = isFreeOrder ? "0000" : f.number.replace(/\s/g, "");
      const id = checkout(cardDigits);
      setBusy(false);
      if (id) navigate({ to: "/downloads", search: { receipt: id } });
    }, 800);
  };

  const field = (k: keyof typeof f, label: string, props: React.ComponentProps<typeof Input>, fmt?: (v: string) => string) => (
    <div>
      <Label htmlFor={`cc-${k}`}>{label}</Label>
      <Input id={`cc-${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: fmt ? fmt(e.target.value) : e.target.value })} {...props} />
      {errs[k] && <p className="mt-1 text-xs text-destructive">{errs[k]}</p>}
    </div>
  );

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[1fr_300px]">
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-border bg-card p-6">
        {isFreeOrder ? (
          <>
            <h1 className="flex items-center gap-2 font-display text-xl font-bold">
              <CheckCircle2 className="h-5 w-5 text-success" /> Pedido gratuito
            </h1>
            <p className="text-sm text-muted-foreground">
              Todos los juegos de tu carrito son gratuitos (Free-to-Play). No es necesario introducir datos bancarios ni tarjeta de crédito.
            </p>
            <Button type="submit" size="lg" className="w-full bg-gradient-brand font-bold" disabled={busy}>
              {busy ? "Procesando…" : "Confirmar y añadir a Mi Biblioteca"}
            </Button>
          </>
        ) : (
          <>
            <h1 className="flex items-center gap-2 font-display text-xl font-bold"><CreditCard className="h-5 w-5 text-primary" /> Pago con tarjeta</h1>
            {field("name", "Titular", { autoComplete: "cc-name" })}
            {field("number", "Número de tarjeta", { inputMode: "numeric", placeholder: "4242 4242 4242 4242" }, fmtNum)}
            <div className="grid grid-cols-2 gap-3">
              {field("exp", "Caducidad (MM/AA)", { placeholder: "12/28" }, fmtExp)}
              {field("cvc", "CVC", { inputMode: "numeric", maxLength: 4, placeholder: "123" })}
            </div>
            <Button type="submit" size="lg" className="w-full bg-gradient-brand font-bold" disabled={busy}>
              <Lock className="h-4 w-4" /> {busy ? "Procesando…" : `${t("pay")} ${formatEUR(cartTotal, state.lang)}`}
            </Button>
            <p className="text-center text-xs text-muted-foreground">Pago simulado. Usa la tarjeta de prueba 4242 4242 4242 4242.</p>
          </>
        )}
      </form>
      <aside className="h-fit space-y-2 rounded-2xl border border-border bg-card p-5 text-sm">
        {state.cart.map((c) => (
          <div key={c.gameId + c.type} className="flex justify-between gap-2">
            <span className="truncate">{getGame(c.gameId)?.title} ×{c.qty} <span className="text-muted-foreground">({c.type === "buy" ? t("purchase") : t("rental")})</span></span>
            <span>{formatEUR(priceOf(c.gameId, c.type) * c.qty, state.lang)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-border pt-2 font-bold"><span>{t("total")}</span><span>{formatEUR(cartTotal, state.lang)}</span></div>
        {!isFreeOrder && <p className="text-xs text-muted-foreground">{t("vatIncl")}</p>}
      </aside>
    </div>
  );
}
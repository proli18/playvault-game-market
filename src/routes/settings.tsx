import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { REGIONS, useStore, type Region } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/settings")({
  head: () => pageHead("Ajustes", "Perfil, idioma y preferencias."),
  component: Settings,
});

function Settings() {
  const { t, state, setLang, user, updateProfile, openAuth, logout } = useStore();
  const [name, setName] = useState(user?.name ?? "");
  const [region, setRegion] = useState<Region>(user?.region ?? "Europa");
  const [pw, setPw] = useState("");
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="font-display text-2xl font-bold">{t("settings")}</h1>
      <section className="space-y-3 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-semibold">{t("language")}</h2>
        <div className="flex gap-2">
          {(["es", "en"] as const).map((l) => <Button key={l} variant={state.lang === l ? "default" : "secondary"} onClick={() => setLang(l)}>{l === "es" ? "Español" : "English"}</Button>)}
        </div>
      </section>
      <section className="space-y-3 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-semibold">{t("profile")}</h2>
        {!user ? <Button onClick={() => openAuth()}>{t("login")} / {t("register")}</Button> : (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); updateProfile({ name: name.trim() || user.name, region, ...(pw.length >= 6 ? { password: pw } : {}) }); setPw(""); toast.success("Perfil actualizado"); }}>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <div><Label htmlFor="s-name">Nombre</Label><Input id="s-name" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div><Label htmlFor="s-region">Región</Label>
              <select id="s-region" value={region} onChange={(e) => setRegion(e.target.value as Region)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">{REGIONS.map((r) => <option key={r}>{r}</option>)}</select></div>
            <div><Label htmlFor="s-pw">Nueva contraseña (opcional)</Label><Input id="s-pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
            <div className="flex flex-wrap gap-2"><Button type="submit">{t("save")}</Button><Button type="button" variant="secondary" asChild><Link to="/history">{t("history")}</Link></Button><Button type="button" variant="ghost" onClick={logout}>{t("logout")}</Button></div>
          </form>
        )}
      </section>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Shield } from "lucide-react";
import { REGIONS, useStore, type Promo } from "@/lib/store";
import { GAMES, GENRES } from "@/lib/games";
import { formatEUR } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("Panel de administración", "Métricas, promociones y auditoría de usuarios."),
  component: Admin,
});

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

function AdminLogin() {
  const { login } = useStore();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  return (
    <form className="mx-auto max-w-sm space-y-4 rounded-2xl border border-border bg-card p-8" onSubmit={(e) => { e.preventDefault(); setErr(login(email, pw, true)); }}>
      <h1 className="flex items-center gap-2 font-display text-xl font-bold"><Shield className="h-5 w-5 text-primary" /> Acceso administrador</h1>
      <div><Label htmlFor="a-email">Email</Label><Input id="a-email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div><Label htmlFor="a-pw">Contraseña</Label><Input id="a-pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <Button type="submit" className="w-full">Entrar</Button>
      <Button type="button" variant="secondary" className="w-full" onClick={() => setErr(login("admin@igamers.com", "admin123", true))}>Entrar como Admin (demo)</Button>
    </form>
  );
}

function Admin() {
  const { user } = useStore();
  if (!user?.isAdmin) return <AdminLogin />;
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">Panel de administración</h1>
      <Tabs defaultValue="metrics">
        <TabsList><TabsTrigger value="metrics">Métricas</TabsTrigger><TabsTrigger value="promo">Promociones</TabsTrigger><TabsTrigger value="users">Usuarios y sesiones</TabsTrigger></TabsList>
        <TabsContent value="metrics"><Metrics /></TabsContent>
        <TabsContent value="promo"><PromoEditor /></TabsContent>
        <TabsContent value="users"><Audit /></TabsContent>
      </Tabs>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-display text-xl font-bold">{value}</p></div>;
}

function Metrics() {
  const { state } = useStore();
  const now = Date.now();
  const txs = state.transactions.filter((x) => x.date > now - 30 * 86_400_000);
  const lines = txs.flatMap((x) => x.items.map((i) => ({ ...i, date: x.date, region: x.region, userId: x.userId })));
  const allLines = state.transactions.flatMap((x) => x.items);
  const sum = (f: (l: (typeof lines)[number]) => boolean) => lines.filter(f).reduce((a, l) => a + l.unit * l.qty, 0);
  const buys = sum((l) => l.type === "buy");
  const rents = sum((l) => l.type === "rent");
  const days = Array.from({ length: 30 }, (_, i) => {
    const start = new Date(now - (29 - i) * 86_400_000); start.setHours(0, 0, 0, 0);
    const end = start.getTime() + 86_400_000;
    const inDay = lines.filter((l) => l.date >= start.getTime() && l.date < end);
    return { dia: `${start.getDate()}/${start.getMonth() + 1}`, Ventas: +inDay.filter((l) => l.type === "buy").reduce((a, l) => a + l.unit * l.qty, 0).toFixed(2), Alquileres: +inDay.filter((l) => l.type === "rent").reduce((a, l) => a + l.unit * l.qty, 0).toFixed(2) };
  });
  const regions = REGIONS.map((r) => ({ name: r, value: +sum((l) => l.region === r).toFixed(2) }));

  // Sincronizado con la pestaña "Más Vendidos" de Inicio
  const top = GAMES.map((g) => {
    const buysCount = allLines.filter((l) => l.gameId === g.id && l.type === "buy").reduce((a, l) => a + l.qty, 0);
    const rentsCount = allLines.filter((l) => l.gameId === g.id && l.type === "rent").reduce((a, l) => a + l.qty, 0);
    return { g, buys: buysCount, rents: rentsCount, total: buysCount + rentsCount };
  });

  const clients = state.users.map((u) => ({ u, total: txs.filter((x) => x.userId === u.id).reduce((a, x) => a + x.total, 0), n: txs.filter((x) => x.userId === u.id).length })).filter((c) => c.n).sort((a, b) => b.total - a.total).slice(0, 5);

  return (
    <div className="space-y-6 pt-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Ingresos 30 días" value={formatEUR(buys + rents)} />
        <Stat label="Ventas (compras)" value={formatEUR(buys)} />
        <Stat label="Alquileres" value={formatEUR(rents)} />
        <Stat label="Transacciones" value={String(txs.length)} />
      </div>
      <div className="rounded-2xl border border-border bg-card p-4">
        <h2 className="mb-3 font-semibold">Ventas vs. alquileres · últimos 30 días</h2>
        <div className="h-72"><ResponsiveContainer><BarChart data={days}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="dia" stroke="var(--muted-foreground)" fontSize={11} /><YAxis stroke="var(--muted-foreground)" fontSize={11} /><Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)" }} /><Legend /><Bar isAnimationActive={false} dataKey="Ventas" stackId="a" fill="var(--chart-1)" /><Bar isAnimationActive={false} dataKey="Alquileres" stackId="a" fill="var(--chart-2)" /></BarChart></ResponsiveContainer></div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <h2 className="mb-3 font-semibold">Ventas por región</h2>
          <div className="h-60"><ResponsiveContainer><PieChart><Pie isAnimationActive={false} data={regions} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>{regions.map((_, i) => <Cell key={i} fill={COLORS[i % 4]} />)}</Pie><Tooltip formatter={(v) => formatEUR(Number(v))} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)" }} /><Legend /></PieChart></ResponsiveContainer></div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <h2 className="mb-3 font-semibold">Más vendidos / alquilados</h2>
          <ol className="space-y-2 text-sm">
            {[...top]
              .sort((a, b) => b.total - a.total)
              .slice(0, 6)
              .map((x, i) => (
                <li key={x.g.id} className="flex justify-between">
                  <span>{i + 1}. {x.g.title}</span>
                  <span className="text-muted-foreground">{x.buys} C · {x.rents} A</span>
                </li>
              ))}
          </ol>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <h2 className="mb-3 font-semibold">Clientes top</h2>
          <ol className="space-y-2 text-sm">{clients.map((c, i) => <li key={c.u.id} className="flex justify-between"><span>{i + 1}. {c.u.name} <span className="text-muted-foreground">({c.u.region})</span></span><span>{formatEUR(c.total)}</span></li>)}</ol>
        </div>
      </div>
    </div>
  );
}

function PromoEditor() {
  const { state, setPromo } = useStore();
  const [p, setP] = useState<Promo>(state.promo);
  return (
    <form className="mt-4 max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6" onSubmit={(e) => { e.preventDefault(); setPromo({ ...p, discount: Math.min(90, Math.max(0, Number(p.discount) || 0)) }); toast.success("Banner actualizado en Inicio"); }}>
      <h2 className="font-semibold">Banner de oferta (Inicio)</h2>
      <label className="flex items-center gap-3 text-sm"><Switch checked={p.active} onCheckedChange={(v) => setP({ ...p, active: v })} /> Promoción activa</label>
      <div><Label htmlFor="p-title">Título</Label><Input id="p-title" value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} /></div>
      <div><Label htmlFor="p-sub">Subtítulo</Label><Input id="p-sub" value={p.subtitle} onChange={(e) => setP({ ...p, subtitle: e.target.value })} /></div>
      <div className="grid grid-cols-3 gap-3">
        <div><Label htmlFor="p-disc">Descuento %</Label><Input id="p-disc" type="number" min={0} max={90} value={p.discount} onChange={(e) => setP({ ...p, discount: Number(e.target.value) })} /></div>
        <div><Label htmlFor="p-genre">Género</Label><select id="p-genre" value={p.genre} onChange={(e) => setP({ ...p, genre: e.target.value })} className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"><option value="all">Todos</option>{GENRES.map((g) => <option key={g}>{g}</option>)}</select></div>
        <div><Label htmlFor="p-game">Juego destacado</Label><select id="p-game" value={p.gameId} onChange={(e) => setP({ ...p, gameId: e.target.value })} className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm">{GAMES.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}</select></div>
      </div>
      <Button type="submit">Publicar banner</Button>
    </form>
  );
}

function Audit() {
  const { state, toggleUserActive, forceLogout } = useStore();
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? id;
  return (
    <div className="space-y-6 pt-4">
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground"><tr><th className="p-3">Usuario</th><th className="p-3">Email</th><th className="p-3">Región</th><th className="p-3">Estado</th><th className="p-3" /></tr></thead>
          <tbody>{state.users.map((u) => (
            <tr key={u.id} className="border-t border-border">
              <td className="p-3">{u.name}{u.isAdmin && <span className="ml-2 rounded bg-primary/20 px-1.5 text-xs text-primary">admin</span>}</td>
              <td className="p-3 text-muted-foreground">{u.email}</td><td className="p-3">{u.region}</td>
              <td className="p-3">{u.active ? <span className="text-success">Activa</span> : <span className="text-destructive">Desactivada</span>}</td>
              <td className="p-3 text-right">{!u.isAdmin && <Button size="sm" variant={u.active ? "destructive" : "secondary"} onClick={() => toggleUserActive(u.id)}>{u.active ? "Desactivar" : "Reactivar"}</Button>}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <h2 className="p-3 font-semibold">Sesiones activas ({state.sessions.length})</h2>
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground"><tr><th className="p-3">Usuario</th><th className="p-3">Dispositivo</th><th className="p-3">Inicio</th><th className="p-3" /></tr></thead>
          <tbody>{state.sessions.map((s) => (
            <tr key={s.id} className="border-t border-border">
              <td className="p-3">{name(s.userId)}{s.id === state.currentSessionId && <span className="ml-2 text-xs text-accent">(tú)</span>}</td>
              <td className="p-3">{s.device}</td><td className="p-3 text-muted-foreground">{new Date(s.startedAt).toLocaleString("es-ES")}</td>
              <td className="p-3 text-right"><Button size="sm" variant="outline" onClick={() => forceLogout(s.id)}>Forzar cierre</Button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
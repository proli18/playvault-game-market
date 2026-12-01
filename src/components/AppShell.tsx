import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Download, Gamepad2, Heart, Home, LayoutGrid, Library, LogOut, Search, Settings, Shield, ShoppingCart, User } from "lucide-react";
import { useStore } from "@/lib/store";
import { GAMES } from "@/lib/games";
import { formatEUR } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

function SearchBox() {
  const { t, priceOf, state } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const res = q.trim() ? GAMES.filter((g) => (g.title + g.developer + g.genre).toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];
  return (
    <div className="relative w-full max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={t("search")} aria-label={t("search")}
        className="h-10 w-full rounded-full border border-input bg-secondary pl-9 pr-3 text-sm outline-hidden focus:ring-2 focus:ring-ring"
      />
      {open && q.trim() && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-border bg-popover shadow-glow">
          {res.length === 0 && <p className="p-3 text-sm text-muted-foreground">{t("noResults")}</p>}
          {res.map((g) => (
            <button key={g.id} onMouseDown={() => { navigate({ to: "/game/$id", params: { id: g.id } }); setQ(""); }} className="flex w-full items-center gap-3 p-2 text-left hover:bg-secondary">
              <img src={g.cover} alt="" className="h-12 w-9 rounded object-cover" />
              <span className="min-w-0 flex-1 truncate text-sm">{g.title}</span>
              <span className="text-xs text-accent">{formatEUR(priceOf(g.id, "buy"), state.lang)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const NAV = [
  { to: "/", icon: Home, key: "home" },
  { to: "/catalog", icon: LayoutGrid, key: "catalog" },
  { to: "/library", icon: Library, key: "library" },
  { to: "/downloads", icon: Download, key: "downloads" },
  { to: "/settings", icon: Settings, key: "settings" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { t, state, setLang, user, logout, openAuth, cartCount } = useStore();
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 flex w-20 flex-col border-r border-sidebar-border bg-sidebar lg:w-56">
        <div className="flex h-16 items-center justify-center gap-2 lg:justify-start lg:px-5">
          <Gamepad2 className="h-7 w-7 text-primary" />
          <span className="hidden font-display text-sm font-bold lg:inline">MENU</span>
        </div>
        <nav className="flex-1 space-y-1 px-2 py-4">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="flex flex-col items-center gap-1 rounded-lg px-3 py-2.5 text-xs text-sidebar-foreground transition hover:bg-sidebar-accent lg:flex-row lg:gap-3 lg:text-sm"
              activeProps={{ className: "bg-sidebar-accent text-primary font-semibold" }}>
              <n.icon className="h-5 w-5 shrink-0" />
              <span>{t(n.key)}</span>
            </Link>
          ))}
        </nav>
        <Link to="/admin" className="m-2 flex flex-col items-center gap-1 rounded-lg border border-sidebar-border px-3 py-2 text-[11px] text-muted-foreground hover:text-foreground lg:flex-row lg:text-xs">
          <Shield className="h-4 w-4" /> {t("admin")}
        </Link>
      </aside>

      <div className="pl-20 lg:pl-56">
        <header className="sticky top-0 z-30 grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-border bg-background/80 px-4 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2">
            <SearchBox />
          </div>
          <Link to="/" className="font-display text-xl font-black tracking-wider lg:text-2xl">
            <span className="bg-gradient-brand bg-clip-text text-transparent">i-GAMERS</span>
          </Link>
          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <select aria-label="Idioma" value={state.lang} onChange={(e) => setLang(e.target.value as "es" | "en")} className="h-9 rounded-md border border-input bg-secondary px-2 text-sm">
              <option value="es">ES</option><option value="en">EN</option>
            </select>
            <Link to="/wishlist" aria-label={t("wishlist")} className="relative rounded-full p-2 hover:bg-secondary">
              <Heart className="h-5 w-5" />
              {state.wishlist.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{state.wishlist.length}</span>}
            </Link>
            <Link to="/cart" aria-label={t("cart")} className="relative rounded-full p-2 hover:bg-secondary">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">{cartCount}</span>}
            </Link>
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full bg-secondary py-1 pl-1 pr-3 text-sm">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-brand font-bold text-primary-foreground">{user.name[0]}</span>
                    <span className="hidden max-w-24 truncate md:inline">{user.name.split(" ")[0]}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link to="/library">{t("library")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/wishlist">{t("wishlist")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/history">{t("history")}</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/settings">{t("settings")}</Link></DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}><LogOut className="h-4 w-4" />{t("logout")}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button size="sm" onClick={() => openAuth()}><User className="h-4 w-4" /><span className="hidden md:inline">{t("login")}</span></Button>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export function RequireUser({ children }: { children: ReactNode }) {
  const { user, openAuth, t } = useStore();
  if (user) return <>{children}</>;
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center">
      <User className="mx-auto h-10 w-10 text-primary" />
      <p className="mt-3 font-semibold">{t("loginRequired")}</p>
      <Button className="mt-4" onClick={() => openAuth()}>{t("login")} / {t("register")}</Button>
    </div>
  );
}

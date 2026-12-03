import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { DICT, type Lang, type TKey } from "./i18n";
import { GAMES, getGame } from "./games";
import { applyPromo, RENTAL_MS } from "./pricing";

export type Region = "Europa" | "Norteamérica" | "LATAM" | "Asia";
export const REGIONS: Region[] = ["Europa", "Norteamérica", "LATAM", "Asia"];
export type PurchaseType = "buy" | "rent";

export interface User { id: string; name: string; email: string; password: string; region: Region; active: boolean; isAdmin: boolean; createdAt: number }
export interface Session { id: string; userId: string; startedAt: number; device: string }
export interface CartItem { gameId: string; type: PurchaseType; qty: number }
export interface LibraryEntry { userId: string; gameId: string; type: PurchaseType; acquiredAt: number; expiresAt?: number }
export interface TxItem { gameId: string; title: string; type: PurchaseType; qty: number; unit: number }
export interface Transaction { id: string; userId: string; items: TxItem[]; total: number; date: number; region: Region; card: string }
export interface Review { id: string; gameId: string; author: string; rating: number; text: string; date: number }
export interface Promo { active: boolean; title: string; subtitle: string; discount: number; genre: string; gameId: string }
export interface Download { gameId: string; progress: number }

interface State {
  lang: Lang; users: User[]; sessions: Session[]; currentSessionId: string | null; cart: CartItem[];
  wishlist: string[]; library: LibraryEntry[]; transactions: Transaction[]; reviews: Review[]; promo: Promo; downloads: Download[];
}

const uid = () => Math.random().toString(36).slice(2, 10);
const DAY = 86_400_000;
const FREE_GAME_IDS = ["rocket-league", "counter-strike-2", "csgo", "cs-go"];

function seed(now: number): State {
  const names = ["Lucía Martín", "John Carter", "Valentina Ríos", "Kenji Sato", "Pablo García", "Emily Stone", "Mateo Silva", "Mei Chen"];
  const regions: Region[] = ["Europa", "Norteamérica", "LATAM", "Asia", "Europa", "Norteamérica", "LATAM", "Asia"];
  const users: User[] = [
    { id: "admin", name: "Admin i-GAMERS", email: "admin@igamers.com", password: "admin123", region: "Europa", active: true, isAdmin: true, createdAt: now - 400 * DAY },
    ...names.map((n, i) => ({ id: `u${i}`, name: n, email: `${n.split(" ")[0]!.toLowerCase()}@mail.com`, password: "demo1234", region: regions[i] ?? "Europa", active: true, isAdmin: false, createdAt: now - (200 - i * 20) * DAY })),
  ];
  let s = 42;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const transactions: Transaction[] = [];
  for (let i = 0; i < 140; i++) {
    const u = users[1 + Math.floor(rnd() * names.length)]!;
    const g = GAMES[Math.floor(rnd() * GAMES.length)]!;
    const type: PurchaseType = rnd() < 0.62 ? "buy" : "rent";
    const isFree = FREE_GAME_IDS.includes(g.id.toLowerCase());
    const unit = isFree ? 0 : (type === "buy" ? g.price : g.rentPrice);
    transactions.push({ id: `T${1000 + i}`, userId: u.id, items: [{ gameId: g.id, title: g.title, type, qty: 1, unit }], total: unit, date: now - Math.floor(rnd() * 30 * DAY), region: u.region, card: "4242" });
  }
  const sessions: Session[] = users.slice(1, 6).map((u, i) => ({ id: uid(), userId: u.id, startedAt: now - (i + 1) * 3_600_000, device: ["Chrome · Windows", "Safari · iPhone", "PS5 App", "Firefox · Linux", "Edge · Windows"][i] ?? "Web" }));
  const reviews: Review[] = GAMES.flatMap((g, i) => [
    { id: uid(), gameId: g.id, author: names[i % names.length]!, rating: 5, text: "Una auténtica obra maestra, horas y horas de diversión.", date: now - 5 * DAY },
    { id: uid(), gameId: g.id, author: names[(i + 3) % names.length]!, rating: 4, text: "Muy bueno, aunque el rendimiento podría mejorar.", date: now - 12 * DAY },
  ]);
  return {
    lang: "es", users, sessions, currentSessionId: null, cart: [], wishlist: [], library: [], transactions, reviews, downloads: [],
    promo: { active: true, title: "-20% en juegos de Acción", subtitle: "Counter-Strike 2, GTA VI y más. Solo esta semana.", discount: 20, genre: "Acción", gameId: "counter-strike-2" },
  };
}

const KEY = "igamers-state-v1";

function useStoreValue() {
  const [state, setState] = useState<State>(() => seed(Date.now()));
  const [authOpen, setAuthOpen] = useState(false);
  const afterAuth = useRef<(() => void) | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...seed(Date.now()), ...(JSON.parse(raw) as Partial<State>) });
    } catch { /* ignore */ }
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (loaded.current) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const session = state.sessions.find((x) => x.id === state.currentSessionId);
  const user = session ? state.users.find((u) => u.id === session.userId && u.active) ?? null : null;
  const t = (k: TKey) => DICT[state.lang][k];

  const isOwned = (gameId: string) =>
    !!user && state.library.some((l) => l.userId === user.id && l.gameId === gameId && l.type === "buy");

  const priceOf = (gameId: string, type: PurchaseType) => {
    if (FREE_GAME_IDS.includes(gameId.toLowerCase())) return 0;
    const g = getGame(gameId);
    if (!g) return 0;
    return applyPromo(type === "buy" ? g.price : g.rentPrice, g.genre, state.promo);
  };

  const startSession = (s: State, userId: string): State => {
    const sess: Session = { id: uid(), userId, startedAt: Date.now(), device: "Navegador web" };
    return { ...s, sessions: [...s.sessions.filter((x) => x.userId !== userId), sess], currentSessionId: sess.id };
  };

  const finishAuth = () => {
    setAuthOpen(false);
    const cb = afterAuth.current;
    afterAuth.current = null;
    if (cb) setTimeout(cb, 0);
  };

  return {
    state, user, t, priceOf, isOwned, authOpen,
    cartCount: state.cart.reduce((a, c) => a + c.qty, 0),
    cartTotal: state.cart.reduce((a, c) => a + priceOf(c.gameId, c.type) * c.qty, 0),
    setLang: (lang: Lang) => setState((s) => ({ ...s, lang })),
    openAuth: (cb?: () => void) => { afterAuth.current = cb ?? null; setAuthOpen(true); },
    closeAuth: () => { afterAuth.current = null; setAuthOpen(false); },
    login: (email: string, password: string, adminOnly = false): string | null => {
      const u = state.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
      if (!u || u.password !== password) return "Email o contraseña incorrectos";
      if (!u.active) return "Esta cuenta ha sido desactivada por un administrador";
      if (adminOnly && !u.isAdmin) return "Esta cuenta no tiene permisos de administrador";
      setState((s) => startSession(s, u.id));
      finishAuth();
      return null;
    },
    register: (name: string, email: string, password: string, region: Region): string | null => {
      if (name.trim().length < 2) return "Introduce tu nombre";
      if (!/^\S+@\S+\.\S+$/.test(email)) return "Email no válido";
      if (password.length < 6) return "La contraseña debe tener al menos 6 caracteres";
      if (state.users.some((x) => x.email.toLowerCase() === email.toLowerCase())) return "Ya existe una cuenta con ese email";
      const u: User = { id: uid(), name: name.trim(), email: email.trim(), password, region, active: true, isAdmin: false, createdAt: Date.now() };
      setState((s) => startSession({ ...s, users: [...s.users, u] }, u.id));
      finishAuth();
      return null;
    },
    logout: () => setState((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== s.currentSessionId), currentSessionId: null })),
    updateProfile: (p: Partial<Pick<User, "name" | "region" | "password">>) =>
      setState((s) => ({ ...s, users: s.users.map((u) => (u.id === user?.id ? { ...u, ...p } : u)) })),
    addToCart: (gameId: string, type: PurchaseType): boolean => {
      // Cambio 3: Si el usuario ya tiene comprado el juego, no se permite volver a añadirlo para comprar
      if (type === "buy" && isOwned(gameId)) return false;
      setState((s) => {
        const ex = s.cart.find((c) => c.gameId === gameId && c.type === type);
        if (type === "buy" && ex) return s; // Evita comprar más de 1 copia en el mismo carrito
        return { ...s, cart: ex ? s.cart.map((c) => (c === ex ? { ...c, qty: c.qty + 1 } : c)) : [...s.cart, { gameId, type, qty: 1 }] };
      });
      return true;
    },
    setQty: (gameId: string, type: PurchaseType, qty: number) =>
      setState((s) => ({
        ...s,
        cart: s.cart.map((c) => (c.gameId === gameId && c.type === type ? { ...c, qty: type === "buy" ? 1 : Math.max(1, Math.min(10, qty)) } : c)),
      })),
    removeFromCart: (gameId: string, type: PurchaseType) =>
      setState((s) => ({ ...s, cart: s.cart.filter((c) => !(c.gameId === gameId && c.type === type)) })),
    toggleWish: (gameId: string) =>
      setState((s) => ({ ...s, wishlist: s.wishlist.includes(gameId) ? s.wishlist.filter((x) => x !== gameId) : [...s.wishlist, gameId] })),
    checkout: (card: string): string | null => {
      if (!user || state.cart.length === 0) return null;
      const now = Date.now();
      const validCart = sFilterOwned(state.cart, state.library, user.id);
      if (validCart.length === 0) return null;
      const items: TxItem[] = validCart.map((c) => ({ gameId: c.gameId, title: getGame(c.gameId)?.title ?? c.gameId, type: c.type, qty: c.qty, unit: priceOf(c.gameId, c.type) }));
      const tx: Transaction = { id: `T${now.toString().slice(-6)}`, userId: user.id, items, total: Math.round(items.reduce((a, i) => a + i.unit * i.qty, 0) * 100) / 100, date: now, region: user.region, card: card.slice(-4) };
      setState((s) => {
        let library = [...s.library];
        for (const c of validCart) {
          const idx = library.findIndex((l) => l.userId === user.id && l.gameId === c.gameId);
          const entry: LibraryEntry = c.type === "buy" ? { userId: user.id, gameId: c.gameId, type: "buy", acquiredAt: now } : { userId: user.id, gameId: c.gameId, type: "rent", acquiredAt: now, expiresAt: now + RENTAL_MS };
          if (idx === -1) library.push(entry);
          else if (library[idx]!.type === "rent") library[idx] = entry;
        }
        const newDl = validCart.map((c) => c.gameId).filter((id, i, a) => a.indexOf(id) === i && !s.downloads.some((d) => d.gameId === id));
        return { ...s, library, cart: [], transactions: [tx, ...s.transactions], downloads: [...s.downloads, ...newDl.map((gameId) => ({ gameId, progress: 0 }))] };
      });
      return tx.id;
    },
    startDownload: (gameId: string) =>
      setState((s) => ({ ...s, downloads: [...s.downloads.filter((d) => d.gameId !== gameId), { gameId, progress: 0 }] })),
    // Cambio 4: Función para desinstalar un juego
    uninstallGame: (gameId: string) =>
      setState((s) => ({ ...s, downloads: s.downloads.filter((d) => d.gameId !== gameId) })),
    tickDownloads: () =>
      setState((s) => (s.downloads.some((d) => d.progress < 100) ? { ...s, downloads: s.downloads.map((d) => (d.progress < 100 ? { ...d, progress: Math.min(100, d.progress + 2 + Math.random() * 6) } : d)) } : s)),
    addReview: (gameId: string, rating: number, text: string) =>
      setState((s) => ({ ...s, reviews: [{ id: uid(), gameId, author: user?.name ?? "Invitado", rating, text, date: Date.now() }, ...s.reviews] })),
    setPromo: (promo: Promo) => setState((s) => ({ ...s, promo })),
    toggleUserActive: (id: string) =>
      setState((s) => {
        const target = s.users.find((u) => u.id === id);
        const deactivating = target?.active;
        return { ...s, users: s.users.map((u) => (u.id === id ? { ...u, active: !u.active } : u)), sessions: deactivating ? s.sessions.filter((x) => x.userId !== id) : s.sessions };
      }),
    forceLogout: (sessionId: string) =>
      setState((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== sessionId), currentSessionId: s.currentSessionId === sessionId ? null : s.currentSessionId })),
  };
}

function sFilterOwned(cart: CartItem[], library: LibraryEntry[], userId: string) {
  return cart.filter((c) => !(c.type === "buy" && library.some((l) => l.userId === userId && l.gameId === c.gameId && l.type === "buy")));
}

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const v = useStoreValue();
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore outside provider");
  return v;
}
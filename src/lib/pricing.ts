export const IVA_RATE = 0.21;

export interface PromoLike {
  active: boolean;
  discount: number;
  targetType: "game" | "genre";
  genre: string;
  gameId: string;
}

/** Final price (IVA already included in base). Applies the best active discount matching EITHER the game OR its genre. */
export function applyPromo(
  price: number,
  genre: string,
  promoOrList: PromoLike | PromoLike[] | null,
  gameId?: string
): number {
  if (price <= 0 || !promoOrList) return price;
  const list = Array.isArray(promoOrList) ? promoOrList : [promoOrList];

  let bestDiscount = 0;
  for (const promo of list) {
    if (!promo || !promo.active || promo.discount <= 0) continue;
    const matches =
      promo.targetType === "game"
        ? Boolean(gameId && promo.gameId === gameId)
        : promo.genre === "all" || promo.genre === genre;
    if (matches && promo.discount > bestDiscount) {
      bestDiscount = promo.discount;
    }
  }

  if (bestDiscount <= 0) return price;
  const pct = Math.min(Math.max(bestDiscount, 0), 90);
  return Math.round(price * (1 - pct / 100) * 100) / 100;
}

export function formatEUR(n: number, lang: "es" | "en" = "es"): string {
  if (n <= 0) return lang === "es" ? "Gratis" : "Free";
  return new Intl.NumberFormat(lang === "es" ? "es-ES" : "en-IE", {
    style: "currency",
    currency: "EUR",
  }).format(n);
}

export const RENTAL_MS = 7 * 24 * 60 * 60 * 1000;

export function rentalRemaining(expiresAt: number, now: number) {
  const ms = expiresAt - now;
  if (ms <= 0) return { expired: true, days: 0, hours: 0 };
  const totalHours = Math.floor(ms / 3_600_000);
  return { expired: false, days: Math.floor(totalHours / 24), hours: totalHours % 24 };
}

export function luhnValid(num: string): boolean {
  const digits = num.replace(/\s+/g, "");
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  let dbl = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (dbl) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

export function expiryValid(mmYY: string, now: Date): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(mmYY.trim());
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  const endOfMonth = new Date(year, month, 1).getTime();
  return endOfMonth > now.getTime();
}

export function cvcValid(cvc: string): boolean {
  return /^\d{3,4}$/.test(cvc.trim());
}
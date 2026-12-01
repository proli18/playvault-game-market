export type Lang = "es" | "en";

const es = {
  home: "Inicio", catalog: "Catálogo", library: "Mi Biblioteca", downloads: "Descargas", settings: "Ajustes",
  wishlist: "Lista de Deseos", cart: "Carrito", history: "Historial", admin: "Vista Administrador",
  search: "Buscar juegos…", noResults: "Sin resultados", login: "Iniciar sesión", register: "Registrarse", logout: "Cerrar sesión",
  promotions: "Promociones", ranking: "Ranking", bestSellers: "Más Vendidos", popular: "Juegos populares",
  buy: "Comprar", rent: "Alquilar 7 días", addWish: "Añadir a Lista de Deseos", inWish: "En tu Lista de Deseos",
  viewOffer: "Ver oferta", filters: "Filtros", platform: "Plataforma", genre: "Género", category: "Categoría", price: "Precio",
  clear: "Limpiar filtros", results: "resultados", vatIncl: "IVA incluido", checkout: "Proceder al Pago", total: "Total",
  emptyCart: "Tu carrito está vacío", purchase: "Compra", rental: "Alquiler (7 días)", remove: "Eliminar",
  owned: "Propiedad", remaining: "restantes", expired: "Alquiler caducado", downloadNow: "Descargar Ahora",
  emptyLib: "Aún no tienes juegos", moveToCart: "Mover al carrito", reviews: "Reseñas", writeReview: "Escribe tu reseña",
  publish: "Publicar", requirements: "Requisitos", min: "Mínimos", rec: "Recomendados", trailer: "Tráiler",
  screenshots: "Capturas", developer: "Desarrollador", platforms: "Plataformas", profile: "Perfil", language: "Idioma",
  save: "Guardar", pay: "Pagar", explore: "Explorar catálogo", loginRequired: "Inicia sesión para continuar",
};
const en: typeof es = {
  home: "Home", catalog: "Catalog", library: "My Library", downloads: "Downloads", settings: "Settings",
  wishlist: "Wishlist", cart: "Cart", history: "History", admin: "Admin View",
  search: "Search games…", noResults: "No results", login: "Sign in", register: "Sign up", logout: "Sign out",
  promotions: "Promotions", ranking: "Ranking", bestSellers: "Best Sellers", popular: "Popular games",
  buy: "Buy", rent: "Rent 7 days", addWish: "Add to Wishlist", inWish: "In your Wishlist",
  viewOffer: "See offer", filters: "Filters", platform: "Platform", genre: "Genre", category: "Category", price: "Price",
  clear: "Clear filters", results: "results", vatIncl: "VAT included", checkout: "Proceed to Checkout", total: "Total",
  emptyCart: "Your cart is empty", purchase: "Purchase", rental: "Rental (7 days)", remove: "Remove",
  owned: "Owned", remaining: "left", expired: "Rental expired", downloadNow: "Download Now",
  emptyLib: "You have no games yet", moveToCart: "Move to cart", reviews: "Reviews", writeReview: "Write your review",
  publish: "Post", requirements: "Requirements", min: "Minimum", rec: "Recommended", trailer: "Trailer",
  screenshots: "Screenshots", developer: "Developer", platforms: "Platforms", profile: "Profile", language: "Language",
  save: "Save", pay: "Pay", explore: "Browse catalog", loginRequired: "Sign in to continue",
};
export const DICT = { es, en };
export type TKey = keyof typeof es;

const genreEn: Record<string, string> = { "Acción": "Action", Rol: "RPG", Deportes: "Sports", Aventura: "Adventure", "Móvil": "Mobile" };
export const tv = (lang: Lang, v: string) => (lang === "en" ? genreEn[v] ?? v : v);

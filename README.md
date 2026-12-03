# Playvault Game Market

Crea una aplicación web completa y totalmente funcional llamada "i-GAMERS", una plataforma digital de compra y alquiler de videojuegos para PC, Consolas (PS5, Xbox, Switch) y Móvil.

ESTRUCTURA VISUAL Y DISEÑO (UI):
- Mantén una estética moderna de tienda gaming limpia, con barra lateral izquierda fija con iconos y etiquetas para navegar entre: Inicio, Catálogo, Mi Biblioteca, Descargas y Ajustes (además de un botón discreto en la esquina inferior o cabecera para cambiar a "Vista Administrador").
- Cabecera superior con: perfil de usuario (con botón para Iniciar Sesión / Registrarse o cerrar sesión), el logo "i-GAMERS" centrado, selector de idioma funcional (Español / Inglés que cambie los textos principales de la interfaz), barra de búsqueda en tiempo real con desplegable de resultados, icono de Lista de Deseos (corazón con contador) e icono de Carrito (con contador de ítems).
- En la pantalla de INICIO:
  - Tres botones/pestañas superiores destacados: "Promociones", "Ranking" y "Más Vendidos".
  - Un banner promocional destacado (ej. Counter-Strike 2 o oferta del 20% en juegos de Acción).
  - Parrilla de videojuegos populares con tarjetas visuales atractivas (usa títulos como GTA VI, EA Sports FC 27, Rocket League, Elden Ring, Cyberpunk 2077, Minecraft, etc., con portadas generadas o imágenes placeholder de videojuegos de alta calidad).

FUNCIONALIDADES OBLIGATORIAS DE CLIENTE:
1. Exploración pública sin login obligatorio: Cualquiera puede navegar, buscar y filtrar sin iniciar sesión.
2. Catálogo con filtros reactivos: Panel de filtros por Plataforma (PC, PS5, Xbox, Móvil), Género (Acción, Rol, Deportes, Aventura), Categoría y un deslizador/filtro de Rango de Precio.
3. Ficha Técnica Detallada (al hacer clic en cualquier juego):
   - Título, desarrollador, género, plataformas, capturas, espacio para tráiler, requisitos mínimos y recomendados, y sección interactiva de reseñas donde el usuario puede leer opiniones y publicar una nueva valoración.
   - IMPORTANTE: Muestra únicamente el precio final con IVA incluido (NO mostrar precio sin IVA).
   - Dos botones claramente diferenciados: "Comprar (ej. 59,99 €)" y "Alquilar 7 días (ej. 5,99 €)", además de un botón de "Añadir a Lista de Deseos".
4. Carrito, Control de Sesión y Checkout:
   - El carrito permite ver los juegos añadidos indicando si es "Compra" o "Alquiler (7 días)", modificar cantidades, eliminar ítems y ver el total.
   - Al pulsar "Proceder al Pago", si el usuario no ha iniciado sesión, debe abrirse un modal obligatorio de Login/Registro (simulando control de sesión única).
   - Una vez autenticado, pasa a una pasarela de pago simulada con validación de tarjeta de crédito. Al confirmar el pago, genera un recibo en el historial, añade el juego a "Mi Biblioteca" (mostrando "Propiedad" o "Alquiler: 6 días 23h restantes") y lleva a una pantalla de "Descargar Ahora" con barra de progreso simulada.
5. Área de Usuario (cuando está logueado):
   - Mi Biblioteca, Lista de Deseos (con botón para mover al carrito), Historial de Transacciones/Recibos y Ajustes de Perfil.

FUNCIONALIDADES DEL PANEL DE ADMINISTRADOR (Ruta o botón "Modo Admin"):
- Acceso mediante login de administrador (o botón rápido de demo "Entrar como Admin").
- Dashboard de Métricas: Gráficos y tarjetas con ventas vs. alquileres globales, métricas de los últimos 30 días, juegos más vendidos/alquilados, clientes top y un desglose visual de ventas por Región (Europa, Norteamérica, LATAM, Asia).
- Gestor de Promociones (CMS): Formulario sencillo para crear o editar un banner de oferta (ej. 20% descuento) que se actualice en tiempo real en la pantalla de Inicio.
- Auditoría de Usuarios y Sesiones: Tabla de usuarios registrados y sesiones activas con opción de desactivar cuenta o forzar cierre de sesión.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://playvault-game-market.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c3d36724-0955-490f-9a76-3860db97e09a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

import gta from "../assets/gta.jpg";
import gta2 from "../assets/gta 2.jpg";
import gta3 from "../assets/gta 3.jpg";
import fc from "../assets/fc.jpg";
import fc2 from "../assets/fc 2.jpg";
import fc3 from "../assets/fc 3.jpg";
import rocket from "../assets/rocket.jpg";
import rocket2 from "../assets/rocket 2.jpg";
import rocket3 from "../assets/rocket 3.jpg";
import elden from "../assets/elden.jpg";
import elden2 from "../assets/elden 2.jpg";
import elden3 from "../assets/elden 3.jpg";
import cyber from "../assets/cyber.jpg";
import cyber2 from "../assets/cyber 2.jpg";
import cyber3 from "../assets/cyber 3.jpg";
import blocks from "../assets/blocks.jpg";
import blocks2 from "../assets/blocks 2.jpg";
import blocks3 from "../assets/blocks 3.jpg";
import banner from "../assets/banner.jpg";
import banner2 from "../assets/banner 2.jpg";
import banner3 from "../assets/banner 3.jpg";
import silk from "../assets/silk.jpg";
import silk2 from "../assets/silk 2.jpg";
import silk3 from "../assets/silk 3.jpg";
import racing from "../assets/racing.jpg";
import racing2 from "../assets/racing 2.jpg";
import racing3 from "../assets/racing 3.jpg";

export type Genre = "Acción" | "Rol" | "Deportes" | "Aventura";
export type Platform = "PC" | "PS5" | "Xbox" | "Switch" | "Móvil";
export type Category = "AAA" | "Indie" | "Multijugador" | "Free-to-play";

export const GENRES: Genre[] = ["Acción", "Rol", "Deportes", "Aventura"];
export const PLATFORMS: Platform[] = ["PC", "PS5", "Xbox", "Switch", "Móvil"];
export const CATEGORIES: Category[] = ["AAA", "Indie", "Multijugador", "Free-to-play"];

export interface Game {
  id: string;
  title: string;
  developer: string;
  genre: Genre;
  categories: Category[];
  platforms: Platform[];
  price: number; // final, IVA incluido
  rentPrice: number; // 7 días, IVA incluido
  rating: number;
  year: number;
  cover: string;
  screenshots: string[];
  trailerUrl?: string;
  description: string;
  minReq: string[];
  recReq: string[];
}

const req = (cpu: string, gpu: string, ram: number, disk: number) => [
  `CPU: ${cpu}`,
  `GPU: ${gpu}`,
  `RAM: ${ram} GB`,
  `Almacenamiento: ${disk} GB SSD`,
  "SO: Windows 10/11 64-bit",
];

export const GAMES: Game[] = [
  {
    id: "gta-vi",
    title: "GTA VI",
    developer: "Rockstar Games",
    genre: "Acción",
    categories: ["AAA", "Multijugador"],
    platforms: ["PS5", "Xbox", "PC"],
    price: 79.99,
    rentPrice: 7.99,
    rating: 4.9,
    year: 2026,
    cover: gta,
    screenshots: [gta, gta2, gta3],
    trailerUrl: "https://www.youtube.com/embed/rz1B4B2yBZY",
    description: "Vuelve a Vice City en el mundo abierto más ambicioso jamás creado: crimen, lujo y caos bajo el sol de Leonida.",
    minReq: req("Intel i5-9600K", "RTX 2070", 16, 150),
    recReq: req("Intel i7-12700K", "RTX 4070", 32, 150),
  },
  {
    id: "fc-27",
    title: "EA Sports FC 27",
    developer: "EA Sports",
    genre: "Deportes",
    categories: ["AAA", "Multijugador"],
    platforms: ["PC", "PS5", "Xbox", "Switch"],
    price: 69.99,
    rentPrice: 5.99,
    rating: 4.3,
    year: 2026,
    cover: fc,
    screenshots: [fc, fc2, fc3],
    trailerUrl: "https://www.youtube.com/embed/zEcmpr1Ssr8",
    description: "El fútbol más realista con más de 19.000 jugadores, Ultimate Team y el nuevo modo Carrera.",
    minReq: req("Intel i5-6600K", "GTX 1050 Ti", 8, 100),
    recReq: req("Intel i7-6700", "RTX 2060", 12, 100),
  },
  {
    id: "rocket-league",
    title: "Rocket League",
    developer: "Psyonix",
    genre: "Deportes",
    categories: ["Free-to-play", "Multijugador"],
    platforms: ["PC", "PS5", "Xbox", "Switch"],
    price: 0,
    rentPrice: 0,
    rating: 4.6,
    year: 2015,
    cover: rocket,
    screenshots: [rocket, rocket2, rocket3],
    trailerUrl: "https://www.youtube.com/embed/OmMF9EDbmQQ",
    description: "Fútbol con coches propulsados por cohetes. Partidas rápidas, competitivas y espectaculares.",
    minReq: req("Dual-core 2.5 GHz", "GTX 760", 4, 20),
    recReq: req("Quad-core 3.0 GHz", "GTX 1060", 8, 20),
  },
  {
    id: "elden-ring",
    title: "Elden Ring",
    developer: "FromSoftware",
    genre: "Rol",
    categories: ["AAA"],
    platforms: ["PC", "PS5", "Xbox"],
    price: 59.99,
    rentPrice: 5.99,
    rating: 4.9,
    year: 2022,
    cover: elden,
    screenshots: [elden, elden2, elden3],
    trailerUrl: "https://www.youtube.com/embed/AKXiKBnzpBQ",
    description: "Álzate, Sinluz, y deja que la gracia te guíe en las Tierras Intermedias.",
    minReq: req("Intel i5-8400", "GTX 1060 3GB", 12, 60),
    recReq: req("Intel i7-8700K", "RTX 3060", 16, 60),
  },
  {
    id: "cyberpunk-2077",
    title: "Cyberpunk 2077",
    developer: "CD Projekt Red",
    genre: "Rol",
    categories: ["AAA"],
    platforms: ["PC", "PS5", "Xbox"],
    price: 49.99,
    rentPrice: 4.99,
    rating: 4.5,
    year: 2020,
    cover: cyber,
    screenshots: [cyber, cyber2, cyber3],
    trailerUrl: "https://www.youtube.com/embed/BO8lX3hDU30",
    description: "Mercenario en Night City, una megalópolis obsesionada con el poder, el glamur y las modificaciones corporales.",
    minReq: req("Intel i7-6700", "GTX 1060 6GB", 12, 70),
    recReq: req("Intel i7-12700", "RTX 3070", 16, 70),
  },
  {
    id: "minecraft",
    title: "Minecraft",
    developer: "Mojang Studios",
    genre: "Aventura",
    categories: ["Multijugador", "Indie"],
    platforms: ["PC", "PS5", "Xbox", "Switch", "Móvil"],
    price: 29.99,
    rentPrice: 2.99,
    rating: 4.8,
    year: 2011,
    cover: blocks,
    screenshots: [blocks, blocks2, blocks3],
    trailerUrl: "https://www.youtube.com/embed/MmB9b5njVbA",
    description: "Construye, explora y sobrevive en mundos infinitos hechos de bloques.",
    minReq: req("Intel i3-3210", "Intel HD 4000", 4, 2),
    recReq: req("Intel i5-4690", "GTX 960", 8, 4),
  },
  {
    id: "counter-strike-2",
    title: "Counter-Strike 2",
    developer: "Valve",
    genre: "Acción",
    categories: ["Free-to-play", "Multijugador"],
    platforms: ["PC"],
    price: 0,
    rentPrice: 0,
    rating: 4.4,
    year: 2023,
    cover: banner,
    screenshots: [banner, banner2, banner3],
    trailerUrl: "https://www.youtube.com/embed/c80dVYcL69E",
    description: "El shooter táctico competitivo por excelencia, reconstruido en Source 2.",
    minReq: req("Intel i5-750", "GTX 1050", 8, 85),
    recReq: req("Intel i7-9700", "RTX 3060", 16, 85),
  },
  {
    id: "silksong",
    title: "Hollow Knight: Silksong",
    developer: "Team Cherry",
    genre: "Aventura",
    categories: ["Indie"],
    platforms: ["PC", "Switch", "PS5", "Xbox"],
    price: 19.99,
    rentPrice: 1.99,
    rating: 4.7,
    year: 2025,
    cover: silk,
    screenshots: [silk, silk2, silk3],
    trailerUrl: "https://www.youtube.com/embed/VjIB_91kW3U",
    description: "Explora un reino envuelto en seda y canción como Hornet, princesa protectora.",
    minReq: req("Intel Core 2 Duo", "GTX 560", 4, 8),
    recReq: req("Intel i5", "GTX 1050", 8, 8),
  },
  {
    id: "forza-horizon-6",
    title: "Forza Horizon 6",
    developer: "Playground Games",
    genre: "Deportes",
    categories: ["AAA", "Multijugador"],
    platforms: ["PC", "Xbox", "Móvil"],
    price: 69.99,
    rentPrice: 6.99,
    rating: 4.6,
    year: 2026,
    cover: racing,
    screenshots: [racing, racing2, racing3],
    trailerUrl: "https://www.youtube.com/embed/oYhaW-Vr4wg",
    description: "Carreras de mundo abierto en Japón con cientos de coches legendarios.",
    minReq: req("Intel i5-8400", "GTX 1070", 16, 130),
    recReq: req("Intel i7-10700", "RTX 3070", 16, 130),
  },
];

export const getGame = (id: string) => GAMES.find((g) => g.id === id);
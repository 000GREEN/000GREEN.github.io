export type ProjectCategory = 'todo' | 'ecommerce' | 'interactivo' | 'landing';

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'todo'>;
  categoryLabel: string;
  year: string;
  stack: string;
  description: string;
  impact: string;
  accentHex: string;
  highlights: string[];
  visualKind: 'cyber-store' | 'apparel-lab' | 'landing-studio' | 'mobile-catalog';
}

export interface ServiceOffering {
  id: string;
  index: string;
  title: string;
  timeline: string;
  summary: string;
  quoteBaseId: string;
}

export interface QuoteTypeOption {
  id: string;
  label: string;
  days: string;
}

export const BRAND = {
  name: '000GREEN',
  location: 'Asunción, Paraguay',
  email: '000greeeen@gmail.com',
  instagramHandle: '@000green_',
  instagramUrl: 'https://instagram.com/000green_',
  logoSrc: './assets/aistudio/862063659_1697145255304697_6128105736949461467_n_f3ff5d9d.jpg',
  youtubeTrackId: 'NFa7KlLyzGY',
  youtubeStartSeconds: 503,
};

export const SERVICES: ServiceOffering[] = [
  {
    id: 'landing',
    index: '01.',
    title: 'Landing Pages Animadas',
    timeline: 'Entrega en 3–5 días',
    summary:
      'Páginas de alto impacto con tipografía editorial, microinteracciones fluidas y carga instantánea diseñadas para presentar tu proyecto o servicio.',
    quoteBaseId: 'landing',
  },
  {
    id: 'ecommerce',
    index: '02.',
    title: 'Tiendas Online a Medida',
    timeline: 'Entrega en 5–8 días',
    summary:
      'Catálogos interactivos con carrito inteligente, selección de talles o variantes y pedidos enviados directo a tu Instagram o correo electrónico.',
    quoteBaseId: 'ecommerce',
  },
  {
    id: 'interactive',
    index: '03.',
    title: 'Sitios Interactivos & 3D',
    timeline: 'Entrega en 6–9 días',
    summary:
      'Experiencias web con objetos tridimensionales ligeros, cursores reactivos y fondos dinámicos que responden al movimiento en 60 FPS.',
    quoteBaseId: 'interactive',
  },
  {
    id: 'portfolio',
    index: '04.',
    title: 'Portafolios & Identidad Web',
    timeline: 'Entrega en 4–6 días',
    summary:
      'Espacios curados para creadores, estudios y marcas independientes con modo blanco/oscuro, galerías modales y diseño pensado desde cero.',
    quoteBaseId: 'portfolio',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'aura-store',
    title: 'Aura Verde — Tienda Editorial',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce',
    year: '2026',
    stack: 'React · TypeScript · Tailwind',
    description:
      'Tienda online completa con carrito lateral deslizante, vista rápida de productos y cierre directo por Instagram o Gmail en un solo clic.',
    impact: '+48% conversión en pedidos directos',
    accentHex: '#16A34A',
    highlights: [
      'Catálogo filtrable con búsqueda instantánea',
      'Carrito persistente sin recargas de página',
      'Flujo móvil optimizado para compras rápidas',
    ],
    visualKind: 'cyber-store',
  },
  {
    id: 'prisma-3d',
    title: 'Prisma 360 — Vitrina Espacial',
    category: 'interactivo',
    categoryLabel: 'Interactivo',
    year: '2026',
    stack: 'CSS 3D · Física de Inercia · React',
    description:
      'Escenario web ultraligero con piezas interactivas manipulables en 360 grados sin librerías pesadas ni bloqueos al navegar.',
    impact: 'Carga total menor a 200 KB',
    accentHex: '#0D9488',
    highlights: [
      'Rotación 3D fluida con ratón o pantalla táctil',
      'Física con impulso e inercia natural a 60 FPS',
      'Compatible con cualquier teléfono o computadora',
    ],
    visualKind: 'apparel-lab',
  },
  {
    id: 'estudio-norte',
    title: 'Estudio Norte — Lanzamiento',
    category: 'landing',
    categoryLabel: 'Landing Page',
    year: '2025',
    stack: 'Vite · Motion Primitives · Tipografía Editorial',
    description:
      'Landing page diseñada con ritmo narrativo, animaciones progresivas al hacer scroll y botones magnéticos enfocados en captar clientes.',
    impact: '99/100 en rendimiento web',
    accentHex: '#22C55E',
    highlights: [
      'Jerarquía tipográfica clara y sin plantillas genéricas',
      'Animaciones ligeras aceleradas por GPU',
      'Formulario conectado directo a correo oficial',
    ],
    visualKind: 'landing-studio',
  },
  {
    id: 'botanica-py',
    title: 'Botánica PY — Catálogo Vivo',
    category: 'ecommerce',
    categoryLabel: 'E-Commerce',
    year: '2025',
    stack: 'Mobile-First · Modo Dual · React',
    description:
      'Catálogo ligero pensado para emprendimientos locales que venden por redes sociales y necesitan mostrar precios y stock con claridad.',
    impact: '3x más consultas desde Instagram',
    accentHex: '#15803D',
    highlights: [
      'Fichas detalladas con cambio escritorio/móvil',
      'Tema claro luminoso y tema oscuro con contraste alto',
      'Botones directos a Instagram y Gmail sin intermediarios',
    ],
    visualKind: 'mobile-catalog',
  },
];

export const QUOTE_TYPES: QuoteTypeOption[] = [
  { id: 'landing', label: 'Landing Page Animada', days: '3–5 días' },
  { id: 'ecommerce', label: 'Tienda Online', days: '5–8 días' },
  { id: 'interactive', label: 'Sitio Web Interactivo / 3D', days: '6–9 días' },
  { id: 'portfolio', label: 'Portafolio Digital', days: '4–6 días' },
  { id: 'other', label: 'Otro', days: 'A medida' },
];

import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { articles } from './content';
import { feedUpdatedAt, newsFeed } from './news-feed';
import { auth, createUserWithEmailAndPassword, googleProvider, isFirebaseConfigured, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile } from './firebase';
import { uDeChileRoster, fitRosterLineup } from './club-rosters';
import { resolveChunchoRoute } from './navigation';
import { LiveLineupPage, LiveLineupScreen, LiveMatchBanner } from './LiveLineup';
import { liveMatch } from './live-lineup';
import './styles.css';

const navItems = [
  ['/', 'Inicio'],
  ['/memoria', 'El Club'],
  ['/actualidad', 'Noticias'],
  ['/datos', 'Partidos'],
  ['/soy-dt', 'Soy DT'],
  ['/escuelas', 'Escuelas'],
  ['/abonos', 'Abonos'],
  ['/tienda', 'Tienda'],
];

const club = {
  id: 'u-de-chile',
  name: 'Universidad de Chile',
  mark: 'U',
  city: 'Santiago',
  primary: '#1b63ff',
  navy: '#0e3594',
  light: '#bae6fd',
  accent: '#38bdf8',
};

const clubMedia = {
  frame: 'hinchada',
  image: '/assets/home-tribuna-banderas.jpg',
  alt: 'Hinchada de Universidad de Chile con banderas azules y rojas en la tribuna',
  caption: 'LA HINCHADA · EL BULLA',
  credit: 'Postal de la hinchada azul · archivo editorial',
};

const sectionMedia = {
  memoria: {
    image: '/assets/news-oct2026/u-nublense-festejo-oct12.jpg',
    alt: 'Un jugador de Universidad de Chile corre con los brazos en alto frente a la hinchada en El Teniente, en el 6–0 a Ñublense del 12 de octubre de 2026',
    credit: 'Archivo · 6–0 a Ñublense, El Teniente, 12/10/2026',
  },
  escuelas: {
    image: '/assets/u-de-chile-plantel-retratos.webp',
    alt: 'Plantel de Universidad de Chile reunido de noche, con el arquero de verde',
    credit: 'Plantel de Universidad de Chile · archivo editorial',
  },
  abonos: {
    image: '/assets/tifo.png',
    alt: 'Tifo azul de la hinchada de Universidad de Chile cubriendo la tribuna, visto desde el aire',
    credit: 'Postal del tifo azul · archivo editorial',
  },
  tienda: {
    image: '/assets/u-la-serena-accion.jpg',
    alt: 'Jugador de Universidad de Chile con la camiseta alternativa amarilla disputa el balón',
    credit: 'Camiseta alternativa en acción · archivo editorial',
  },
};

const clubProfile = {
  identity: 'EL BULLA · SANTIAGO',
  tagline: '100% AZUL · UNA HINCHADA QUE NO CAMINA SOLA',
  description: 'La U se reconoce en su azul, su gente y una historia universitaria que se transformó en pasión popular. Este Sendero sigue a Universidad de Chile, no al ruido.',
  clubNote: 'Identidad 100% azul, raíz universitaria y una hinchada que acompaña en cualquier cancha.',
  coverCaption: 'EL BULLA',
  historyTitle: 'Una historia que se canta en azul.',
  historyLead: 'De la vida universitaria a una comunidad que cruza generaciones: la historia de la U se cuenta tanto en la cancha como en la tribuna.',
  sourceLabel: 'Universidad de Chile · historia institucional',
  sourceUrl: 'https://www.udechile.cl/noticias/99-anos-de-historia-azul-este-domingo-universidad-de-chile-celebra-un-nuevo-aniversario',
  facts: [
    ['1927', 'El origen', 'El Club Universitario de Deportes nace como raíz institucional de Universidad de Chile.'],
    ['1940', 'Primera estrella', 'La U consigue su primer campeonato profesional.'],
    ['1960s', 'Ballet Azul', 'Una generación convierte su fútbol en una referencia para el país.'],
    ['1994', 'Regreso a la cima', 'Una nueva generación vuelve a coronarse tras 25 años.'],
    ['2011', 'Noche continental', 'La U gana invicta la Copa Sudamericana y levanta su primer título internacional.'],
    ['2026', 'Campaña azul', 'Con 54 puntos en 28 fechas sigue segunda y con el Chile 2. Clasificada a semifinales de Copa Chile tras remontar 4–0 a Antofagasta en Santa Laura.'],
    ['2027', 'Cien años', 'El club se acerca a su centenario, con nuevas historias todavía por escribir.'],
  ],
};

const clubDirectory = {
  site: 'https://www.udechile.cl/',
  shop: 'https://tienda.udechile.cl/',
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/udechileoficial/' },
    { label: 'X', url: 'https://twitter.com/udechile' },
    { label: 'YouTube', url: 'https://www.youtube.com/user/canaludechileoficial' },
  ],
  fan: 'El Var Azul',
};

// Tabla al cierre del partido de la U en El Teniente (21 nov 2026, 20:05).
// Incluye viernes 20 y el sábado ya jugado. El domingo siguen Colo-Colo–UC, Huachipato–Concepción y Limache–La Serena.
const leagueStandings2026 = [
  { id: 'colo-colo', name: 'Colo-Colo', played: 27, wins: 19, draws: 4, losses: 4, goalDifference: 29, points: 61, city: 'Macul' },
  { id: 'u-de-chile', name: 'Universidad de Chile', played: 28, wins: 16, draws: 6, losses: 6, goalDifference: 26, points: 54, city: 'Santiago' },
  { id: 'u-catolica', name: 'Universidad Católica', played: 27, wins: 15, draws: 4, losses: 8, goalDifference: 19, points: 49, city: 'Santiago' },
  { id: 'coquimbo', name: 'Coquimbo Unido', played: 28, wins: 12, draws: 5, losses: 11, goalDifference: 4, points: 41, city: 'Coquimbo' },
  { id: 'deportes-limache', name: 'Deportes Limache', played: 27, wins: 12, draws: 4, losses: 11, goalDifference: 8, points: 40, city: 'Limache' },
  { id: 'everton', name: 'Everton', played: 28, wins: 11, draws: 7, losses: 10, goalDifference: 7, points: 40, city: 'Viña del Mar' },
  { id: 'palestino', name: 'Palestino', played: 28, wins: 11, draws: 5, losses: 12, goalDifference: 0, points: 38, city: 'La Cisterna' },
  { id: 'deportes-concepcion', name: 'Deportes Concepción', played: 27, wins: 11, draws: 5, losses: 11, goalDifference: 0, points: 38, city: 'Concepción' },
  { id: 'la-serena', name: 'Deportes La Serena', played: 27, wins: 9, draws: 10, losses: 8, goalDifference: -2, points: 37, city: 'La Serena' },
  { id: 'huachipato', name: 'Huachipato', played: 27, wins: 10, draws: 6, losses: 11, goalDifference: -6, points: 36, city: 'Talcahuano' },
  { id: 'nublense', name: 'Ñublense', played: 27, wins: 9, draws: 8, losses: 10, goalDifference: -10, points: 35, city: 'Chillán' },
  { id: 'ohiggins', name: "O'Higgins", played: 28, wins: 9, draws: 4, losses: 15, goalDifference: -11, points: 31, city: 'Rancagua' },
  { id: 'cobresal', name: 'Cobresal', played: 28, wins: 8, draws: 6, losses: 14, goalDifference: -9, points: 30, city: 'El Salvador' },
  { id: 'audax', name: 'Audax Italiano', played: 28, wins: 7, draws: 9, losses: 12, goalDifference: -10, points: 30, city: 'La Florida' },
  { id: 'la-calera', name: 'Unión La Calera', played: 28, wins: 7, draws: 6, losses: 15, goalDifference: -18, points: 27, city: 'La Calera' },
  { id: 'u-de-concepcion', name: 'Universidad de Concepción', played: 27, wins: 7, draws: 5, losses: 15, goalDifference: -27, points: 26, city: 'Concepción' },
].sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference).map((row, index) => ({ ...row, position: index + 1 }));

const uStanding = leagueStandings2026.find((row) => row.id === club.id);

// Último resultado y partidos recientes de Universidad de Chile (corte 21 de noviembre de 2026, 20:05).
const uPrimeraFixtures = [
  {
    id: 'f28-ohiggins-u',
    competition: 'LIGA DE PRIMERA',
    home: "O'Higgins",
    away: 'Universidad de Chile',
    score: '0–1',
    status: 'final',
    detail: 'Eduardo Vargas 75′ · Lichnovsky expulsado al 52′ · La U llega a 54 puntos y sigue con el Chile 2',
    venue: 'Estadio El Teniente (Rancagua)',
    date: '2026-11-21',
    time: '18:00',
    round: 'FECHA 28',
    leg: 'FECHA 28',
    badge: '★ Gol de Turboman, de cumpleaños · 54 pts (+26 DG)',
  },
  {
    id: 'f27-u-cobresal',
    competition: 'LIGA DE PRIMERA',
    home: 'Universidad de Chile',
    away: 'Cobresal',
    score: '2–1',
    status: 'final',
    detail: 'Steffan Pino (e.c.) 14′, Igor Lichnovsky 90′ (asist. Arce); Benjamín Valenzuela 90+3′',
    venue: 'Estadio El Teniente (Rancagua)',
    date: '2026-11-08',
    time: '17:30',
    round: 'FECHA 27',
    leg: 'FECHA 27',
    badge: '★ Triunfo en el minuto 90 · La U llega a 51 puntos (+25 DG)',
  },
  {
    id: 'f26-uc-u',
    competition: 'LIGA DE PRIMERA',
    home: 'Universidad Católica',
    away: 'Universidad de Chile',
    score: '1–0',
    status: 'final',
    detail: 'Clásico Universitario 203 · Clemente Montes 4′',
    venue: 'Claro Arena (Las Condes)',
    date: '2026-11-01',
    time: '17:30',
    round: 'FECHA 26',
    leg: 'FECHA 26',
  },
  {
    id: 'f25-u-everton',
    competition: 'LIGA DE PRIMERA',
    home: 'Universidad de Chile',
    away: 'Everton',
    score: '4–1',
    status: 'final',
    detail: 'Triplete de Eduardo Vargas (29′, 45+4′ y 81′) y Agustín Arce 57′ · 4 asistencias de Guerrero',
    venue: 'Estadio El Teniente (Rancagua)',
    date: '2026-10-26',
    time: '20:00',
    round: 'FECHA 25',
    leg: 'FECHA 25',
    badge: '★ Triplete de Vargas y póker de asistencias de Guerrero',
  },
  {
    id: 'f24-u-nublense',
    competition: 'LIGA DE PRIMERA',
    home: 'Universidad de Chile',
    away: 'Ñublense',
    score: '6–0',
    status: 'final',
    detail: 'Guerrero 12′ y 37′, Arce 57′, Reyna 73′, Vargas 75′, Hormazábal 86′ · roja a Calderón',
    venue: 'Estadio El Teniente (Rancagua)',
    date: '2026-10-12',
    time: '17:00',
    round: 'FECHA 24',
    leg: 'FECHA 24',
    badge: '★ Mayor goleada azul del campeonato',
  },
  {
    id: 'f23-serena-u',
    competition: 'LIGA DE PRIMERA',
    home: 'Deportes La Serena',
    away: 'Universidad de Chile',
    score: '0–3',
    status: 'final',
    detail: 'Arce 47′, Hormazábal 54′ y Lichnovsky 90+4′ · arco en cero en La Portada',
    venue: 'Estadio La Portada (La Serena)',
    date: '2026-09-13',
    time: '17:30',
    round: 'FECHA 23',
    leg: 'FECHA 23',
  },
];

// Campaña de Universidad de Chile en Copa Chile 2026 (clasificada a semifinales).
const uCopaChileFixtures = [
  {
    id: 'antofagasta-u-cuartos-vuelta',
    tie: 'Cuartos · Antofagasta / Universidad de Chile',
    leg: 'CUARTOS · VUELTA',
    date: '2026-11-05',
    time: '19:00',
    home: 'Universidad de Chile',
    away: 'Deportes Antofagasta',
    score: '4–0',
    status: 'final',
    detail: 'Rivero 45+2′ y 57′, Arce 77′, Vargas 79′ · global 4–2, ¡la U avanza a semifinales!',
    venue: 'Estadio Santa Laura (Independencia)',
  },
  {
    id: 'antofagasta-u-cuartos-ida',
    tie: 'Cuartos · Antofagasta / Universidad de Chile',
    leg: 'CUARTOS · IDA',
    date: '2026-10-07',
    time: '19:00',
    home: 'Deportes Antofagasta',
    away: 'Universidad de Chile',
    score: '2–0',
    status: 'final',
    detail: 'Tapia y Bandez · serie remontada luego en Santa Laura',
    venue: 'Regional Calvo y Bascuñán',
  },
  {
    id: 'u-everton-vuelta',
    tie: 'Octavos · Everton / Universidad de Chile',
    leg: 'OCTAVOS · VUELTA',
    date: '2026-09-27',
    time: '17:30',
    home: 'Universidad de Chile',
    away: 'Everton',
    score: '1–1',
    status: 'final',
    detail: 'Vargas 45+3′ y Montiel 56′ · global 2–1, clasifica la U',
    venue: 'Estadio Nacional Julio Martínez Prádanos',
  },
  {
    id: 'everton-u-ida',
    tie: 'Octavos · Everton / Universidad de Chile',
    leg: 'OCTAVOS · IDA',
    date: '2026-09-24',
    time: '20:30',
    home: 'Everton',
    away: 'Universidad de Chile',
    score: '0–1',
    status: 'final',
    detail: 'Lucero 62′. Suspendido en Sausalito y cerrado el 27/09 en el Nacional',
    venue: 'Sausalito · cierre en el Nacional',
  },
];

const focusFixture = uPrimeraFixtures[0];

function normalizeText(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function normalizeKey(value) {
  return normalizeText(value).replace(/[^a-z0-9]/g, '');
}

function isUniversidadDeChile(name) {
  return normalizeKey(name) === 'universidaddechile';
}

function fixtureShortName(name) {
  if (isUniversidadDeChile(name)) return 'U';
  return String(name || '').replace(/^Deportes /, '').toUpperCase();
}

function getClubSearchUrl() {
  return `https://news.google.com/search?q=${encodeURIComponent(`${club.name} fútbol Chile`)}&hl=es-419&gl=CL&ceid=CL:es-419`;
}

function officialSiteSearch(terms) {
  const domain = new URL(clubDirectory.site).hostname.replace(/^www\./, '');
  return `https://www.google.com/search?q=${encodeURIComponent(`site:${domain} ${club.name} ${terms}`)}`;
}

function youtubeSearch(terms = '') {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${terms} ${club.name} Chile`)}`;
}

function socialSearch(network) {
  const domains = { Instagram: 'instagram.com', Facebook: 'facebook.com', X: 'x.com', TikTok: 'tiktok.com' };
  const domain = domains[network] || 'instagram.com';
  return `https://www.google.com/search?q=${encodeURIComponent(`site:${domain} ${club.name} oficial`)}`;
}

const dtPlayers = [
  { id: 'castellon', name: 'Gabriel Castellón', short: 'Castellón', role: 'POR', rating: 82, points: 86, note: 'Arco en cero', portrait: '/assets/players/castellon-oficial.png' },
  { id: 'ramirez', name: 'Nicolás Ramírez', short: 'N. Ramírez', role: 'DFC', rating: 78, points: 74, note: 'Cierre y anticipo', portrait: '/assets/players/ramirez-oficial.png' },
  { id: 'zaldivia', name: 'Matías Zaldivia', short: 'Zaldivia', role: 'DFC', rating: 80, points: 79, note: 'Liderazgo', portrait: '/assets/players/zaldivia-oficial.png' },
  { id: 'tamayo', name: 'Bianneider Tamayo', short: 'Tamayo', role: 'DFC', rating: 76, points: 72, note: 'Duelos ganados', portrait: '/assets/players/tamayo-oficial.png' },
  { id: 'hormazabal', name: 'Fabián Hormazábal', short: 'Hormazábal', role: 'MED', rating: 84, points: 92, note: 'Gol de taco', portrait: '/assets/players/hormazabal-oficial.png' },
  { id: 'poblete', name: 'Israel Poblete', short: 'Poblete', role: 'MED', rating: 79, points: 77, note: 'Equilibrio', portrait: '/assets/players/poblete-oficial.png' },
  { id: 'reinhart', name: 'Tobías Reinhart', short: 'Reinhart', role: 'MED', rating: 77, points: 74, note: 'Recorrido', portrait: '/assets/players/reinhart-oficial.png' },
  { id: 'guerrero', name: 'Maximiliano Guerrero', short: 'Guerrero', role: 'MED', rating: 83, points: 88, note: 'Asistencia' },
  { id: 'reyna', name: 'Gonzalo Reyna', short: 'Reyna', role: 'DEL', rating: 75, points: 71, note: 'Presión alta', portrait: '/assets/players/reyna-oficial.png' },
  { id: 'vargas', name: 'Eduardo Vargas', short: 'E. Vargas', role: 'DEL', rating: 86, points: 92, note: 'Triplete vs Everton', portrait: '/assets/players/vargas-oficial.png' },
  { id: 'arce', name: 'Agustín Arce', short: 'Arce', role: 'DEL', rating: 86, points: 96, note: 'Gol y asistencia', portrait: '/assets/players/arce-oficial.png' },
  { id: 'aranguiz', name: 'Charles Aránguiz', short: 'Aránguiz', role: 'MED', rating: 84, points: 83, note: 'Pase vertical', portrait: '/assets/players/aranguiz-oficial.png' },
  { id: 'altamirano', name: 'Javier Altamirano', short: 'Altamirano', role: 'MED', rating: 80, points: 78, note: 'Cambio de ritmo', portrait: '/assets/players/altamirano-oficial.png' },
  { id: 'fernandez', name: 'Nicolás Fernández', short: 'N. Fernández', role: 'DFC', rating: 78, points: 76, note: 'Velocidad', portrait: '/assets/players/fernandez-oficial.png' },
  { id: 'morales', name: 'Marcelo Morales', short: 'Morales', role: 'MED', rating: 77, points: 73, note: 'Proyección', portrait: '/assets/players/morales-oficial.png' },
  { id: 'lucero', name: 'Juan Martín Lucero', short: 'Lucero', role: 'DEL', rating: 81, points: 80, note: 'Juego aéreo', portrait: '/assets/players/lucero-oficial.png' },
];

const dtFormations = {
  '3-4-3': {
    label: '3–4–3',
    slots: [
      { key: 'POR', role: 'POR', label: 'Arquero', gridColumn: '5 / span 4', gridRow: '4' },
      ...[2, 5, 8].map((column, index) => ({ key: `DFC-${index + 1}`, role: 'DFC', label: 'Central', gridColumn: `${column} / span 3`, gridRow: '3' })),
      ...[1, 4, 7, 10].map((column, index) => ({ key: `MED-${index + 1}`, role: 'MED', label: 'Volante', gridColumn: `${column} / span 3`, gridRow: '2' })),
      ...[2, 5, 8].map((column, index) => ({ key: `DEL-${index + 1}`, role: 'DEL', label: 'Delantero', gridColumn: `${column} / span 3`, gridRow: '1' })),
    ],
  },
  '4-3-3': {
    label: '4–3–3',
    slots: [
      { key: 'POR', role: 'POR', label: 'Arquero', gridColumn: '5 / span 4', gridRow: '4' },
      ...[1, 4, 7, 10].map((column, index) => ({ key: `DFC-${index + 1}`, role: 'DFC', label: index === 0 || index === 3 ? 'Lateral' : 'Central', gridColumn: `${column} / span 3`, gridRow: '3' })),
      ...[2, 5, 8].map((column, index) => ({ key: `MED-${index + 1}`, role: 'MED', label: 'Volante', gridColumn: `${column} / span 3`, gridRow: '2' })),
      ...[2, 5, 8].map((column, index) => ({ key: `DEL-${index + 1}`, role: 'DEL', label: index === 1 ? 'Centrodelantero' : 'Extremo', gridColumn: `${column} / span 3`, gridRow: '1' })),
    ],
  },
  '4-4-2': {
    label: '4–4–2',
    slots: [
      { key: 'POR', role: 'POR', label: 'Arquero', gridColumn: '5 / span 4', gridRow: '4' },
      ...[1, 4, 7, 10].map((column, index) => ({ key: `DFC-${index + 1}`, role: 'DFC', label: index === 0 || index === 3 ? 'Lateral' : 'Central', gridColumn: `${column} / span 3`, gridRow: '3' })),
      ...[1, 4, 7, 10].map((column, index) => ({ key: `MED-${index + 1}`, role: 'MED', label: 'Volante', gridColumn: `${column} / span 3`, gridRow: '2' })),
      ...[3, 7].map((column, index) => ({ key: `DEL-${index + 1}`, role: 'DEL', label: 'Delantero', gridColumn: `${column} / span 3`, gridRow: '1' })),
    ],
  },
  '4-5-1': {
    label: '4–5–1',
    slots: [
      { key: 'POR', role: 'POR', label: 'Arquero', gridColumn: '5 / span 4', gridRow: '4' },
      ...[1, 4, 7, 10].map((column, index) => ({ key: `DFC-${index + 1}`, role: 'DFC', label: index === 0 || index === 3 ? 'Lateral' : 'Central', gridColumn: `${column} / span 3`, gridRow: '3' })),
      ...[2, 4, 6, 8, 10].map((column, index) => ({ key: `MED-${index + 1}`, role: 'MED', label: 'Volante', gridColumn: `${column} / span 2`, gridRow: '2' })),
      { key: 'DEL-1', role: 'DEL', label: 'Delantero', gridColumn: '5 / span 4', gridRow: '1' },
    ],
  },
};

const initialLineup = ['castellon', 'ramirez', 'zaldivia', 'tamayo', 'hormazabal', 'poblete', 'reinhart', 'guerrero', 'reyna', 'vargas', 'arce'];

const getRoute = () => {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const path = hash.split('?')[0];
  return path.startsWith('/') ? path : `/${path}`;
};

function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial; } catch { return initial; }
  });
  const [error, setError] = useState(false);
  function update(next) {
    setValue(next);
    try { localStorage.setItem(key, JSON.stringify(next)); setError(false); } catch { setError(true); }
  }
  return [value, update, error];
}

function firebaseAuthError(error) {
  const messages = {
    'auth/email-already-in-use': 'Ya existe una cuenta con ese email. Prueba iniciar sesión.',
    'auth/invalid-email': 'Revisa el formato del email.',
    'auth/weak-password': 'Usa una contraseña de al menos 6 caracteres.',
    'auth/invalid-credential': 'Email o contraseña incorrectos.',
    'auth/user-disabled': 'Esta cuenta está deshabilitada.',
    'auth/too-many-requests': 'Hubo varios intentos seguidos. Espera un momento y vuelve a probar.',
    'auth/network-request-failed': 'No pudimos conectar con Firebase. Revisa tu conexión.',
    'auth/popup-closed-by-user': 'Cerraste la ventana de acceso.',
    'auth/popup-blocked': 'Tu navegador bloqueó la ventana. Permite las ventanas emergentes y vuelve a probar.',
    'auth/unauthorized-domain': 'Este dominio todavía no está autorizado en Firebase Authentication.',
    'auth/operation-not-allowed': 'Este método de acceso aún no está activado en Firebase.',
  };
  return messages[error?.code] || 'No pudimos completar el acceso. Vuelve a intentarlo.';
}

function RouteLink({ to, children, className = '', onClick, ...props }) {
  return <a {...props} href={`#${to}`} className={className} onClick={onClick}>{children}</a>;
}

function TeamCrest({ className = 'team-crest' }) {
  return <span className={className} aria-hidden="true"><img src="/assets/clubs/u-de-chile.svg" alt="" decoding="async" /></span>;
}

function AppLoading() {
  return (
    <div className="app-loading" role="status" aria-live="polite" aria-label="Preparando El Sendero del Chuncho">
      <div className="app-loading-glow" />
      <div className="app-loading-card">
        <img className="app-loading-logo" src="/assets/logo-sendero-del-chuncho.png" alt="El Sendero del Chuncho" />
        <span className="eyebrow">UNIVERSIDAD DE CHILE · TEMPORADA 2026</span>
        <h1>Abriendo<br /><em>el Sendero.</em></h1>
        <p>Noticias, análisis táctico, historia y pizarra de Universidad de Chile.</p>
        <div className="app-loading-progress" aria-hidden="true"><span /></div>
        <small>100% AZUL · ANÁLISIS · NOTICIAS</small>
      </div>
    </div>
  );
}

function NewsLoadingCards() {
  return (
    <div className="source-news-grid loading-news-grid" role="status" aria-label="Cargando noticias de Universidad de Chile">
      {[0, 1, 2, 3].map((item) => (
        <article className="source-news-card loading-news-card" key={item} aria-hidden="true">
          <div className="loading-line loading-news-meta"><i /></div>
          <div className="loading-news-main"><span className="loading-news-crest" /><div><i className="loading-line" /><i className="loading-line short" /><i className="loading-line" /></div></div>
          <div className="loading-line loading-news-footer"><i /></div>
        </article>
      ))}
    </div>
  );
}

function ArticleLink({ article, children, className = '' }) {
  return <RouteLink to={`/articulo/${article.id}`} className={className}>{children || article.title}</RouteLink>;
}

function FeedLink({ item, className, children }) {
  if (item.articleId) {
    return <RouteLink to={`/articulo/${item.articleId}`} className={className}>{children}</RouteLink>;
  }
  return <a className={className} href={item.sourceUrl} target="_blank" rel="noreferrer">{children}</a>;
}

function Brand() {
  return (
    <RouteLink to="/" className="brand" aria-label="El Sendero del Chuncho · Inicio">
      <img className="brand-logo" src="/assets/logo-sendero-del-chuncho.png" alt="" />
      <span>
        <small>UNIVERSIDAD DE CHILE · ANÁLISIS · NOTICIAS</small>
        <strong>EL SENDERO <em>DEL CHUNCHO</em></strong>
      </span>
    </RouteLink>
  );
}

function MatchdayStrip() {
  const focus = focusFixture;
  const homeIsU = isUniversidadDeChile(focus.home);
  const awayIsU = isUniversidadDeChile(focus.away);
  const isLive = liveMatch.isLive && liveMatch.id === focus.id;
  const isScheduled = focus.status === 'scheduled' && !isLive;
  const stripLabel = isLive ? 'Partido en vivo de Universidad de Chile' : isScheduled ? 'Próximo partido de Universidad de Chile' : 'Último resultado de Universidad de Chile';
  return (
    <aside className="matchday-strip" aria-label={stripLabel}>
      <div className="shell matchday-inner">
        <div className="matchday-live"><span className="live-pulse" />{isLive ? 'EN VIVO' : isScheduled ? 'PRÓXIMO PARTIDO' : 'ÚLTIMO RESULTADO'}</div>
        <div className="matchday-competition">{focus.competition} · {focus.leg}</div>
        <div className="matchday-teams">
          {homeIsU && <TeamCrest className="matchday-crest" />}
          <b>{fixtureShortName(focus.home)}</b>
          <strong className="matchday-score">{isLive ? `${liveMatch.score.home}–${liveMatch.score.away}` : isScheduled ? 'VS' : focus.score}</strong>
          {awayIsU && <TeamCrest className="matchday-crest" />}
          <b>{fixtureShortName(focus.away)}</b>
        </div>
        <div className="matchday-meta">{isLive ? `${liveMatch.period} ${liveMatch.minute} · ${focus.venue} · Sin cambios` : isScheduled ? `Sáb 21 nov, ${focus.time} · ${focus.venue} · Por el Chile 2` : focus.detail}</div>
        {isLive
          ? <RouteLink to="/en-vivo" className="matchday-action">ALINEACIONES <span>↗</span></RouteLink>
          : <RouteLink to="/datos" className="matchday-action">VER PARTIDOS <span>↗</span></RouteLink>}
      </div>
    </aside>
  );
}

function BottomNavIcon({ name }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9Z" /><path d="M9 21v-6h6v6" /></>,
    news: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 8h7M7 12h10M7 16h6M17 8h.01" /></>,
    table: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 7h8M8 11h8M8 15h8M8 19h5" /></>,
    tactics: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8" cy="10" r="1.5" /><circle cx="16" cy="15" r="1.5" /><path d="m9.5 11 5 3M16 8v4M14 8h4" /></>,
  };
  return <svg className="bottom-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function MobileBottomNav({ route }) {
  const shortcuts = [
    ['/', 'Inicio', 'home'],
    ['/actualidad', 'Noticias', 'news'],
    ['/datos', 'Tabla', 'table'],
    ['/soy-dt', 'Soy DT', 'tactics'],
  ];
  return (
    <div className="mobile-bottom-nav" role="navigation" aria-label="Navegación rápida">
      {shortcuts.map(([path, label, icon]) => (
        <RouteLink key={path} to={path} className={`bottom-nav-item ${route === path ? 'active' : ''}`}>
          <BottomNavIcon name={icon} />
          <span>{label}</span>
        </RouteLink>
      ))}
      <RouteLink to="/memoria" className={`bottom-nav-item bottom-team-item ${route === '/memoria' ? 'active' : ''}`} aria-label="El Club · Universidad de Chile">
        <TeamCrest className="bottom-team-crest" />
        <span>El Club</span>
      </RouteLink>
    </div>
  );
}

function Header({ route }) {
  const [open, setOpen] = useState(false);
  const edition = new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()).replace('.', '').toUpperCase();
  return (
    <>
      <div className="topline">
        <div className="shell">
          <span>EL SENDERO DEL CHUNCHO · UNIVERSIDAD DE CHILE</span>
          <span>SANTIAGO, CHILE <b>•</b> EDICIÓN {edition}</span>
        </div>
      </div>
      <header className="site-header">
        <div className="shell header-row">
          <Brand />
          <button className="menu-toggle" aria-label="Abrir navegación" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '×' : '☰'}</button>
          <nav className={open ? 'open' : ''} aria-label="Principal">
            {navItems.map(([path, label]) => (
              <RouteLink
                key={path}
                to={path}
                aria-current={route === path ? 'page' : undefined}
                className={`${route === path ? 'active ' : ''}${path === '/soy-dt' ? 'nav-dt' : ''}`}
                onClick={() => setOpen(false)}
              >
                {label}
              </RouteLink>
            ))}
          </nav>
          <div className="header-actions">
            <RouteLink to="/actualidad" className="header-search" aria-label="Buscar noticias">
              <span>⌕</span>
              <small>BUSCAR</small>
            </RouteLink>
          </div>
        </div>
      </header>
      <MatchdayStrip />
      <MobileBottomNav route={route} />
    </>
  );
}

function Footer() {
  const shortNames = { Instagram: 'IG', X: 'X', YouTube: 'YT' };
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="fc-footer">
      <div className="shell footer-main fc-footer-main">
        <div className="fc-footer-brand">
          <Brand />
          <p>Fútbol, análisis táctico, noticias, memoria y debate para quienes viven la pasión de Universidad de Chile.</p>
          <span className="fc-footer-badge">EDICIÓN INDEPENDIENTE AZUL · TEMPORADA 2026</span>
        </div>
        <div className="footer-column fc-footer-col">
          <h4 className="footer-heading">Secciones</h4>
          <div className="footer-nav-links" aria-label="Secciones">
            <RouteLink to="/soy-dt"><span>→</span> Soy DT</RouteLink>
            <RouteLink to="/comunidad"><span>→</span> Tribuna</RouteLink>
            <RouteLink to="/datos"><span>→</span> Partidos y Tabla</RouteLink>
            <RouteLink to="/actualidad"><span>→</span> Radar de Noticias</RouteLink>
          </div>
        </div>
        <div className="footer-column fc-footer-col">
          <h4 className="footer-heading">Universidad de Chile</h4>
          <div className="footer-team-links fc-team-links">
            <RouteLink to="/memoria" className="inline-link">Historia y plantel 2026 →</RouteLink>
            <a className="footer-team-site fc-team-btn" href={clubDirectory.site} target="_blank" rel="noreferrer">
              <TeamCrest className="fc-footer-crest" />
              <span>{club.name} · Sitio Oficial ↗</span>
            </a>
            <div className="footer-social fc-social-row" aria-label="Redes oficiales de Universidad de Chile">
              {clubDirectory.socials.map((social) => (
                <a key={social.label} href={social.url} target="_blank" rel="noreferrer" aria-label={`${social.label} oficial de Universidad de Chile`}>
                  {shortNames[social.label] || social.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="shell footer-bottom fc-footer-bottom">
        <div className="fc-footer-copy">
          <span>© 2026 El Sendero del Chuncho · Universidad de Chile.</span>
          <span>Sitio editorial independiente. Las marcas pertenecen a sus respectivos titulares.</span>
          <span>Escudo cortesía de <a href="https://www.footylogos.com/es/logos/universidad-de-chile" target="_blank" rel="noreferrer">FootyLogos.com ↗</a></span>
        </div>
        <button className="back-to-top fc-back-to-top" onClick={scrollToTop} aria-label="Volver arriba">
          <span>↑</span> Volver arriba
        </button>
      </div>
    </footer>
  );
}

function SectionTitle({ eyebrow, title, children }) {
  return <div className="section-title"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>{children}</div>;
}

function useNewsFeed(limit = 6) {
  const [feed, setFeed] = useState({ items: [], updatedAt: null, state: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    setFeed({ items: [], updatedAt: null, state: 'loading' });
    const params = new URLSearchParams({ limit: String(limit) });
    fetch(`/api/news?${params.toString()}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((payload) => setFeed({ items: payload.items || [], updatedAt: payload.updatedAt, state: payload.state || 'curated' }))
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setFeed({
            items: [...newsFeed].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)).slice(0, limit),
            updatedAt: feedUpdatedAt,
            state: 'cached',
          });
        }
      });
    return () => controller.abort();
  }, [limit]);

  return feed;
}

function SourceMark({ source }) {
  return <span className="source-mark" aria-hidden="true">{source.trim().slice(0, 1)}</span>;
}

function MediaCredit({ media }) {
  if (!media?.credit) return null;
  const credit = media.creditUrl
    ? <a href={media.creditUrl} target="_blank" rel="noreferrer">{media.credit}</a>
    : <span>{media.credit}</span>;
  return (
    <small className="media-attribution">
      {credit}
      {media.licenseUrl && <><span> · </span><a href={media.licenseUrl} target="_blank" rel="noreferrer">{media.licenseLabel || 'Licencia'}</a><span> · imagen adaptada</span></>}
    </small>
  );
}

function NewsRadar() {
  const { items, updatedAt, state } = useNewsFeed(6);
  const lead = items[0];
  const leadImage = lead?.image || clubMedia.image;
  const remaining = items.slice(1);
  const sideStories = remaining.slice(0, 3);
  const hiddenStories = Math.max(remaining.length - sideStories.length, 0);
  const updateLabel = updatedAt
    ? new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(updatedAt)).replace('.', '')
    : null;

  return (
    <section className="shell news-radar fc-radar-section" aria-labelledby="radar-title">
      <div className="fc-radar-header">
        <div>
          <span className="fc-badge-pill">RADAR AZUL · TEMPORADA 2026</span>
          <h2 id="radar-title">Noticias & Actualidad de {club.name}.</h2>
        </div>
        <div className="radar-status fc-radar-status" role="status">
          <span className={state === 'loading' ? 'status-dot loading' : 'status-dot'} />
          {state === 'loading' ? 'Actualizando radar…' : `Edición ${updateLabel} · Chile`}
        </div>
      </div>
      {lead ? (
        <div className={`radar-grid fc-radar-grid ${remaining.length ? '' : 'radar-grid-solo'}`}>
          <FeedLink item={lead} className="radar-lead fc-radar-lead">
            <div className="fc-lead-gradient-border" />
            <div className="radar-lead-copy fc-lead-copy">
              <div className="fc-lead-tags">
                <span className="radar-topic fc-topic-badge">{lead.topic}</span>
                <span className="fc-lead-exclusive">EL SENDERO</span>
              </div>
              <h3>{lead.headline}</h3>
              <p>{lead.summary}</p>
              <small><SourceMark source={lead.source} /> {lead.source} · {lead.publishedLabel} <b>{lead.articleId ? '→' : '↗'}</b></small>
            </div>
            <div className="radar-lead-art fc-lead-art" aria-hidden="true">
              {leadImage && <img className="radar-lead-photo" src={leadImage} alt="" />}
              {lead?.imageCredit ? <small className="radar-photo-credit">{lead.imageCredit}</small> : lead?.image ? <small className="radar-photo-credit">Foto: {lead.source}</small> : clubMedia.credit && <small className="radar-photo-credit">{clubMedia.credit}</small>}
              <span className="radar-art-kicker">EL SENDERO · CENTRAL</span>
              <div><TeamCrest className="radar-art-crest" /></div>
              <b>90<span>′</span></b>
            </div>
          </FeedLink>
          {remaining.length > 0 && (
            <aside className="radar-stream fc-radar-stream" aria-label="Más titulares del radar">
              <div className="radar-stream-heading fc-stream-heading">
                <div>
                  <span>ÚLTIMOS TITULARES</span>
                  <b>Radar Azul</b>
                </div>
                <strong>{remaining.length}<small> TITULARES</small></strong>
              </div>
              <div className="radar-stream-list fc-stream-list">
                {sideStories.map((item, index) => (
                  <FeedLink key={item.id} item={item} className="radar-item fc-radar-item">
                    <i className="radar-item-number fc-item-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</i>
                    <span>
                      <small>{item.topic} · {item.publishedLabel}</small>
                      <b>{item.headline}</b>
                      <em>{item.source} {item.articleId ? '→' : '↗'}</em>
                    </span>
                  </FeedLink>
                ))}
              </div>
              <div className="radar-stream-footer fc-stream-footer">
                <span>{hiddenStories ? `+ ${hiddenStories} notas adicionales` : `Todo sobre ${club.name}`}</span>
                <a href={getClubSearchUrl()} target="_blank" rel="noreferrer">Buscar actualidad ↗</a>
              </div>
            </aside>
          )}
        </div>
      ) : state === 'loading' ? (
        <div className="radar-skeleton" aria-hidden="true"><span /><span /><span /></div>
      ) : (
        <div className="team-news-empty">
          <TeamCrest className="empty-crest" />
          <div>
            <b>Aún no hay notas disponibles en el radar.</b>
            <p>Puedes consultar directamente las fuentes oficiales de Universidad de Chile.</p>
          </div>
          <a href={getClubSearchUrl()} target="_blank" rel="noreferrer">Buscar actualidad ↗</a>
        </div>
      )}
      <div className="radar-note fc-radar-note">
        <span>◉</span>
        <p><b>Radar del Sendero:</b> Notas nuestras. Los hechos son del partido; la lectura, de esta redacción. Donde hay fuente externa, queda citada en la nota.</p>
        <a href={getClubSearchUrl()} target="_blank" rel="noreferrer">Abrir búsqueda ↗</a>
      </div>
    </section>
  );
}

function Credit({ article }) {
  return <small className="credit">{article.creditUrl ? <a href={article.creditUrl} target="_blank" rel="noreferrer">{article.credit} ↗</a> : article.credit}</small>;
}

function ClubHero({ storyCount }) {
  return (
    <section className="club-hero" aria-label="Portada de Universidad de Chile">
      <div className="shell club-hero-grid">
        <div className="club-cover has-photo">
          <img className="club-cover-image" src={clubMedia.image} alt={clubMedia.alt} fetchPriority="high" />
          <div className="club-cover-shade" aria-hidden="true" />
          <div className="club-cover-top"><span>EL SENDERO DEL CHUNCHO <i>·</i> {clubProfile.identity}</span><span>TEMPORADA 2026</span></div>
          <TeamCrest className="club-cover-crest" />
          <div className="club-cover-credit">
            <span>{clubMedia.credit}</span>
            {clubMedia.creditUrl && (
              <>
                <span>·</span>
                <a href={clubMedia.creditUrl} target="_blank" rel="noreferrer">Fuente</a>
              </>
            )}
          </div>
          <div className="club-cover-caption"><span>{clubMedia.caption}</span><b>{club.city}</b></div>
        </div>
        <div className="club-hero-copy">
          <div className="club-hero-overline"><span>EL SENDERO DEL CHUNCHO</span><span><i /> UNIVERSIDAD DE CHILE</span></div>
          <div className="club-hero-heading">
            <span className="eyebrow">{clubProfile.tagline}</span>
            <h1>{club.name}</h1>
            <p>{clubProfile.description}</p>
          </div>
          <div className="club-hero-metrics" aria-label="Resumen de Universidad de Chile">
            <span><small>POSICIÓN</small><b>{uStanding ? `${uStanding.position}°` : '—'}</b></span>
            <span><small>PUNTOS</small><b>{uStanding?.points ?? '—'}</b></span>
            <span><small>NOTAS</small><b>{storyCount}</b></span>
          </div>
          <div className="club-hero-actions">
            <RouteLink to="/actualidad" className="club-hero-link">
              <span className="club-hero-play" aria-hidden="true">↗</span> Entrar al radar de la U<b>→</b>
            </RouteLink>
            <span className="club-hero-city">{club.city} · Chile</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ClubDesk({ storyCount }) {
  return (
    <section className="shell club-desk" aria-label="Resumen de Universidad de Chile">
      <SectionTitle eyebrow="LA U, EN FOCO" title={`${club.name}.`}>
        <a className="section-link" href={getClubSearchUrl()} target="_blank" rel="noreferrer">Buscar actualidad ↗</a>
      </SectionTitle>
      <div className="club-desk-grid">
        <article className="club-desk-card club-standing-card">
          <span className="club-card-label">TABLA DE REFERENCIA · 2026</span>
          <div className="club-standing-main"><b>{uStanding ? `${uStanding.position}°` : '—'}</b><span>POSICIÓN</span></div>
          <div className="club-standing-meta"><span><b>{uStanding?.points ?? '—'}</b> puntos</span><span><b>{uStanding?.played ?? '—'}</b> PJ</span></div>
          <small>Corte editorial al cierre de la fecha 27 (19 nov 2026); no reemplaza una tabla en vivo.</small>
        </article>
        <article className="club-desk-card club-source-card">
          <span className="club-card-label">RADAR AZUL</span>
          <b>{storyCount} notas y crónicas de la U.</b>
          <p>El radar y el archivo reúnen noticias, análisis táctico y memoria dedicados exclusivamente a Universidad de Chile.</p>
          <RouteLink to="/actualidad">Abrir el radar →</RouteLink>
        </article>
        <article className="club-desk-card club-identity-card">
          <span className="club-card-label">IDENTIDAD AZUL</span>
          <div><TeamCrest className="club-card-mark" /><p>{clubProfile.clubNote}</p></div>
          <span className="club-card-city">{club.city} · Chile</span>
        </article>
      </div>
    </section>
  );
}

function BookBanner() {
  return (
    <aside className="book-banner fc-book-banner" aria-label="Publicidad del libro Mariano Puyol">
      <div className="fc-book-glow" />
      <div className="fc-book-media">
        <img src="/assets/mariano-puyol-libro.png" alt="Portada de Mariano Puyol, Simplemente un Capitán, por Omar Soto Díaz" />
      </div>
      <div className="fc-book-content">
        <div className="fc-book-badge">✦ EDICIÓN ESPECIAL · MEMORIA DEL CLUB</div>
        <h2>Hay capitanes que se llevan para siempre.</h2>
        <p><strong>Mariano Puyol. Simplemente un Capitán.</strong><br />Una historia azul imprescindible, escrita por Omar Soto Díaz.</p>
        <div className="fc-book-meta"><span>RESEÑA & VENTA OFICIAL</span><span>AUTOR: OMAR SOTO DÍAZ</span></div>
      </div>
      <div className="fc-book-action">
        <a className="button fc-book-btn" href="https://marianopuyolcapitan.cl/" target="_blank" rel="noreferrer">
          Conocer el libro <span>↗</span>
        </a>
      </div>
    </aside>
  );
}

function NewsCard({ article, saved, onSave, featured = false }) {
  return (
    <article className={featured ? 'news-card featured fc-news-card' : 'news-card fc-news-card'}>
      <div className="fc-card-glow" />
      <ArticleLink article={article} className="card-image fc-card-image">
        <span className="fc-card-badge">{article.category}</span>
        <img src={article.image} alt={article.credit} loading="lazy" />
        <div className="fc-image-overlay" />
      </ArticleLink>
      <div className="card-body fc-card-body">
        <div className="card-meta fc-card-meta">
          <span className="fc-type-badge">{article.type}</span>
          <small className="fc-date-badge">{article.date}</small>
        </div>
        <h3><ArticleLink article={article}>{article.title}</ArticleLink></h3>
        <p>{article.excerpt}</p>
        <div className="card-footer fc-card-footer">
          <ArticleLink article={article} className="fc-read-link">
            LEER CRÓNICA <span>→</span>
          </ArticleLink>
          <button onClick={() => onSave(article.id)} aria-pressed={saved} className="fc-save-btn" aria-label={`${saved ? 'Quitar de guardados' : 'Guardar'}: ${article.title}`}>
            {saved ? '♥' : '♡'}
          </button>
        </div>
      </div>
    </article>
  );
}

function SourceNewsCard({ item }) {
  return (
    <article className="source-news-card">
      <div className="source-news-top">
        <span>{item.topic}</span>
        <time>{item.publishedLabel}</time>
      </div>
      <FeedLink item={item} className="source-news-photo">
        <img src={item.image || clubMedia.image} alt={item.image ? item.imageAlt || item.headline : clubMedia.alt} loading="lazy" />
      </FeedLink>
      <MediaCredit media={item.image ? { credit: item.imageCredit || `Fuente de imagen: ${item.source}`, creditUrl: item.imageCredit ? item.imageCreditUrl : item.sourceUrl } : clubMedia} />
      <div className="source-news-main">
        <TeamCrest className="source-news-crest" />
        <div>
          <h3>{item.headline}</h3>
          <p>{item.summary}</p>
        </div>
      </div>
      <div className="source-news-footer">
        <span><SourceMark source={item.source} /> Resumen editorial · {item.source}</span>
        {item.articleId
          ? <RouteLink to={`/articulo/${item.articleId}`}>Leer la nota →</RouteLink>
          : <a href={item.sourceUrl} target="_blank" rel="noreferrer">Leer la fuente ↗</a>}
      </div>
    </article>
  );
}

function FixtureCard({ fixture, featured = false }) {
  const when = new Intl.DateTimeFormat('es-CL', { weekday: 'short', day: '2-digit', month: 'short' }).format(new Date(`${fixture.date}T12:00:00`)).replace('.', '').toUpperCase();
  const badge = fixture.status === 'scheduled' ? 'PROGRAMADO' : 'FINAL';
  return (
    <article className={`schedule-day ${featured ? 'is-focus' : ''}`}>
      <h3>{when}<span>{badge}{(fixture.leg || fixture.round) && ` · ${fixture.leg || fixture.round}`}</span></h3>
      <div className="schedule-match">
        <span>{fixture.home}</span>
        <b>{fixture.score || fixture.time}</b>
        <span>{fixture.away}</span>
      </div>
      <small className="schedule-venue">{fixture.venue}{fixture.detail ? ` · ${fixture.detail}` : ''}</small>
    </article>
  );
}

function ClubCupBoard() {
  return (
    <section className="shell cup-home" aria-label="Copa Chile de Universidad de Chile">
      <SectionTitle eyebrow="COPA CHILE · 2026" title="El camino de la U.">
        <RouteLink to="/datos" className="section-link">Ver Copa Chile y tabla →</RouteLink>
      </SectionTitle>
      <div className="schedule-days">
        {uCopaChileFixtures.map((fixture) => (
          <FixtureCard key={fixture.id} fixture={fixture} featured={fixture.id === 'antofagasta-u-cuartos-vuelta'} />
        ))}
      </div>
    </section>
  );
}

function HomePage({ saved, onSave }) {
  const storyCount = newsFeed.length + articles.length;

  return (
    <>
      <div className="home-scroll-indicator"><span>↓</span></div>

      <div className="home-welcome-banner" style={{ '--club-color': club.primary }}>
        <h2>El Sendero del Chuncho.</h2>
      </div>

      <LiveMatchBanner />

      <ClubHero storyCount={storyCount} />

      {uStanding && (
        <section className="shell fc-stats-section" aria-label="Estadísticas clave de Universidad de Chile">
          <div className="fc-stats-grid">
            <div className="fc-stat-card">
              <div className="fc-stat-glow" />
              <div className="fc-stat-top">
                <span className="fc-stat-label">POSICIÓN</span>
                <span className="fc-stat-pill">LIGA</span>
              </div>
              <strong className="fc-stat-value">{uStanding.position}°</strong>
              <span className="fc-stat-caption">Puesto en tabla</span>
            </div>
            <div className="fc-stat-card">
              <div className="fc-stat-glow" />
              <div className="fc-stat-top">
                <span className="fc-stat-label">PUNTOS</span>
                <span className="fc-stat-pill">PTS</span>
              </div>
              <strong className="fc-stat-value">{uStanding.points}</strong>
              <span className="fc-stat-caption">Puntos acumulados</span>
            </div>
            <div className="fc-stat-card">
              <div className="fc-stat-glow" />
              <div className="fc-stat-top">
                <span className="fc-stat-label">PARTIDOS</span>
                <span className="fc-stat-pill">PJ</span>
              </div>
              <strong className="fc-stat-value">{uStanding.played}</strong>
              <span className="fc-stat-caption">Fechas jugadas</span>
            </div>
            <div className="fc-stat-card">
              <div className="fc-stat-glow" />
              <div className="fc-stat-top">
                <span className="fc-stat-label">DIF. GOLES</span>
                <span className="fc-stat-pill">DG</span>
              </div>
              <strong className="fc-stat-value">{uStanding.goalDifference > 0 ? `+${uStanding.goalDifference}` : uStanding.goalDifference}</strong>
              <span className="fc-stat-caption">Balance anotaciones</span>
            </div>
          </div>
        </section>
      )}

      <section className="shell fecha24-hero-banner" aria-label="Destacado de la recta final de noviembre 2026">
        <div className="fecha24-banner-inner">
          <div className="fecha24-banner-content">
            <div className="fecha24-tag-row">
              <span className="fc-badge-pill">FECHA 28 · EL CHILE 2 SIGUE AZUL</span>
              <span className="fecha24-status-tag">O’HIGGINS 0–1 LA U</span>
            </div>
            <h2>Vargas, de cumpleaños, sostiene el Chile 2: 1–0 en Rancagua con diez hombres</h2>
            <p>Turboman marcó al 75′ después de la expulsión de Lichnovsky al 52′. La U llega a 54 puntos. Hay que mejorar: el cupo todavía se juega ante la UC.</p>
            <div className="fecha24-banner-actions">
              <RouteLink to="/articulo/triunfo-ohiggins-fecha28-chile2" className="fc-cta-link primary">
                Leer la crónica <span>→</span>
              </RouteLink>
              <RouteLink to="/articulo/remontada-antofagasta-copa-chile" className="fc-cta-link secondary">
                Crónica del 4–0 copero <span>↗</span>
              </RouteLink>
              <RouteLink to="/datos" className="fc-cta-link tertiary">
                Tabla y partidos <span>→</span>
              </RouteLink>
            </div>
          </div>
          <div className="fecha24-banner-media">
            <img src="/assets/news-oct2026/u-nublense-formacion-oct12.jpg" alt="Formación titular de Universidad de Chile ante la hinchada en El Teniente, en el 6–0 a Ñublense del 12 de octubre de 2026. No es el partido de Rancagua." />
            <span className="fecha24-media-caption">Archivo · formación ante Ñublense, El Teniente, 12/10/2026. No es una foto del 1–0 en Rancagua.</span>
          </div>
        </div>
      </section>

      <div className="section-divider" style={{ '--club-accent': club.accent }} />

      <ClubDesk storyCount={storyCount} />

      <div className="section-divider" style={{ '--club-accent': club.accent }} />

      <ClubCupBoard />

      <div className="section-divider" style={{ '--club-accent': club.accent }} />

      <NewsRadar />

      <div className="section-divider" style={{ '--club-accent': club.accent }} />

      <div className="home-latest-wrapper fc-news-wrapper">
        <section className="shell home-latest">
          <div className="fc-news-header">
            <div>
              <span className="fc-badge-pill">ARCHIVO EDITORIAL AZUL</span>
              <h2>Crónicas & Historias de {club.name}</h2>
              <p className="fc-news-sub">El archivo táctico, la memoria del club y las crónicas de partido en profundidad.</p>
            </div>
            <RouteLink to="/actualidad" className="fc-cta-link">Ver todo el archivo <span>→</span></RouteLink>
          </div>
          <div className="home-news-grid fc-news-grid">
            {articles.slice(0, 3).map((article) => (
              <NewsCard key={article.id} article={article} saved={saved.includes(article.id)} onSave={onSave} />
            ))}
          </div>
        </section>
      </div>

      <div className="shell"><BookBanner /></div>
    </>
  );
}

function NewsPage({ saved, onSave, saveError }) {
  const { items: sourceItems, updatedAt, state } = useNewsFeed(30);
  const categories = useMemo(
    () => ['Todo', ...new Set([...sourceItems.map((item) => item.topic), ...articles.map((article) => article.category)])],
    [sourceItems],
  );
  const [category, setCategory] = useState('Todo');
  const [query, setQuery] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);

  const filtered = useMemo(
    () => articles.filter((article) =>
      (category === 'Todo' || article.category === category)
      && normalizeText(`${article.title} ${article.excerpt}`).includes(normalizeText(query))
      && (!onlySaved || saved.includes(article.id))),
    [category, query, onlySaved, saved],
  );

  const filteredSource = useMemo(
    () => sourceItems
      .filter((item) =>
        !item.articleId
        && (category === 'Todo' || item.topic === category)
        && normalizeText(`${item.headline} ${item.summary} ${item.source}`).includes(normalizeText(query)))
      .sort((a, b) => new Date(b.publishedAt || '1970-01-01').getTime() - new Date(a.publishedAt || '1970-01-01').getTime()),
    [sourceItems, category, query],
  );

  const savedForTeam = saved.filter((id) => articles.some((article) => article.id === id));

  return (
    <div className="page shell">
      <div className="page-heading editorial-heading">
        <span className="eyebrow">ACTUALIDAD DE LA U</span>
        <h1>Todo sobre<br />{club.name}.</h1>
        <p>Las notas de arriba son de El Sendero del Chuncho: mismas fechas, mismos marcadores, lectura nuestra. Más abajo quedan los titulares externos, con enlace a su medio.</p>
      </div>
      <ClubNow />
      <div className="news-toolbar">
        <label className="search-box">
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Buscar noticias y artículos de Universidad de Chile" placeholder="Buscar en Universidad de Chile…" type="search" />
        </label>
        <div className="category-filter" role="group" aria-label="Filtrar por categoría">
          {categories.map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
        </div>
        <button type="button" className="saved-button" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}>
          {onlySaved ? '♥' : '♡'} Mis guardados ({savedForTeam.length})
        </button>
      </div>
      {(filtered.length > 0 || onlySaved) && (
        <section className="club-archive">
          <div className="source-news-heading">
            <div>
              <span className="eyebrow">ARCHIVO PROPIO</span>
              <h2>Historias del Sendero.</h2>
            </div>
            <small>Reportajes y análisis originales</small>
          </div>
          {filtered.length ? (
            <div className="news-grid">
              {filtered.map((article, index) => (
                <NewsCard key={article.id} article={article} featured={index === 0 && category === 'Todo' && !query && !onlySaved} saved={saved.includes(article.id)} onSave={onSave} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>No tienes historias guardadas todavía.</h2>
              <p>Usa el corazón de una crónica o un análisis para encontrarlo aquí después.</p>
              <button type="button" onClick={() => setOnlySaved(false)}>Volver a actualidad</button>
            </div>
          )}
        </section>
      )}
      {!onlySaved && (
        <section className="source-news-section">
          <div className="source-news-heading">
            <div>
              <span className="eyebrow">FUENTES VERIFICABLES</span>
              <h2>Lo que publicaron los demás.</h2>
            </div>
            <small>{state === 'loading' ? 'Actualizando…' : `Corte editorial · ${updatedAt ? new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(updatedAt)).toUpperCase() : 'sin fecha'}`}</small>
          </div>
          {state === 'loading' && sourceItems.length === 0 ? (
            <NewsLoadingCards />
          ) : filteredSource.length ? (
            <div className="source-news-grid">
              {filteredSource.map((item) => <SourceNewsCard key={item.id} item={item} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <h2>No hay titulares con esos filtros.</h2>
              <p>Prueba con otra búsqueda o categoría para seguir leyendo actualidad azul.</p>
              <button type="button" onClick={() => { setCategory('Todo'); setQuery(''); }}>Limpiar filtros</button>
            </div>
          ) : null}
        </section>
      )}
      <p className="data-note">Los guardados viven solo en este navegador.{saveError ? ' No pudimos guardar el último cambio.' : ''}</p>
      <BookBanner />
    </div>
  );
}

function StandingsTable() {
  return (
    <div className="standings-scroll">
      <table className="standings-table">
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Club</th>
            <th scope="col">PJ</th>
            <th scope="col">G</th>
            <th scope="col">E</th>
            <th scope="col">P</th>
            <th scope="col">DG</th>
            <th scope="col">Pts</th>
          </tr>
        </thead>
        <tbody>
          {leagueStandings2026.map((row) => {
            const isU = row.id === club.id;
            return (
              <tr key={row.id} className={isU ? 'favorite-row' : ''} aria-current={isU ? 'true' : undefined}>
                <td>{row.position}</td>
                <td>
                  <span className="standing-club">
                    {isU && <TeamCrest className="standing-crest" />}
                    <b>{row.name}</b>
                    <small>{isU ? 'LA U' : row.city}</small>
                  </span>
                </td>
                <td>{row.played}</td>
                <td>{row.wins}</td>
                <td>{row.draws}</td>
                <td>{row.losses}</td>
                <td className={row.goalDifference > 0 ? 'positive-difference' : row.goalDifference < 0 ? 'negative-difference' : ''}>
                  {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                </td>
                <td><b>{row.points}</b></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function DataPage() {
  const ties = uCopaChileFixtures.reduce((groups, fixture) => {
    const group = groups.find((item) => item.tie === fixture.tie);
    if (group) group.matches.push(fixture);
    else groups.push({ tie: fixture.tie, matches: [fixture] });
    return groups;
  }, []);

  return (
    <div className="page shell data-page">
      <div className="page-heading data-heading">
        <span className="eyebrow">TEMPORADA 2026 · UNIVERSIDAD DE CHILE</span>
        <h1>La campaña<br />de la U.</h1>
        <p>Resultados recientes de Universidad de Chile, su posición en la Liga de Primera 2026 y el camino azul en la Copa Chile.</p>
      </div>

      <section className="fecha24-panel" aria-label="Partidos de Universidad de Chile en Liga de Primera">
        <div className="standings-heading">
          <div>
            <span className="eyebrow">LIGA DE PRIMERA 2026 · CAMPAÑA AZUL</span>
            <h2>Próximo duelo y últimos partidos de la U.</h2>
          </div>
          <span className="standings-cut">FECHAS 23–28 · NOV 2026</span>
        </div>
        <p className="league-blurb">La U venció 1–0 a O’Higgins en El Teniente con gol de Eduardo Vargas al 75′ y llegó a 54 puntos. Sigue segunda, con el Chile 2, después de jugar más de cuarenta minutos con diez por la expulsión de Igor Lichnovsky.</p>
        <div className="fecha24-grid">
          {uPrimeraFixtures.map((match) => {
            const homeIsU = isUniversidadDeChile(match.home);
            const awayIsU = isUniversidadDeChile(match.away);
            const isScheduled = match.status === 'scheduled';
            return (
              <article key={match.id} className={`fecha24-card ${match.id === 'f28-ohiggins-u' ? 'is-focus is-shock' : ''}`}>
                <div className="fecha24-card-top">
                  <span>{match.round} · {match.venue.split('(')[0].trim()}</span>
                  <span className={`fecha24-badge ${isScheduled ? 'scheduled' : 'final'}`}>{isScheduled ? 'SÁB 21 NOV' : 'FINAL'}</span>
                </div>
                <div className="fecha24-card-teams">
                  <div className="fecha24-team home">
                    {homeIsU && <TeamCrest className="matchday-crest" />}
                    <b>{fixtureShortName(match.home)}</b>
                  </div>
                  <div className="fecha24-score"><strong>{match.score || match.time}</strong></div>
                  <div className="fecha24-team away">
                    <b>{fixtureShortName(match.away)}</b>
                    {awayIsU && <TeamCrest className="matchday-crest" />}
                  </div>
                </div>
                <p className="fecha24-detail">{match.detail}</p>
                {match.badge && <div className="fecha24-shock-badge">{match.badge}</div>}
              </article>
            );
          })}
        </div>
      </section>

      <section className="standings-panel">
        <div className="standings-heading">
          <div>
            <span className="eyebrow">LIGA DE PRIMERA 2026</span>
            <h2>Tabla de posiciones.</h2>
          </div>
          <span className="standings-cut">CORTE · 21 NOV · 20:05</span>
        </div>
        <p className="league-blurb">Al cierre del partido en Rancagua, Universidad de Chile es segunda con 54 puntos en 28 partidos (16 triunfos, 6 empates, 6 derrotas y diferencia de +26). Universidad Católica tiene 49 y visita el domingo a Colo-Colo, campeón. El Chile 2 sigue azul y todavía no está cerrado.</p>
        <StandingsTable />
        <div className="standings-footer">
          <span>{club.name}: <b>{uStanding?.position}°</b> · {uStanding?.points} puntos · {uStanding?.played} PJ · +{uStanding?.goalDifference} DG</span>
          <a href="https://www.campeonatochileno.cl/ligas/liga-de-primera-mercado-libre/" target="_blank" rel="noreferrer">Ver tabla en Campeonato Chileno ↗</a>
        </div>
      </section>

      <section className="cup-schedule">
        <div className="source-news-heading">
          <div>
            <span className="eyebrow">COPA CHILE COCA-COLA ZERO AZÚCAR · 2026</span>
            <h2>El camino de {club.name} a semifinales.</h2>
          </div>
          <a href="https://www.campeonatochileno.cl/ligas/copa-chile-coca-cola-zero-azucar/" target="_blank" rel="noreferrer">Programación oficial ↗</a>
        </div>
        <div className="schedule-days">
          {ties.map((group) => (
            <article key={group.tie} className="schedule-day schedule-tie is-focus">
              <h3>{group.tie}<span>LLAVE DE LA U</span></h3>
              {group.matches.map((fixture) => (
                <div key={fixture.id} className="schedule-leg">
                  <div className="schedule-match">
                    <span>{fixture.leg}</span>
                    <b>{fixture.score || fixture.time}</b>
                    <span>FINAL</span>
                  </div>
                  <small className="schedule-venue">{fixture.home} – {fixture.away} · {fixture.venue}{fixture.detail ? ` · ${fixture.detail}` : ''}</small>
                </div>
              ))}
            </article>
          ))}
        </div>
        <p className="data-note">Datos actualizados al 19 de noviembre de 2026, tras la fecha 27 de la Liga de Primera y los cuartos de final de la Copa Chile (la U superó 4–2 en el global a Deportes Antofagasta tras ganar 4–0 en Santa Laura y espera al ganador de Coquimbo Unido / Unión La Calera en semifinales). Fuentes: <a href="https://www.udechile.cl/" target="_blank" rel="noreferrer">udechile.cl ↗</a>, Cooperativa, AS Chile y <a href="https://www.campeonatochileno.cl/" target="_blank" rel="noreferrer">Campeonato Chileno ↗</a>.</p>
      </section>
    </div>
  );
}

function CupManagerContext() {
  return (
    <section className="shell manager-cup-context">
      <div className="manager-cup-heading">
        <span className="eyebrow">COPA CHILE · 2026</span>
        <h2>La llave de la U también se juega en Soy DT.</h2>
        <p>Prepara tu once titular de Universidad de Chile con el contexto de los últimos cruces oficiales de Copa Chile.</p>
      </div>
      <div className="manager-cup-fixtures">
        {uCopaChileFixtures.map((fixture) => (
          <article key={fixture.id}>
            <span>{fixture.leg} · {new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short' }).format(new Date(`${fixture.date}T12:00:00`))}</span>
            <b>{fixture.home} <i>{fixture.score || fixture.time}</i> {fixture.away}</b>
            <small>{fixture.detail || fixture.venue}</small>
          </article>
        ))}
      </div>
      <RouteLink to="/datos" className="manager-cup-link">Ver Copa Chile y datos de la temporada <span>↗</span></RouteLink>
    </section>
  );
}

function TeamManagerPage() {
  const players = dtPlayers;
  const [benchQuery, setBenchQuery] = useState('');
  const [benchRole, setBenchRole] = useState('Todo');
  const [lineup, setLineup, lineupError] = useStored('sendero-dt-lineup-v1', initialLineup);
  const [formationId, setFormationId] = useStored('sendero-dt-formation-v2', '3-4-3');
  const [authMode, setAuthMode] = useState('register');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authOpen, setAuthOpen] = useState(false);
  const [dragging, setDragging] = useState(null);
  const [selected, setSelected] = useState(null);
  const [duel, setDuel] = useState(null);
  const [user, setUser] = useState(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState('');

  const playerById = useMemo(() => Object.fromEntries(players.map((player) => [player.id, player])), [players]);
  const activeFormationId = dtFormations[formationId] ? formationId : '3-4-3';
  const activeFormation = dtFormations[activeFormationId];
  const dtSlots = activeFormation.slots;
  const activeLineup = Array.isArray(lineup) && lineup.length === dtSlots.length && lineup.every((id) => !id || playerById[id])
    ? lineup
    : fitRosterLineup(initialLineup, dtSlots, players);
  const bench = players.filter((player) => !activeLineup.includes(player.id));
  const selectedPlayer = selected?.startsWith('bench:')
    ? playerById[selected.slice(6)]
    : selected?.startsWith('lineup:')
      ? playerById[activeLineup[Number(selected.slice(7))]] || players[0]
      : playerById[activeLineup[10]] || players[0];
  const roleFit = activeLineup.reduce((sum, playerId, index) => {
    const player = playerById[playerId];
    return sum + (player?.role === dtSlots[index].role ? 1 : 0);
  }, 0);
  const totalPoints = activeLineup.reduce((sum, playerId) => sum + (playerById[playerId]?.points || 0), 0) + roleFit * 2;
  const rivalPoints = 846;
  const filteredBench = bench.filter((player) => (benchRole === 'Todo' || player.role === benchRole) && normalizeKey(player.name).includes(normalizeKey(benchQuery)));

  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (nextUser) => setUser(nextUser), () => setAuthMessage('No pudimos comprobar tu sesión.'));
  }, []);

  async function handleGoogleLogin() {
    if (!auth || !googleProvider) {
      setAuthMessage('El acceso estará disponible cuando conectemos el proyecto Firebase.');
      return;
    }
    setAuthBusy(true);
    setAuthMessage('');
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthOpen(false);
    } catch (error) { setAuthMessage(firebaseAuthError(error)); }
    finally { setAuthBusy(false); }
  }

  async function handleLogout() {
    if (!auth) return;
    try { await signOut(auth); } catch { setAuthMessage('No pudimos cerrar tu sesión.'); }
  }

  async function handleEmailAuthSubmit(event) {
    event.preventDefault();
    if (!auth) {
      setAuthMessage('Firebase todavía no está conectado. Configura sus claves para habilitar el acceso.');
      return;
    }
    setAuthBusy(true);
    setAuthMessage('');
    try {
      const email = authForm.email.trim();
      if (authMode === 'register') {
        const credential = await createUserWithEmailAndPassword(auth, email, authForm.password);
        const displayName = authForm.name.trim().slice(0, 40);
        if (displayName) await updateProfile(credential.user, { displayName });
      } else {
        await signInWithEmailAndPassword(auth, email, authForm.password);
      }
      setAuthOpen(false);
      setAuthForm({ name: '', email: '', password: '' });
    } catch (error) {
      setAuthMessage(firebaseAuthError(error));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handlePasswordReset() {
    if (!auth) {
      setAuthMessage('Firebase todavía no está conectado.');
      return;
    }
    const email = authForm.email.trim();
    if (!email) {
      setAuthMessage('Escribe tu email para enviarte el enlace de recuperación.');
      return;
    }
    setAuthBusy(true);
    setAuthMessage('');
    try {
      await sendPasswordResetEmail(auth, email);
      setAuthMessage('Te enviamos un enlace para recuperar tu contraseña. Revisa tu correo.');
    } catch (error) {
      setAuthMessage(firebaseAuthError(error));
    } finally {
      setAuthBusy(false);
    }
  }

  function placePlayer(index, playerId) {
    if (!playerId || !playerById[playerId]) return;
    const next = [...activeLineup];
    const existingIndex = next.indexOf(playerId);
    if (existingIndex !== -1) {
      [next[index], next[existingIndex]] = [next[existingIndex], next[index]];
    } else {
      next[index] = playerId;
    }
    setLineup(next);
    setSelected(null);
    setDuel(null);
  }

  function handleSlotClick(index) {
    if (selected?.startsWith('bench:')) placePlayer(index, selected.slice(6));
    else if (selected?.startsWith('lineup:')) placePlayer(index, activeLineup[Number(selected.slice(7))]);
    else setSelected(`lineup:${index}`);
  }

  function handleDrop(index) {
    if (!dragging) return;
    if (dragging.startsWith('bench:')) placePlayer(index, dragging.slice(6));
    else if (dragging.startsWith('lineup:')) placePlayer(index, activeLineup[Number(dragging.slice(7))]);
    setDragging(null);
  }

  function resetLineup() {
    setLineup(fitRosterLineup(initialLineup, dtSlots, players));
    setSelected(null);
    setDuel(null);
  }

  const playerPortrait = (player, className = '') => player?.portrait
    ? <span className={`dt-player-photo ${className}`} style={{ backgroundImage: `url('${player.portrait}')` }} aria-hidden="true" />
    : <span className={`dt-initials ${className}`} aria-hidden="true">{player.short.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '').slice(0, 2).toUpperCase()}</span>;

  const playerCard = (player, origin, index, slotRole) => {
    if (!player) return <span className="empty-slot">+</span>;
    const outOfRole = Boolean(slotRole && player.role !== slotRole);
    return (
      <div
        className={`dt-player ${selected === `${origin}:${index}` ? 'selected' : ''} ${outOfRole ? 'out-of-role' : ''}`}
        draggable
        onDragStart={() => setDragging(`${origin}:${index}`)}
        onDragEnd={() => setDragging(null)}
        onClick={(event) => { event.stopPropagation(); setSelected(`${origin}:${index}`); }}
        role="button"
        tabIndex="0"
        onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(`${origin}:${index}`); } }}
      >
        <div className="dt-card-top">
          <span className="dt-rating">{player.rating}</span>
          <span className="dt-role">{player.number ? `#${player.number} · ` : ''}{player.role}</span>
        </div>
        {outOfRole && <span className="dt-out">Fuera</span>}
        {playerPortrait(player)}
        <span className="dt-player-name">{player.short}</span>
        <div className="dt-card-stats">
          <span><b>{player.rating}</b>VAL</span>
          <span><b>{player.points}</b>FOR</span>
          <span><b>{player.role}</b>POS</span>
        </div>
      </div>
    );
  };

  const openRegister = () => { setAuthMode('register'); setAuthOpen(true); setAuthMessage(''); };
  const openLogin = () => { setAuthMode('login'); setAuthOpen(true); setAuthMessage(''); };
  const playDuel = () => {
    if (isFirebaseConfigured && !user) { openRegister(); setAuthMessage('Crea una cuenta o inicia sesión para jugar el duelo.'); return; }
    setDuel({ user: totalPoints, rival: rivalPoints });
  };

  return (
    <div className="page manager-page">
      <section className="shell manager-heading">
        <div>
          <span className="eyebrow manager-version">SOY DT · LA U <b>VERSIÓN 2.1.0</b></span>
          <h1>Arma el once.<br /><em>De la U.</em></h1>
          <p>Elige titulares y banca de Universidad de Chile. Prueba cuatro formaciones, mueve las cartas y juega un duelo con tu once azul.</p>
          <p className="roster-source">Plantel 2026 de Universidad de Chile · <a href={uDeChileRoster.sourceUrl} target="_blank" rel="noreferrer">Ver fuente del plantel ↗</a></p>
          <div className="manager-auth">
            {user ? (
              <>
                <span className="auth-avatar">{(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}</span>
                <span><b>{user.displayName || 'Hincha de la U'}</b><small>{user.email || 'Sesión iniciada con Google'}</small></span>
                <button className="auth-link" onClick={handleLogout}>Salir</button>
              </>
            ) : (
              <>
                <TeamCrest className="header-crest" />
                <span><b>Tu pizarra azul, a tu manera</b><small>Acceso gratuito con Google o email</small></span>
                <button className="auth-button" onClick={openRegister}>Crear cuenta</button>
                <button className="auth-link" onClick={openLogin}>Entrar</button>
                {!isFirebaseConfigured && !authMessage && <small className="auth-note" role="status">Falta conectar Firebase para activar las cuentas.</small>}
                {authMessage && !authOpen && <small className="auth-message" role="status">{authMessage}</small>}
              </>
            )}
          </div>
          {authOpen && (
            <form className="auth-form" onSubmit={handleEmailAuthSubmit}>
              <div className="auth-tabs">
                <button type="button" className={authMode === 'register' ? 'active' : ''} onClick={() => { setAuthMode('register'); setAuthMessage(''); }}>Crear cuenta</button>
                <button type="button" className={authMode === 'login' ? 'active' : ''} onClick={() => { setAuthMode('login'); setAuthMessage(''); }}>Entrar</button>
              </div>
              <button className="auth-google-button" type="button" onClick={handleGoogleLogin} disabled={!isFirebaseConfigured || authBusy}>
                <span className="google-mark">G</span>{authBusy ? 'Conectando…' : 'Continuar con Google'}
              </button>
              <div className="auth-divider"><span>o con tu email</span></div>
              {authMode === 'register' && <label>Nombre o apodo<input value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} maxLength="40" autoComplete="name" required /></label>}
              <label>Email<input type="email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} autoComplete="email" required /></label>
              <label>Contraseña<input type="password" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} minLength="6" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} required /></label>
              {authMode === 'login' && <button className="auth-reset" type="button" onClick={handlePasswordReset} disabled={authBusy}>¿Olvidaste tu contraseña?</button>}
              {authMessage && <small className="auth-form-message" role="status">{authMessage}</small>}
              <div className="auth-form-actions">
                <small>Firebase protege la sesión y renueva el JWT.</small>
                <button className="auth-button" disabled={authBusy || !isFirebaseConfigured}>{authBusy ? 'Un momento…' : authMode === 'register' ? 'Crear mi cuenta' : 'Iniciar sesión'}</button>
              </div>
            </form>
          )}
        </div>
        <div className="manager-heading-art"><img src="/assets/news-nov2026/u-everton-4-1-equipo-oct26.jpg" alt="Plantel de Universidad de Chile celebrando un gol en El Teniente" /><span>LA PIZARRA<br />ES TUYA</span></div>
      </section>

      <section className="shell manager-layout">
        <div className="manager-main">
          <div className="manager-toolbar">
            <div>
              <span className="eyebrow">TU PIZARRA · SOY DT 2.1</span>
              <h2>Once titular · {activeFormation.label}</h2>
            </div>
            <div className="manager-toolbar-controls">
              <label className="formation-control">
                <span>ESQUEMA</span>
                <select
                  aria-label="Elegir formación"
                  value={activeFormationId}
                  onChange={(event) => {
                    const nextId = event.target.value;
                    setLineup(fitRosterLineup(activeLineup, dtFormations[nextId].slots, players));
                    setFormationId(nextId);
                    setSelected(null);
                    setDuel(null);
                  }}
                >
                  <option value="3-4-3">3–4–3 · Ofensivo</option>
                  <option value="4-3-3">4–3–3 · Equilibrado</option>
                  <option value="4-4-2">4–4–2 · Clásico</option>
                  <option value="4-5-1">4–5–1 · Medio poblado</option>
                </select>
              </label>
              <div className="manager-score">
                <small>VALORACIÓN</small>
                <strong>{totalPoints}</strong>
                <span>{roleFit}/11 en posición</span>
              </div>
            </div>
          </div>
          <p className="manager-help">Elige una formación. Arrastra una carta o selecciónala y toca otra posición para cambiarla. Las valoraciones son parámetros del juego. Los jugadores sin retrato aparecen con iniciales.</p>
          <div className={`football-pitch formation-${activeFormationId}`} aria-label={`Campo para armar la formación ${activeFormation.label}`}>
            <div className="pitch-markings" aria-hidden="true">
              <span className="pitch-box pitch-box-top" />
              <span className="pitch-circle" />
              <span className="pitch-spot" />
              <span className="pitch-box pitch-box-bottom" />
            </div>
            {dtSlots.map((slot, index) => (
              <div
                key={slot.key}
                className={`pitch-slot ${selected === `lineup:${index}` ? 'targeted' : ''}`}
                style={{ gridColumn: slot.gridColumn, gridRow: slot.gridRow }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => handleDrop(index)}
                onClick={() => handleSlotClick(index)}
              >
                <span className="slot-label">{slot.label}</span>
                {activeLineup[index] ? playerCard(playerById[activeLineup[index]], 'lineup', index, slot.role) : <span className="empty-slot">+</span>}
              </div>
            ))}
          </div>
          <div className="manager-actions">
            <button className="button" onClick={playDuel}>Jugar el duelo ↗</button>
            <button className="text-button" onClick={resetLineup}>Restablecer once</button>
            {lineupError && <small>No pudimos guardar tu once en este dispositivo.</small>}
          </div>
        </div>

        <aside className="manager-sidebar">
          <div className="bench-panel">
            <div className="bench-head">
              <div><span className="eyebrow">BANCA</span><h3>Opciones para cambiar el partido</h3></div>
              <span>{bench.length} jugadores</span>
            </div>
            <div className="bench-tools">
              <input aria-label="Buscar jugador en la banca" placeholder="Buscar jugador…" value={benchQuery} onChange={(event) => setBenchQuery(event.target.value)} />
              <select aria-label="Filtrar banca por posición" value={benchRole} onChange={(event) => setBenchRole(event.target.value)}>
                {['Todo', 'POR', 'DFC', 'MED', 'DEL'].map((role) => <option key={role}>{role}</option>)}
              </select>
            </div>
            <div className="bench-list">
              {filteredBench.map((player) => (
                <div
                  key={player.id}
                  draggable
                  onDragStart={() => setDragging(`bench:${player.id}`)}
                  onDragEnd={() => setDragging(null)}
                  onClick={() => setSelected(`bench:${player.id}`)}
                  className={`bench-player ${selected === `bench:${player.id}` ? 'selected' : ''}`}
                  role="button"
                  tabIndex="0"
                  onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(`bench:${player.id}`); } }}
                >
                  {player.portrait ? playerPortrait(player, 'bench-photo') : <span className="bench-number">{player.role}</span>}
                  <span><b>{player.name}</b><small>{player.number ? `#${player.number} · ` : ''}{player.role} · {player.note}</small></span>
                  <strong>{player.points}</strong>
                </div>
              ))}
            </div>
            <p className="bench-tip">Consejo: un jugador fuera de su posición pierde parte del bonus táctico.</p>
          </div>
          <div className="dt-detail">
            <div className="dt-detail-head">
              {playerPortrait(selectedPlayer, 'dt-avatar-photo') || <span className="dt-avatar">{selectedPlayer.short.slice(0, 2).toUpperCase()}</span>}
              <div><span className="eyebrow">FICHA DE JUGADOR</span><h3>{selectedPlayer.name}</h3></div>
              <strong>{selectedPlayer.rating}</strong>
            </div>
            <div className="dt-attributes">
              <span><small>POSICIÓN</small><b>{selectedPlayer.role}</b></span>
              <span><small>FORMA</small><b>{selectedPlayer.points}</b></span>
              <span><small>APORTE</small><b>{selectedPlayer.note}</b></span>
            </div>
            <p>Seleccionado para tu pizarra. Arrástralo para probar otra sociedad.</p>
          </div>
          <div className="duel-panel">
            <span className="eyebrow">RANKING DE LA FECHA</span>
            <h3>¿Tu lectura supera a la de otro hincha?</h3>
            <p>Enfrenta tu valoración contra <b>DT rival · U</b>, un rival generado para esta fecha.</p>
            {duel ? (
              <div className="duel-result">
                <div><small>TU ONCE</small><strong>{duel.user}</strong></div>
                <span>vs</span>
                <div><small>DT RIVAL · U</small><strong>{duel.rival}</strong></div>
                <b className={duel.user >= duel.rival ? 'win' : 'loss'}>{duel.user >= duel.rival ? '¡Ganaste el duelo!' : 'El rival se impuso. Ajusta tu pizarra.'}</b>
              </div>
            ) : (
              <div className="duel-empty">Juega el duelo cuando sientas que tu once está listo.</div>
            )}
          </div>
        </aside>
      </section>
      <section className="shell manager-footnote">
        <span>PROTOTIPO JUGABLE</span>
        <p>Tu once se guarda en este navegador. El duelo simula un rival con una valoración fija; el resultado se muestra durante esta sesión.</p>
      </section>
    </div>
  );
}

function ManagerPage() {
  return <><CupManagerContext /><TeamManagerPage /></>;
}

function ClubConnections() {
  const socialChannels = ['Instagram', 'Facebook', 'X', 'TikTok', 'YouTube'].map((network) => {
    const verified = clubDirectory.socials.find((item) => item.label === network);
    const searchUrl = network === 'YouTube' ? youtubeSearch('canal oficial') : socialSearch(network);
    return {
      label: verified ? `${network} oficial` : network,
      detail: verified ? `Cuenta de ${club.name}` : `Buscar la cuenta oficial de ${club.name}`,
      url: verified?.url || searchUrl,
      kind: verified ? 'OFICIAL' : 'BÚSQUEDA',
    };
  });
  const channels = [
    { label: 'Sitio oficial', detail: 'Noticias, actividades y canales del club', url: clubDirectory.site, kind: 'OFICIAL' },
    ...socialChannels,
    { label: clubDirectory.fan, detail: `Medio o canal partidario · ${club.name}`, url: youtubeSearch(clubDirectory.fan), kind: 'HINCHAS' },
  ];
  return (
    <section className="shell club-connections">
      <div className="club-connections-heading">
        <div>
          <span className="eyebrow">AFUERA DE LA CANCHA · LA U</span>
          <h2>La conversación también vive en la tribuna.</h2>
          <p>Sigue las cuentas oficiales de Universidad de Chile y descubre voces de la hinchada azul.</p>
        </div>
        <TeamCrest className="connections-crest" />
      </div>
      <div className="club-channel-grid">
        {channels.map((channel) => (
          <a key={channel.label} className="club-channel-card" href={channel.url} target="_blank" rel="noreferrer">
            <small>{channel.kind}</small>
            <strong>{channel.label}</strong>
            <span>{channel.detail}</span>
            <b aria-hidden="true">↗</b>
          </a>
        ))}
      </div>
      <p className="club-channel-note">Los enlaces marcados “Búsqueda” ayudan a encontrar la cuenta correcta. No los presentamos como perfiles verificados.</p>
    </section>
  );
}

function ClubGallery() {
  const photos = [
    { image: '/assets/news-oct2026/u-nublense-abrazo-oct12.jpg', alt: 'Jugadores de Universidad de Chile se abrazan en El Teniente; se lee Guerrero en la 7 y Arce en la 28. Archivo del 6–0 a Ñublense, 12/10/2026.', label: 'El abrazo del 6–0' },
    { image: '/assets/news-oct2026/u-nublense-vargas-oct12.jpg', alt: 'Eduardo Vargas, de espalda con la 11, arrodillado tras un gol en el 6–0 a Ñublense. Arce lleva la 28. No es el gol de Rancagua.', label: 'Vargas ante Ñublense' },
    { image: '/assets/triunfo-la-portada-2026.jpg', alt: 'Nicolás Ramírez, de espalda con la 5, celebra con compañeros de Universidad de Chile el triunfo en La Portada', label: 'Triunfo en La Portada' },
    { image: '/assets/news-nov2026/u-cobresal-2-1-nov08.jpg', alt: 'Triunfo 2–1 de Universidad de Chile frente a Cobresal en El Teniente por la Fecha 27 (udechile.cl)', label: 'Fecha 27 · 2–1 a Cobresal' },
    { image: '/assets/news-nov2026/u-leonas-2026-nov17.jpg', alt: 'Las Leonas de Universidad de Chile en la temporada 2026 (udechile.cl)', label: 'Las Leonas 2026' },
  ];
  return (
    <section className="shell club-gallery">
      <div className="club-gallery-heading">
        <div>
          <span className="eyebrow">GALERÍA · LA U · CAMPAÑA 2026</span>
          <h2>El club, en imágenes.</h2>
          <p>Otras postales de la campaña azul. Cada foto queda con su partido y no repite las de la portada.</p>
        </div>
        <a href={officialSiteSearch('galería fotos hinchada plantel')} target="_blank" rel="noreferrer">Buscar más fotos ↗</a>
      </div>
      <div className="club-gallery-grid multi">
        {photos.map((photo) => (
          <figure key={photo.image}>
            <img src={photo.image} alt={photo.alt} loading="lazy" />
            <figcaption><span>{photo.label}</span><TeamCrest className="gallery-mini-crest" /></figcaption>
          </figure>
        ))}
        <a className="club-gallery-more" href={officialSiteSearch('galería fotos hinchada plantel')} target="_blank" rel="noreferrer">
          <TeamCrest className="gallery-more-crest" />
          <span>Álbum abierto</span>
          <strong>Encuentra más momentos de {club.name}.</strong>
          <small>Buscar galerías publicadas por el club ↗</small>
        </a>
      </div>
    </section>
  );
}

function ClubRosterSection() {
  const [query, setQuery] = useState('');
  const filtered = uDeChileRoster.players.filter((player) => normalizeKey(player.name).includes(normalizeKey(query)));
  const labels = { POR: 'Arqueros', DFC: 'Defensores', MED: 'Volantes', DEL: 'Delanteros' };
  return (
    <section className="shell club-roster-section">
      <SectionTitle eyebrow="PLANTEL 2026 · LA U" title={`Los jugadores de ${club.name}.`}>
        <RouteLink to="/soy-dt" className="section-link">Armar mi once →</RouteLink>
      </SectionTitle>
      <div className="club-roster-toolbar">
        <p>{uDeChileRoster.players.length} jugadores en el catálogo · revisado el 8 de octubre de 2026.</p>
        <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Buscar en el plantel de Universidad de Chile" placeholder="Buscar jugador…" />
      </div>
      <div className="club-roster-grid">
        {Object.entries(labels).map(([role, label]) => (
          <article key={role}>
            <h3>{label}<span>{filtered.filter((player) => player.role === role).length}</span></h3>
            <ul>
              {filtered.filter((player) => player.role === role).map((player) => (
                <li key={player.id}>
                  <b>{player.number || '—'}</b>
                  <a href={player.sourceUrl || uDeChileRoster.sourceUrl} target="_blank" rel="noreferrer">{player.name}<span>↗</span></a>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p className="data-note">Plantel de temporada publicado por <a href={uDeChileRoster.sourceUrl} target="_blank" rel="noreferrer">ESPN ↗</a>. Incluye juveniles y puede variar con nuevas inscripciones. Consulta el club para conocer la convocatoria de cada partido.</p>
    </section>
  );
}

function ClubNow() {
  const isUpcoming = focusFixture.status === 'scheduled';
  return (
    <section className="club-now" aria-label="Momento actual de Universidad de Chile">
      <article>
        <span className="eyebrow">AHORA · LIGA DE PRIMERA</span>
        <strong>{uStanding ? `${uStanding.position}°` : '—'}</strong>
        <p>{uStanding ? `${uStanding.points} pts · ${uStanding.played} PJ · corte 19 nov 2026` : 'Sin posición publicada.'}</p>
      </article>
      <article>
        <span className="eyebrow">{isUpcoming ? 'PRÓXIMO PARTIDO · ' : 'ÚLTIMO RESULTADO · '}{focusFixture.competition} · {focusFixture.leg}</span>
        <strong>{isUpcoming ? focusFixture.time : focusFixture.score}</strong>
        <p>{focusFixture.home} vs {focusFixture.away} · {isUpcoming ? `${focusFixture.time} hrs · ${focusFixture.venue}` : focusFixture.detail}</p>
      </article>
      <RouteLink to="/soy-dt" className="club-now-link">Armar el once <span>↗</span></RouteLink>
    </section>
  );
}

function MemoryPage({ saved, onSave }) {
  const memoryArticles = articles.filter((article) => ['Historia', 'Cultura azul'].includes(article.category));
  return (
    <div className="page">
      <section className="memory-hero shell">
        <div className="memory-art-wrap">
          <div className="memory-image">
            <img src={sectionMedia.memoria.image} alt={sectionMedia.memoria.alt} />
            <span>EL BULLA<br />EN LA PIEL</span>
          </div>
          <MediaCredit media={sectionMedia.memoria} />
        </div>
        <div className="memory-intro">
          <span className="eyebrow">HISTORIA · UNIVERSIDAD DE CHILE</span>
          <h1>{clubProfile.historyTitle}</h1>
          <p>{clubProfile.historyLead}</p>
          <a className="inline-link" href={clubProfile.sourceUrl} target="_blank" rel="noreferrer">{clubProfile.sourceLabel} ↗</a>
        </div>
      </section>
      <div className="shell"><ClubNow /></div>
      <ClubGallery />
      <ClubRosterSection />
      <section className="shell timeline-section">
        <SectionTitle eyebrow="HISTORIA DE LA U" title="Hitos que le dieron forma." />
        <div className="history-timeline">
          {clubProfile.facts.map(([year, title, description]) => (
            <article key={`${year}-${title}`}>
              <b>{year}</b>
              <span>{title}</span>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <p className="data-note">Reseña breve preparada por El Sendero del Chuncho. Consulta la <a href={clubProfile.sourceUrl} target="_blank" rel="noreferrer">fuente institucional: {clubProfile.sourceLabel} ↗</a>.</p>
      </section>
      <section className="shell memory-reading">
        <SectionTitle eyebrow="ARCHIVO AZUL" title={`Leer más de ${club.name}.`} />
        <div className="news-grid memory-grid">
          {memoryArticles.map((article) => (
            <NewsCard key={article.id} article={article} saved={saved.includes(article.id)} onSave={onSave} />
          ))}
        </div>
      </section>
      <ClubConnections />
      <div className="shell"><BookBanner /></div>
    </div>
  );
}

function CommunityPage() {
  const [favorite, setFavorite, favoriteError] = useStored('sendero-tribuna-u-de-chile-v1', '');
  const [memories, setMemories, memoriesError] = useStored('sendero-memories-u-de-chile-v1', []);
  const [memory, setMemory] = useState('');
  const [name, setName] = useState('');
  const waysToSupport = [
    ['La camiseta', 'El azul y rojo de Universidad de Chile'],
    ['La gente', 'La hinchada y sus generaciones'],
    ['La memoria', 'Del Ballet Azul a la Sudamericana 2011'],
  ];

  function addMemory(event) {
    event.preventDefault();
    const clean = memory.trim();
    if (clean.length < 12) return;
    setMemories([{ id: Date.now(), name: name.trim() || 'Hincha de la U', text: clean }, ...memories].slice(0, 8));
    setMemory('');
    setName('');
  }

  return (
    <div className="community-page">
      <section className="shell community-heading">
        <span className="eyebrow">LA TRIBUNA · LA U</span>
        <h1>El partido termina.<br /><em>La conversación sigue.</em></h1>
        <p>Un espacio azul para elegir lo que te representa y guardar recuerdos de Universidad de Chile en tu dispositivo.</p>
      </section>
      <section className="shell participation-grid">
        <article className="participation-card vote-card">
          <span className="tag">IDENTIDAD AZUL · ELECCIÓN PERSONAL</span>
          <h2>¿Qué te conecta más con la U?</h2>
          <p>No es una encuesta pública: tu elección queda guardada sólo en este navegador.</p>
          <div className="player-options">
            {waysToSupport.map(([label, description], index) => (
              <button key={label} className={favorite === label ? 'selected' : ''} aria-pressed={favorite === label} onClick={() => setFavorite(label)}>
                <span>0{index + 1}</span>
                <span><b>{label}</b><small>{description}</small></span>
                <i>{favorite === label ? '✓' : '+'}</i>
              </button>
            ))}
          </div>
          <p className="feedback" aria-live="polite">{favorite ? `Elegiste: ${favorite}. Puedes cambiarlo cuando quieras.` : '¿Qué significa ser hincha de Universidad de Chile para ti?'}</p>
          {favoriteError && <small>No se pudo guardar la elección en este navegador.</small>}
        </article>
        <article className="participation-card quiz-card">
          <span className="tag">CUADERNO DEL HINCHA</span>
          <h2>{clubProfile.historyTitle}</h2>
          <p className="question">{clubProfile.historyLead}</p>
          <a className="button" href={clubProfile.sourceUrl} target="_blank" rel="noreferrer">Conocer su historia ↗</a>
          <p className="quiz-feedback">{clubProfile.facts[0][0]} · {clubProfile.facts[0][1]}</p>
          <small>Ficha resumida por El Sendero del Chuncho · {clubProfile.sourceLabel}</small>
        </article>
      </section>
      <section className="shell memory-wall">
        <div className="wall-intro">
          <span className="eyebrow">MI HISTORIA · LA U</span>
          <h2>¿Cuál es tu recuerdo de Universidad de Chile?</h2>
          <p>Guárdalo en este dispositivo. No se publica ni se envía a un servidor.</p>
          <form onSubmit={addMemory}>
            <label>Tu nombre o apodo <input value={name} onChange={(event) => setName(event.target.value)} maxLength="30" placeholder="Hincha de la U" /></label>
            <label>Tu recuerdo <textarea value={memory} onChange={(event) => setMemory(event.target.value)} minLength="12" maxLength="280" placeholder="Ese partido, esa camiseta o esa persona…" required /></label>
            <div>
              <small>{memory.length} / 280</small>
              <button className="button" disabled={memory.trim().length < 12}>Guardar mi recuerdo</button>
            </div>
          </form>
          {memoriesError && <p role="status">No pudimos guardar el recuerdo en este dispositivo.</p>}
        </div>
        <div className="saved-memories" aria-live="polite">
          <span className="eyebrow">MIS RECUERDOS · LA U</span>
          {memories.length ? memories.map((item) => (
            <blockquote key={item.id}>
              <p>“{item.text}”</p>
              <footer>{item.name}</footer>
              <button onClick={() => setMemories(memories.filter((memoryItem) => memoryItem.id !== item.id))}>Eliminar</button>
            </blockquote>
          )) : (
            <div className="wall-empty">
              <b>Este muro todavía espera tu primera historia.</b>
              <p>Un partido, una persona, una camiseta: la U también vive en lo que recuerdas.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function ClubSectionPage({ route }) {
  const topic = {
    '/escuelas': {
      label: 'ESCUELAS',
      title: 'El fútbol empieza en comunidad.',
      copy: 'La identidad de Universidad de Chile también se transmite entre generaciones. Consulta la información de fútbol formativo publicada por el club: categorías, pruebas y actividades pueden cambiar durante la temporada.',
      search: 'fútbol formativo escuela cantera',
      action: 'Consultar fútbol formativo',
      note: 'Revisa edades, cupos y fechas directamente con la institución; esta guía no representa una inscripción.',
      media: sectionMedia.escuelas,
    },
    '/abonos': {
      label: 'ABONOS',
      title: 'Tu lugar en la tribuna.',
      copy: 'El estadio, la gente y los colores hacen especial cada partido en casa. Consulta directamente los canales oficiales de Universidad de Chile para ver disponibilidad y condiciones de abonos.',
      search: 'abonos socios entradas',
      action: 'Consultar abonos y entradas',
      note: 'No mostramos precios ni disponibilidad porque cambian durante la temporada. Confirma siempre en el canal oficial.',
      media: sectionMedia.abonos,
    },
    '/tienda': {
      label: 'TIENDA',
      title: 'Colores para llevar.',
      copy: 'La camiseta acompaña la historia de Universidad de Chile. Visita la tienda oficial para confirmar modelos, tallas y autenticidad antes de comprar.',
      search: 'tienda oficial camisetas merchandising',
      action: 'Visitar la tienda oficial de la U',
      note: 'El Sendero del Chuncho no vende productos. Comprueba siempre que el vendedor esté reconocido por el club.',
      media: sectionMedia.tienda,
    },
  }[route];

  const destination = route === '/tienda' ? clubDirectory.shop : officialSiteSearch(topic.search);

  return (
    <div className="page shell club-guide-page">
      <section className="club-guide-hero">
        <div className="club-guide-art">
          <img src={topic.media.image} alt={topic.media.alt} />
          <span>{topic.label} · LA U</span>
          <MediaCredit media={topic.media} />
        </div>
        <div className="club-guide-copy">
          <span className="eyebrow">{topic.label} · {clubProfile.identity}</span>
          <h1>{topic.title}</h1>
          <p>{topic.copy}</p>
          <a className="button" href={destination} target="_blank" rel="noreferrer">{topic.action} ↗</a>
          <a className="club-official-secondary" href={clubDirectory.site} target="_blank" rel="noreferrer">Sitio oficial de {club.name} ↗</a>
          {route === '/escuelas' && <RouteLink className="club-guide-community-link" to="/comunidad">Compartir un recuerdo de la tribuna →</RouteLink>}
        </div>
      </section>
      <section className="club-guide-info">
        <div>
          <span className="eyebrow">UNA GUÍA DE EL SENDERO DEL CHUNCHO</span>
          <h2>{clubProfile.historyTitle}</h2>
          <p>{clubProfile.historyLead}</p>
          <a href={clubProfile.sourceUrl} target="_blank" rel="noreferrer">{clubProfile.sourceLabel} ↗</a>
        </div>
        <div className="club-guide-facts">
          {clubProfile.facts.slice(0, 4).map(([year, title, description]) => (
            <article key={`${year}-${title}`}>
              <b>{year}</b>
              <span><strong>{title}</strong><small>{description}</small></span>
            </article>
          ))}
        </div>
      </section>
      <div className="club-guide-shortcuts">
        <RouteLink to="/memoria">Galería e historia del club <span>↗</span></RouteLink>
        <RouteLink to="/comunidad">Compartir recuerdos <span>↗</span></RouteLink>
      </div>
      <p className="data-note club-guide-note">{topic.note}</p>
      <ClubNow />
      <ClubConnections />
    </div>
  );
}

function ArticlePage({ article, saved, onSave, saveError }) {
  const [message, setMessage] = useState('');
  async function share() {
    try { await navigator.clipboard.writeText(window.location.href); setMessage('Enlace copiado. ¡Compártelo con otro hincha azul!'); }
    catch { setMessage('Copia la dirección del navegador para compartir este artículo.'); }
  }
  if (!article) {
    return (
      <div className="page shell empty-state">
        <h1>No encontramos ese artículo.</h1>
        <RouteLink to="/actualidad">Volver a la actualidad →</RouteLink>
      </div>
    );
  }
  const related = articles.filter((item) => item.id !== article.id).slice(0, 3);
  return (
    <article className="article-page shell">
      <RouteLink to="/actualidad" className="back-link">← Volver a actualidad</RouteLink>
      <div className="article-heading">
        <span className="eyebrow">{article.category} / {article.type}</span>
        <h1 tabIndex="-1">{article.title}</h1>
        <p>{article.excerpt}</p>
        <div>REDACCIÓN EL SENDERO DEL CHUNCHO <span>•</span> {article.date}</div>
      </div>
      <figure>
        <img src={article.image} alt={article.credit} />
        <figcaption><Credit article={article} /></figcaption>
      </figure>
      <div className="article-content">
        <div className="article-actions">
          <button aria-pressed={saved} onClick={() => onSave(article.id)}>{saved ? '♥ Guardado' : '♡ Guardar artículo'}</button>
          <button onClick={share}>Copiar enlace ↗</button>
        </div>
        <p className="feedback" aria-live="polite">{message}{saveError ? ' No pudimos guardar el cambio.' : ''}</p>
        {article.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        <aside className="source-box">
          <b>Sobre esta publicación</b>
          <p>Texto original de El Sendero del Chuncho. {article.type === 'Análisis' ? 'Interpretación editorial basada en los hechos del encuentro.' : 'Información redactada a partir de la fuente indicada.'}</p>
          {article.source.url ? <a href={article.source.url} target="_blank" rel="noreferrer">{article.source.label} ↗</a> : <span>{article.source.label}</span>}
        </aside>
        {related.length > 0 && (
          <>
            <h2>Sigue por el Sendero</h2>
            {related.map((item) => <ArticleLink key={item.id} article={item} className="related-link" />)}
          </>
        )}
      </div>
    </article>
  );
}

function App() {
  const [rawRoute, setRawRoute] = useState(getRoute);
  const [appLoading, setAppLoading] = useState(() => !getRoute().startsWith('/en-vivo/'));
  const [saved, setSaved, saveError] = useStored('sendero-saved-v1', []);

  const resolved = resolveChunchoRoute(rawRoute);
  const activeRoute = resolved?.route || null;
  const articleId = resolved?.articleId || null;
  const article = articleId ? articles.find((item) => item.id === articleId) : null;

  useEffect(() => {
    const handleRoute = () => setRawRoute(getRoute());
    window.addEventListener('hashchange', handleRoute);
    return () => window.removeEventListener('hashchange', handleRoute);
  }, []);

  useEffect(() => {
    if (!appLoading) return;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(minimumTimer);
      window.clearTimeout(fallbackTimer);
      setAppLoading(false);
    };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minimumReady = new Promise((resolve) => window.setTimeout(resolve, reducedMotion ? 100 : 520));
    const minimumTimer = window.setTimeout(finish, reducedMotion ? 100 : 520);
    const fallbackTimer = window.setTimeout(finish, 1400);
    const image = new Image();
    const imageReady = new Promise((resolve) => {
      image.onload = resolve;
      image.onerror = resolve;
      image.src = clubMedia.image;
      if (image.complete) resolve();
    });
    const fontsReady = document.fonts?.ready?.catch(() => undefined) || Promise.resolve();
    Promise.all([imageReady, fontsReady, minimumReady]).then(finish);
    return () => {
      finished = true;
      window.clearTimeout(minimumTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, [appLoading]);

  useEffect(() => {
    const root = document.documentElement;
    const palette = {
      '--navy': club.navy,
      '--navy-2': club.navy,
      '--blue': club.primary,
      '--blue-light': club.light,
      '--red': club.accent,
      '--gold': club.accent,
      '--club-primary': club.primary,
      '--club-accent': club.accent,
    };
    Object.entries(palette).forEach(([key, value]) => root.style.setProperty(key, value));
    root.dataset.siteScope = 'club';
    root.dataset.favoriteTeam = club.id;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', club.navy);
  }, []);

  useEffect(() => {
    const titles = {
      '/': 'El Sendero del Chuncho | Universidad de Chile',
      '/actualidad': 'Noticias · Universidad de Chile | El Sendero del Chuncho',
      '/datos': 'Partidos y Tabla · Universidad de Chile | El Sendero del Chuncho',
      '/memoria': 'El Club · Universidad de Chile | El Sendero del Chuncho',
      '/comunidad': 'Tribuna · Universidad de Chile | El Sendero del Chuncho',
      '/escuelas': 'Escuelas · Universidad de Chile | El Sendero del Chuncho',
      '/abonos': 'Abonos · Universidad de Chile | El Sendero del Chuncho',
      '/tienda': 'Tienda · Universidad de Chile | El Sendero del Chuncho',
      '/soy-dt': 'Soy DT · Universidad de Chile | El Sendero del Chuncho',
      '/en-vivo': "En vivo · O'Higgins vs Universidad de Chile | El Sendero del Chuncho",
      '/en-vivo/pantalla': "Alineaciones · O'Higgins vs Universidad de Chile",
      '/en-vivo/claves': "Claves · O'Higgins vs Universidad de Chile",
    };
    document.title = article ? `${article.title} | El Sendero del Chuncho` : (activeRoute && titles[activeRoute]) || 'El Sendero del Chuncho | Universidad de Chile';
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeRoute, article]);

  const toggleSave = (id) => setSaved(saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id]);

  let page;
  if (articleId) page = <ArticlePage article={article} saved={saved.includes(articleId)} onSave={toggleSave} saveError={saveError} />;
  else if (activeRoute === '/') page = <HomePage saved={saved} onSave={toggleSave} />;
  else if (activeRoute === '/actualidad') page = <NewsPage saved={saved} onSave={toggleSave} saveError={saveError} />;
  else if (activeRoute === '/datos') page = <DataPage />;
  else if (activeRoute === '/memoria') page = <MemoryPage saved={saved} onSave={toggleSave} />;
  else if (activeRoute === '/comunidad') page = <CommunityPage />;
  else if (['/escuelas', '/abonos', '/tienda'].includes(activeRoute)) page = <ClubSectionPage route={activeRoute} />;
  else if (activeRoute === '/soy-dt') page = <ManagerPage />;
  else if (activeRoute === '/en-vivo') page = <LiveLineupPage />;
  else page = <div className="page shell empty-state"><h1>No encontramos esta página.</h1><RouteLink to="/">Volver al inicio →</RouteLink></div>;

  if (activeRoute === '/en-vivo/pantalla') return <LiveLineupScreen />;
  if (activeRoute === '/en-vivo/claves') return <LiveLineupScreen variant="claves" />;

  return (
    <>
      <a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main')?.focus(); }}>Saltar al contenido</a>
      <Header route={activeRoute || '/'} />
      <main id="main" tabIndex="-1">{page}</main>
      <Footer />
      {appLoading && <AppLoading />}
    </>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);

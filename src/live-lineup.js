// Alineaciones en vivo · Liga de Primera 2026, Fecha 28.
// Transcritas del gráfico de alineaciones del partido (sábado 21 de noviembre, 44′ del primer tiempo, sin cambios).
// Coordenadas sobre una cancha horizontal: x = largo (0 arco local, 100 arco visita), y = ancho (0 arriba, 100 abajo).
// O'Higgins ataca hacia la derecha y la U hacia la izquierda; cada equipo conserva el lado izquierdo/derecho del gráfico original.

export const liveMatch = {
  id: 'f28-ohiggins-u',
  isLive: false,
  competition: 'Liga de Primera 2026',
  round: 'Fecha 28',
  venue: 'Estadio El Teniente',
  city: 'Rancagua',
  date: '2026-11-21',
  period: 'Final',
  minute: "90'+8",
  score: { home: 0, away: 1 },
  substitutions: 0,
  chip: 'XI del 44′ · Lichnovsky expulsado al 52′',
  updatedAt: '2026-11-21T20:05:00-03:00',
};

export const liveTeams = {
  home: {
    id: 'ohiggins',
    name: "O'Higgins",
    short: 'OHI',
    crest: '/assets/clubs/ohiggins.svg',
    formation: '4-2-3-1',
    kit: { fill: '#5bc2e7', ink: '#06243f', ring: '#ffffff' },
    players: [
      { number: 31, name: 'Omar Carabalí', short: 'Carabalí', role: 'POR', x: 5, y: 50 },
      { number: 3, name: 'Felipe Faúndez', short: 'Faúndez', role: 'DEF', x: 17, y: 86 },
      { number: 22, name: 'Alan Robledo', short: 'Robledo', role: 'DEF', x: 15, y: 62 },
      { number: 33, name: 'Miguel Brizuela', short: 'Brizuela', role: 'DEF', x: 15, y: 38 },
      { number: 6, name: 'Luis Pavez', short: 'Pavez', role: 'DEF', x: 17, y: 14, yellow: true },
      { number: 17, name: 'Tomás Avilés', short: 'Avilés', role: 'MED', x: 27, y: 64 },
      { number: 11, name: 'Juan Leiva', short: 'Leiva', role: 'MED', x: 27, y: 36 },
      { number: 30, name: 'Joaquín Tapia', short: 'Tapia', role: 'MED', x: 37, y: 82 },
      { number: 8, name: 'Felipe Ogaz', short: 'Ogaz', role: 'MED', x: 36, y: 50 },
      { number: 29, name: 'Bastián Yáñez', short: 'Yáñez', role: 'MED', x: 37, y: 18 },
      { number: 9, name: 'A. Castillo Benega', short: 'Castillo', role: 'DEL', x: 45, y: 50 },
    ],
  },
  away: {
    id: 'u-de-chile',
    name: 'Universidad de Chile',
    short: 'U. DE CHILE',
    crest: '/assets/clubs/u-de-chile.svg',
    formation: '3-5-2',
    kit: { fill: '#1b63ff', ink: '#ffffff', ring: '#ef3340' },
    players: [
      { number: 25, name: 'Gabriel Castellón', short: 'Castellón', role: 'POR', x: 95, y: 50 },
      { number: 5, name: 'Nicolás Ramírez', short: 'N. Ramírez', role: 'DEF', x: 84, y: 76 },
      { number: 22, name: 'Matías Zaldivia', short: 'Zaldivia', role: 'DEF', x: 83, y: 50 },
      { number: 3, name: 'Igor Lichnovsky', short: 'Lichnovsky', role: 'DEF', x: 84, y: 24, yellow: true, red: true },
      { number: 14, name: 'Marcelo Morales', short: 'Morales', role: 'MED', x: 68, y: 88 },
      { number: 20, name: 'Charles Aránguiz', short: 'Aránguiz', role: 'MED', x: 71, y: 67 },
      { number: 23, name: 'Ignacio Vásquez', short: 'I. Vásquez', role: 'MED', x: 71, y: 50 },
      { number: 29, name: 'Lucas Barrera', short: 'Barrera', role: 'MED', x: 71, y: 33 },
      { number: 7, name: 'Maximiliano Guerrero', short: 'Guerrero', role: 'MED', x: 68, y: 12 },
      { number: 28, name: 'Agustín Arce', short: 'Arce', role: 'DEL', x: 56, y: 66 },
      { number: 11, name: 'Eduardo Vargas', short: 'E. Vargas', role: 'DEL', x: 56, y: 34 },
    ],
  },
};

export const liveLineupImage = '/assets/live/ohiggins-u-alineaciones-f28.png';

export function bookedPlayers(teams = liveTeams) {
  return ['home', 'away'].flatMap((side) =>
    teams[side].players.filter((player) => player.yellow).map((player) => ({ ...player, team: teams[side].short })));
}

// Placa "Claves del segundo tiempo" (análisis al 73′, 0–0). Lectura táctica sobre los onces titulares:
// no usa estadísticas del partido. Cada duelo referencia dorsales de liveTeams (u = Universidad de Chile, rival = O'Higgins).
export const liveKeys = {
  period: 'Segundo tiempo',
  minute: "73'",
  eyebrow: 'Claves del segundo tiempo',
  headline: 'La U tiene un central de sobra: hay que mandarlo arriba.',
  duels: [
    { zone: 'Atrás', u: [5, 22, 3], rival: [9], count: '3 vs 1', verdict: 'Sobra uno', tone: 'waste' },
    { zone: 'Banda izq.', u: [14], rival: [30, 3], count: '1 vs 2', verdict: 'Inferioridad', tone: 'bad' },
    { zone: 'Banda der.', u: [7], rival: [29, 6], count: '1 vs 2', verdict: 'Pavez amonestado', tone: 'chance' },
    { zone: 'Medio', u: [20, 23, 29], rival: [17, 11, 8], count: '3 vs 3', verdict: 'Parejo', tone: 'even' },
    { zone: 'Arriba', u: [11, 28], rival: [22, 33], count: '2 vs 2', verdict: 'Aislados', tone: 'waste' },
  ],
  attack: {
    text: 'Cargar la banda de **Guerrero**: **Pavez** ya tiene amarilla y no puede ir fuerte al uno contra uno.',
    warning: 'Ojo atrás: **Lichnovsky** también está amonestado y marca a Yáñez.',
  },
  changes: [
    { option: 'A', on: { number: 18, short: 'Lucero' }, off: { number: 28, short: 'Arce' }, text: 'Un 9 de verdad para pelear con los centrales y **Vargas** libre entre líneas.' },
    { option: 'B', on: { number: 18, short: 'Lucero' }, off: { number: 3, short: 'Lichnovsky' }, text: 'Línea de 4 y **4-4-2**: el hombre que sobra atrás pasa a jugar arriba.' },
  ],
  stakes: [
    { label: 'Si empata', points: 52, text: 'Sigue 2ª: aunque gane la UC, manda la diferencia de gol (+25 vs +19).' },
    { label: 'Si gana', points: 54, text: 'Queda arriba de la UC pase lo que pase y depende de sí misma en las dos últimas fechas.' },
  ],
};

export const liveKeysImage = '/assets/live/ohiggins-u-claves-73.png';

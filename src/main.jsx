import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { articles } from './content';
import { ascensoStandings2026, terceraAStandings2026 } from './leagues';
import { feedUpdatedAt, newsFeed, personalizeNewsItem } from './news-feed';
import { auth, createUserWithEmailAndPassword, googleProvider, isFirebaseConfigured, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile } from './firebase';
import './styles.css';
import { updatedClubMedia } from './club-media-update';

const navItems = [
  ['/', 'Inicio'],
  ['/datos', 'Equipos'],
  ['/memoria', 'El Club'],
  ['/actualidad', 'Noticias'],
  ['/soy-dt', 'Soy DT'],
  ['/escuelas', 'Escuelas'],
  ['/abonos', 'Abonos'],
  ['/tienda', 'Tienda'],
];

const teamChoices = [
  { id: 'u-de-chile', name: 'Universidad de Chile', mark: 'U', primary: '#2459d3', navy: '#173c7a', light: '#a9c4ff', accent: '#d94a57' },
  { id: 'colo-colo', name: 'Colo-Colo', mark: 'CC', primary: '#252a32', navy: '#11161d', light: '#d8dde3', accent: '#8f98a5' },
  { id: 'u-catolica', name: 'Universidad Católica', mark: 'UC', primary: '#2b6dcc', navy: '#173d7c', light: '#bad4ff', accent: '#f4f6fa' },
  { id: 'cobresal', name: 'Cobresal', mark: 'CS', primary: '#c96b2b', navy: '#663313', light: '#f0bd8e', accent: '#e7a42e' },
  { id: 'everton', name: 'Everton', mark: 'EV', primary: '#1c4c9b', navy: '#12346e', light: '#a9c8ff', accent: '#f0c62e' },
  { id: 'palestino', name: 'Palestino', mark: 'PA', primary: '#25835d', navy: '#164e39', light: '#a8d8c0', accent: '#d94a48' },
  { id: 'deportes-limache', name: 'Deportes Limache', mark: 'DL', primary: '#8b1e2d', navy: '#170b10', light: '#d38a94', accent: '#c54854' },
  { id: 'nublense', name: 'Ñublense', mark: 'ÑU', primary: '#c9343b', navy: '#682025', light: '#f2b1b6', accent: '#171c26' },
  { id: 'deportes-concepcion', name: 'Deportes Concepción', mark: 'DC', primary: '#7b4ab6', navy: '#3d266d', light: '#d6bdf2', accent: '#f3ce54' },
  { id: 'la-serena', name: 'Deportes La Serena', mark: 'LS', primary: '#9b2e52', navy: '#4f1830', light: '#e9b7c8', accent: '#74a9dc' },
  { id: 'coquimbo', name: 'Coquimbo Unido', mark: 'CQ', primary: '#ad7d12', navy: '#191811', light: '#f2d678', accent: '#efbd39' },
  { id: 'audax', name: 'Audax Italiano', mark: 'AI', primary: '#2d9a60', navy: '#174c35', light: '#b8e0c5', accent: '#d64545' },
  { id: 'huachipato', name: 'Huachipato', mark: 'HU', primary: '#4a9bd8', navy: '#173e6a', light: '#b8dcf5', accent: '#1d2634' },
  { id: 'ohiggins', name: "O'Higgins", mark: 'OH', primary: '#49a9df', navy: '#1f527b', light: '#b9e1f6', accent: '#e2c73e' },
  { id: 'u-de-concepcion', name: 'Universidad de Concepción', mark: 'UDC', primary: '#1d4aa6', navy: '#112d68', light: '#afc6ff', accent: '#e1be30' },
  { id: 'la-calera', name: 'Unión La Calera', mark: 'ULC', primary: '#b72f3c', navy: '#651b26', light: '#efaab1', accent: '#f5f5f5' },
];

// Las fotos vienen del archivo de recursos compartido para este proyecto.
// Sólo se asignan cuando el nombre y el contenido permiten identificar el club.
const clubMedia = {
  'u-de-chile': { image: '/assets/club-media/u-de-chile.webp', alt: 'Plantel de Universidad de Chile en una imagen de Copa Chile', caption: 'PRIMER EQUIPO' },
  'colo-colo': { image: '/assets/club-media/colo-colo.webp', alt: 'Jugadores jóvenes de Colo-Colo en cancha', caption: 'FORMACIÓN ALBA' },
  'u-catolica': { image: '/assets/club-media/u-catolica.webp', alt: 'Jugadores de Universidad Católica celebrando en cancha', caption: 'PRIMER EQUIPO' },
  cobresal: { image: '/assets/club-media/cobresal.webp', alt: 'Plantel de Cobresal entrenando en El Salvador', caption: 'PLANTEL MINERO' },
  everton: { image: '/assets/club-media/everton.webp', alt: 'Plantel de Everton de Viña del Mar', caption: 'PRIMER EQUIPO' },
  palestino: { image: '/assets/club-media/palestino.webp', alt: 'Palestino en un partido frente a O’Higgins', caption: 'PRIMER EQUIPO' },
  'deportes-limache': { image: '/assets/club-media/deportes-limache.webp', alt: 'Hinchada de Deportes Limache en la tribuna', caption: 'LA HINCHADA' },
  nublense: { image: '/assets/club-media/nublense.webp', alt: 'Jugadores de Ñublense celebrando en cancha', caption: 'PRIMER EQUIPO' },
  'deportes-concepcion': { image: '/assets/club-media/deportes-concepcion.webp', alt: 'Hinchada de Deportes Concepción en Collao', caption: 'LA HINCHADA' },
  audax: { image: '/assets/club-media/audax.webp', alt: 'Jugadores de Audax Italiano en cancha', caption: 'PRIMER EQUIPO' },
  'la-serena': {
    image: '/assets/club-media/la-serena.webp',
    alt: 'Jugadores de Deportes La Serena celebran durante un partido ante Deportes Temuco en 2020',
    caption: 'EL GRANATE · 2020',
    credit: 'Foto: Carlos Figueroa',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Deportes_La_Serena_v_Deportes_Temuco_20200124_51.jpg',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    licenseLabel: 'CC BY-SA 4.0',
  },
  'u-de-concepcion': {
    image: '/assets/club-media/u-de-concepcion.webp',
    alt: 'Hinchada de Universidad de Concepción en la tribuna durante un partido de 2018',
    caption: 'EL CAMPANIL · SU GENTE',
    credit: 'Foto: Carlos Figueroa',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Palestino_-_Universidad_de_Concepci%C3%B3n,_2018-05-06_-_Hinchada_de_Universidad_de_Concepci%C3%B3n_-_01.jpg',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    licenseLabel: 'CC BY-SA 4.0',
  },
  'la-calera': {
    image: '/assets/club-media/la-calera.webp',
    alt: 'Formación de Unión La Calera antes de un partido frente a Universidad de Chile en 2018',
    caption: 'FORMACIÓN CEMENTERA · 2018',
    credit: 'Foto: Carlos Figueroa',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Uni%C3%B3n_La_Calera_-_Universidad_de_Chile,_2018-04-22_-_Formaci%C3%B3n_de_Uni%C3%B3n_La_Calera.jpg',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    licenseLabel: 'CC BY-SA 4.0',
  },
  ohiggins: {
    image: '/assets/club-media/ohiggins.webp',
    alt: 'Hinchada de O’Higgins en el Estadio El Teniente, Rancagua',
    caption: 'LA CELESTE · EL TENIENTE',
    credit: 'Foto: Carlos yo (Carlos Figueroa)',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Hinchada_O%27Higgins_O%27Higgins_v_%C3%91ublense_20230728_01.jpg',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    licenseLabel: 'CC BY-SA 4.0',
  },
  huachipato: {
    image: '/assets/club-media/huachipato.webp',
    alt: 'Futbolistas de Huachipato compartiendo con su hinchada antes de la final de Copa Chile 2025',
    caption: 'ACERO Y TRIBUNA · 2025',
    credit: 'Foto: Coqqe',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Futbolistas_con_la_barra_acerera.jpg',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    licenseLabel: 'CC0',
  },
  coquimbo: {
    image: '/assets/club-media/coquimbo-unido.webp',
    alt: 'Coquimbo Unido celebra con el trofeo de la Liga de Primera 2025',
    caption: 'CAMPEONES · 2025',
    credit: 'Foto: Cristian Avilés',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Coquimbo_Unido_campe%C3%B3n_2025.jpg',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    licenseLabel: 'CC BY-SA 4.0',
  },
};

Object.assign(clubMedia, updatedClubMedia);

// Once de referencia por club para que Soy DT no arranque con la plantilla de la U.
// Los nombres son editables en la pizarra y se pueden reemplazar por la lectura de cada hincha.
const clubLineups = {
  'colo-colo': ['Fernando de Paul', 'Alan Saldivia', 'Emiliano Amor', 'Mauricio Isla', 'Esteban Pavez', 'Arturo Vidal', 'Vicente Pizarro', 'Lucas Cepeda', 'Javier Correa', 'Marcos Bolados', 'Cristian Zavala'],
  'u-catolica': ['Thomas Gillier', 'Gary Medel', 'Daniel González', 'Tomás Asta-Buruaga', 'Dylan Escobar', 'Alfred Canales', 'Jhojan Valencia', 'Eugenio Mena', 'Eduard Bello', 'Fernando Zampedri', 'Diego Valencia'],
  cobresal: ['Leandro Requena', 'Sebastián Silva', 'Franco Bechtholdt', 'Francisco Alarcón', 'Guillermo Pacheco', 'Leonardo Valencia', 'Juan Carlos Gaete', 'Nelson Sepúlveda', 'Gastón Lezcano', 'César Munder', 'Diego Coelho'],
  everton: ['Ignacio González', 'Sebastián Pereira', 'Diego Oyarzún', 'Joaquín Sosa', 'Kevin Méndez', 'Benjamín Berríos', 'Álvaro Madrid', 'Nicolás Baeza', 'Rodrigo Contreras', 'Juan Delgado', 'Matías Campos López'],
  palestino: ['César Rigamonti', 'Iván Román', 'Fernando Meza', 'Antonio Ceza', 'Bryan Carrasco', 'Misael Dávila', 'Joe Abrigo', 'Ariel Martínez', 'Gonzalo Sosa', 'Jonathan Benítez', 'Junior Marabel'],
  'deportes-limache': ['Ignacio González', 'Luis Cabrera', 'Daniel Castro', 'Mauricio Zenteno', 'Felipe Fritz', 'Nelson Espinoza', 'Gonzalo Jara', 'Francisco Romero', 'Gonzalo Bustos', 'Felipe Flores', 'Diego Valencia'],
  nublense: ['Nicola Pérez', 'Bernardo Cerezo', 'Rafael Caroca', 'Lucas Abascia', 'Jovany Campusano', 'Lorenzo Reyes', 'Iván Rozas', 'Bayron Oyarzo', 'Patricio Rubio', 'Ismael Sosa', 'Gabriel Graciani'],
  'deportes-concepcion': ['Joaquín Muñoz', 'Claudio Navarrete', 'Gonzalo Lauler', 'Nicolás Garrido', 'Brayan Véjar', 'Lautaro Palacios', 'Joaquín Verdugo', 'Ethan Espinoza', 'Ignacio Sepúlveda', 'Ariel Cáceres', 'Fabián Núñez'],
  'la-serena': ['Zacarías López', 'Lucas Alarcón', 'Sebastián Díaz', 'Enzo Ferrario', 'Felipe Saavedra', 'Jorge Henríquez', 'Lionel Altamirano', 'Gonzalo Jara', 'Lionel Arriagada', 'Juan Sánchez Sotelo', 'Richard Paredes'],
  coquimbo: ['Diego Sánchez', 'Salvador Sánchez', 'Bruno Cabrera', 'Nicolás Berardo', 'Juan Cornejo', 'Alejandro Camargo', 'Dylan Glaby', 'Cristopher Barrera', 'Andrés Chávez', 'Nicolás Johansen', 'Guillermo Pacheco'],
  audax: ['Tomás Ahumada', 'Osvaldo Bosso', 'Germán Estigarribia', 'Fabián Torres', 'Roberto Cereceda', 'Marco Collao', 'Carlos Labrín', 'Nicolás Orellana', 'Gonzalo Álvarez', 'Ignacio Jeraldino', 'Luis Riveros'],
  huachipato: ['Martín Parra', 'Benjamín Gazzolo', 'Antonio Castillo', 'Maximiliano Rodríguez', 'Leandro Díaz', 'Gonzalo Montes', 'Claudio Sepúlveda', 'Maximiliano Cerato', 'Carlo Villanueva', 'Julián Brea', 'Thiago Vecino'],
  ohiggins: ['Ignacio González', 'Brian Torrealba', 'Diego González', 'Juan Fuentes', 'Moises González', 'Camilo Moya', 'Martín Sarrafiore', 'Claudio Sepúlveda', 'Octavio Bianchi', 'Carlos Auzqui', 'Bryan Rabello'],
  'u-de-concepcion': ['Manuel García', 'Claudio Navarrete', 'Javier Saldías', 'Nicolás Garrido', 'Gustavo Guerreño', 'Matías Donoso', 'Luis Riveros', 'Joaquín Verdugo', 'Brayan Véjar', 'Fabián Núñez', 'Ignacio Ibáñez'],
  'la-calera': ['Matías Ibáñez', 'Ezequiel Parnisari', 'Lucas Passerini', 'Nicolás Ferreyra', 'Esteban Valencia', 'Gonzalo Castellani', 'César Pérez', 'Fernando Saavedra', 'Maximiliano Cerato', 'Bruno Romo', 'Walter Mazzantti'],
};

// Identidad breve basada en referencias de los clubes y la ANFP; el resto del tono es copy editorial.
const clubProfiles = {
  'colo-colo': {
    identity: 'CACIQUE · MACUL',
    tagline: 'BLANCO Y NEGRO · CASA MONUMENTAL',
    description: 'La memoria de David Arellano y la energía del Monumental: el Cacique vive en blanco y negro, con Macul como su casa.',
    clubNote: 'Una identidad alba hecha de historia, tribuna y noches grandes en el Estadio Monumental David Arellano.',
    coverCaption: 'CASA ALBA',
    historyTitle: 'Una historia que late en blanco y negro.',
    historyLead: 'La memoria del Cacique vive en su gente, en Macul y en el Estadio Monumental David Arellano, inaugurado en 1989.',
    sourceLabel: 'Colo-Colo · Estadio Monumental',
    sourceUrl: 'https://www.colocolo.cl/historia/fundacion/la-fundacion-del-club-1920-1930/',
    facts: [
      ['1925', 'Nace Colo-Colo', 'David Arellano y un grupo de jugadores fundaron el club en Santiago.'],
      ['MACUL', 'La casa alba', 'El Estadio Monumental David Arellano fue inaugurado en 1989.'],
      ['1991', 'Una noche continental', 'Colo-Colo conquistó la Copa Libertadores, un hito para el fútbol chileno.'],
      ['BLANCO Y NEGRO', 'Colores que hablan', 'La camiseta y el emblema sostienen una identidad reconocible en todo el país.'],
    ],
  },
  'u-catolica': {
    identity: 'LA FRANJA · PRECORDILLERA',
    tagline: 'TRADICIÓN CRUZADA · NUEVA CASA',
    description: 'La franja cruza generaciones. En Claro Arena, la UC abre un nuevo capítulo junto a su gente en San Carlos de Apoquindo.',
    clubNote: 'Blanco y azul, espíritu cruzado y una nueva etapa en Claro Arena.',
    coverCaption: 'LA FRANJA',
    historyTitle: 'La franja, una historia que cruza generaciones.',
    historyLead: 'Universidad Católica nació en 1937 y construyó una identidad cruzada que hoy abre una nueva etapa en Claro Arena.',
    sourceLabel: 'Cruzados · orígenes del club',
    sourceUrl: 'https://cruzados.cl/origenes/',
    facts: [
      ['1937', 'Fundación', 'Universidad Católica fue fundada el 21 de abril.'],
      ['LA FRANJA', 'Seña cruzada', 'El diseño blanco y azul distingue históricamente su camiseta.'],
      ['SAN CARLOS', 'Un hogar en la precordillera', 'El club construyó una relación especial con su estadio en Las Condes.'],
      ['CLARO ARENA', 'Nueva etapa', 'El recinto renovado abre otro capítulo para la comunidad cruzada.'],
    ],
  },
  'la-serena': {
    identity: 'GRANATE · PAPAYEROS',
    tagline: 'ORGULLO SERENENSE · DESDE 1955',
    description: 'El Granate lleva el pulso de su ciudad desde 1955. La Portada es el punto de encuentro de una identidad que mira al norte.',
    clubNote: 'Historia serenense, alma papayera y granate como bandera en La Portada.',
    coverCaption: 'EL GRANATE',
    historyTitle: 'La ciudad se reconoce en granate.',
    historyLead: 'Desde 1955, Deportes La Serena representa a la capital regional. La Portada reúne a los papayeros en el corazón de la ciudad.',
    sourceLabel: 'Deportes La Serena · 65 años de historia',
    sourceUrl: 'https://www.cdlaserena.cl/65-anos-cdls/',
    facts: [
      ['1955', 'Fundación', 'El club fue fundado el 9 de diciembre y comenzó a representar a La Serena.'],
      ['GRANATE', 'Identidad papayera', 'Los colores y el apodo conectan al equipo con la cultura local.'],
      ['LA PORTADA', 'La casa serenense', 'El estadio municipal es el punto de encuentro de su hinchada.'],
      ['NORTE', 'Una voz regional', 'Deportes La Serena representa a la Región de Coquimbo en el fútbol profesional.'],
    ],
  },
  huachipato: {
    identity: 'ACERO · TALCAHUANO',
    tagline: 'FORJADO EN EL PUERTO',
    description: 'Una historia ligada al acero y a Talcahuano. Los Acereros llevan esa raíz industrial a cada jornada en el CAP Acero.',
    clubNote: 'Orgullo acerero nacido junto a la siderúrgica y hecho parte de Talcahuano.',
    coverCaption: 'LOS ACEREROS',
    historyTitle: 'El acero también se hace camiseta.',
    historyLead: 'Huachipato está ligado a la vida siderúrgica de Talcahuano. Su identidad acerera lleva el puerto industrial a la cancha.',
    sourceLabel: 'Huachipato FC · nuestra historia',
    sourceUrl: 'https://cdhuachipato.cl/nosotros/historia/',
    facts: [
      ['1947', 'Fundación', 'La fecha reconocida por el club es el 7 de junio de 1947.'],
      ['TALCAHUANO', 'Raíz industrial', 'La historia del club está vinculada al desarrollo de la siderúrgica Huachipato.'],
      ['ACERO', 'Un apodo con origen', 'Los Acereros toman su nombre de la industria que marcó a la ciudad.'],
      ['CAP ACERO', 'La casa del puerto', 'El estadio en Talcahuano mantiene al club cerca de su origen.'],
      ['AZUL Y NEGRO', 'Colores acereros', 'Una identidad de puerto, trabajo y fútbol acompaña a Huachipato.'],
    ],
  },
  'u-de-concepcion': {
    identity: 'CAMPANIL · CONCEPCIÓN',
    tagline: 'AZUL Y ORO PENQUISTA',
    description: 'Azul y amarillo, raíz universitaria y carácter penquista: el Campanil escribe su propia historia desde Concepción.',
    clubNote: 'El azul y amarillo universitario acompaña al Campanil y a toda la ciudad de Concepción.',
    coverCaption: 'EL CAMPANIL',
    historyTitle: 'Azul y oro, voz universitaria de Concepción.',
    historyLead: 'El Campanil reúne el vínculo universitario con la ciudad penquista; sus colores azul y amarillo también aparecen en los símbolos de la UdeC.',
    sourceLabel: 'Universidad de Concepción · símbolos universitarios',
    sourceUrl: 'https://www.udec.cl/sobre-la-udec/simbolos-universitarios/',
    facts: [
      ['CONCEPCIÓN', 'Raíz universitaria', 'El club representa a la Universidad de Concepción y a la ciudad que lo vio crecer.'],
      ['AZUL Y AMARILLO', 'Colores del Campanil', 'La bandera institucional de la universidad combina ambos colores.'],
      ['EL CAMPANIL', 'Un símbolo penquista', 'El apodo remite a uno de los hitos más reconocibles de la Universidad de Concepción.'],
      ['ESTER ROA', 'Casa en Collao', 'El estadio de Concepción es escenario de sus partidos como local.'],
    ],
  },
  'la-calera': {
    identity: 'CEMENTEROS · LA CALERA',
    tagline: 'ROJO NACIDO DE LA UNIÓN',
    description: 'Una unión de la ciudad dio forma al club. El rojo calerano y el orgullo cementero siguen reuniendo a su gente.',
    clubNote: 'Rojo en la camiseta, espíritu de unión y raíces cementeras en La Calera.',
    coverCaption: 'ORGULLO CALERANO',
    historyTitle: 'Una unión que se hizo club.',
    historyLead: 'Unión La Calera nació de la unión de clubes de la ciudad. Su historia cementera quedó ligada al rojo y al Nicolás Chahuán Nazar.',
    sourceLabel: 'Unión La Calera · historia oficial',
    sourceUrl: 'https://ulc.cl/historia/',
    facts: [
      ['1954', 'Unión calerana', 'Unión La Calera nació el 26 de enero a partir de la fusión de cinco clubes locales.'],
      ['ROJO', 'Identidad cementera', 'El color de su camiseta y el apodo conectan al club con la historia local.'],
      ['NICOLÁS CHAHUÁN', 'Casa en La Calera', 'El estadio lleva el nombre de una figura vinculada a la comunidad calerana.'],
      ['LA CALERA', 'Un equipo de ciudad', 'El club mantiene una fuerte relación con su ciudad y su gente.'],
    ],
  },
  'u-de-chile': {
    identity: 'EL BULLA · SANTIAGO',
    tagline: 'AZUL Y ROJO · UNA HINCHADA QUE NO CAMINA SOLA',
    description: 'La U se reconoce en su azul, su gente y una historia universitaria que se transformó en pasión popular. Este Sendero sigue al club, no al ruido.',
    clubNote: 'Azul y rojo, raíz universitaria y una hinchada que acompaña en cualquier cancha.',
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
      ['2026', 'Otra vez en copa', 'El 27 de septiembre empató 1–1 con Everton y avanzó a cuartos por 2–1. El rival es Deportes Antofagasta.'],
      ['2027', 'Cien años', 'El club se acerca a su centenario, con nuevas historias todavía por escribir.'],
    ],
  },
  cobresal: {
    identity: 'MINEROS · EL SALVADOR',
    tagline: 'COBRE, DESIERTO Y ORGULLO ALBIRANJA',
    description: 'Desde El Salvador, Cobresal lleva el pulso minero del desierto a cada partido. El Cobre no es sólo una cancha: es el punto de encuentro de una comunidad.',
    clubNote: 'Raíz minera, vida de altura y orgullo de El Salvador: Cobresal tiene el desierto como casa.',
    coverCaption: 'EL SALVADOR · ATACAMA',
    historyTitle: 'Un club nacido a pulso en el desierto.',
    historyLead: 'Cobresal nació en El Salvador en 1979. Su historia y su estadio crecieron al ritmo de la comunidad minera que lo acompaña.',
    sourceLabel: 'Club Deportes Cobresal · reseña histórica',
    sourceUrl: 'https://cdcobresal.cl/wp-content/uploads/2018/09/Memoria-2011.pdf',
    facts: [
      ['1979', 'Fundación', 'El club fue fundado el 5 de mayo en El Salvador, Región de Atacama.'],
      ['1979', 'El Cobre', 'Ese mismo año comenzó la construcción del estadio que hoy es su casa.'],
      ['1980', 'Fútbol profesional', 'Cobresal inició su camino profesional en abril de 1980.'],
      ['HOY', 'Orgullo minero', 'El equipo representa a una ciudad y una historia estrechamente ligadas a la minería.'],
    ],
  },
  everton: {
    identity: 'RULETEROS · VIÑA DEL MAR',
    tagline: 'ORO Y AZUL · IDENTIDAD VIÑAMARINA',
    description: 'Oro y azul, Viña del Mar y el horizonte de Sausalito: Everton mezcla tradición y ciudad jardín en una identidad que se reconoce desde lejos.',
    clubNote: 'El oro y azul ruletero tiene a Viña del Mar y Sausalito como parte de su paisaje futbolero.',
    coverCaption: 'SAUSALITO · VIÑA',
    historyTitle: 'El oro y azul de la ciudad jardín.',
    historyLead: 'Fundado en 1909, Everton representa a Viña del Mar. Sus colores oro y azul y el Estadio Sausalito forman parte del paisaje ruletero.',
    sourceLabel: 'ANFP · ficha de Everton',
    sourceUrl: 'https://www.anfp.cl/clubes/everton/',
    facts: [
      ['1909', 'Fundación', 'Everton fue fundado el 24 de junio de 1909.'],
      ['ORO', 'Color de identidad', 'El oro y azul son las señas cromáticas del club ruletero.'],
      ['SAUSALITO', 'La casa viñamarina', 'El Estadio Sausalito es el recinto asociado a sus partidos como local.'],
      ['VIÑA DEL MAR', 'La ciudad en la camiseta', 'El club lleva el nombre de la ciudad jardín en el fútbol nacional.'],
    ],
  },
  palestino: {
    identity: 'TRICOLORES · LA CISTERNA',
    tagline: 'PALESTINA EN EL CORAZÓN · CHILE EN LA CANCHA',
    description: 'Palestino convierte el fútbol en un puente entre raíces y generaciones. Su historia, fundada por la comunidad palestina en Chile, se expresa en tres colores y una identidad singular.',
    clubNote: 'Un club social, cultural y deportivo que desde 1920 conecta a una comunidad con el fútbol chileno.',
    coverCaption: 'ORGULLO TRICOLOR',
    historyTitle: 'Una camiseta que lleva una historia.',
    historyLead: 'Desde 1920, Palestino enlaza deporte, memoria y comunidad; su identidad trasciende los noventa minutos.',
    sourceLabel: 'Palestino · historia institucional',
    sourceUrl: 'https://palestino.cl/club/',
    facts: [
      ['1920', 'Nace una comunidad', 'El club fue fundado por la comunidad palestina en Chile.'],
      ['1955', 'Primera estrella', 'Palestino obtuvo su primer campeonato de Primera División.'],
      ['1978', 'Una segunda corona', 'El equipo volvió a ser campeón del torneo nacional.'],
      ['LA CISTERNA', 'Un punto de encuentro', 'La sede del club está en La Cisterna, Santiago.'],
    ],
  },
  'deportes-limache': {
    identity: 'TOMATEROS · LIMACHE',
    tagline: 'ROJO LIMACHINO · UN ASCENSO A PULSO',
    description: 'Deportes Limache llevó a su ciudad hasta la máxima categoría siguiendo el camino peldaño a peldaño. El orgullo tomatero se construye con comunidad, trabajo y ambición.',
    clubNote: 'Fundado en 2012, el club avanzó por las categorías hasta alcanzar la Liga de Primera.',
    coverCaption: 'EL SUEÑO TOMATERO',
    historyTitle: 'De Limache a Primera, paso a paso.',
    historyLead: 'En poco más de una década, Deportes Limache recorrió varias categorías antes de llegar al fútbol de Primera.',
    sourceLabel: 'Deportes Limache · historia oficial',
    sourceUrl: 'https://www.deporteslimache.cl/historia-1.html',
    facts: [
      ['2012', 'Fundación', 'Club de Deportes Limache fue fundado el 8 de noviembre.'],
      ['2013', 'Primer ascenso', 'En su primera temporada competitiva, el equipo ganó la Tercera B y subió a Tercera A.'],
      ['2023', 'Campeón de Segunda', 'La institución consiguió el título de Segunda División Profesional.'],
      ['2024', 'Llegada a Primera', 'Limache ganó la liguilla de ascenso de Primera B y llegó a la categoría máxima.'],
    ],
  },
  nublense: {
    identity: 'DIABLOS ROJOS · CHILLÁN',
    tagline: 'ROJO Y NEGRO · ÑUBLE EN LA TRIBUNA',
    description: 'En Chillán, el rojo tiene casa y nombre propio. Ñublense reúne a Ñuble alrededor de una camiseta intensa y un estadio que honra a uno de sus entrenadores más recordados.',
    clubNote: 'El Estadio Nelson Oyarzún guarda el vínculo de Ñublense con Chillán y con una figura imborrable de su historia.',
    coverCaption: 'EL ROJO DE ÑUBLE',
    historyTitle: 'Chillán late en rojo.',
    historyLead: 'La historia de Ñublense está anclada en Chillán y en el recinto que lleva el nombre de Nelson Oyarzún.',
    sourceLabel: 'Ñublense · historia del estadio Nelson Oyarzún',
    sourceUrl: 'https://www.losdiablosrojos.cl/estadio-nelson-oyarzun/',
    facts: [
      ['CHILLÁN', 'Casa roja', 'Ñublense representa a Chillán y a la Región de Ñuble.'],
      ['1935', 'Un estadio con historia', 'El recinto de Chillán fue inaugurado originalmente el 4 de noviembre de 1935.'],
      ['1978', 'Nelson Oyarzún', 'El estadio tomó el nombre del entrenador ese año, en homenaje a su vínculo con el club.'],
      ['ROJO', 'Una identidad reconocible', 'El club es conocido en la ciudad como el Rojo y también como los Diablos Rojos.'],
    ],
  },
  'deportes-concepcion': {
    identity: 'LEÓN DE COLLAO · CONCEPCIÓN',
    tagline: 'LILA · ORGULLO PENQUISTA',
    description: 'El León de Collao vuelve a rugir con el lila como bandera. Deportes Concepción es una historia de ciudad, fusión y una hinchada que sostuvo vivo el vínculo con su equipo.',
    clubNote: 'Fundado en 1966 por la unión de varios clubes de la ciudad, Deportes Concepción es parte del paisaje futbolero penquista.',
    coverCaption: 'EL LEÓN DE COLLAO',
    historyTitle: 'El lila que representa a Concepción.',
    historyLead: 'El club nació de una unión local y su camiseta lila quedó ligada a la ciudad y al Estadio Ester Roa Rebolledo.',
    sourceLabel: 'Campeonato Chileno · historia de Deportes Concepción',
    sourceUrl: 'https://www.campeonatochileno.cl/aniversario/concepcion-se-tine-de-lila-59-anos-del-leon-de-collao/',
    facts: [
      ['1966', 'Fusión penquista', 'La institución se fundó el 25 de enero, a partir de la fusión de clubes de Concepción.'],
      ['LILA', 'Una camiseta propia', 'El color lila se convirtió en la seña que identifica al León de Collao.'],
      ['COLLAO', 'La casa del León', 'El Estadio Ester Roa Rebolledo es parte de su historia deportiva.'],
      ['2024', 'Regreso a la ruta', 'El equipo ganó la Segunda División y volvió a la Liga de Ascenso.'],
    ],
  },
  audax: {
    identity: 'TANOS · LA FLORIDA',
    tagline: 'VERDE, BLANCO Y ROJO · HERENCIA ITÁLICA',
    description: 'Audax Italiano lleva una raíz itálica al fútbol de La Florida. Su escudo enlaza los colores de Italia con una historia que comenzó como club deportivo y encontró casa en Santiago.',
    clubNote: 'El emblema audino reúne la bandera italiana y una rueda de bicicleta, recuerdo de los orígenes del club.',
    coverCaption: 'FORZA AUDAX',
    historyTitle: 'Herencia itálica, corazón floridano.',
    historyLead: 'Audax Italiano conserva en su escudo símbolos de Italia y del origen deportivo de la institución.',
    sourceLabel: 'Audax Italiano · historia de sus escudos',
    sourceUrl: 'https://audaxitaliano.cl/escudos',
    facts: [
      ['1910', 'Fundación', 'Audax Italiano fue fundado el 30 de noviembre de 1910.'],
      ['ITALIA', 'Los colores del escudo', 'Verde, blanco y rojo remiten a la bandera italiana.'],
      ['BICICLETA', 'Una raíz deportiva', 'La rueda en el emblema recuerda los orígenes ciclistas de la institución.'],
      ['LA FLORIDA', 'Casa audina', 'Desde 1999, el nombre de La Florida acompaña la camiseta del club.'],
    ],
  },
  ohiggins: {
    identity: 'CELESTES · RANCAGUA',
    tagline: 'CELESTE DE PROVINCIA · ORGULLO REGIONAL',
    description: 'O’Higgins representa a Rancagua y a su región con el celeste por delante. El Teniente, la memoria de sus hinchas y la estrella de 2013 forman parte de su paisaje futbolero.',
    clubNote: 'Rancagua, El Teniente y la histórica consagración de 2013 marcan el horizonte celeste.',
    coverCaption: 'EL CAPO DE PROVINCIA',
    historyTitle: 'La provincia también sueña en celeste.',
    historyLead: 'Fundado en 1955 tras la unión de O’Higgins Braden y América, el club alcanzó su primer título nacional en 2013.',
    sourceLabel: 'O’Higgins FC · historia oficial',
    sourceUrl: 'https://www.ohigginsfc.cl/pagina.php?id=18',
    facts: [
      ['1955', 'Nace O’Higgins', 'El club se fundó el 7 de abril tras la fusión de O’Higgins Braden y América de Rancagua.'],
      ['RANCAGUA', 'Orgullo de la región', 'O’Higgins es parte de la identidad deportiva de Rancagua y la Región de O’Higgins.'],
      ['EL TENIENTE', 'Casa celeste', 'El estadio rancagüino es uno de los escenarios centrales de la historia del club.'],
      ['2013', 'Primera estrella', 'El equipo obtuvo su primer título nacional el 10 de diciembre de 2013.'],
      ['MONASTERIO', 'Trabajo formativo', 'El club abrió su Centro Deportivo Monasterio Celeste en esta etapa de su historia.'],
    ],
  },
  coquimbo: {
    identity: 'PIRATAS · PUERTO AURINEGRO',
    tagline: 'NEGRO, AMARILLO Y MAR',
    description: 'El aurinegro del puerto iza la bandera pirata en el Francisco Sánchez Rumoroso. Coquimbo juega con el carácter de su gente.',
    clubNote: 'Amarillo y negro, espíritu pirata y puerto: Coquimbo lleva su identidad a cada rincón del Sánchez Rumoroso.',
    coverCaption: 'TIERRA PIRATA',
    historyTitle: 'El puerto iza la bandera pirata.',
    historyLead: 'Coquimbo Unido expresa el carácter de su ciudad entre amarillo y negro. El Francisco Sánchez Rumoroso es su gran punto de encuentro.',
    sourceLabel: 'Coquimbo Unido · sitio oficial',
    sourceUrl: 'https://www.coquimbounido.cl/club',
    facts: [
      ['1958', 'Fundación', 'La fecha oficial de fundación es el 11 de julio de 1958.'],
      ['PIRATAS', 'Un apodo con identidad', 'La imagen pirata es parte del lenguaje y del imaginario de su hinchada.'],
      ['AURINEGRO', 'Amarillo y negro', 'Los colores tradicionales distinguen a Coquimbo Unido.'],
      ['1991', 'Primera Copa Libertadores', 'Coquimbo Unido alcanzó el subcampeonato nacional y su primera participación en la Libertadores.'],
      ['FRANCISCO SÁNCHEZ RUMOROSO', 'Casa pirata', 'El estadio de Coquimbo es escenario de sus grandes jornadas como local.'],
    ],
  },
};

const leagueStandings2026 = [
  { id: 'colo-colo', played: 23, wins: 17, draws: 3, losses: 3, goalDifference: 26, points: 54, city: 'Macul' },
  { id: 'u-catolica', played: 23, wins: 13, draws: 3, losses: 7, goalDifference: 17, points: 42, city: 'Santiago' },
  { id: 'u-de-chile', played: 23, wins: 12, draws: 6, losses: 5, goalDifference: 16, points: 42, city: 'Santiago' },
  { id: 'everton', played: 23, wins: 10, draws: 6, losses: 7, goalDifference: 12, points: 36, city: 'Viña del Mar' },
  { id: 'palestino', played: 23, wins: 11, draws: 3, losses: 9, goalDifference: 3, points: 36, city: 'La Cisterna' },
  { id: 'deportes-limache', played: 23, wins: 10, draws: 3, losses: 10, goalDifference: 8, points: 33, city: 'Limache' },
  { id: 'nublense', played: 23, wins: 8, draws: 8, losses: 7, goalDifference: -3, points: 32, city: 'Chillán' },
  { id: 'deportes-concepcion', played: 23, wins: 9, draws: 4, losses: 10, goalDifference: -1, points: 31, city: 'Concepción' },
  { id: 'la-serena', played: 23, wins: 7, draws: 9, losses: 7, goalDifference: -4, points: 30, city: 'La Serena' },
  { id: 'coquimbo', played: 23, wins: 8, draws: 5, losses: 10, goalDifference: -1, points: 29, city: 'Coquimbo' },
  { id: 'audax', played: 23, wins: 7, draws: 7, losses: 9, goalDifference: -5, points: 28, city: 'La Florida' },
  { id: 'huachipato', played: 23, wins: 9, draws: 4, losses: 10, goalDifference: -7, points: 31, city: 'Talcahuano' },
  { id: 'ohiggins', played: 23, wins: 8, draws: 3, losses: 12, goalDifference: -8, points: 27, city: 'Rancagua' },
  { id: 'cobresal', played: 23, wins: 7, draws: 3, losses: 13, goalDifference: -10, points: 24, city: 'El Salvador' },
  { id: 'u-de-concepcion', played: 23, wins: 6, draws: 4, losses: 13, goalDifference: -22, points: 22, city: 'Concepción' },
  { id: 'la-calera', played: 23, wins: 4, draws: 5, losses: 14, goalDifference: -21, points: 17, city: 'La Calera' },
].sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference).map((club, index) => ({ ...club, position: index + 1 }));

const clubSnapshots = Object.fromEntries(leagueStandings2026.map(({ id, position, points, played, city }) => [id, { position, points, played, city }]));

// Octavos de Copa Chile. Los marcadores finales están tomados de Cooperativa, Emol y ESPN
// Corte del 27/09/2026, 19:40. La U empató 1–1 la vuelta y avanzó 2–1. Santa Cruz–O'Higgins no tenía marcador cerrado.
const copaChileFixtures = [
  { id: 'puerto-montt-nublense-ida', tie: 'Puerto Montt / Ñublense', leg: 'IDA', date: '2026-09-22', time: '18:00', home: 'Deportes Puerto Montt', away: 'Ñublense', score: '2–0', status: 'final', detail: 'Sabella y Flores', venue: 'Bicentenario Chinquihue' },
  { id: 'cobreloa-coquimbo-ida', tie: 'Cobreloa / Coquimbo Unido', leg: 'IDA', date: '2026-09-22', time: '20:30', home: 'Cobreloa', away: 'Coquimbo Unido', score: '1–2', status: 'final', detail: 'Cabrera y Blanco; descontó Orellana', venue: 'Zorros del Desierto' },
  { id: 'audax-colo-colo-ida', tie: 'Audax Italiano / Colo-Colo', leg: 'IDA', date: '2026-09-22', time: '20:30', home: 'Audax Italiano', away: 'Colo Colo', score: '0–0', status: 'final', detail: 'Sin goles en el Nacional', venue: 'Estadio Nacional Julio Martínez Prádanos' },
  { id: 'curico-concepcion-ida', tie: 'Curicó Unido / Deportes Concepción', leg: 'IDA', date: '2026-09-23', time: '18:00', home: 'Curicó Unido', away: 'Deportes Concepción', score: '0–4', status: 'final', detail: 'Larrivey (2), Rodríguez y Dávila', venue: 'Bicentenario La Granja' },
  { id: 'iquique-antofagasta-ida', tie: 'Iquique / Antofagasta', leg: 'IDA', date: '2026-09-23', time: '20:30', home: 'Deportes Iquique', away: 'Deportes Antofagasta', score: '1–1', status: 'final', detail: 'Garrido y Bández', venue: 'Tierra de Campeones' },
  { id: 'calera-catolica-ida', tie: 'Unión La Calera / Universidad Católica', leg: 'IDA', date: '2026-09-23', time: '20:30', home: 'Unión La Calera', away: 'Universidad Católica', score: '1–1', status: 'final', detail: 'Gómez y Salomoni', venue: 'Nicolás Chahuán' },
  { id: 'ohiggins-santa-cruz-ida', tie: "O'Higgins / Santa Cruz", leg: 'IDA', date: '2026-09-24', time: '18:00', home: "O'Higgins", away: 'Deportes Santa Cruz', score: '2–1', status: 'final', detail: 'Castillo y Yáñez; descontó Brito', venue: 'Codelco El Teniente' },
  { id: 'everton-u-ida', tie: 'Everton / Universidad de Chile', leg: 'IDA', date: '2026-09-24', time: '20:30', home: 'Everton', away: 'Universidad de Chile', score: '0–1', status: 'final', detail: 'Lucero 62′. Suspendido en Sausalito y cerrado el 27/09 en el Nacional', venue: 'Sausalito · cierre en el Nacional' },
  { id: 'colo-colo-audax-vuelta', tie: 'Audax Italiano / Colo-Colo', leg: 'VUELTA', date: '2026-09-25', time: '20:00', home: 'Colo Colo', away: 'Audax Italiano', score: '1–0', status: 'final', detail: 'Díaz 33′ · Colo-Colo clasifica 1–0', venue: 'Estadio Nacional Julio Martínez Prádanos' },
  { id: 'nublense-puerto-montt-vuelta', tie: 'Puerto Montt / Ñublense', leg: 'VUELTA', date: '2026-09-26', time: '17:30', home: 'Ñublense', away: 'Deportes Puerto Montt', score: '2–1', status: 'final', detail: 'Calderón (2) · global 3–2, clasifica Puerto Montt', venue: 'Bicentenario Nelson Oyarzún' },
  { id: 'catolica-calera-vuelta', tie: 'Unión La Calera / Universidad Católica', leg: 'VUELTA', date: '2026-09-26', time: '20:00', home: 'Universidad Católica', away: 'Unión La Calera', score: '2–4 P', status: 'final', detail: '0–0 en el tiempo · La Calera clasifica en penales', venue: 'Claro Arena' },
  { id: 'antofagasta-iquique-vuelta', tie: 'Iquique / Antofagasta', leg: 'VUELTA', date: '2026-09-27', time: '12:30', home: 'Deportes Antofagasta', away: 'Deportes Iquique', score: '4–1', status: 'final', detail: 'Global 5–2 · clasifica Antofagasta', venue: 'Regional Calvo y Bascuñán' },
  { id: 'concepcion-curico-vuelta', tie: 'Curicó Unido / Deportes Concepción', leg: 'VUELTA', date: '2026-09-27', time: '15:00', home: 'Deportes Concepción', away: 'Curicó Unido', score: '2–0', status: 'final', detail: 'Espinoza y Cáceres · global 6–0, clasifica Concepción', venue: 'Ester Roa Rebolledo' },
  { id: 'u-everton-vuelta', tie: 'Everton / Universidad de Chile', leg: 'VUELTA', date: '2026-09-27', time: '17:30', home: 'Universidad de Chile', away: 'Everton', score: '1–1', status: 'final', detail: 'Vargas 45+3′ y Montiel 56′ · global 2–1, clasifica la U', venue: 'Estadio Nacional Julio Martínez Prádanos' },
  { id: 'santa-cruz-ohiggins-vuelta', tie: "O'Higgins / Santa Cruz", leg: 'VUELTA', date: '2026-09-27', time: '20:00', home: 'Deportes Santa Cruz', away: "O'Higgins", score: '1–3', status: 'final', detail: 'Global 5–2 · O’Higgins clasifica a cuartos', venue: 'Joaquín Muñoz' },
  { id: 'coquimbo-cobreloa-vuelta', tie: 'Cobreloa / Coquimbo Unido', leg: 'VUELTA', date: '2026-10-07', time: '19:00', home: 'Coquimbo Unido', away: 'Cobreloa', score: '2–1', status: 'final', detail: 'Global 4–2 · Coquimbo clasifica a cuartos', venue: 'Municipal Francisco Sánchez Rumoroso' },
  {"id":"antofagasta-u-cuartos-ida","tie":"Antofagasta / Universidad de Chile","leg":"CUARTOS · IDA","date":"2026-10-07","time":"19:00","home":"Deportes Antofagasta","away":"Universidad de Chile","score":"2–0","status":"final","detail":"Tapia y Bandez · revancha el 21 de octubre","venue":"Regional Calvo y Bascuñán"},
  {"id":"puerto-montt-colo-cuartos-ida","tie":"Puerto Montt / Colo Colo","leg":"CUARTOS · IDA","date":"2026-09-29","time":"18:00","home":"Deportes Puerto Montt","away":"Colo Colo","score":"0–1","status":"final","detail":"Colo-Colo toma ventaja en la serie","venue":"Bicentenario Chinquihue"},
  {"id":"colo-puerto-cuartos-vuelta","tie":"Puerto Montt / Colo Colo","leg":"CUARTOS · REANUDACIÓN","date":"2026-10-20","time":"18:00","home":"Colo Colo","away":"Deportes Puerto Montt","score":"1–0","status":"scheduled","detail":"Se reanuda el segundo tiempo · global parcial 2–0","venue":"Estadio Monumental David Arellano"},
  {"id":"concepcion-ohiggins-cuartos-ida","tie":"Deportes Concepción / O’Higgins","leg":"CUARTOS · IDA","date":"2026-09-30","time":"20:00","home":"Deportes Concepción","away":"O'Higgins","score":"0–1","status":"final","detail":"Castillo en el descuento","venue":"Ester Roa Rebolledo"},
  {"id":"ohiggins-concepcion-cuartos-vuelta","tie":"Deportes Concepción / O’Higgins","leg":"CUARTOS · VUELTA","date":"2026-10-04","time":"15:30","home":"O'Higgins","away":"Deportes Concepción","score":"2–0","status":"final","detail":"Global 3–0 · O’Higgins clasifica a semifinales","venue":"Codelco El Teniente"},
];

function normalizeClubName(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function fixturesForTeam(team) {
  const key = normalizeClubName(team?.name);
  return copaChileFixtures.filter((fixture) => [fixture.home, fixture.away].some((club) => normalizeClubName(club) === key));
}

function crestForFixtureClub(name) {
  const key = normalizeClubName(name);
  return teamChoices.find((team) => normalizeClubName(team.name) === key);
}

function fixtureShortName(name) {
  return crestForFixtureClub(name)?.mark || name.replace(/^Deportes /, '').toUpperCase();
}

function formatFixtureWhen(fixture) {
  const label = new Intl.DateTimeFormat('es-CL', { weekday: 'short', day: '2-digit', month: 'short' }).format(new Date(`${fixture.date}T12:00:00`)).replace('.', '').toUpperCase();
  return `${label} · ${fixture.time}`;
}

function focusFixture(team) {
  const fixtures = fixturesForTeam(team);
  return fixtures.find((fixture) => fixture.status === 'live')
    || fixtures.find((fixture) => fixture.status === 'cutoff')
    || fixtures.find((fixture) => fixture.status === 'scheduled')
    || [...fixtures].reverse().find((fixture) => fixture.status === 'final')
    || null;
}

function standingsClubName(id) {
  return teamChoices.find((team) => team.id === id)?.name || id;
}

function getClubSearchUrl(team) {
  return `https://news.google.com/search?q=${encodeURIComponent(`${team.name} fútbol Chile`)}&hl=es-419&gl=CL&ceid=CL:es-419`;
}

const clubDirectory = {
  'u-de-chile': { site: 'https://www.udechile.cl/', shop: 'https://tienda.udechile.cl/', socials: [{ label: 'Instagram', url: 'https://www.instagram.com/udechileoficial/' }, { label: 'X', url: 'https://twitter.com/udechile' }, { label: 'YouTube', url: 'https://www.youtube.com/user/canaludechileoficial' }], fan: 'El Var Azul' },
  'colo-colo': { site: 'https://www.colocolo.cl/', shop: 'https://tienda.colocolo.cl/', socials: [{ label: 'Instagram', url: 'https://www.instagram.com/colocoloficial/' }, { label: 'X', url: 'https://x.com/ColoColo' }, { label: 'YouTube', url: 'https://www.youtube.com/channel/UC8sRB0-aqDg_Gb08md1bQKg' }], fan: 'Sintonía Alba' },
  'u-catolica': { site: 'https://cruzados.cl/', shop: 'https://tienda.cruzados.cl/', socials: [{ label: 'Instagram', url: 'https://www.instagram.com/cruzados_oficial/' }], fan: 'Frecuencia Cruzada' },
  cobresal: { site: 'https://cdcobresal.cl/', fan: '' },
  everton: { site: 'https://www.everton.cl/', fan: '' },
  palestino: { site: 'https://palestino.cl/', socials: [{ label: 'Instagram', url: 'https://www.instagram.com/palestino/' }], fan: 'La Voz del Tino' },
  'deportes-limache': { site: 'https://www.deporteslimache.cl/', fan: '' },
  nublense: { site: 'https://www.losdiablosrojos.cl/', fan: '' },
  'deportes-concepcion': { site: 'https://elconce.cl/', shop: 'https://elconce.cl/tienda-oficial/', fan: '' },
  'la-serena': { site: 'https://www.cdlaserena.cl/', fan: '' },
  coquimbo: { site: 'https://coquimbounido.cl/', socials: [{ label: 'Instagram', url: 'https://www.instagram.com/coquimbounidooficial/' }], fan: '' },
  audax: { site: 'https://audaxitaliano.cl/', fan: '' },
  huachipato: { site: 'https://cdhuachipato.cl/', fan: '' },
  ohiggins: { site: 'https://www.ohigginsfc.cl/', fan: '' },
  'u-de-concepcion': { site: 'https://www.cdudec.cl/', fan: '' },
  'la-calera': { site: 'https://ulc.cl/', fan: '' },
};

function officialSiteSearch(team, terms) {
  const site = clubDirectory[team.id]?.site || '';
  const domain = site ? new URL(site).hostname.replace(/^www\./, '') : '';
  const query = `site:${domain} ${team.name} ${terms}`;
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

function youtubeSearch(team, terms = '') {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${terms} ${team.name} Chile`)}`;
}

function instagramSearch(team) {
  return `https://www.google.com/search?q=${encodeURIComponent(`site:instagram.com ${team.name} oficial`)}`;
}

function socialSearch(team, network) {
  const domains = { Facebook: 'facebook.com', X: 'x.com', TikTok: 'tiktok.com' };
  const domain = domains[network];
  return domain ? `https://www.google.com/search?q=${encodeURIComponent(`site:${domain} ${team.name} oficial`)}` : instagramSearch(team);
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
  { id: 'vargas', name: 'Eduardo Vargas', short: 'E. Vargas', role: 'DEL', rating: 85, points: 84, note: 'Experiencia', portrait: '/assets/players/vargas-oficial.png' },
  { id: 'arce', name: 'Agustín Arce', short: 'Arce', role: 'DEL', rating: 86, points: 96, note: 'Gol y desborde', portrait: '/assets/players/arce-oficial.png' },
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
      ...[1, 4, 7, 10].map((column, index) => ({ key: `DFC-${index + 1}`, role: 'DFC', label: index === 0 ? 'Lateral' : index === 3 ? 'Lateral' : 'Central', gridColumn: `${column} / span 3`, gridRow: '3' })),
      ...[2, 5, 8].map((column, index) => ({ key: `MED-${index + 1}`, role: 'MED', label: 'Volante', gridColumn: `${column} / span 3`, gridRow: '2' })),
      ...[2, 5, 8].map((column, index) => ({ key: `DEL-${index + 1}`, role: 'DEL', label: index === 1 ? 'Centrodelantero' : 'Extremo', gridColumn: `${column} / span 3`, gridRow: '1' })),
    ],
  },
  '4-4-2': {
    label: '4–4–2',
    slots: [
      { key: 'POR', role: 'POR', label: 'Arquero', gridColumn: '5 / span 4', gridRow: '4' },
      ...[1, 4, 7, 10].map((column, index) => ({ key: `DFC-${index + 1}`, role: 'DFC', label: index === 0 ? 'Lateral' : index === 3 ? 'Lateral' : 'Central', gridColumn: `${column} / span 3`, gridRow: '3' })),
      ...[1, 4, 7, 10].map((column, index) => ({ key: `MED-${index + 1}`, role: 'MED', label: 'Volante', gridColumn: `${column} / span 3`, gridRow: '2' })),
      ...[3, 7].map((column, index) => ({ key: `DEL-${index + 1}`, role: 'DEL', label: 'Delantero', gridColumn: `${column} / span 3`, gridRow: '1' })),
    ],
  },
};

const initialLineup = ['castellon', 'ramirez', 'zaldivia', 'tamayo', 'hormazabal', 'poblete', 'reinhart', 'guerrero', 'reyna', 'vargas', 'arce'];

function fitLineupToFormation(lineup, nextSlots) {
  const currentPlayers = lineup.map((id) => dtPlayers.find((player) => player.id === id)).filter(Boolean);
  const available = [...currentPlayers, ...dtPlayers.filter((player) => !currentPlayers.some((selected) => selected.id === player.id))];
  const used = new Set();
  return nextSlots.map((slot) => {
    const player = available.find((candidate) => !used.has(candidate.id) && candidate.role === slot.role)
      || available.find((candidate) => !used.has(candidate.id));
    if (!player) return '';
    used.add(player.id);
    return player.id;
  });
}

const getRoute = () => {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return hash.split('?')[0].startsWith('/') ? hash.split('?')[0] : `/${hash.split('?')[0]}`;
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

function RouteLink({ to, children, className = '', onClick }) {
  return <a href={`#${to}`} className={className} onClick={() => onClick?.()}>{children}</a>;
}

function TeamCrest({ team, className = 'team-crest' }) {
  return <span className={className} aria-hidden="true"><img src={`/assets/clubs/${team.id}.svg`} alt="" decoding="async" /></span>;
}

function AppLoading({ team }) {
  return <div className="app-loading" role="status" aria-live="polite" aria-label={`Preparando El Sendero del Soccer para ${team?.name || 'tu club'}`}>
    <div className="app-loading-glow" />
    <div className="app-loading-card">
      <div className="app-loading-brand"><span className="app-loading-ball" aria-hidden="true">⚽</span><span>EL SENDERO <em>DEL SOCCER</em></span></div>
      <div className="app-loading-crest"><TeamCrest team={team} className="team-crest" /></div>
      <span className="eyebrow">TU CLUB · TU SENDERO</span>
      <h1>Vistiendo<br /><em>el Sendero.</em></h1>
      <p>Ahora con los colores de {team?.name || 'tu equipo'}.</p>
      <div className="app-loading-ball-spinner" aria-hidden="true"><span>⚽</span></div>
      <div className="app-loading-progress" aria-hidden="true"><span /></div>
      <small>FÚTBOL · ANÁLISIS · NOTICIAS</small>
    </div>
  </div>;
}

function NewsLoadingCards() {
  return <div className="source-news-grid loading-news-grid" role="status" aria-label="Cargando noticias del club">
    {[0, 1, 2, 3].map((item) => <article className="source-news-card loading-news-card" key={item} aria-hidden="true">
      <div className="loading-line loading-news-meta"><i /></div>
      <div className="loading-news-main"><span className="loading-news-crest" /><div><i className="loading-line" /><i className="loading-line short" /><i className="loading-line" /></div></div>
      <div className="loading-line loading-news-footer"><i /></div>
    </article>)}
  </div>;
}

function ArticleLink({ article, children, className = '' }) {
  return <RouteLink to={`/articulo/${article.id}`} className={className}>{children || article.title}</RouteLink>;
}

function Brand() {
  return <RouteLink to="/" className="brand" aria-label="El Sendero del Soccer · Inicio"><span className="brand-ball" aria-hidden="true">⚽</span><span><small>FÚTBOL · ANÁLISIS · NOTICIAS</small><strong>EL SENDERO <em>DEL SOCCER</em></strong></span></RouteLink>;
}

function TeamPicker({ selectedTeam, onSelect }) {
  return <div className="team-onboarding" role="dialog" aria-modal="true" aria-labelledby="team-picker-title"><div className="team-picker-card"><span className="eyebrow">PERSONALIZA TU EXPERIENCIA</span><h1 id="team-picker-title">¿Cuál es tu<br /><em>equipo favorito?</em></h1><p>Elegiremos los colores del sitio según tu club. Puedes cambiarlo cuando quieras.</p><div className="team-grid">{teamChoices.map((team) => <button key={team.id} className={`team-option ${selectedTeam?.id === team.id ? 'selected' : ''}`} onClick={() => onSelect(team.id)} style={{ '--team-primary': team.primary, '--team-navy': team.navy, '--team-light': team.light, '--team-accent': team.accent }}><TeamCrest team={team} className="team-mark" /><span>{team.name}</span></button>)}</div><small className="team-picker-credit">Escudos de clubes: <a href="https://www.footylogos.com/es/competition/liga-de-primera-chile" target="_blank" rel="noreferrer">FootyLogos.com ↗</a></small></div></div>;
}

function MatchdayStrip({ team }) {
  const activeTeam = team || teamChoices.find((item) => item.id === 'u-de-chile');
  const focus = focusFixture(activeTeam);
  const snapshot = clubSnapshots[activeTeam.id];
  if (!focus) {
    return <aside className="matchday-strip" aria-label={`Temporada de ${activeTeam.name}`}><div className="shell matchday-inner"><div className="matchday-live"><span className="live-pulse" />LIGA DE PRIMERA</div><div className="matchday-competition">CORTE 23 SEP · SIN FECHA ESTA SEMANA</div><div className="matchday-teams"><TeamCrest team={activeTeam} className="matchday-crest" /><b>{activeTeam.mark}</b><span>{snapshot ? `${snapshot.position}°` : '—'}</span><b>{snapshot ? `${snapshot.points} PTS` : ''}</b></div><div className="matchday-meta">LA LIGA VUELVE EN OCTUBRE</div><RouteLink to="/datos" className="matchday-action">VER TABLA <span>↗</span></RouteLink></div></aside>;
  }
  const homeCrest = crestForFixtureClub(focus.home);
  const awayCrest = crestForFixtureClub(focus.away);
  const kicker = focus.status === 'live' ? `EN CANCHA · ${focus.minute}′` : focus.status === 'cutoff' ? 'AL CORTE' : focus.status === 'scheduled' ? 'PRÓXIMO PARTIDO' : 'ÚLTIMO RESULTADO';
  const center = focus.status === 'scheduled' ? 'VS' : focus.score;
  const meta = focus.status === 'scheduled' ? `${formatFixtureWhen(focus)} · ${focus.venue}` : focus.detail;
  const stripClass = focus.status === 'live' ? 'is-live' : focus.status === 'cutoff' ? 'is-cutoff' : '';
  return <aside className={`matchday-strip ${stripClass}`} aria-label={`${kicker} de ${activeTeam.name}`}><div className="shell matchday-inner"><div className="matchday-live"><span className="live-pulse" />{kicker}</div><div className="matchday-competition">COPA CHILE · {focus.leg}</div><div className="matchday-teams">{homeCrest && <TeamCrest team={homeCrest} className="matchday-crest" />}<b>{fixtureShortName(focus.home)}</b>{focus.status === 'scheduled' ? <span>VS</span> : <strong className="matchday-score">{center}</strong>}{awayCrest && <TeamCrest team={awayCrest} className="matchday-crest" />}<b>{fixtureShortName(focus.away)}</b></div><div className="matchday-meta">{meta}</div>{focus.id === 'u-everton-vuelta' && focus.status === 'live' ? <a className="matchday-action" href="https://www.espn.co.uk/football/match/_/gameId/401916341/everton-cd-universidad-de-chile" target="_blank" rel="noreferrer">VER EN ESPN <span>↗</span></a> : <RouteLink to="/datos" className="matchday-action">VER LA LLAVE <span>↗</span></RouteLink>}</div></aside>;
}

function Header({ route, favoriteTeam, onChooseTeam }) {
  const [open, setOpen] = useState(false);
  const edition = new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()).replace('.', '').toUpperCase();
  return <><div className="topline"><div className="shell"><span>EL CLUB DE TODOS · MÁS QUE UNA PASIÓN</span><span>SANTIAGO, CHILE <b>•</b> EDICIÓN {edition}</span></div></div><header className="site-header"><div className="shell header-row"><Brand /><button className="menu-toggle" aria-label="Abrir navegación" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '×' : '☰'}</button><nav className={open ? 'open' : ''} aria-label="Principal">{navItems.map(([path, label]) => <RouteLink key={`${path}-${label}`} to={path} className={`${route === path ? 'active ' : ''}${path === '/soy-dt' ? 'nav-dt' : ''}`} onClick={() => setOpen(false)}>{label}</RouteLink>)}<button className="mobile-team-switch" onClick={() => { setOpen(false); onChooseTeam(); }}>Mi equipo: {favoriteTeam?.name || 'Elegir'}</button></nav><div className="header-actions"><button className="team-switch" onClick={onChooseTeam} aria-label={`Cambiar mi equipo favorito: ${favoriteTeam?.name || 'elegir equipo'}`}><TeamCrest team={favoriteTeam || { id: 'u-de-chile' }} className="header-crest" /><small>{favoriteTeam?.name || 'Mi equipo'}</small></button><RouteLink to="/actualidad" className="header-search" aria-label="Buscar noticias"><span>⌕</span><small>BUSCAR</small></RouteLink></div></div></header><MatchdayStrip team={favoriteTeam} /><MobileBottomNav route={route} favoriteTeam={favoriteTeam} onChooseTeam={onChooseTeam} /></>;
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

function MobileBottomNav({ route, favoriteTeam, onChooseTeam }) {
  const shortcuts = [
    ['/', 'Inicio', 'home'],
    ['/actualidad', 'Noticias', 'news'],
    ['/datos', 'Tabla', 'table'],
    ['/soy-dt', 'Soy DT', 'tactics'],
  ];
  const team = favoriteTeam || { id: 'u-de-chile', name: 'Mi equipo' };
  return <div className="mobile-bottom-nav" role="navigation" aria-label="Navegación rápida">
    {shortcuts.map(([path, label, icon]) => <RouteLink key={path} to={path} className={`bottom-nav-item ${route === path ? 'active' : ''}`}><BottomNavIcon name={icon} /><span>{label}</span></RouteLink>)}
    <button className="bottom-nav-item bottom-team-item" onClick={onChooseTeam} aria-label={`Cambiar mi equipo favorito: ${team.name}`}><TeamCrest team={team} className="bottom-team-crest" /><span>Mi club</span></button>
  </div>;
}

function Footer({ favoriteTeam }) {
  const team = favoriteTeam || teamChoices[0];
  const directory = clubDirectory[team.id] || {};
  const shortNames = { Instagram: 'IG', X: 'X', YouTube: 'YT' };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="fc-footer">
      <div className="shell footer-main fc-footer-main">
        <div className="fc-footer-brand">
          <Brand />
          <p>Fútbol, análisis táctico, noticias y debate para quienes viven la pasión del juego.</p>
          <span className="fc-footer-badge">EDICIÓN INDEPENDIENTE · TEMPORADA 2026</span>
        </div>
        <div className="footer-column fc-footer-col">
          <h4 className="footer-heading">Secciones</h4>
          <div className="footer-nav-links" aria-label="Secciones">
            <RouteLink to="/soy-dt"><span>→</span> Soy DT</RouteLink>
            <RouteLink to="/comunidad"><span>→</span> Tribuna</RouteLink>
            <RouteLink to="/datos"><span>→</span> Tabla de Posiciones</RouteLink>
            <RouteLink to="/actualidad"><span>→</span> Radar de Noticias</RouteLink>
          </div>
        </div>
        <div className="footer-column fc-footer-col">
          <h4 className="footer-heading">Club Oficial</h4>
          <div className="footer-team-links fc-team-links">
            <a className="footer-team-site fc-team-btn" href={directory.site} target="_blank" rel="noreferrer">
              <TeamCrest team={team} className="fc-footer-crest" />
              <span>{team.name} · Sitio Oficial ↗</span>
            </a>
            {directory.socials?.length > 0 && (
              <div className="footer-social fc-social-row" aria-label={`Redes oficiales de ${team.name}`}>
                {directory.socials.map((social) => (
                  <a key={social.label} href={social.url} target="_blank" rel="noreferrer" aria-label={`${social.label} oficial de ${team.name}`}>
                    {shortNames[social.label] || social.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="shell footer-bottom fc-footer-bottom">
        <div className="fc-footer-copy">
          <span>© 2026 El Sendero del Soccer · Pasión por el juego.</span>
          <span>Sitio editorial independiente. Las marcas pertenecen a sus respectivos titulares.</span>
          <span>Escudos cortesía de <a href="https://www.footylogos.com/es/competition/liga-de-primera-chile" target="_blank" rel="noreferrer">FootyLogos.com ↗</a></span>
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

function useNewsFeed(limit = 6, clubId = '') {
  const [feed, setFeed] = useState({ items: [], updatedAt: null, state: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    setFeed({ items: [], updatedAt: null, state: 'loading' });
    const params = new URLSearchParams({ limit: String(limit) });
    if (clubId) params.set('club', clubId);
    fetch(`/api/news?${params.toString()}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((payload) => setFeed({ items: payload.items || [], updatedAt: payload.updatedAt, state: payload.state || 'curated' }))
      .catch((error) => {
        if (error.name !== 'AbortError') setFeed({ items: newsFeed.filter((item) => !clubId || item.clubIds?.includes(clubId)).sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)).slice(0, limit).map((item) => personalizeNewsItem(item, clubId)), updatedAt: feedUpdatedAt, state: 'cached' });
      });
    return () => controller.abort();
  }, [limit, clubId]);

  return feed;
}

function SourceMark({ source }) {
  return <span className="source-mark" aria-hidden="true">{source.trim().slice(0, 1)}</span>;
}

function MediaCredit({ media }) {
  if (!media?.credit) return null;
  return <small className="media-attribution"><a href={media.creditUrl} target="_blank" rel="noreferrer">{media.credit}</a>{media.licenseUrl && <><span> · </span><a href={media.licenseUrl} target="_blank" rel="noreferrer">{media.licenseLabel || 'Licencia'}</a><span> · imagen adaptada</span></>}</small>;
}

function NewsRadar({ team }) {
  const activeTeam = team || teamChoices.find((item) => item.id === 'u-de-chile');
  const { items, updatedAt, state } = useNewsFeed(6, activeTeam.id);
  const lead = items[0];
  const leadImage = lead?.image || clubMedia[activeTeam.id]?.image;
  const remaining = items.slice(1);
  const sideStories = remaining.slice(0, 3);
  const hiddenStories = Math.max(remaining.length - sideStories.length, 0);
  const updateLabel = updatedAt
    ? new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(updatedAt)).replace('.', '')
    : null;

  return <section className="shell news-radar fc-radar-section" aria-labelledby="radar-title">
    <div className="fc-radar-header">
      <div>
        <span className="fc-badge-pill">RADAR TÁCTICO · FC26</span>
        <h2 id="radar-title">Noticias & Actualidad de {activeTeam.name}.</h2>
      </div>
      <div className="radar-status fc-radar-status" role="status">
        <span className={state === 'loading' ? 'status-dot loading' : 'status-dot'} />
        {state === 'loading' ? 'Actualizando radar…' : `Edición ${updateLabel} · Chile`}
      </div>
    </div>
    {lead ? <div className={`radar-grid fc-radar-grid ${remaining.length ? '' : 'radar-grid-solo'}`}>
      <a className="radar-lead fc-radar-lead" href={lead.sourceUrl} target="_blank" rel="noreferrer">
        <div className="fc-lead-gradient-border" />
        <div className="radar-lead-copy fc-lead-copy">
          <div className="fc-lead-tags">
            <span className="radar-topic fc-topic-badge">{lead.topic}</span>
            <span className="fc-lead-exclusive">DESTACADO FC</span>
          </div>
          <h3>{lead.headline}</h3>
          <p>{lead.summary}</p>
          <small><SourceMark source={lead.source} /> {lead.source} · {lead.publishedLabel} <b>↗</b></small>
        </div>
        <div className="radar-lead-art fc-lead-art" aria-hidden="true">
          {leadImage && <img className="radar-lead-photo" src={leadImage} alt="" />}{clubMedia[activeTeam.id]?.credit && <small className="radar-photo-credit">{clubMedia[activeTeam.id].credit}</small>}
          <span className="radar-art-kicker">FC26 HUB · CENTRAL</span>
          <div>{[activeTeam.id, ...lead.clubIds.filter((clubId) => clubId !== activeTeam.id)].slice(0, 3).map((clubId) => { const crestTeam = teamChoices.find((item) => item.id === clubId); return crestTeam ? <TeamCrest key={clubId} team={crestTeam} className="radar-art-crest" /> : null; })}</div>
          <b>90<span>′</span></b>
        </div>
      </a>
      {remaining.length > 0 && <aside className="radar-stream fc-radar-stream" aria-label="Más titulares del radar">
        <div className="radar-stream-heading fc-stream-heading">
          <div>
            <span>ÚLTIMOS TITULARES</span>
            <b>Radar Táctico</b>
          </div>
          <strong>{remaining.length}<small> TITULARES</small></strong>
        </div>
        <div className="radar-stream-list fc-stream-list">
          {sideStories.map((item, index) => <a key={item.id} href={item.sourceUrl} target="_blank" rel="noreferrer" className="radar-item fc-radar-item">
            <i className="radar-item-number fc-item-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</i>
            <span>
              <small>{item.topic} · {item.publishedLabel}</small>
              <b>{item.headline}</b>
              <em>{item.source} ↗</em>
            </span>
          </a>)}
        </div>
        <div className="radar-stream-footer fc-stream-footer">
          <span>{hiddenStories ? `+ ${hiddenStories} notas adicionales` : `Todo sobre ${activeTeam.name}`}</span>
          <a href={getClubSearchUrl(activeTeam)} target="_blank" rel="noreferrer">Buscar actualidad ↗</a>
        </div>
      </aside>}
    </div> : state === 'loading' ? <div className="radar-skeleton" aria-hidden="true"><span /><span /><span /></div> : <div className="team-news-empty"><TeamCrest team={activeTeam} className="empty-crest" /><div><b>Aún no hay notas verificadas de {activeTeam.name} en nuestro catálogo.</b><p>Para no mostrarte noticias de otro club, dejamos este radar listo para las fuentes de tu equipo.</p></div><a href={getClubSearchUrl(activeTeam)} target="_blank" rel="noreferrer">Buscar actualidad ↗</a></div>}
    <div className="radar-note fc-radar-note">
      <span>◉</span>
      <p><b>Radar de Noticias FC26:</b> Cobertura curada y verificada de fuentes deportivas oficiales con enlace directo.</p>
      <a href={getClubSearchUrl(activeTeam)} target="_blank" rel="noreferrer">Abrir búsqueda ↗</a>
    </div>
  </section>;
}

function Credit({ article }) {
  return <small className="credit">{article.creditUrl ? <a href={article.creditUrl} target="_blank" rel="noreferrer">{article.credit} ↗</a> : article.credit}</small>;
}

function ScorePanel({ compact = false }) {
  return <div className={compact ? 'score-panel compact' : 'score-panel'}><div className="score-kicker"><span>FINALIZADO</span> FECHA 23 · LA PORTADA</div><div className="score-board"><div><small>LOCAL</small><b>LA SERENA</b></div><strong>0 <i>—</i> 3</strong><div><small>VISITA</small><b>LA U</b></div></div><div className="scorers">47′ Arce <span>•</span> 54′ Hormazábal <span>•</span> 90+4′ Lichnovsky</div><ArticleLink article={articles[0]} className="inline-link">Leer la crónica completa →</ArticleLink></div>;
}

function ClubHero({ team, storyCount }) {
  const snapshot = clubSnapshots[team.id];
  const media = team.id === 'u-de-chile'
    ? { ...clubMedia[team.id], image: '/assets/hinchada.png', alt: 'Hinchada de Universidad de Chile alentando con banderas azules y rojas', caption: 'LA HINCHADA' }
    : clubMedia[team.id];
  const profile = clubProfiles[team.id];
  return <section className="club-hero" aria-label={`Portada de ${team.name}`}>
    <div className="shell club-hero-grid">
      <div className={`club-cover ${media ? 'has-photo' : 'crest-cover'}`}>
        {media ? <img className="club-cover-image" src={media.image} alt={media.alt} fetchPriority="high" /> : <div className="club-cover-fallback" aria-hidden="true"><span>EL SENDERO</span><TeamCrest team={team} className="club-cover-fallback-crest" /><b>{team.mark}</b></div>}
        <div className="club-cover-shade" aria-hidden="true" />
        <div className="club-cover-top"><span>EL SENDERO <i>·</i> {profile?.identity || 'CLUB'}</span><span>TEMPORADA 2026</span></div>
        <TeamCrest team={team} className="club-cover-crest" />
        {media?.credit && <div className="club-cover-credit"><span>{media.credit}</span><span>·</span><a href={media.creditUrl} target="_blank" rel="noreferrer">Fuente</a><span>·</span><a href={media.licenseUrl} target="_blank" rel="noreferrer">{media.licenseLabel || 'Licencia'}</a><span>· adaptación WebP</span></div>}
        <div className="club-cover-caption"><span>{media?.caption || profile?.coverCaption || 'TU CLUB · TU CASA'}</span><b>{snapshot?.city || 'CHILE'}</b></div>
      </div>
      <div className="club-hero-copy">
        <div className="club-hero-overline"><span>AHORA EN TU SENDERO</span><span><i /> {team.name.toUpperCase()}</span></div>
        <div className="club-hero-heading"><span className="eyebrow">{profile?.tagline || 'TU CARÁTULA DE TEMPORADA'}</span><h1>{team.name}</h1><p>{profile?.description || 'La portada cambia contigo: sus colores, su gente y las historias de tu club, reunidas en un solo lugar.'}</p></div>
        <div className="club-hero-metrics" aria-label={`Resumen de ${team.name}`}>
          <span><small>POSICIÓN</small><b>{snapshot?.position ? `${snapshot.position}°` : '—'}</b></span>
          <span><small>PUNTOS</small><b>{snapshot?.points ?? '—'}</b></span>
          <span><small>NOTAS</small><b>{storyCount}</b></span>
        </div>
        <div className="club-hero-actions"><RouteLink to="/actualidad" className="club-hero-link"><span className="club-hero-play" aria-hidden="true">↗</span> Entrar al radar de {team.mark}<b>→</b></RouteLink><span className="club-hero-city">{snapshot?.city || 'Chile'} · Chile</span></div>
      </div>
    </div>
  </section>;
}

function ClubDesk({ team, storyCount }) {
  const snapshot = clubSnapshots[team.id];
  const profile = clubProfiles[team.id];
  return <section className="shell club-desk" aria-label={`Resumen de ${team.name}`}>
    <SectionTitle eyebrow="TU CLUB, EN FOCO" title={`${team.name}.`}>
      <a className="section-link" href={getClubSearchUrl(team)} target="_blank" rel="noreferrer">Buscar actualidad ↗</a>
    </SectionTitle>
    <div className="club-desk-grid">
      <article className="club-desk-card club-standing-card">
        <span className="club-card-label">TABLA DE REFERENCIA · 2026</span>
        <div className="club-standing-main"><b>{snapshot?.position ? `${snapshot.position}°` : '—'}</b><span>POSICIÓN</span></div>
        <div className="club-standing-meta"><span><b>{snapshot?.points ?? '—'}</b> puntos</span><span><b>{snapshot?.played ?? '—'}</b> PJ</span></div>
        <small>Corte editorial de la tabla mostrada en la portada; no reemplaza una tabla en vivo.</small>
      </article>
      <article className="club-desk-card club-source-card">
        <span className="club-card-label">RADAR DEL CLUB</span>
        <b>{storyCount ? `${storyCount} notas y crónicas vinculadas.` : 'El radar está listo para tu equipo.'}</b>
        <p>{storyCount ? `El radar y el archivo reúnen sólo material relacionado con ${team.name}.` : `Aún no incorporamos notas verificadas de ${team.name}; preferimos decirlo antes que llenarte de contenido ajeno.`}</p>
        <RouteLink to="/actualidad">Abrir el radar →</RouteLink>
      </article>
      <article className="club-desk-card club-identity-card">
        <span className="club-card-label">TU IDENTIDAD</span>
        <div><TeamCrest team={team} className="club-card-mark" /><p>{profile?.clubNote || <>Los colores, el radar y el archivo siguen a <b>{team.name}</b>.</>}</p></div>
        <span className="club-card-city">{snapshot?.city || 'Chile'} · Chile</span>
      </article>
    </div>
  </section>;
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

function SourceNewsCard({ item, team }) {
  const taggedTeam = team && item.clubIds?.includes(team.id) ? team : teamChoices.find((candidate) => candidate.id === item.perspectiveClubId) || teamChoices.find((candidate) => item.clubIds?.includes(candidate.id));
  return <article className="source-news-card"><div className="source-news-top"><span>{item.topic}</span><time>{item.publishedLabel}</time></div><a className="source-news-photo" href={item.sourceUrl} target="_blank" rel="noreferrer"><img src={item.image || clubMedia[taggedTeam?.id]?.image} alt={item.imageAlt || clubMedia[taggedTeam?.id]?.alt || item.headline} loading="lazy" /></a><MediaCredit media={clubMedia[taggedTeam?.id]} /><div className="source-news-main">{taggedTeam && <TeamCrest team={taggedTeam} className="source-news-crest" />}<div><h3>{item.headline}</h3><p>{item.summary}</p></div></div><div className="source-news-footer"><span><SourceMark source={item.source} /> Resumen editorial · {item.source}</span><a href={item.sourceUrl} target="_blank" rel="noreferrer">Leer la fuente ↗</a></div></article>;
}

function FixtureCard({ fixture, featured = false }) {
  const when = new Intl.DateTimeFormat('es-CL', { weekday: 'short', day: '2-digit', month: 'short' }).format(new Date(`${fixture.date}T12:00:00`)).replace('.', '').toUpperCase();
  const badge = fixture.status === 'live' ? `EN CANCHA · ${fixture.minute}′` : fixture.status === 'cutoff' ? 'AL CORTE 18:00' : fixture.status === 'scheduled' ? 'PROGRAMADO' : 'FINAL';
  return <article className={`schedule-day ${featured ? 'is-focus' : ''} ${fixture.status === 'live' || fixture.status === 'cutoff' ? 'is-cutoff' : ''}`}><h3>{when}<span>{badge} · {fixture.leg}</span></h3><div className="schedule-match"><span>{fixture.home}</span><b>{fixture.score || fixture.time}</b><span>{fixture.away}</span></div><small className="schedule-venue">{fixture.venue}{fixture.detail ? ` · ${fixture.detail}` : ''}</small></article>;
}

function ClubCupBoard({ team }) {
  const fixtures = fixturesForTeam(team);
  if (!fixtures.length) return null;
  return <section className="shell cup-home" aria-label={`Copa Chile de ${team.name}`}><SectionTitle eyebrow="COPA CHILE · 2026" title={`La serie de ${team.name}.`}><RouteLink to="/datos" className="section-link">Ver Copa Chile →</RouteLink></SectionTitle><div className="schedule-days">{fixtures.map((fixture) => <FixtureCard key={fixture.id} fixture={fixture} featured={fixture.status === 'cutoff' || fixture.status === 'scheduled'} />)}</div></section>;
}

function HomePage({ saved, onSave, favoriteTeam }) {
  const activeTeam = favoriteTeam || teamChoices.find((item) => item.id === 'u-de-chile');
  const clubArticles = useMemo(() => articles.filter((article) => article.clubIds?.includes(activeTeam.id) && (activeTeam.id === 'u-de-chile' || !article.clubIds.includes('u-de-chile'))), [activeTeam.id]);
  const sourceCount = newsFeed.filter((item) => item.clubIds?.includes(activeTeam.id)).length;
  const storyCount = sourceCount + clubArticles.length;
  const activeStanding = leagueStandings2026.find((club) => club.id === activeTeam.id);

  return <>
    <div className="home-scroll-indicator"><span>↓</span></div>

    <div className="home-welcome-banner" style={{'--club-color': activeTeam.primary}}>
      <h2>Tu club. Tu sendero.</h2>
    </div>

    <ClubHero team={activeTeam} storyCount={storyCount} />

    {activeStanding && (
      <section className="shell fc-stats-section" aria-label="Estadísticas clave del equipo">
        <div className="fc-stats-grid">
          <div className="fc-stat-card">
            <div className="fc-stat-glow" />
            <div className="fc-stat-top">
              <span className="fc-stat-label">POSICIÓN</span>
              <span className="fc-stat-pill">LIGA</span>
            </div>
            <strong className="fc-stat-value">{activeStanding.position}°</strong>
            <span className="fc-stat-caption">Puesto en tabla</span>
          </div>
          <div className="fc-stat-card">
            <div className="fc-stat-glow" />
            <div className="fc-stat-top">
              <span className="fc-stat-label">PUNTOS</span>
              <span className="fc-stat-pill">PTS</span>
            </div>
            <strong className="fc-stat-value">{activeStanding.points}</strong>
            <span className="fc-stat-caption">Puntos acumulados</span>
          </div>
          <div className="fc-stat-card">
            <div className="fc-stat-glow" />
            <div className="fc-stat-top">
              <span className="fc-stat-label">PARTIDOS</span>
              <span className="fc-stat-pill">PJ</span>
            </div>
            <strong className="fc-stat-value">{activeStanding.played}</strong>
            <span className="fc-stat-caption">Fechas jugadas</span>
          </div>
          <div className="fc-stat-card">
            <div className="fc-stat-glow" />
            <div className="fc-stat-top">
              <span className="fc-stat-label">DIF. GOLES</span>
              <span className="fc-stat-pill">DG</span>
            </div>
            <strong className="fc-stat-value">{activeStanding.goalDifference > 0 ? `+${activeStanding.goalDifference}` : activeStanding.goalDifference}</strong>
            <span className="fc-stat-caption">Balance anotaciones</span>
          </div>
        </div>
      </section>
    )}

    <div className="section-divider" style={{'--club-accent': activeTeam.accent}}></div>

    <ClubDesk team={activeTeam} storyCount={storyCount} />

    <div className="section-divider" style={{'--club-accent': activeTeam.accent}}></div>

    <ClubCupBoard team={activeTeam} />

    <div className="section-divider" style={{'--club-accent': activeTeam.accent}}></div>

    <NewsRadar team={activeTeam} />

    <div className="section-divider" style={{'--club-accent': activeTeam.accent}}></div>

    <div className="home-latest-wrapper fc-news-wrapper">
      <section className="shell home-latest">
        <div className="fc-news-header">
          <div>
            <span className="fc-badge-pill">EDICIÓN ESPECIAL FC26</span>
            <h2>Crónicas & Historias de {activeTeam.name}</h2>
            <p className="fc-news-sub">El archivo táctico, la memoria del club y las crónicas de partido en profundidad.</p>
          </div>
          <RouteLink to="/actualidad" className="fc-cta-link">Ver todo el archivo <span>→</span></RouteLink>
        </div>
        {clubArticles.length ? (
          <div className="home-news-grid fc-news-grid">
            {clubArticles.slice(0, 3).map((article) => (
              <NewsCard key={article.id} article={article} saved={saved.includes(article.id)} onSave={onSave} />
            ))}
          </div>
        ) : (
          <div className="club-history-teaser fc-history-teaser">
            <img src={clubMedia[activeTeam.id]?.image} alt={clubMedia[activeTeam.id]?.alt || `Imagen de ${activeTeam.name}`} loading="lazy" />
            <div>
              <span className="eyebrow">IDENTIDAD E HISTORIA · {activeTeam.mark}</span>
              <h3>{clubProfiles[activeTeam.id]?.historyTitle}</h3>
              <p>{clubProfiles[activeTeam.id]?.historyLead}</p>
              <RouteLink to="/memoria">Conocer la historia del club →</RouteLink>
            </div>
            <TeamCrest team={activeTeam} className="empty-crest" />
          </div>
        )}
      </section>
    </div>

    <section className="shell home-split">
      <div className="home-data"><span className="eyebrow">LECTURA CON CONTEXTO</span><h2>El dato sirve cuando habla de <em>{activeTeam.name}.</em></h2><p>La portada conserva sólo lo que se relaciona con tu club: noticias, archivo y un punto de referencia para seguir su temporada.</p><RouteLink to="/actualidad" className="button">Explorar su actualidad →</RouteLink></div>
      <div className="home-tribuna">
        <span className="eyebrow">TU SENDERO</span><h2>Una experiencia que se pone la camiseta contigo.</h2><p>Cambia de equipo cuando quieras: la identidad y el filtro editorial se actualizan al instante.</p><RouteLink to="/actualidad" className="button light">Abrir el radar →</RouteLink>
        <div className="split-decorator split-circle"></div>
        <div className="split-decorator split-lines"></div>
      </div>
    </section>

    {activeTeam.id === 'u-de-chile' && <div className="shell"><BookBanner /></div>}
  </>;
}

function NewsPage({ saved, onSave, saveError, favoriteTeam, latestMode = false }) {
  const activeTeam = favoriteTeam || teamChoices.find((item) => item.id === 'u-de-chile');
  const { items: sourceItems, updatedAt, state } = useNewsFeed(latestMode ? 12 : 30, activeTeam.id);
  const clubArticles = useMemo(() => articles.filter((article) => article.clubIds?.includes(activeTeam.id) && (activeTeam.id === 'u-de-chile' || !article.clubIds.includes('u-de-chile'))), [activeTeam.id]);
  const categories = useMemo(() => ['Todo', ...new Set([...sourceItems.map((item) => item.topic), ...clubArticles.map((article) => article.category)])], [sourceItems, clubArticles]);
  const [category, setCategory] = useState('Todo');
  const [query, setQuery] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  useEffect(() => { setCategory('Todo'); setQuery(''); setOnlySaved(false); }, [activeTeam.id]);
  const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const filtered = useMemo(() => clubArticles.filter((article) => (category === 'Todo' || article.category === category) && normalize(`${article.title} ${article.excerpt}`).includes(normalize(query)) && (!onlySaved || saved.includes(article.id))), [clubArticles, category, query, onlySaved, saved]);
  const filteredSource = useMemo(() => sourceItems.filter((item) => (category === 'Todo' || item.topic === category) && normalize(`${item.headline} ${item.summary} ${item.source}`).includes(normalize(query))).sort((a, b) => new Date(b.publishedAt || '1970-01-01').getTime() - new Date(a.publishedAt || '1970-01-01').getTime()), [sourceItems, category, query]);
  const savedForTeam = saved.filter((id) => clubArticles.some((article) => article.id === id));
  return <div className="page shell"><div className="page-heading editorial-heading"><span className="eyebrow">{latestMode ? `RADAR DE ÚLTIMO MINUTO · ${activeTeam.mark}` : `ACTUALIDAD DE ${activeTeam.mark}`}</span><h1>{latestMode ? <>Lo último<br />de {activeTeam.mark}.</> : <>Todo sobre<br />{activeTeam.name}.</>}</h1><p>{latestMode ? `El pulso reciente de ${activeTeam.name}: titulares filtrados por club, fecha visible y enlace a cada fuente. Este radar se actualiza editorialmente; no es una transmisión en vivo.` : `Actualidad deportiva y archivo editorial de tu club. Los datos externos se enlazan a su fuente; los textos de esta página son resúmenes originales.`}</p>{latestMode && <RouteLink to="/soy-dt" className="inline-link">Armar mi once para {activeTeam.mark} →</RouteLink>}</div><ClubNow team={activeTeam} /><div className="news-toolbar"><label className="search-box"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label={`Buscar artículos de ${activeTeam.name}`} placeholder={`Buscar en ${activeTeam.name}…`} /></label><div className="category-filter" role="group" aria-label="Filtrar por categoría">{categories.map((item) => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>{!latestMode && <button className="saved-button" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}>{onlySaved ? '♥' : '♡'} Mis guardados ({savedForTeam.length})</button>}</div>{!onlySaved && <section className="source-news-section"><div className="source-news-heading"><div><span className="eyebrow">{latestMode ? 'SELECCIÓN RECIENTE · CON FUENTE' : 'FUENTES VERIFICABLES'}</span><h2>{latestMode ? `Ahora en el radar de ${activeTeam.name}.` : `Lo más reciente para ${activeTeam.name}.`}</h2></div><small>{state === 'loading' ? 'Actualizando…' : `Corte editorial · ${updatedAt ? new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(updatedAt)).toUpperCase() : 'sin fecha'}`}</small></div>{state === 'loading' && sourceItems.length === 0 ? <NewsLoadingCards /> : filteredSource.length ? <div className="source-news-grid">{filteredSource.map((item) => <SourceNewsCard key={item.id} item={item} team={activeTeam} />)}</div> : <div className="empty-state"><h2>{sourceItems.length ? 'No hay titulares con esos filtros.' : `Todavía no hay resúmenes verificados para ${activeTeam.name}.`}</h2><p>No completamos esta sección con noticias de otros equipos.</p>{!sourceItems.length && <a href={getClubSearchUrl(activeTeam)} target="_blank" rel="noreferrer">Buscar actualidad ↗</a>}</div>}</section>}{!latestMode && (filtered.length > 0 || onlySaved) && <section className="club-archive"><div className="source-news-heading"><div><span className="eyebrow">ARCHIVO PROPIO</span><h2>Historias del Sendero.</h2></div><small>Reportajes y análisis originales</small></div>{filtered.length ? <div className="news-grid">{filtered.map((article, index) => <NewsCard key={article.id} article={article} featured={index === 0 && category === 'Todo' && !query && !onlySaved} saved={saved.includes(article.id)} onSave={onSave} />)}</div> : <div className="empty-state"><h2>No tienes historias guardadas de este equipo.</h2><p>Prueba con otra categoría o quita la búsqueda.</p><button onClick={() => setOnlySaved(false)}>Volver a actualidad</button></div>}</section>}{latestMode && <ClubConnections team={activeTeam} />}<p className="data-note">Los guardados viven solo en este navegador.{saveError ? ' No pudimos guardar el último cambio.' : ''}</p>{!latestMode && activeTeam.id === 'u-de-chile' && <BookBanner />}</div>;
}

function CategoryTable({ rows, favoriteId }) {
  return <div className="standings-scroll"><table className="standings-table"><thead><tr><th scope="col">#</th><th scope="col">Club</th><th scope="col">PJ</th><th scope="col">G</th><th scope="col">E</th><th scope="col">P</th><th scope="col">DG</th><th scope="col">Pts</th></tr></thead><tbody>{rows.map((club) => {
    const clubTeam = club.id ? teamChoices.find((team) => team.id === club.id) : null;
    const spotlight = club.spotlight || club.id === favoriteId;
    return <tr key={club.id || club.name} className={`${spotlight ? 'favorite-row' : ''} ${club.zone ? `zone-${club.zone}` : ''}`} aria-current={club.id === favoriteId ? 'true' : undefined}><td>{club.position}</td><td><span className="standing-club">{clubTeam && <TeamCrest team={clubTeam} className="standing-crest" />}<b>{club.name || standingsClubName(club.id)}</b><small>{club.id === favoriteId ? 'MI EQUIPO' : club.city}</small></span></td><td>{club.played}</td><td>{club.wins}</td><td>{club.draws}</td><td>{club.losses}</td><td className={club.goalDifference > 0 ? 'positive-difference' : club.goalDifference < 0 ? 'negative-difference' : ''}>{club.goalDifference > 0 ? '+' : ''}{club.goalDifference}</td><td><b>{club.points}</b></td></tr>;
  })}</tbody></table></div>;
}

function DataPage({ favoriteTeam }) {
  const activeTeam = favoriteTeam || teamChoices.find((item) => item.id === 'u-de-chile');
  const [league, setLeague] = useState('primera');
  const activeStanding = leagueStandings2026.find((club) => club.id === activeTeam.id);
  const teamCupSchedule = fixturesForTeam(activeTeam);
  const ties = copaChileFixtures.reduce((groups, fixture) => {
    const group = groups.find((item) => item.tie === fixture.tie);
    if (group) group.matches.push(fixture);
    else groups.push({ tie: fixture.tie, matches: [fixture] });
    return groups;
  }, []);
  return <div className="page shell data-page"><div className="page-heading data-heading"><span className="eyebrow">TRES CATEGORÍAS · CHILE</span><h1>De la Primera<br />a la Tercera A.</h1><p>La Primera ya estaba. Ahora también están el Ascenso y la Tercera A, el torneo donde juegan Lautaro de Buin y Rodelindo Román. {activeTeam.name} sigue marcado en la Primera.</p></div><section className="standings-panel"><div className="league-switch" role="tablist" aria-label="Elegir categoría"><button type="button" role="tab" aria-selected={league === 'primera'} onClick={() => setLeague('primera')}>Primera</button><button type="button" role="tab" aria-selected={league === 'ascenso'} onClick={() => setLeague('ascenso')}>Ascenso</button><button type="button" role="tab" aria-selected={league === 'tercera'} onClick={() => setLeague('tercera')}>Tercera A</button></div><div className="standings-heading"><div><span className="eyebrow">{league === 'primera' ? 'LIGA DE PRIMERA 2026' : league === 'ascenso' ? 'LIGA DE ASCENSO 2026' : 'TERCERA A · ANFA 2026'}</span><h2>{league === 'primera' ? 'La categoría grande.' : league === 'ascenso' ? 'La B profesional.' : 'Lautaro, Rodelindo y el resto.'}</h2></div><span className="standings-cut">{league === 'primera' ? 'CORTE · 03 OCT' : league === 'ascenso' ? 'CORTE · 26 SEP' : 'CORTE · 27 SEP'}</span></div><p className="league-blurb">{league === 'primera' ? 'Es la Liga de Primera, la que en la conversación todavía se llama Primera. Colo-Colo lidera con 54 puntos. La U y la UC tienen 42.' : league === 'ascenso' ? 'Esta es la categoría profesional de abajo, la Liga de Ascenso. Cobreloa quedó líder con 45 puntos después de ganarle a Santiago Wanderers. El último desciende a la Segunda División profesional.' : 'Lautaro de Buin va segundo, con 43 puntos y un partido menos que Malleco Unido. Rodelindo Román va décimo, con 24. El campeón de esta Tercera A sube a la Segunda División profesional. No es esa Segunda: es la categoría de más abajo, la que casi no aparece en la portada de los medios grandes.'}</p>{league === 'primera' ? <CategoryTable rows={leagueStandings2026} favoriteId={activeTeam.id} /> : league === 'ascenso' ? <CategoryTable rows={ascensoStandings2026} /> : <CategoryTable rows={terceraAStandings2026} />}<div className="standings-footer">{league === 'primera' ? <span>{activeTeam.name}: <b>{activeStanding?.position}°</b> · {activeStanding?.points} puntos · {activeStanding?.played} PJ</span> : <span>{league === 'ascenso' ? 'Cobreloa asciende directo. De Wanderers a Unión Española entran a la liguilla. Rangers desciende. Curicó figura con 24 puntos en la tabla oficial.' : 'Malleco Unido asciende directo. Lautaro de Buin pelea los playoffs desde el segundo lugar.'}</span>}{league === 'primera' ? <a href="https://www.campeonatochileno.cl/ligas/liga-de-primera-mercado-libre/" target="_blank" rel="noreferrer">Ver tabla en Campeonato Chileno ↗</a> : league === 'ascenso' ? <a href="https://www.campeonatochileno.cl/ligas/liga-de-ascenso-caixun" target="_blank" rel="noreferrer">Ver el Ascenso oficial ↗</a> : <a href="https://cf3.cl/torneo/tabla/tercera-a" target="_blank" rel="noreferrer">Ver la Tercera A en CF3 ↗</a>}</div></section><section className="cup-schedule"><div className="source-news-heading"><div><span className="eyebrow">COPA CHILE COCA-COLA ZERO AZÚCAR · 2026</span><h2>{teamCupSchedule.length ? `La llave de ${activeTeam.name}, en Copa Chile.` : `${activeTeam.name} no tiene cruces en este cuadro.`}</h2></div><a href="https://www.campeonatochileno.cl/ligas/copa-chile-coca-cola-zero-azucar/" target="_blank" rel="noreferrer">Programación oficial ↗</a></div><div className="schedule-days">{ties.map((group) => {
    const featured = group.matches.some((fixture) => teamCupSchedule.some((item) => item.id === fixture.id));
    return <article key={group.tie} className={`schedule-day schedule-tie ${featured ? 'is-focus' : ''}`}><h3>{group.tie}<span>{featured ? 'TU LLAVE' : 'OCTAVOS'}</span></h3>{group.matches.map((fixture) => <div key={fixture.id} className="schedule-leg"><div className="schedule-match"><span>{fixture.leg}</span><b>{fixture.score || fixture.time}</b><span>{fixture.status === 'live' ? `${fixture.minute}′` : fixture.status === 'cutoff' ? 'AL CORTE' : fixture.status === 'scheduled' ? 'PROGRAMADO' : 'FINAL'}</span></div><small className="schedule-venue">{fixture.home} – {fixture.away} · {fixture.venue}{fixture.detail ? ` · ${fixture.detail}` : ''}</small></div>)}</article>;
  })}</div><p className="data-note">Tabla actualizada tras el 2–0 de Huachipato sobre la UdeC del 2 de octubre. Coquimbo cerró los octavos ante Cobreloa por 4–2 global. En cuartos, la U cayó 2–0 en Antofagasta y O’Higgins avanzó a semifinales. Colo-Colo–Puerto Montt sigue pendiente tras la suspensión por lluvia. Fuentes: Cooperativa, Emol y ESPN, más la programación de <a href="https://www.campeonatochileno.cl/ligas/copa-chile-coca-cola-zero-azucar/" target="_blank" rel="noreferrer">Campeonato Chileno ↗</a>.</p></section></div>;
}

function ManagerPage({ favoriteTeam }) {
  const team = favoriteTeam || teamChoices[0];
  return <><CupManagerContext team={team} />{team.id === 'u-de-chile' ? <UniversityManagerPage /> : <ClubManagerPage team={team} />}</>;
}

function CupManagerContext({ team }) {
  const fixtures = fixturesForTeam(team);
  return <section className="shell manager-cup-context"><div className="manager-cup-heading"><span className="eyebrow">COPA CHILE · 2026</span><h2>La llave de {team.mark} también se juega en Soy DT.</h2><p>Prepara tu once con el contexto del cruce oficial de ida y vuelta, actualizado al 8 de octubre.</p></div>{fixtures.length ? <div className="manager-cup-fixtures">{fixtures.map((fixture) => <article key={fixture.id}><span>{fixture.leg} · {new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short' }).format(new Date(`${fixture.date}T12:00:00`))}</span><b>{fixture.home} <i>{fixture.score || fixture.time}</i> {fixture.away}</b><small>{fixture.detail || fixture.venue}</small></article>)}</div> : <p className="manager-cup-empty">No hay un cruce de estos octavos asociado a {team.name}. La pizarra sigue disponible para armar el once de la liga.</p>}<RouteLink to="/datos" className="manager-cup-link">Ver Copa Chile y datos del campeonato <span>↗</span></RouteLink></section>;
}

function ClubManagerPage({ team }) {
  const teamLineup = clubLineups[team.id] || Array(11).fill('');
  const [players, setPlayers, lineupError] = useStored(`sendero-lineup-${team.id}-v3`, teamLineup);
  const [formationId, setFormationId] = useStored(`sendero-lineup-formation-${team.id}-v2`, '3-4-3');
  const [lineupsByFormation, setLineupsByFormation] = useStored(`sendero-lineups-${team.id}-v3`, {});
  const activeFormationId = dtFormations[formationId] ? formationId : '3-4-3';
  const activeFormation = dtFormations[activeFormationId];
  const media = clubMedia[team.id];
  const safePlayers = Array.isArray(lineupsByFormation?.[activeFormationId]) && lineupsByFormation[activeFormationId].length === 11
    ? lineupsByFormation[activeFormationId]
    : activeFormationId === '3-4-3' && Array.isArray(players) && players.length === 11 ? players : teamLineup;
  const updatePlayers = (next) => {
    setLineupsByFormation({ ...lineupsByFormation, [activeFormationId]: next });
    if (activeFormationId === '3-4-3') setPlayers(next);
  };
  const resetPlayers = () => updatePlayers(Array(11).fill(''));
  const roleName = (role) => ({ POR: 'ARQ', DFC: 'DEF', MED: 'VOL', DEL: 'DEL' })[role];
  const filledCount = safePlayers.filter((value) => String(value || '').trim()).length;
  const progressPercent = Math.round((filledCount / 11) * 100);
  const progressMessage = filledCount === 11 ? 'Once listo para analizar' : filledCount ? `${11 - filledCount} puestos por completar` : 'Empieza por el arquero';
  return <div className="page manager-page club-manager-page">
    <section className="shell manager-heading">
      <div>
        <span className="eyebrow manager-version">TU PIZARRA · {team.mark} <b>VERSIÓN 2.0.0</b></span>
        <h1>Arma tu once.<br /><em>Con tu club.</em></h1>
        <p>Prueba distintos sistemas para {team.name}. Partimos con un once de referencia del club para que puedas editarlo desde el primer toque.</p>
        <div className="manager-auth"><TeamCrest team={team} className="header-crest" /><span><b>Plantel de {team.mark} listo</b><small>Editable y guardado en este dispositivo · {activeFormation.label}</small></span></div>
      </div>
      <div className="manager-heading-art">{media && <img src={media.image} alt={media.alt} />}<span>{team.name.toUpperCase()}<br />TU ONCE, TU LECTURA</span></div>
    </section>
    <section className="shell custom-lineup-section">
      <div className="custom-lineup-intro">
        <span className="eyebrow">ARMA TU ONCE · VERSIÓN 2.0.0</span>
        <h2>¿A quién pondrías en cancha?</h2>
        <p>Elige esquema y ajusta la pizarra. La propuesta parte de jugadores del club, pero la lectura final siempre es tuya.</p>
        <label className="formation-control custom-formation-control"><span>ESQUEMA TÁCTICO</span><select aria-label="Elegir formación" value={activeFormationId} onChange={(event) => setFormationId(event.target.value)}><option value="3-4-3">3–4–3 · Ofensivo</option><option value="4-3-3">4–3–3 · Equilibrado</option><option value="4-4-2">4–4–2 · Clásico</option></select></label>
      </div>
      <div className="custom-lineup-progress" role="status" aria-live="polite">
        <div className="custom-progress-stat"><span>TU ONCE</span><strong>{filledCount}<small>/11</small></strong><em>{progressMessage}</em></div>
        <div className="custom-progress-meter" role="progressbar" aria-label="Progreso de la alineación" aria-valuemin="0" aria-valuemax="11" aria-valuenow={filledCount}><span style={{ width: `${progressPercent}%` }} /></div>
        <div className="custom-progress-meta"><b>{activeFormation.label}</b><span>Guardado en este dispositivo</span></div>
      </div>
      <div className="custom-lineup">
        <div className="custom-lineup-pitch" aria-label={`Pizarra para ${activeFormation.label}`}>
          {activeFormation.slots.map((slot, index) => {
            const role = roleName(slot.role);
            return <label key={slot.key} className="custom-slot" style={{ gridColumn: slot.gridColumn, gridRow: slot.gridRow }}><span>{role} · {String(index + 1).padStart(2, '0')}</span><input value={safePlayers[index]} maxLength="38" inputMode="text" autoComplete="off" placeholder={role === 'ARQ' ? 'Arquero' : 'Nombre del jugador'} aria-label={`${role} posición ${index + 1}`} onChange={(event) => { const next = [...safePlayers]; next[index] = event.target.value; updatePlayers(next); }} /></label>;
          })}
        </div>
        <aside className="custom-lineup-side"><TeamCrest team={team} className="custom-lineup-crest" /><span className="eyebrow">IDEA DE PARTIDO</span><h3>Elige desde lo que has visto.</h3><p>Completa esta propuesta personal y vuelve a editarla cuando quieras.</p><button className="text-button" onClick={resetPlayers}>Limpiar pizarra ↻</button>{lineupError && <small role="status">No se pudo guardar la pizarra en este dispositivo.</small>}</aside>
      </div>
    </section>
    <section className="shell manager-footnote"><span>ESPACIO PERSONAL</span><p>El Sendero no publica estos nombres ni los presenta como convocatoria oficial. Tus esquemas se guardan localmente por equipo.</p></section>
  </div>;
}

function UniversityManagerPage() {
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
  const playerById = useMemo(() => Object.fromEntries(dtPlayers.map((player) => [player.id, player])), []);
  const activeFormationId = dtFormations[formationId] ? formationId : '3-4-3';
  const activeFormation = dtFormations[activeFormationId];
  const dtSlots = activeFormation.slots;
  const activeLineup = Array.isArray(lineup) && lineup.length === dtSlots.length ? lineup : initialLineup;
  const bench = dtPlayers.filter((player) => !activeLineup.includes(player.id));
  const selectedPlayer = selected?.startsWith('bench:') ? playerById[selected.slice(6)] : selected?.startsWith('lineup:') ? playerById[activeLineup[Number(selected.slice(7))]] : playerById[activeLineup[10]];
  const roleFit = activeLineup.reduce((sum, playerId, index) => {
    const player = playerById[playerId];
    return sum + (player?.role === dtSlots[index].role ? 1 : 0);
  }, 0);
  const totalPoints = activeLineup.reduce((sum, playerId) => sum + (playerById[playerId]?.points || 0), 0) + roleFit * 2;
  const rivalPoints = 846;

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
    setLineup(fitLineupToFormation(initialLineup, dtSlots));
    setSelected(null);
    setDuel(null);
  }

  const playerPortrait = (player, className = '') => player.portrait ? <span className={`dt-player-photo ${className}`} style={{ backgroundImage: `url('${player.portrait}')` }} aria-hidden="true" /> : <span className={`dt-initials ${className}`} aria-hidden="true">{player.short.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '').slice(0, 2).toUpperCase()}</span>;
  const playerCard = (player, origin, index, slotRole) => {
    const outOfRole = Boolean(slotRole && player.role !== slotRole);
    return <div className={`dt-player ${selected === `${origin}:${index}` ? 'selected' : ''} ${outOfRole ? 'out-of-role' : ''}`} draggable onDragStart={() => setDragging(`${origin}:${index}`)} onDragEnd={() => setDragging(null)} onClick={(event) => { event.stopPropagation(); setSelected(`${origin}:${index}`); }} role="button" tabIndex="0" onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(`${origin}:${index}`); } }}><div className="dt-card-top"><span className="dt-rating">{player.rating}</span><span className="dt-role">{player.role}</span></div>{outOfRole && <span className="dt-out">Fuera</span>}{playerPortrait(player)}<span className="dt-player-name">{player.short}</span><div className="dt-card-stats"><span><b>{player.rating}</b>VAL</span><span><b>{player.points}</b>FOR</span><span><b>{player.role}</b>POS</span></div></div>;
  };

  const activeUser = user;
  const openRegister = () => { setAuthMode('register'); setAuthOpen(true); setAuthMessage(''); };
  const openLogin = () => { setAuthMode('login'); setAuthOpen(true); setAuthMessage(''); };
  const playDuel = () => {
    if (isFirebaseConfigured && !activeUser) { openRegister(); setAuthMessage('Crea una cuenta o inicia sesión para jugar el duelo.'); return; }
    setDuel({ user: totalPoints, rival: rivalPoints });
  };
  return <div className="page manager-page">
    <section className="shell manager-heading">
      <div>
        <span className="eyebrow manager-version">SOY DT · COPA CHILE <b>VERSIÓN 2.0.0</b></span>
        <h1>Arma el once<br /><em>para los cuartos.</em></h1>
        <p>La U empató 1–1 con Everton y avanzó por 2–1. El siguiente rival es Deportes Antofagasta. Mueve las cartas y deja tu lectura en este dispositivo.</p>
        <div className="manager-auth">
          {activeUser ? <><span className="auth-avatar">{(activeUser.displayName || activeUser.email || 'U').slice(0, 1).toUpperCase()}</span><span><b>{activeUser.displayName || 'Hincha azul'}</b><small>{activeUser.email || 'Sesión iniciada con Google'}</small></span><button className="auth-link" onClick={handleLogout}>Salir</button></> : <><span className="google-mark">U</span><span><b>Tu pizarra, a tu manera</b><small>Acceso gratuito con Google o email</small></span><button className="auth-button" onClick={openRegister}>Crear cuenta</button><button className="auth-link" onClick={openLogin}>Entrar</button>{!isFirebaseConfigured && !authMessage && <small className="auth-note" role="status">Falta conectar Firebase para activar las cuentas.</small>}{authMessage && !authOpen && <small className="auth-message" role="status">{authMessage}</small>}</>}
        </div>
        {authOpen && <form className="auth-form" onSubmit={handleEmailAuthSubmit}>
          <div className="auth-tabs"><button type="button" className={authMode === 'register' ? 'active' : ''} onClick={() => { setAuthMode('register'); setAuthMessage(''); }}>Crear cuenta</button><button type="button" className={authMode === 'login' ? 'active' : ''} onClick={() => { setAuthMode('login'); setAuthMessage(''); }}>Entrar</button></div>
          <button className="auth-google-button" type="button" onClick={handleGoogleLogin} disabled={!isFirebaseConfigured || authBusy}><span className="google-mark">G</span>{authBusy ? 'Conectando…' : 'Continuar con Google'}</button>
          <div className="auth-divider"><span>o con tu email</span></div>
          {authMode === 'register' && <label>Nombre o apodo<input value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} maxLength="40" autoComplete="name" required /></label>}
          <label>Email<input type="email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} autoComplete="email" required /></label>
          <label>Contraseña<input type="password" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} minLength="6" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} required /></label>
          {authMode === 'login' && <button className="auth-reset" type="button" onClick={handlePasswordReset} disabled={authBusy}>¿Olvidaste tu contraseña?</button>}
          {authMessage && <small className="auth-form-message" role="status">{authMessage}</small>}
          <div className="auth-form-actions"><small>Firebase protege la sesión y renueva el JWT.</small><button className="auth-button" disabled={authBusy || !isFirebaseConfigured}>{authBusy ? 'Un momento…' : authMode === 'register' ? 'Crear mi cuenta' : 'Iniciar sesión'}</button></div>
        </form>}
      </div>
      <div className="manager-heading-art"><img src="/assets/tifo.png" alt="Mosaico azul de la hinchada de Universidad de Chile" /><span>LA PIZARRA<br />ES TUYA</span></div>
    </section>
    <section className="shell manager-layout"><div className="manager-main">
      <div className="manager-toolbar"><div><span className="eyebrow">TU PIZARRA · SOY DT 2.0</span><h2>Once titular · {activeFormation.label}</h2></div><div className="manager-toolbar-controls"><label className="formation-control"><span>ESQUEMA</span><select aria-label="Elegir formación" value={activeFormationId} onChange={(event) => { const nextId = event.target.value; setLineup(fitLineupToFormation(activeLineup, dtFormations[nextId].slots)); setFormationId(nextId); setSelected(null); setDuel(null); }}><option value="3-4-3">3–4–3 · Ofensivo</option><option value="4-3-3">4–3–3 · Equilibrado</option><option value="4-4-2">4–4–2 · Clásico</option></select></label><div className="manager-score"><small>VALORACIÓN</small><strong>{totalPoints}</strong><span>{roleFit}/11 en posición</span></div></div></div>
      <p className="manager-help">Elige una formación. Arrastra una carta o selecciónala y toca otra posición para cambiarla. Las valoraciones son parte del juego de demostración, no estadísticas oficiales. La foto aparece solo si el dorsal de la imagen del plantel identifica a ese jugador. El resto queda con iniciales, sin una cara prestada.</p>
      <div className={`football-pitch formation-${activeFormationId}`} aria-label={`Campo para armar la formación ${activeFormation.label}`}><div className="pitch-markings" aria-hidden="true"><span className="pitch-box pitch-box-top" /><span className="pitch-circle" /><span className="pitch-spot" /><span className="pitch-box pitch-box-bottom" /></div>{dtSlots.map((slot, index) => <div key={slot.key} className={`pitch-slot ${selected === `lineup:${index}` ? 'targeted' : ''}`} style={{ gridColumn: slot.gridColumn, gridRow: slot.gridRow }} onDragOver={(event) => event.preventDefault()} onDrop={() => handleDrop(index)} onClick={() => handleSlotClick(index)}><span className="slot-label">{slot.label}</span>{activeLineup[index] ? playerCard(playerById[activeLineup[index]], 'lineup', index, slot.role) : <span className="empty-slot">+</span>}</div>)}</div>
      <div className="manager-actions"><button className="button" onClick={playDuel}>Jugar el duelo ↗</button><button className="text-button" onClick={resetLineup}>Restablecer once</button>{lineupError && <small>No pudimos guardar tu once en este dispositivo.</small>}</div>
    </div><aside className="manager-sidebar">
      <div className="bench-panel"><div className="bench-head"><div><span className="eyebrow">BANCA</span><h3>Opciones para cambiar el partido</h3></div><span>{bench.length} jugadores</span></div><div className="bench-list">{bench.map((player) => <div key={player.id} draggable onDragStart={() => setDragging(`bench:${player.id}`)} onDragEnd={() => setDragging(null)} onClick={() => setSelected(`bench:${player.id}`)} className={`bench-player ${selected === `bench:${player.id}` ? 'selected' : ''}`} role="button" tabIndex="0">{player.portrait ? playerPortrait(player, 'bench-photo') : <span className="bench-number">{player.role}</span>}<span><b>{player.name}</b><small>{player.role} · {player.note}</small></span><strong>{player.points}</strong></div>)}</div><p className="bench-tip">Consejo: un jugador fuera de su posición pierde parte del bonus táctico.</p></div>
      <div className="dt-detail"><div className="dt-detail-head">{playerPortrait(selectedPlayer, 'dt-avatar-photo') || <span className="dt-avatar">{selectedPlayer.short.slice(0, 2).toUpperCase()}</span>}<div><span className="eyebrow">FICHA DE JUGADOR</span><h3>{selectedPlayer.name}</h3></div><strong>{selectedPlayer.rating}</strong></div><div className="dt-attributes"><span><small>POSICIÓN</small><b>{selectedPlayer.role}</b></span><span><small>FORMA</small><b>{selectedPlayer.points}</b></span><span><small>APORTE</small><b>{selectedPlayer.note}</b></span></div><p>Seleccionado para tu pizarra. Arrástralo para probar otra sociedad.</p></div>
      <div className="duel-panel"><span className="eyebrow">RANKING DE LA FECHA</span><h3>¿Tu lectura supera a la de otro azul?</h3><p>Enfrenta tu valoración contra <b>El Bulla 1902</b>, un rival generado para esta fecha.</p>{duel ? <div className="duel-result"><div><small>TU ONCE</small><strong>{duel.user}</strong></div><span>vs</span><div><small>EL BULLA 1902</small><strong>{duel.rival}</strong></div><b className={duel.user >= duel.rival ? 'win' : 'loss'}>{duel.user >= duel.rival ? '¡Ganaste el duelo! 🔵' : 'El rival se impuso. Ajusta tu pizarra.'}</b></div> : <div className="duel-empty">Juega el duelo cuando sientas que tu once está listo.</div>}</div>
    </aside></section>
    <section className="shell manager-footnote"><span>PROTOTIPO JUGABLE</span><p>Tu once y tu resultado se guardan en este navegador. El ranking entre usuarios queda listo para conectar a una base de datos cuando quieras convertirlo en competencia real.</p></section>
  </div>;
}

function ClubConnections({ team }) {
  const directory = clubDirectory[team.id] || {};
  const fanQuery = directory.fan || `hinchas ${team.name}`;
  const socialChannels = ['Instagram', 'Facebook', 'X', 'TikTok', 'YouTube'].map((network) => {
    const verified = directory.socials?.find((item) => item.label === network);
    const searchUrl = network === 'YouTube' ? youtubeSearch(team, 'canal oficial') : network === 'Instagram' ? instagramSearch(team) : socialSearch(team, network);
    return { label: verified ? `${network} oficial` : network, detail: verified ? `Cuenta de ${team.name}` : `Buscar la cuenta oficial de ${team.name}`, url: verified?.url || searchUrl, kind: verified ? 'OFICIAL' : 'BÚSQUEDA' };
  });
  const channels = [
    { label: 'Sitio oficial', detail: 'Noticias, actividades y canales del club', url: directory.site, kind: 'OFICIAL' },
    ...socialChannels,
    { label: directory.fan || 'Voces de la hinchada', detail: directory.fan ? `Medio o canal partidario · ${team.name}` : 'Explorar creadores y programas de hinchas', url: youtubeSearch(team, fanQuery), kind: directory.fan ? 'HINCHAS' : 'EXPLORAR' },
  ].filter((item) => item.url);
  return <section className="shell club-connections"><div className="club-connections-heading"><div><span className="eyebrow">AFUERA DE LA CANCHA · {team.mark}</span><h2>La conversación también vive en la tribuna.</h2><p>Sigue las cuentas del club y descubre voces de su hinchada.</p></div><TeamCrest team={team} className="connections-crest" /></div><div className="club-channel-grid">{channels.map((channel) => <a key={channel.label} className="club-channel-card" href={channel.url} target="_blank" rel="noreferrer"><small>{channel.kind}</small><strong>{channel.label}</strong><span>{channel.detail}</span><b aria-hidden="true">↗</b></a>)}</div><p className="club-channel-note">Los enlaces marcados “Búsqueda” o “Explorar” ayudan a encontrar la cuenta o el canal correcto. No los presentamos como perfiles verificados.</p></section>;
}

function ClubGallery({ team }) {
  const media = clubMedia[team.id];
  const photos = team.id === 'u-de-chile'
    ? [
      { image: '/assets/hinchada.png', alt: 'Hinchada de Universidad de Chile alentando con banderas azules y rojas', label: 'La hinchada' },
      { image: '/assets/tifo.png', alt: 'Tifo azul y rojo de la hinchada de Universidad de Chile', label: 'El tifo' },
      { image: media.image, alt: media.alt, label: 'El plantel' },
    ]
    : media ? [{ image: media.image, alt: media.alt, label: media.caption || 'Archivo del club' }] : [];
  return <section className="shell club-gallery"><div className="club-gallery-heading"><div><span className="eyebrow">GALERÍA · {team.mark}</span><h2>El club, en imágenes.</h2><p>{photos.length > 1 ? 'Una selección del archivo visual del proyecto, más acceso a otras galerías del club.' : 'La foto disponible en el archivo del proyecto y un acceso para encontrar más material del club.'}</p></div><a href={officialSiteSearch(team, 'galería fotos hinchada plantel')} target="_blank" rel="noreferrer">Buscar más fotos ↗</a></div><div className={`club-gallery-grid ${photos.length > 1 ? 'multi' : ''}`}>{photos.map((photo) => <figure key={photo.image}><img src={photo.image} alt={photo.alt} loading="lazy" /><figcaption><span>{photo.label}</span><TeamCrest team={team} className="gallery-mini-crest" /></figcaption></figure>)}<a className="club-gallery-more" href={officialSiteSearch(team, 'galería fotos hinchada plantel')} target="_blank" rel="noreferrer"><TeamCrest team={team} className="gallery-more-crest" /><span>Álbum abierto</span><strong>Encuentra más momentos de {team.name}.</strong><small>Buscar galerías publicadas por el club ↗</small></a></div></section>;
}

function ClubNow({ team }) {
  const standing = leagueStandings2026.find((club) => club.id === team.id);
  const focus = focusFixture(team);
  return <section className="club-now" aria-label={`Momento actual de ${team.name}`}><article><span className="eyebrow">AHORA · PRIMERA</span><strong>{standing ? `${standing.position}°` : '—'}</strong><p>{standing ? `${standing.points} pts · ${standing.played} PJ · corte del 3 de octubre` : 'Sin posición publicada en esta tabla.'}</p></article><article><span className="eyebrow">{focus ? `COPA CHILE · ${focus.status === 'final' ? 'CERRADO' : focus.leg}` : 'COPA CHILE'}</span><strong>{focus ? (focus.score || focus.time) : '—'}</strong><p>{focus ? `${focus.home} – ${focus.away}. ${focus.detail || focus.venue}` : `${team.name} no tiene cruces en este cuadro.`}</p></article><RouteLink to="/soy-dt" className="club-now-link">Armar el once <span>↗</span></RouteLink></section>;
}

function MemoryPage({ saved, onSave, favoriteTeam }) {
  const team = favoriteTeam || teamChoices[0];
  const profile = clubProfiles[team.id];
  const media = clubMedia[team.id];
  const memoryArticles = articles.filter((article) => ['Historia', 'Cultura azul'].includes(article.category) && article.clubIds?.includes(team.id));
  return <div className="page"><section className="memory-hero shell"><div className="memory-art-wrap"><div className="memory-image"><img src={media?.image} alt={media?.alt || `Imagen de ${team.name}`} /><span>{profile.identity.split(' · ')[0]}<br />EN LA PIEL</span></div><MediaCredit media={media} /></div><div className="memory-intro"><span className="eyebrow">HISTORIA · {team.name.toUpperCase()}</span><h1>{profile.historyTitle}</h1><p>{profile.historyLead}</p><a className="inline-link" href={profile.sourceUrl} target="_blank" rel="noreferrer">{profile.sourceLabel} ↗</a></div></section><div className="shell"><ClubNow team={team} /></div><ClubGallery team={team} /><section className="shell timeline-section"><SectionTitle eyebrow={`HISTORIA DE ${team.mark}`} title="Hitos que le dieron forma." /><div className="history-timeline">{profile.facts.map(([year, title, description]) => <article key={`${year}-${title}`}><b>{year}</b><span>{title}</span><p>{description}</p></article>)}</div><p className="data-note">Reseña breve preparada por El Sendero. Consulta la <a href={profile.sourceUrl} target="_blank" rel="noreferrer">fuente institucional o histórica: {profile.sourceLabel} ↗</a>.</p></section><section className="shell memory-reading"><SectionTitle eyebrow={`ARCHIVO DE ${team.mark}`} title={`Leer más de ${team.name}.`} />{memoryArticles.length ? <div className="news-grid memory-grid">{memoryArticles.map((article) => <NewsCard key={article.id} article={article} saved={saved.includes(article.id)} onSave={onSave} />)}</div> : <div className="club-history-teaser"><TeamCrest team={team} className="empty-crest" /><div><span className="eyebrow">DEL ARCHIVO DEL CLUB</span><h3>{profile.historyTitle}</h3><p>{profile.historyLead}</p><a href={profile.sourceUrl} target="_blank" rel="noreferrer">Seguir leyendo en {profile.sourceLabel} ↗</a></div></div>}</section><ClubConnections team={team} />{team.id === 'u-de-chile' && <div className="shell"><BookBanner /></div>}</div>;
}

function CommunityPage({ favoriteTeam }) {
  const team = favoriteTeam || teamChoices[0];
  const profile = clubProfiles[team.id];
  const [favorite, setFavorite, favoriteError] = useStored(`sendero-tribuna-${team.id}-v1`, '');
  const [memories, setMemories, memoriesError] = useStored(`sendero-memories-${team.id}-v1`, []);
  const [memory, setMemory] = useState('');
  const [name, setName] = useState('');
  const waysToSupport = [
    ['La camiseta', `Los colores de ${team.name}`],
    ['La gente', 'La hinchada y sus generaciones'],
    ['La ciudad', `El vínculo con ${clubSnapshots[team.id]?.city || 'su ciudad'}`],
  ];
  function addMemory(event) {
    event.preventDefault();
    const clean = memory.trim();
    if (clean.length < 12) return;
    setMemories([{ id: Date.now(), name: name.trim() || `Hincha de ${team.mark}`, text: clean }, ...memories].slice(0, 8));
    setMemory(''); setName('');
  }
  return <div className="community-page"><section className="shell community-heading"><span className="eyebrow">LA TRIBUNA · {team.mark}</span><h1>El partido termina.<br /><em>La conversación sigue.</em></h1><p>Un espacio de {team.name} para elegir lo que te representa y guardar recuerdos en tu dispositivo.</p></section><section className="shell participation-grid"><article className="participation-card vote-card"><span className="tag">IDENTIDAD {team.mark} · ELECCIÓN PERSONAL</span><h2>¿Qué te conecta más con el club?</h2><p>No es una encuesta pública: tu elección queda guardada sólo en este navegador.</p><div className="player-options">{waysToSupport.map(([label, description], index) => <button key={label} className={favorite === label ? 'selected' : ''} aria-pressed={favorite === label} onClick={() => setFavorite(label)}><span>0{index + 1}</span><span><b>{label}</b><small>{description}</small></span><i>{favorite === label ? '✓' : '+'}</i></button>)}</div><p className="feedback" aria-live="polite">{favorite ? `Elegiste: ${favorite}. Puedes cambiarlo cuando quieras.` : `¿Qué significa ser parte de ${team.name} para ti?`}</p>{favoriteError && <small>No se pudo guardar la elección en este navegador.</small>}</article><article className="participation-card quiz-card"><span className="tag">CUADERNO DEL HINCHA</span><h2>{profile.historyTitle}</h2><p className="question">{profile.historyLead}</p><a className="button" href={profile.sourceUrl} target="_blank" rel="noreferrer">Conocer su historia ↗</a><p className="quiz-feedback">{profile.facts[0][0]} · {profile.facts[0][1]}</p><small>Ficha resumida por El Sendero · {profile.sourceLabel}</small></article></section><section className="shell memory-wall"><div className="wall-intro"><span className="eyebrow">MI HISTORIA · {team.mark}</span><h2>¿Cuál es tu recuerdo de {team.name}?</h2><p>Guárdalo en este dispositivo. No se publica ni se envía a un servidor.</p><form onSubmit={addMemory}><label>Tu nombre o apodo <input value={name} onChange={(event) => setName(event.target.value)} maxLength="30" placeholder={`Hincha de ${team.mark}`} /></label><label>Tu recuerdo <textarea value={memory} onChange={(event) => setMemory(event.target.value)} minLength="12" maxLength="280" placeholder="Ese partido, esa camiseta o esa persona…" required /></label><div><small>{memory.length} / 280</small><button className="button" disabled={memory.trim().length < 12}>Guardar mi recuerdo</button></div></form>{memoriesError && <p role="status">No pudimos guardar el recuerdo en este dispositivo.</p>}</div><div className="saved-memories" aria-live="polite"><span className="eyebrow">MIS RECUERDOS · {team.mark}</span>{memories.length ? memories.map((item) => <blockquote key={item.id}><p>“{item.text}”</p><footer>{item.name}</footer><button onClick={() => setMemories(memories.filter((memoryItem) => memoryItem.id !== item.id))}>Eliminar</button></blockquote>) : <div className="wall-empty"><b>Este muro todavía espera tu primera historia.</b><p>Un partido, una persona, una camiseta: tu club también vive en lo que recuerdas.</p></div>}</div></section></div>;
}

function ClubSectionPage({ route, favoriteTeam }) {
  const team = favoriteTeam || teamChoices[0];
  const profile = clubProfiles[team.id];
  const media = clubMedia[team.id];
  const topic = {
    '/escuelas': {
      label: 'ESCUELAS', title: 'El fútbol empieza en comunidad.',
      copy: `La identidad de ${team.name} también se transmite entre generaciones. Consulta la información de fútbol formativo publicada por el club: categorías, pruebas y actividades pueden cambiar durante la temporada.`,
      search: 'fútbol formativo escuela cantera', action: 'Consultar fútbol formativo', note: 'Revisa edades, cupos y fechas directamente con la institución; esta guía no representa una inscripción.'
    },
    '/abonos': {
      label: 'ABONOS', title: 'Tu lugar en la tribuna.',
      copy: `El estadio, la ciudad y los colores hacen especial cada regreso a casa. Consulta directamente los canales de ${team.name} para ver disponibilidad y condiciones de abonos.`,
      search: 'abonos socios entradas', action: 'Consultar abonos y entradas', note: 'No mostramos precios ni disponibilidad porque cambian durante la temporada. Confirma siempre en el canal oficial.'
    },
    '/tienda': {
      label: 'TIENDA', title: 'Colores para llevar.',
      copy: `La camiseta acompaña la historia de ${team.name}. Encuentra la tienda o distribución oficial y confirma modelo, tallas y autenticidad antes de comprar.`,
      search: 'tienda oficial camisetas merchandising', action: 'Visitar la tienda del club', note: 'El Sendero no vende productos. Comprueba que el vendedor esté reconocido por el club.'
    },
  }[route];
  const hasOfficialShop = Boolean(clubDirectory[team.id]?.shop);
  const destination = route === '/tienda' ? (clubDirectory[team.id]?.shop || officialSiteSearch(team, topic.search)) : officialSiteSearch(team, topic.search);
  const actionLabel = route === '/tienda' && !hasOfficialShop ? 'Buscar tienda oficial' : topic.action;
  return <div className="page shell club-guide-page"><section className="club-guide-hero"><div className="club-guide-art"><img src={media.image} alt={media.alt} /><span>{topic.label} · {team.mark}</span><MediaCredit media={media} /></div><div className="club-guide-copy"><span className="eyebrow">{topic.label} · {profile.identity}</span><h1>{topic.title}</h1><p>{topic.copy}</p><a className="button" href={destination} target="_blank" rel="noreferrer">{actionLabel} ↗</a><a className="club-official-secondary" href={clubDirectory[team.id]?.site} target="_blank" rel="noreferrer">Sitio oficial de {team.name} ↗</a>{route === '/escuelas' && <RouteLink className="club-guide-community-link" to="/comunidad">Compartir un recuerdo de la tribuna →</RouteLink>}</div></section><section className="club-guide-info"><div><span className="eyebrow">UNA GUÍA DE EL SENDERO</span><h2>{profile.historyTitle}</h2><p>{profile.historyLead}</p><a href={profile.sourceUrl} target="_blank" rel="noreferrer">{profile.sourceLabel} ↗</a></div><div className="club-guide-facts">{profile.facts.slice(0, 4).map(([year, title, description]) => <article key={`${year}-${title}`}><b>{year}</b><span><strong>{title}</strong><small>{description}</small></span></article>)}</div></section><div className="club-guide-shortcuts"><RouteLink to="/memoria">Galería e historia del club <span>↗</span></RouteLink><RouteLink to="/comunidad">Compartir recuerdos <span>↗</span></RouteLink></div><p className="data-note club-guide-note">{topic.note}</p><ClubNow team={team} /><ClubConnections team={team} /></div>;
}

function ArticlePage({ article, saved, onSave, saveError, favoriteTeam }) {
  const [message, setMessage] = useState('');
  async function share() {
    try { await navigator.clipboard.writeText(window.location.href); setMessage('Enlace copiado. ¡Compártelo con otro hincha!'); }
    catch { setMessage('Copia la dirección del navegador para compartir este artículo.'); }
  }
  if (!article) return <div className="page shell empty-state"><h1>No encontramos ese artículo.</h1><RouteLink to="/actualidad">Volver a la actualidad →</RouteLink></div>;
  const related = articles.filter((item) => item.id !== article.id && (!favoriteTeam || item.clubIds?.includes(favoriteTeam.id))).slice(0, 3);
  return <article className="article-page shell"><RouteLink to="/actualidad" className="back-link">← Volver a actualidad</RouteLink><div className="article-heading"><span className="eyebrow">{article.category} / {article.type}</span><h1 tabIndex="-1">{article.title}</h1><p>{article.excerpt}</p><div>REDACCIÓN EL SENDERO DEL SOCCER <span>•</span> {article.date}</div></div><figure><img src={article.image} alt={article.credit} /><figcaption><Credit article={article} /></figcaption></figure><div className="article-content"><div className="article-actions"><button aria-pressed={saved} onClick={() => onSave(article.id)}>{saved ? '♥ Guardado' : '♡ Guardar artículo'}</button><button onClick={share}>Copiar enlace ↗</button></div><p className="feedback" aria-live="polite">{message}{saveError ? ' No pudimos guardar el cambio.' : ''}</p>{article.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}<aside className="source-box"><b>Sobre esta publicación</b><p>Texto original de El Sendero del Soccer. {article.type === 'Análisis' ? 'Interpretación editorial basada en los hechos del encuentro.' : 'Información redactada a partir de la fuente indicada.'}</p>{article.source.url ? <a href={article.source.url} target="_blank" rel="noreferrer">{article.source.label} ↗</a> : <span>{article.source.label}</span>}</aside>{related.length > 0 && <><h2>Sigue por el Sendero</h2>{related.map((item) => <ArticleLink key={item.id} article={item} className="related-link" />)}</>}</div></article>;
}

function App() {
  const [route, setRoute] = useState(getRoute);
  const [appLoading, setAppLoading] = useState(true);
  const [saved, setSaved, saveError] = useStored('sendero-saved-v1', []);
  const [favoriteTeamId, setFavoriteTeamId] = useStored('sendero-favorite-team-v1', '');
  const [teamPickerOpen, setTeamPickerOpen] = useState(() => !favoriteTeamId);
  const favoriteTeam = teamChoices.find((team) => team.id === favoriteTeamId);
  const loadingTeam = favoriteTeam || teamChoices[0];
  const articleId = route.startsWith('/articulo/') ? route.slice('/articulo/'.length) : null;
  const article = articles.find((item) => item.id === articleId);
  useEffect(() => { const handleRoute = () => setRoute(getRoute()); window.addEventListener('hashchange', handleRoute); return () => window.removeEventListener('hashchange', handleRoute); }, []);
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
    const imageUrl = clubMedia[loadingTeam.id]?.image;
    const imageReady = new Promise((resolve) => {
      if (!imageUrl) return resolve();
      image.onload = resolve;
      image.onerror = resolve;
      image.src = imageUrl;
      if (image.complete) resolve();
    });
    const fontsReady = document.fonts?.ready?.catch(() => undefined) || Promise.resolve();
    Promise.all([imageReady, fontsReady, minimumReady]).then(finish);
    return () => {
      finished = true;
      window.clearTimeout(minimumTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, [appLoading, loadingTeam]);
  useEffect(() => {
    if (!favoriteTeam) return;
    const root = document.documentElement;
    root.style.setProperty('--navy', favoriteTeam.navy);
    root.style.setProperty('--navy-2', favoriteTeam.navy);
    root.style.setProperty('--blue', favoriteTeam.primary);
    root.style.setProperty('--blue-light', favoriteTeam.light);
    root.style.setProperty('--red', favoriteTeam.accent);
    root.style.setProperty('--gold', favoriteTeam.accent);
    root.style.setProperty('--club-primary', favoriteTeam.primary);
    root.style.setProperty('--club-accent', favoriteTeam.accent);
    root.dataset.favoriteTeam = favoriteTeam.id;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', favoriteTeam.navy);
  }, [favoriteTeam]);
  useEffect(() => {
    const titles = { '/': 'El Sendero del Soccer | Pasión por el juego', '/actualidad': 'Noticias | El Sendero del Soccer', '/datos': 'Partidos | El Sendero del Soccer', '/memoria': 'El Club | El Sendero del Soccer', '/comunidad': 'Comunidad | El Sendero del Soccer', '/escuelas': 'Escuelas | El Sendero del Soccer', '/abonos': 'Abonos | El Sendero del Soccer', '/tienda': 'Tienda | El Sendero del Soccer', '/soy-dt': 'Pizarra del DT | El Sendero del Soccer' };
    document.title = article ? `${article.title} | El Sendero del Soccer` : titles[route] || 'El Sendero del Soccer';
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [route, article]);
  const toggleSave = (id) => setSaved(saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id]);
  let page;
  if (articleId) page = <ArticlePage article={article} saved={saved.includes(articleId)} onSave={toggleSave} saveError={saveError} favoriteTeam={favoriteTeam} />;
  else if (route === '/actualidad') page = <NewsPage saved={saved} onSave={toggleSave} saveError={saveError} favoriteTeam={favoriteTeam} />;
  else if (route === '/datos') page = <DataPage favoriteTeam={favoriteTeam} />;
  else if (route === '/memoria') page = <MemoryPage key={favoriteTeam?.id} saved={saved} onSave={toggleSave} favoriteTeam={favoriteTeam} />;
  else if (route === '/comunidad') page = <CommunityPage key={favoriteTeam?.id} favoriteTeam={favoriteTeam} />;
  else if (['/escuelas', '/abonos', '/tienda'].includes(route)) page = <ClubSectionPage route={route} favoriteTeam={favoriteTeam} />;
  else if (route === '/soy-dt') page = <ManagerPage key={favoriteTeam?.id} favoriteTeam={favoriteTeam} />;
  else page = <HomePage saved={saved} onSave={toggleSave} favoriteTeam={favoriteTeam} />;
  const chooseTeam = (teamId) => { setFavoriteTeamId(teamId); setTeamPickerOpen(false); setAppLoading(true); };
  return <><a className="skip-link" href="#main">Saltar al contenido</a><Header route={route} favoriteTeam={favoriteTeam} onChooseTeam={() => setTeamPickerOpen(true)} /><main id="main">{page}</main><Footer favoriteTeam={favoriteTeam} />{teamPickerOpen && <TeamPicker selectedTeam={favoriteTeam} onSelect={chooseTeam} />}{appLoading && <AppLoading team={loadingTeam} />}</>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);

import React, { useEffect, useMemo, useState } from 'react';
import './general-home.css';

const normalizeSearch = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function EditorialHeading({ eyebrow, title, children }) {
  return <div className="general-section-heading"><div><span className="general-kicker">{eyebrow}</span><h2>{title}</h2></div>{children}</div>;
}

function HeroSlider({ teams, covers, TeamCrest }) {
  const slides = teams.filter((team) => covers[team.id]?.image).map((team) => ({ team, ...covers[team.id] }));
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const go = (step) => setIndex((current) => (current + step + count) % count);
  useEffect(() => {
    if (paused || count < 2 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => go(1), 6000);
    return () => clearTimeout(timer);
  }, [index, paused, count]);
  if (!count) return null;
  const slide = slides[index];
  const near = (i) => i === index || i === (index + 1) % count || i === (index - 1 + count) % count;
  return <figure className="general-hero-image" aria-roledescription="carrusel" aria-label="Una foto por club" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} onKeyDown={(event) => { if (event.key === 'ArrowLeft') go(-1); if (event.key === 'ArrowRight') go(1); }}>
    {slides.map((item, i) => near(i) && <img key={item.team.id} src={item.image} alt={i === index ? item.alt : ''} aria-hidden={i !== index} className={i === index ? 'is-active' : ''} fetchPriority={i === 0 ? 'high' : 'auto'} />)}
    <div className="general-photo-title"><span>{TeamCrest && <TeamCrest team={slide.team} className="general-slide-crest" />}{slide.team.name.toUpperCase()}{slide.caption ? ` · ${slide.caption}` : ''}</span><strong>El juego<br />nos encuentra.</strong></div>
    <div className="general-slider-controls">
      <button type="button" onClick={() => go(-1)} aria-label="Club anterior">←</button>
      <span aria-live="polite">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
      <button type="button" onClick={() => go(1)} aria-label="Club siguiente">→</button>
    </div>
    <div className="general-slider-dots">{slides.map((item, i) => <button type="button" key={item.team.id} className={i === index ? 'is-active' : ''} onClick={() => setIndex(i)} aria-label={`Ver foto de ${item.team.name}`} aria-current={i === index} />)}</div>
    <figcaption>{slide.team.name} {slide.creditUrl ? <a href={slide.creditUrl} target="_blank" rel="noreferrer">{slide.credit}{slide.licenseLabel ? ` · ${slide.licenseLabel}` : ''} ↗</a> : <span>{slide.credit || 'Archivo editorial de El Sendero'}</span>}</figcaption>
  </figure>;
}

export default function GeneralHomePage({ teams = [], covers = {}, fixtures = {}, standings = [], news = [], articles = [], onOpenClub, TeamCrest, RouteLink, FixtureCard, SourceNewsCard }) {
  const leaders = standings.slice(0, 5);
  const results = Array.isArray(fixtures) ? fixtures : fixtures.results || [];
  const upcoming = Array.isArray(fixtures) ? [] : fixtures.upcoming || [];
  return <div className="general-home">
    <section className="shell general-hero" aria-labelledby="general-home-title">
      <div className="general-hero-copy">
        <span className="general-kicker"><i /> FÚTBOL CHILENO · TODAS LAS CAMISETAS</span>
        <h1 id="general-home-title">El fútbol chileno.<br /><em>Un solo Sendero.</em></h1>
        <p>Las noticias, la pizarra y las historias que nos reúnen. Una mirada al juego desde cada cancha y cada tribuna.</p>
        <div className="general-actions"><RouteLink to="/equipos" className="general-button">Encuentra tu club <span>↗</span></RouteLink><RouteLink to="/actualidad" className="general-text-link">Explorar las noticias <span>→</span></RouteLink></div>
        <div className="general-hero-note"><span>UN SITIO PARA TODOS</span><p>Elige tu equipo cuando quieras.<br />Aquí empieza el recorrido.</p></div>
      </div>
      <HeroSlider teams={teams} covers={covers} TeamCrest={TeamCrest} />
    </section>

    <section className="shell general-club-ribbon" aria-labelledby="general-clubs-title"><div className="general-ribbon-heading"><h2 id="general-clubs-title">Todas las camisetas tienen su Sendero.</h2><RouteLink to="/equipos" className="general-text-link">Ver los {teams.length} clubes <span>→</span></RouteLink></div><div className="general-crest-list">{teams.map((team) => <button type="button" key={team.id} onClick={() => onOpenClub(team.id)} title={team.name} aria-label={`Entrar al Sendero de ${team.name}`}><TeamCrest team={team} className="general-ribbon-crest" /><span>{team.mark}</span></button>)}</div></section>

    <section className="shell general-news-section"><EditorialHeading eyebrow="ACTUALIDAD · MÁS ALLÁ DE UN SOLO CLUB" title="El pulso del fútbol chileno."><RouteLink to="/actualidad" className="general-text-link">Todas las noticias <span>→</span></RouteLink></EditorialHeading><div className="general-news-grid">{news.slice(0, 6).map((item) => <SourceNewsCard key={item.id} item={item} />)}</div></section>

    <section className="shell general-competition"><div className="general-matches"><EditorialHeading eyebrow="EN LA CANCHA · LIGA DE PRIMERA" title="Así cerró la fecha 24."><RouteLink to="/datos" className="general-text-link">Todos los resultados <span>→</span></RouteLink></EditorialHeading><div className="general-fixtures">{results.slice(0, 4).map((fixture) => <FixtureCard key={fixture.id} fixture={fixture} />)}</div>{upcoming.length > 0 && <div className="general-upcoming"><h3><span className="general-kicker">COPA CHILE</span>Lo que viene.</h3><div className="general-fixtures">{upcoming.slice(0, 2).map((fixture) => <FixtureCard key={fixture.id} fixture={fixture} />)}</div></div>}<p className="general-data-note">Programación y resultados del archivo editorial. Revisa el detalle de cada competición.</p></div><aside className="general-league" aria-labelledby="general-league-title"><span className="general-kicker">LIGA DE PRIMERA</span><h2 id="general-league-title">La parte alta.</h2><table><caption>Corte de la tabla · 13 oct 2026</caption><thead><tr><th scope="col">#</th><th scope="col">Club</th><th scope="col">PJ</th><th scope="col">PTS</th></tr></thead><tbody>{leaders.map((row) => { const team = teams.find((candidate) => candidate.id === row.id); return <tr key={row.id}><td>{row.position}</td><th scope="row"><button type="button" onClick={() => onOpenClub(row.id)}><TeamCrest team={team || row} className="general-table-crest" /><span>{team?.name || row.name}</span></button></th><td>{row.played}</td><td><strong>{row.points}</strong></td></tr>; })}</tbody></table><RouteLink to="/datos" className="general-text-link">Ver la tabla completa <span>↗</span></RouteLink></aside></section>

    <section className="shell general-editorial"><EditorialHeading eyebrow="EL ARCHIVO DE EL SENDERO" title="El partido también se lee."><RouteLink to="/actualidad" className="general-text-link">Explorar las crónicas <span>→</span></RouteLink></EditorialHeading><div className="general-article-grid">{articles.slice(0, 3).map((article) => <article className="general-article" key={article.id}><RouteLink to={`/articulo/${article.id}`} className="general-article-image"><img src={article.image} alt={article.credit || article.title} loading="lazy" /><span>{article.category}</span></RouteLink><div className="general-article-copy"><span className="general-kicker">{article.type} · {article.date}</span><h3><RouteLink to={`/articulo/${article.id}`}>{article.title}</RouteLink></h3><p>{article.excerpt}</p><RouteLink to={`/articulo/${article.id}`} className="general-text-link">Leer la historia <span>→</span></RouteLink></div></article>)}</div></section>

    <section className="shell general-dt"><div><span className="general-kicker">SOY DT · TU IDEA DE JUEGO</span><h2>El próximo once<br />lo armas tú.</h2><p>Elige tu club, ordena la pizarra y encuentra tu formación.</p><RouteLink to="/soy-dt" className="general-button">Entrar a Soy DT <span>→</span></RouteLink></div><div className="general-pitch" aria-hidden="true"><span className="general-pitch-circle" />{[[50, 88], [20, 68], [50, 68], [80, 68], [12, 47], [37, 47], [63, 47], [88, 47], [20, 21], [50, 15], [80, 21]].map(([left, top], index) => <i key={index} style={{ left: `${left}%`, top: `${top}%` }} />)}<span className="general-pitch-label">TU ONCE. TU VISIÓN.</span></div></section>
  </div>;
}

export function TeamsPage({ teams = [], media = {}, standings = [], onOpenClub, TeamCrest }) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => teams.filter((team) => normalizeSearch(`${team.name} ${team.mark}`).includes(normalizeSearch(query.trim()))), [teams, query]);
  return <div className="general-home teams-directory"><section className="shell"><div className="teams-directory-heading"><div><span className="general-kicker">EQUIPOS · LIGA DE PRIMERA</span><h1>Encuentra<br /><em>tu Sendero.</em></h1><p>Cada club tiene su historia, sus colores y su forma de vivir el juego. Elige el tuyo para entrar a su portada.</p></div><label className="teams-directory-search"><span>Buscar un club</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre del equipo" autoComplete="off" /><small aria-live="polite">{filtered.length} {filtered.length === 1 ? 'club encontrado' : 'clubes encontrados'}</small></label></div><div className="teams-directory-grid">{filtered.map((team) => { const image = media[team.id]; const standing = standings.find((row) => row.id === team.id); return <button type="button" className="teams-directory-card" key={team.id} onClick={() => onOpenClub(team.id)} style={{ '--directory-primary': team.primary, '--directory-navy': team.navy, '--directory-accent': team.accent }}><span className="teams-directory-photo">{image?.image && <img src={image.image} alt="" loading="lazy" />}<span className="teams-directory-mark">{team.mark}</span></span><span className="teams-directory-card-copy"><TeamCrest team={team} className="teams-directory-crest" /><span className="teams-directory-name"><small>{standing?.city || 'LIGA DE PRIMERA'}</small><strong>{team.name}</strong></span><span className="teams-directory-arrow" aria-hidden="true">↗</span></span><span className="teams-directory-enter">Entrar al Sendero <span>→</span></span></button>; })}</div>{!filtered.length && <div className="teams-directory-empty"><h2>No encontramos ese club.</h2><p>Prueba con otro nombre o vuelve a ver todos los equipos.</p><button type="button" className="general-button" onClick={() => setQuery('')}>Ver todos los clubes <span>→</span></button></div>}<p className="general-data-note teams-directory-credit">Escudos: <a href="https://www.footylogos.com/es/competition/liga-de-primera-chile" target="_blank" rel="noreferrer">FootyLogos.com ↗</a> · Fotografías del archivo editorial de El Sendero.</p></section></div>;
}

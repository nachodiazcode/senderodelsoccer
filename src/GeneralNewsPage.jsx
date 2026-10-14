import React, { useMemo, useState } from 'react';

const normalize = (value = '') => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase();

function cutDate(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Santiago' }).format(date).toUpperCase()
    : 'Sin fecha publicada';
}

export default function GeneralNewsPage({ teams, articles, saved, onSave, saveError, useNewsFeed, SourceNewsCard, NewsCard, NewsLoadingCards, RouteLink }) {
  const [selectedId, setSelectedId] = useState('');
  const [category, setCategory] = useState('Todo');
  const [query, setQuery] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  const { items, updatedAt, state } = useNewsFeed(40, selectedId);
  const sourceItems = useMemo(() => (Array.isArray(items) ? items : []).filter((item) => !selectedId || item.clubIds?.includes(selectedId)), [items, selectedId]);
  const selectedTeam = teams.find((team) => team.id === selectedId);
  const isLoading = state === 'loading';
  const failed = ['error', 'failed', 'failure', 'unavailable'].includes(state);
  const clubArticles = useMemo(() => articles.filter((article) => !selectedId || article.clubIds?.includes(selectedId)), [articles, selectedId]);
  const categories = useMemo(() => ['Todo', ...new Set([...sourceItems.map((item) => item.topic), ...clubArticles.map((article) => article.category)].filter(Boolean))], [sourceItems, clubArticles]);
  const savedCount = clubArticles.filter((article) => saved.includes(article.id)).length;
  const filteredSource = useMemo(() => sourceItems
    .filter((item) => (category === 'Todo' || item.topic === category) && normalize(`${item.headline} ${item.summary} ${item.source}`).includes(normalize(query)))
    .sort((a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0)), [sourceItems, category, query]);
  const filteredArticles = useMemo(() => clubArticles.filter((article) =>
    (category === 'Todo' || article.category === category)
    && normalize(`${article.title} ${article.excerpt}`).includes(normalize(query))
    && (!onlySaved || saved.includes(article.id))), [clubArticles, category, query, onlySaved, saved]);

  function chooseTeam(event) {
    setSelectedId(event.target.value);
    setCategory('Todo');
  }

  function clearFilters() {
    setCategory('Todo');
    setQuery('');
    setOnlySaved(false);
  }

  const feedStatus = isLoading ? 'Consultando la edición más reciente…'
    : state === 'cached' ? 'Mostramos el catálogo editorial disponible. No pudimos consultar la edición más reciente.'
      : failed ? 'No pudimos actualizar los titulares. El archivo del Sendero sigue disponible.'
        : 'Selección editorial con fechas y enlaces a las fuentes.';

  return <div className="page shell general-news-page">
    <div className="page-heading editorial-heading">
      <span className="eyebrow">ACTUALIDAD · TODOS LOS EQUIPOS</span>
      <h1>El pulso del<br />fútbol chileno.</h1>
      <p>Noticias, crónicas y análisis de los clubes de Chile. Explora la edición completa o sigue la actualidad de un equipo.</p>
      <RouteLink to="/equipos" className="inline-link">Conocer los equipos →</RouteLink>
    </div>

    <label className="general-news-team-filter">
      <span>Filtrar noticias por equipo</span>
      <select value={selectedId} onChange={chooseTeam} aria-label="Filtrar noticias por equipo">
        <option value="">Todos los equipos</option>
        {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
      </select>
    </label>
    <div className="news-toolbar">
      <label className="search-box">
        <span aria-hidden="true">⌕</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Buscar noticias y artículos" placeholder="Buscar noticias y artículos…" type="search" />
      </label>
      <div className="category-filter" role="group" aria-label="Filtrar por categoría">
        {categories.map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
      </div>
      <button type="button" className="saved-button" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}>
        {onlySaved ? '♥' : '♡'} Mis guardados ({savedCount})
      </button>
    </div>

    {!onlySaved && <section className="source-news-section" aria-labelledby="general-source-heading">
      <div className="source-news-heading">
        <div><span className="eyebrow">TITULARES CON FUENTE</span><h2 id="general-source-heading">{selectedTeam ? `Ahora en ${selectedTeam.name}.` : 'Lo más reciente, en una misma cancha.'}</h2></div>
        <small>Corte editorial · {cutDate(updatedAt)}</small>
      </div>
      <p className="data-note" role="status">{feedStatus}</p>
      {isLoading && !sourceItems.length ? <NewsLoadingCards /> : filteredSource.length ? <div className="source-news-grid">
        {filteredSource.map((item) => <SourceNewsCard key={item.id} item={item} team={selectedTeam} />)}
      </div> : <div className="empty-state">
        <h2>{failed ? 'El radar no está disponible por ahora.' : sourceItems.length ? 'No hay titulares con esos filtros.' : selectedTeam ? `Todavía no hay titulares de ${selectedTeam.name} en esta edición.` : 'Esta edición todavía no tiene titulares.'}</h2>
        <p>{sourceItems.length ? 'Prueba otra búsqueda o categoría para seguir explorando.' : 'Puedes leer las historias del Sendero más abajo o consultar otro equipo.'}</p>
        {(query || category !== 'Todo') && <button type="button" onClick={clearFilters}>Limpiar filtros</button>}
      </div>}
    </section>}

    <section className="club-archive" aria-labelledby="general-archive-heading">
      <div className="source-news-heading">
        <div><span className="eyebrow">{onlySaved ? 'MI ARCHIVO' : 'HISTORIAS DEL SENDERO'}</span><h2 id="general-archive-heading">{onlySaved ? 'Tus historias guardadas.' : 'Crónicas y análisis propios.'}</h2></div>
        <small role="status">{filteredArticles.length} {filteredArticles.length === 1 ? 'historia' : 'historias'}{selectedTeam ? ` · ${selectedTeam.name}` : ''}</small>
      </div>
      {filteredArticles.length ? <div className="news-grid">
        {filteredArticles.map((article) => <NewsCard key={article.id} article={article} saved={saved.includes(article.id)} onSave={onSave} />)}
      </div> : <div className="empty-state">
        <h2>{onlySaved && !savedCount ? selectedTeam ? `No tienes historias guardadas de ${selectedTeam.name}.` : 'Aún no tienes historias guardadas.' : 'No hay historias con esos filtros.'}</h2>
        <p>{onlySaved && !savedCount ? 'Usa el corazón de una crónica o un análisis para encontrarlo aquí después.' : 'Prueba otra categoría, búsqueda o equipo.'}</p>
        <button type="button" onClick={clearFilters}>{onlySaved ? 'Ver todas las historias' : 'Limpiar filtros'}</button>
      </div>}
    </section>
    <p className="data-note">Los guardados viven solo en este navegador.{saveError ? ' No pudimos guardar el último cambio.' : ''}</p>
  </div>;
}

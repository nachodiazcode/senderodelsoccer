const clubSections = {
  '/actualidad': 'noticias',
  '/memoria': 'club',
  '/datos': 'partidos',
  '/comunidad': 'comunidad',
  '/soy-dt': 'soy-dt',
  '/escuelas': 'escuelas',
  '/abonos': 'abonos',
  '/tienda': 'tienda',
};

export function clubDestination(path, teamId) {
  return teamId && clubSections[path] ? `/equipo/${teamId}/${clubSections[path]}` : path;
}

export function getClubRoute(route, teams) {
  const match = route.match(/^\/equipo\/([^/]+)(?:\/([^/]+))?\/?$/);
  if (!match) return null;
  const team = teams.find(candidate => candidate.id === match[1]);
  const section = match[2] ? Object.keys(clubSections).find(path => clubSections[path] === match[2]) : '/';
  return team && section ? { team, section } : null;
}

// One recent item per club before additional coverage of the same club.
export function selectVariedStories(items, limit = 6) {
  const selected = [];
  const represented = new Set();
  for (const item of items) {
    const club = item.perspectiveClubId || item.clubIds?.[0];
    if (club && represented.has(club)) continue;
    selected.push(item);
    if (club) represented.add(club);
    if (selected.length === limit) return selected;
  }
  return [...selected, ...items.filter(item => !selected.includes(item))].slice(0, limit);
}

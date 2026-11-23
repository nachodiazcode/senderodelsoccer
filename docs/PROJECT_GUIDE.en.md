# Understanding El Sendero del Chuncho

This guide explains how this **Universidad de Chile** editorial site is structured and where to look when updating content. You do not need to memorize React—use it as a map and iterate step by step.

**Versión en español:** [Guía del proyecto](GUIA_DEL_PROYECTO.md).

## The big picture

The website runs in the browser with React and Vite, deploys as a static bundle plus a lightweight news function on Netlify, and uses Firebase Authentication for Soy DT accounts.

```text
Your text and data ───┐
Images in public/ ────┼─> React (src/main.jsx) ─> visible website
CSS styles ──────────┘
                              │
Versioned news ──────> /api/news (Vite locally or a Netlify Function)
Soy DT sign-in ──────> Firebase Authentication ─> JWT session
```

Standings, fixtures, articles, and radar headlines are stored as versioned data in the repository so every publication is curated and verifiable.

## File map

| File or folder | What it does |
| --- | --- |
| `src/main.jsx` | React entry point and pages: home, El Club, news, matches & standings, Tribuna, guides, and Soy DT. |
| `src/content.js` | Full Universidad de Chile editorial articles: title, summary, body, date, images, and source credits. |
| `src/news-feed.js` | Curated Universidad de Chile headline catalog and `/api/news` filter logic. |
| `src/club-rosters.js` | Universidad de Chile 2026 season roster and `fitRosterLineup` helper. |
| `src/navigation.js` | Canonical route resolution and backward compatibility for legacy `#/equipo/u-de-chile/...` links. |
| `src/firebase.js` | Initializes Firebase Authentication and exports sign-up, sign-in, password reset, and sign-out helpers. |
| `src/styles.css` | Layout, Universidad de Chile palette, responsive rules, and animations. |
| `public/assets/` | Universidad de Chile visual assets: crest (`clubs/u-de-chile.svg`), player portraits (`players/`), archive photo (`club-media/`), and match photos (`news-oct2026/`). |
| `netlify/functions/news.js` | Production `/api/news` endpoint backed by `src/news-feed.js`. |
| `vite.config.js` | Local development server and `/api/news` middleware. |
| `netlify.toml` | Build command, publish directory, and `/api/news` redirect. |
| `firebase.json` | Firebase Authentication providers and authorized domains. |
| `index.html` | HTML entry document, metadata, and React mount point. |

## How to update content

- **News radar**: edit `src/news-feed.js` and update `feedUpdatedAt`.
- **Editorial articles**: edit `src/content.js` and place images under `public/assets/`.
- **Matches & standings**: update `uPrimeraFixtures`, `leagueStandings2026`, and `uCopaChileFixtures` in `src/main.jsx`, along with the displayed cutoff dates and source notes.
- **Squad & Soy DT**: edit `uDeChileRoster` in `src/club-rosters.js` for the full season roster and `dtPlayers` in `src/main.jsx` for the portrait cards on the tactical pitch.

## Run, test, and build

Requires Node.js 22.12+ and npm:

```bash
npm ci
npm test
npm run dev
npm run build
```

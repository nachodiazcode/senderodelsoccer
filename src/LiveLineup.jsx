import React from 'react';
import { bookedPlayers, liveKeys, liveKeysImage, liveLineupImage, liveMatch, liveTeams } from './live-lineup';
import './live-lineup.css';

const roleLabels = { POR: 'Portero', DEF: 'Defensa', MED: 'Mediocampo', DEL: 'Delantero' };

function YellowCard({ label }) {
  return <i className="live-yellow" role="img" aria-label={label} />;
}

function PitchLines() {
  return (
    <svg className="live-pitch-lines" viewBox="0 0 105 68" aria-hidden="true">
      <rect x="0.4" y="0.4" width="104.2" height="67.2" rx="0.6" />
      <line x1="52.5" y1="0.4" x2="52.5" y2="67.6" />
      <circle cx="52.5" cy="34" r="9.15" />
      <circle className="spot" cx="52.5" cy="34" r="0.45" />
      <rect x="0.4" y="13.84" width="16.1" height="40.32" />
      <rect x="0.4" y="24.84" width="5.1" height="18.32" />
      <circle className="spot" cx="11" cy="34" r="0.4" />
      <path d="M16.5 26.69 A9.15 9.15 0 0 1 16.5 41.31" />
      <rect x="88.5" y="13.84" width="16.1" height="40.32" />
      <rect x="99.5" y="24.84" width="5.1" height="18.32" />
      <circle className="spot" cx="94" cy="34" r="0.4" />
      <path d="M88.5 26.69 A9.15 9.15 0 0 0 88.5 41.31" />
      <path d="M0.4 1.4 A1 1 0 0 0 1.4 0.4 M103.6 0.4 A1 1 0 0 0 104.6 1.4 M0.4 66.6 A1 1 0 0 1 1.4 67.6 M103.6 67.6 A1 1 0 0 1 104.6 66.6" />
    </svg>
  );
}

function PitchPlayer({ player, team }) {
  return (
    <li className="live-token" style={{ left: `${player.x}%`, top: `${player.y}%` }}>
      <span className="live-token-disc">
        {player.number}
        {player.yellow && <YellowCard label="Amonestado" />}
      </span>
      <span className="live-token-name">{player.short}</span>
      <span className="live-sr">{`${player.name}, ${roleLabels[player.role]} de ${team.name}`}</span>
    </li>
  );
}

function TeamPanel({ team, side }) {
  return (
    <section className={`live-panel is-${side}`} aria-label={`Titulares de ${team.name}`}>
      <header className="live-panel-head">
        <span className="live-crest"><img src={team.crest} alt="" /></span>
        <div>
          <strong>{team.name}</strong>
          <span>Titulares · <b>{team.formation}</b></span>
        </div>
      </header>
      <ol className="live-panel-list">
        {team.players.map((player) => (
          <li key={player.number}>
            <span className="live-panel-number">{player.number}</span>
            <span className="live-panel-name">
              {player.name}
              {player.yellow && <YellowCard label="Amonestado" />}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function kitVars() {
  const { home, away } = liveTeams;
  return {
    '--home-fill': home.kit.fill,
    '--home-ink': home.kit.ink,
    '--home-ring': home.kit.ring,
    '--away-fill': away.kit.fill,
    '--away-ink': away.kit.ink,
    '--away-ring': away.kit.ring,
  };
}

// Convierte **texto** en negrita para los textos editoriales de la placa.
function rich(text) {
  return text.split('**').map((part, index) => (index % 2 ? <b key={index}>{part}</b> : part));
}

function LiveHeader({ brandLabel, status, chip }) {
  const { home, away } = liveTeams;
  return (
    <header className="live-top">
      <div className="live-brand">
        <img src="/assets/logo-sendero-del-chuncho.png" alt="" />
        <div>
          <small>{brandLabel}</small>
          <strong>El Sendero <em>del Chuncho</em></strong>
        </div>
      </div>

      <div className="live-score">
        <div className="live-score-team is-home">
          <strong>{home.name}</strong>
          <span className="live-crest"><img src={home.crest} alt="" /></span>
        </div>
        <div className="live-score-box">
          <b>{liveMatch.score.home}</b>
          <i>–</i>
          <b>{liveMatch.score.away}</b>
        </div>
        <div className="live-score-team is-away">
          <span className="live-crest"><img src={away.crest} alt="" /></span>
          <strong>{away.short}</strong>
        </div>
        <div className="live-score-status">
          <span className="live-on-air"><span className="live-dot" />{liveMatch.isLive ? 'En vivo' : 'Final'} · {status}</span>
          {chip && <span className="live-subs">{chip}</span>}
        </div>
      </div>

      <div className="live-meta">
        <strong>{liveMatch.competition}</strong>
        <span>{liveMatch.round} · {liveMatch.venue}, {liveMatch.city}</span>
      </div>
    </header>
  );
}

export function LiveLineupStage() {
  const { home, away } = liveTeams;
  const booked = bookedPlayers();

  return (
    <div className="live-stage" style={kitVars()}>
      <div className="live-canvas" role="img" aria-label={`Alineaciones ${home.name} ${liveMatch.score.home}–${liveMatch.score.away} ${away.name}, ${liveMatch.period} ${liveMatch.minute}`}>
        <div className="live-bg-stripes" aria-hidden="true" />

        <LiveHeader
          brandLabel={liveMatch.isLive ? 'Alineaciones en vivo' : 'Alineaciones del partido'}
          status={liveMatch.isLive ? `${liveMatch.period} ${liveMatch.minute}` : liveMatch.minute}
          chip={liveMatch.chip || (liveMatch.substitutions === 0 ? 'Sin cambios' : `${liveMatch.substitutions} cambios`)}
        />

        <div className="live-main">
          <TeamPanel team={home} side="home" />

          <div className="live-pitch">
            <PitchLines />
            <span className="live-pitch-tag is-home">{home.short} · {home.formation} <span aria-hidden="true">▶</span></span>
            <span className="live-pitch-tag is-away"><span aria-hidden="true">◀</span> {away.short} · {away.formation}</span>
            <ul className="live-team is-home" aria-label={`${home.name} en cancha`}>
              {home.players.map((player) => <PitchPlayer key={player.number} player={player} team={home} />)}
            </ul>
            <ul className="live-team is-away" aria-label={`${away.name} en cancha`}>
              {away.players.map((player) => <PitchPlayer key={player.number} player={player} team={away} />)}
            </ul>
          </div>

          <TeamPanel team={away} side="away" />
        </div>

        <footer className="live-foot">
          <div className="live-foot-cards">
            <span className="live-foot-label">Amonestados</span>
            {booked.map((player) => (
              <span key={`${player.team}-${player.number}`} className="live-foot-card">
                <YellowCard label="Tarjeta amarilla" />
                {player.short} <small>{player.team}</small>
              </span>
            ))}
          </div>
          <span className="live-foot-url">senderodelchuncho.netlify.app</span>
        </footer>
      </div>
    </div>
  );
}

function DuelChip({ player, side, tag }) {
  return (
    <span className={`keys-chip is-${side}`}>
      <span className="keys-chip-disc">
        {player.number}
        {player.yellow && <YellowCard label="Amonestado" />}
      </span>
      <span className="keys-chip-name">{player.short}</span>
      {tag && <small className="keys-chip-tag">{tag}</small>}
    </span>
  );
}

export function LiveKeysStage() {
  const { home, away } = liveTeams;
  const byNumber = (team, number) => team.players.find((player) => player.number === number);

  return (
    <div className="live-stage" style={kitVars()}>
      <div className="live-canvas keys-canvas" role="img" aria-label={`${liveKeys.eyebrow}: ${liveKeys.headline}`}>
        <div className="live-bg-stripes" aria-hidden="true" />

        <LiveHeader brandLabel="Análisis en vivo" status={liveKeys.period} chip={`Análisis al ${liveKeys.minute}`} />

        <div className="keys-main">
          <h2 className="keys-headline"><small>{liveKeys.eyebrow}</small>{liveKeys.headline}</h2>

          <section className="keys-duels">
            <header>
              <strong>Los duelos</strong>
              <span><i className="is-away" />{away.short} · {away.formation}</span>
              <span><i className="is-home" />{home.short} · {home.formation}</span>
            </header>
            <ol>
              {liveKeys.duels.map((duel) => (
                <li key={duel.zone} className={`is-${duel.tone}`}>
                  <span className="keys-zone">{duel.zone}</span>
                  <span className="keys-side is-away">
                    {duel.u.map((number) => <DuelChip key={number} player={byNumber(away, number)} side="away" />)}
                  </span>
                  <span className="keys-count"><b>{duel.count}</b><small>{duel.verdict}</small></span>
                  <span className="keys-side is-home">
                    {duel.rival.map((number) => <DuelChip key={number} player={byNumber(home, number)} side="home" />)}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <div className="keys-cards">
            <section className="keys-card is-attack">
              <span className="keys-card-tag">Por dónde</span>
              <p>{rich(liveKeys.attack.text)}</p>
              <p className="keys-warning"><YellowCard label="Tarjeta amarilla" /><span>{rich(liveKeys.attack.warning)}</span></p>
            </section>

            <section className="keys-card is-change">
              <span className="keys-card-tag">El cambio</span>
              {liveKeys.changes.map((change) => (
                <div key={change.option} className="keys-change">
                  <b className="keys-option">{change.option}</b>
                  <span className="keys-swap">
                    <DuelChip player={change.on} side="away" tag="Entra" />
                    <span className="keys-swap-arrow" aria-hidden="true">⇄</span>
                    <DuelChip player={change.off} side="off" tag="Sale" />
                  </span>
                  <p>{rich(change.text)}</p>
                </div>
              ))}
            </section>

            <section className="keys-card is-stakes">
              <span className="keys-card-tag">En juego</span>
              <div className="keys-stakes">
                {liveKeys.stakes.map((stake) => (
                  <div key={stake.label}>
                    <small>{stake.label}</small>
                    <strong>{stake.points} <span>pts</span></strong>
                    <p>{stake.text}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <footer className="live-foot">
          <span className="keys-foot-note">Lectura táctica de El Sendero del Chuncho sobre los onces titulares</span>
          <span className="live-foot-url">senderodelchuncho.netlify.app</span>
        </footer>
      </div>
    </div>
  );
}

export function LiveLineupScreen({ variant = 'alineaciones' }) {
  return (
    <div className="live-screen">
      {variant === 'claves' ? <LiveKeysStage /> : <LiveLineupStage />}
    </div>
  );
}

export function LiveMatchBanner() {
  const { home, away } = liveTeams;
  if (!liveMatch.isLive) return null;
  return (
    <a className="shell live-banner" href="#/en-vivo">
      <span className="live-on-air"><span className="live-dot" />En vivo</span>
      <span className="live-banner-score">
        <img src={home.crest} alt="" />
        <b>{home.name}</b>
        <strong>{liveMatch.score.home}–{liveMatch.score.away}</strong>
        <b>{away.short}</b>
        <img src={away.crest} alt="" />
      </span>
      <span className="live-banner-meta">{liveMatch.period} {liveMatch.minute} · {liveMatch.round}</span>
      <span className="live-banner-cta">Ver alineaciones →</span>
    </a>
  );
}

export function LiveLineupPage() {
  const { home, away } = liveTeams;
  return (
    <div className="page shell live-page">
      <div className="live-page-heading">
        <span className="eyebrow">{liveMatch.isLive ? 'EN VIVO' : 'FINAL'} · {liveMatch.competition.toUpperCase()} · {liveMatch.round.toUpperCase()}</span>
        <h1>{home.name} {liveMatch.score.home}–{liveMatch.score.away} {away.short}{liveMatch.isLive ? ': así están en cancha.' : ': ganó Turboman.'}</h1>
        <p>
          {liveMatch.isLive
            ? <>Los onces de El Teniente al {liveMatch.minute} del {liveMatch.period.toLowerCase()}. La U forma <span className="live-nowrap">{away.formation}</span> con Marcelo Morales y Maximiliano Guerrero por las bandas y Eduardo Vargas junto a Agustín Arce arriba.</>
            : <>El gráfico es el once del minuto 44, antes de los cambios. Eduardo Vargas marcó al 75′ y la U jugó desde el 52′ con diez, tras la segunda amarilla de Igor Lichnovsky. Final en El Teniente: 0–1.</>}
        </p>
        <div className="live-page-actions">
          <a className="button" href={liveLineupImage} download>Descargar imagen 1920×1080</a>
          <a className="button light" href="#/en-vivo/pantalla" target="_blank" rel="noreferrer">Abrir pantalla completa ↗</a>
        </div>
      </div>

      <div className="live-page-stage">
        <LiveLineupStage />
      </div>

      <div className="live-page-lists">
        {[['home', home], ['away', away]].map(([side, team]) => (
          <section key={team.id} className={`live-page-list is-${side}`}>
            <h2><img src={team.crest} alt="" />{team.name} <span>{team.formation}</span></h2>
            <ol>
              {team.players.map((player) => (
                <li key={player.number}>
                  <b>{player.number}</b>
                  <span>{player.name}</span>
                  {player.yellow && <YellowCard label="Amonestado" />}
                  <small>{roleLabels[player.role]}</small>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <section className="live-page-keys">
        <div className="live-page-keys-head">
          <div>
            <span className="eyebrow">{liveKeys.eyebrow.toUpperCase()} · ANÁLISIS AL {liveKeys.minute}</span>
            <h2>{liveKeys.headline}</h2>
          </div>
          <div className="live-page-actions">
            <a className="button" href={liveKeysImage} download>Descargar placa 1920×1080</a>
            <a className="button light" href="#/en-vivo/claves" target="_blank" rel="noreferrer">Pantalla completa ↗</a>
          </div>
        </div>
        <div className="live-page-stage">
          <LiveKeysStage />
        </div>
      </section>
    </div>
  );
}

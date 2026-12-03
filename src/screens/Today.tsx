import { useMemo, useState } from 'react';
import type { Ctx } from '../App';
import { CARDS, energyLine, dominantSuit, posOf, validCards, SUIT_LABEL, type Reading } from '../lib/tarot';
import { dailyGuide } from '../lib/guide';
import { JournalSheet } from '../components/JournalSheet';
import { Character, SUIT_CHARACTER } from '../components/Character';
import { TarotCard, Icon } from '../components/ui';
import { ShareStory } from '../components/ShareStory';
import { Safe } from '../components/Safe';
import { CardDetail } from './CardDetail';
import { FeedCard } from '../components/Feed';
import { Recs } from '../components/Recs';

export const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function Today({ ctx }: { ctx: Ctx }) {
  return ctx.isMine ? <MyHome ctx={ctx} /> : <FriendReadings ctx={ctx} />;
}

function MyHome({ ctx }: { ctx: Ctx }) {
  const { readings, viewed } = ctx;
  const r = readings.find(x => x.date === todayIso()) || null;
  const [detail, setDetail] = useState<{ r: Reading; i: number } | null>(null);
  const [share, setShare] = useState(false);
  const [journal, setJournal] = useState(false);
  const suit = dominantSuit(r);
  const cards = r ? validCards(r) : [];
  const guide = useMemo(() => (r ? dailyGuide(r, viewed.natal || []) : null), [r, viewed.natal]);
  const date = new Date();
  const hour = date.getHours();
  const hello = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <div className="screen home">
      <header className="home-hello">
        <div>
          <p className="home-hi">{hello},</p>
          <h1 className="h-display">{viewed.display_name}</h1>
        </div>
        <p className="home-date">{date.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <button type="button" className="btn btn-primary new-top" data-tour="new" onClick={() => ctx.openSheet()}><Icon name="plus" size={18} />Nueva tirada</button>
      </header>

      {!r ? (
        <section className="hero-card hero-empty" aria-label="Tu tirada de hoy">
          <div className="hero-copy">
            <span className="pill">Hoy</span>
            <h2>Tu mesa está lista.</h2>
            <p>Saca tus cartas y deja que te guíen para escribir hoy.</p>
            <button className="btn btn-light" data-tour="new" onClick={() => ctx.openSheet()}><Icon name="shuffle" size={18} />Hacer mi tirada</button>
          </div>
          <Character kind="nebula" size={170} className="hero-ch float" aura={false} />
        </section>
      ) : (
        <div className="home-grid">
          <section className="hero-card" aria-label="Tu energía de hoy" style={{ '--suit': `var(--${suit || 'mayor'})` } as React.CSSProperties}>
            <div className="hero-top">
              <div className="hero-copy">
                <span className="pill">Energía de hoy{suit ? ` · ${SUIT_LABEL[suit] || 'Mayores'}` : ''}</span>
                <h2>{energyLine(r)}</h2>
              </div>
              <Character kind={suit ? SUIT_CHARACTER[suit] : 'nebula'} size={96} className="hero-ch float" aura={false} />
            </div>
            <div className="hero-cards" style={{ '--n': cards.length } as React.CSSProperties}>
              {cards.map((x, i) => {
                const c = CARDS[x.c], area = posOf(r, i);
                return (
                  <figure key={r.id + i}>
                    <TarotCard card={x} i={i} size="lg" deal onClick={() => setDetail({ r, i })} label={`${c.name}: ver qué significa`} />
                    <figcaption>{area && <span className="fine">{area} · </span>}{c.name}{x.r && <span className="fine"> · invertida</span>}</figcaption>
                  </figure>
                );
              })}
            </div>
          </section>

          {guide && (
            <section className="guide-card" aria-labelledby="guide-title" style={{ '--suit': `var(--${suit || 'mayor'})` } as React.CSSProperties}>
              <p className="eyebrow" id="guide-title">Tu guía de hoy</p>
              <p className="guide-lead">{guide.advice[0]}</p>
              {guide.advice.slice(1).map((t, i) => <p key={i} className="guide-p">{t}</p>)}
              <div className="guide-q-box">
                <span className="guide-q-label"><Icon name="edit" size={15} />Para escribir</span>
                <p className="guide-q">{r.prompt || guide.question}</p>
                {r.note ? (
                  <>
                    <p className="guide-note">{r.note.length > 220 ? r.note.slice(0, 220).trimEnd() + '…' : r.note}</p>
                    <button type="button" className="btn btn-light" onClick={() => setJournal(true)}><Icon name="edit" size={18} />Seguir escribiendo</button>
                  </>
                ) : <button type="button" className="btn btn-primary btn-journal" onClick={() => setJournal(true)}><Icon name="edit" size={18} />Escribe en tu diario</button>}
              </div>
              <div className="guide-actions">
                <button type="button" className="chip-action" onClick={() => setShare(true)}><Icon name="insta" size={16} />Compartir</button>
                <button type="button" className="chip-action" onClick={() => ctx.openSheet(r)}><Icon name="history" size={16} />Editar tirada</button>
              </div>
            </section>
          )}
        </div>
      )}

      <Safe name="recs"><Recs ctx={ctx} today={r} /></Safe>

      {detail && <CardDetail ctx={ctx} reading={detail.r} index={detail.i} onClose={() => setDetail(null)} />}
      {share && r && <ShareStory reading={r} name={viewed.display_name} onClose={() => setShare(false)} />}
      {journal && r && guide && <JournalSheet ctx={ctx} reading={r} question={guide.question} onClose={() => setJournal(false)} />}
    </div>
  );
}

function FriendReadings({ ctx }: { ctx: Ctx }) {
  const { readings, viewed } = ctx;
  return (
    <div className="screen friend-readings">
      {readings.length === 0
        ? <div className="empty"><Character kind="moon" mood="sleepy" size={130} className="float" /><p>{viewed.display_name} todavía no comparte tiradas contigo.</p></div>
        : <ol className="feed-list">{readings.slice(0, 30).map(r => <li key={r.id}><FeedCard ctx={ctx} r={r} owner={viewed} /></li>)}</ol>}
    </div>
  );
}

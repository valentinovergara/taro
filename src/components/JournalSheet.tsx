import { useEffect, useRef, useState } from 'react';
import type { Ctx } from '../App';
import { CARDS, cardImg, validCards, type Reading } from '../lib/tarot';
import { repo } from '../lib/repo';
import { Icon } from './ui';
import { MicButton } from './Mic';

/** Escribir la reflexión del día a partir de la pregunta de la guía. */
export function JournalSheet({ ctx, reading, question, onClose }: { ctx: Ctx; reading: Reading; question: string; onClose: () => void }) {
  const [text, setText] = useState(reading.note || '');
  const [priv, setPriv] = useState(reading.note ? !!reading.note_private || reading.visibility === 'private' : true);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const ta = useRef<HTMLTextAreaElement>(null);
  const q = reading.prompt || question;

  useEffect(() => {
    ta.current?.focus();
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', f); document.body.classList.add('no-scroll');
    return () => { window.removeEventListener('keydown', f); document.body.classList.remove('no-scroll'); };
  }, [onClose]);

  async function save() {
    setBusy(true); setMsg('');
    try {
      await repo.saveReading({ ...reading, note: text.trim(), note_private: reading.visibility !== 'private' && priv, prompt: q });
      await ctx.refresh(); onClose();
    } catch { setMsg('No se pudo guardar. Revisa tu conexión e intenta otra vez.'); }
    setBusy(false);
  }

  const d = new Date(reading.date + 'T12:00:00');
  return (
    <div className="sheet-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet journal" role="dialog" aria-modal="true" aria-labelledby="js-title">
        <span className="sheet-grip" aria-hidden="true" />
        <button className="icon-btn sheet-close" onClick={onClose} aria-label="Cerrar"><Icon name="close" /></button>
        <p className="eyebrow">Tu diario · {d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <div className="journal-cards">{validCards(reading).map((x, i) => <img key={i} src={cardImg(x.c)} alt={CARDS[x.c].name} className={x.r ? 'is-rev' : ''} />)}</div>
        <h2 id="js-title" className="journal-q">{q}</h2>
        <div className="journal-field">
          <textarea ref={ta} rows={9} value={text} onChange={e => setText(e.target.value)} placeholder="Escribe sin filtro. Lo que salga está bien." aria-label="Tu reflexión" />
          <div className="journal-tools"><MicButton onText={t => setText(n => (n ? n.trimEnd() + ' ' : '') + t)} /><span className="fine">{text.trim() ? `${text.trim().split(/\s+/).length} palabras` : ''}</span></div>
        </div>
        {reading.visibility !== 'private' && (
          <div className="seg" role="group" aria-label="Quién ve tu reflexión">
            <button type="button" aria-pressed={priv} onClick={() => setPriv(true)}><Icon name="lock" size={18} />Solo para mí</button>
            <button type="button" aria-pressed={!priv} onClick={() => setPriv(false)}><Icon name="users" size={18} />Con mis amigos</button>
          </div>
        )}
        <p className="auth-err" aria-live="polite">{msg}</p>
        <div className="sheet-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Después</button>
          <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Guardando…' : 'Guardar en mi diario'}</button>
        </div>
      </div>
    </div>
  );
}

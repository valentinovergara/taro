import { CARDS, validCards, type Reading, type Suit } from './tarot';
import { cardInfo } from './meanings';
import { ELEM, sky } from './astro';
import type { Placement } from './types';

const SUIT_EL: Record<Exclude<Suit, 'mayor'>, string> = { copas: 'Agua', pentaculos: 'Tierra', espadas: 'Aire', bastos: 'Fuego' };

const OPEN: Record<Suit, string> = {
  copas: 'Hoy el corazón va adelante. Lo que sientes tiene más peso que lo que piensas, y está bien.',
  pentaculos: 'Hoy la energía es de tierra: el cuerpo, la casa, la rutina y las cosas concretas te piden atención.',
  espadas: 'Hoy tu mente está encendida. Pensamientos, conversaciones y decisiones están en primer plano.',
  bastos: 'Hoy hay fuego: ganas, deseo e impulso para crear algo o moverte hacia lo que quieres.',
  mayor: 'Hoy no es un día cualquiera. Las cartas grandes hablan de procesos que te están formando por dentro.',
};
const EL_TXT: Record<string, string> = { Fuego: 'el Fuego', Tierra: 'la Tierra', Aire: 'el Aire', Agua: 'el Agua' };
const MOON_FEEL: Record<string, string> = {
  Fuego: 'trae más impulso y ganas de moverte', Tierra: 'pide calma, orden y cosas simples',
  Aire: 'despierta ganas de conversar y entender', Agua: 'pone las emociones a flor de piel',
};
const FRIENDS: Record<string, string> = { Fuego: 'Aire', Aire: 'Fuego', Tierra: 'Agua', Agua: 'Tierra' };

const Q_SUIT: Record<Exclude<Suit, 'mayor'>, string[]> = {
  copas: [
    '¿Qué emoción te ha acompañado hoy y qué te está pidiendo?',
    '¿A quién te gustaría abrirle un poco más el corazón, y qué te frena?',
    '¿Qué necesitas recibir hoy para sentirte querido?',
    '¿Dónde sientes en el cuerpo lo que estás sintiendo?',
  ],
  pentaculos: [
    '¿Qué pequeña acción concreta te haría sentir más en paz hoy?',
    '¿Cómo estás cuidando tu cuerpo y tu casa esta semana?',
    '¿Qué estás construyendo despacio que merece más paciencia?',
    '¿Qué te da seguridad de verdad, más allá del dinero?',
  ],
  espadas: [
    '¿Qué pensamiento se repite hoy y qué tan cierto es?',
    '¿Qué conversación has estado ensayando en silencio?',
    '¿Qué decisión se aclara si la escribes sin filtro?',
    '¿Qué te dirías si fueras tu mejor amigo ahora mismo?',
  ],
  bastos: [
    '¿Qué te da ganas de verdad en este momento?',
    '¿A dónde quieres llevar tu energía creativa esta semana?',
    '¿Qué te entusiasma tanto que da un poco de miedo?',
    '¿Qué fuego tuyo necesita más espacio y qué lo está apagando?',
  ],
};
const Q_MAJOR = [
  '¿Qué harías hoy si no tuvieras miedo de equivocarte?',
  '¿Qué herramientas ya tienes que todavía no estás usando?',
  '¿Qué sabes por dentro aunque todavía no lo puedas explicar?',
  '¿Qué quieres hacer florecer y cómo lo puedes nutrir hoy?',
  '¿Dónde necesitas poner un límite claro y amoroso?',
  '¿Qué creencia heredada todavía te sirve y cuál ya no?',
  '¿Qué elección estás tomando con el corazón y cuál con el miedo?',
  '¿Hacia dónde quieres avanzar y qué te está jalando hacia otro lado?',
  '¿Con qué parte tuya puedes ser más suave hoy?',
  '¿Qué respuesta aparece cuando te das un rato de silencio?',
  '¿Qué ciclo de tu vida está girando y cómo te quieres mover con él?',
  '¿Qué verdad necesitas mirar de frente, sin juzgarte?',
  '¿Qué pasaría si miraras esta situación desde otro ángulo?',
  '¿Qué ya cumplió su ciclo y estás listo para soltar?',
  '¿Qué necesitas equilibrar hoy entre lo que das y lo que recibes?',
  '¿Qué te tiene atado y qué ganas con quedarte ahí?',
  '¿Qué se está cayendo y qué espacio nuevo deja?',
  '¿Qué esperanza quieres volver a encender?',
  '¿Qué miedo aparece hoy y qué hay detrás de él?',
  '¿Qué te hace sentir vivo y cómo puedes tener más de eso?',
  '¿Qué llamado interno has estado posponiendo?',
  '¿Qué cerraste o lograste que merece celebrarse?',
];

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

export interface Guide { advice: string[]; question: string }

/** Consejo del día según la energía de las cartas y tu carta natal, con una pregunta para escribir. */
export function dailyGuide(r: Reading, N: Placement[] = []): Guide {
  const xs = validCards(r);
  if (!xs.length) return { advice: [], question: '' };
  const cs = xs.map(x => CARDS[x.c]);
  const count: Partial<Record<Suit, number>> = {};
  cs.forEach(c => { count[c.suit] = (count[c.suit] || 0) + 1; });
  const dom = (Object.entries(count).sort((a, b) => (b[1] as number) - (a[1] as number))[0][0]) as Suit;
  const mainIdx = Math.max(0, xs.findIndex(x => CARDS[x.c].suit === 'mayor'));
  const main = cs[mainIdx], mainX = xs[mainIdx], info = cardInfo(main);
  const el = dom === 'mayor' ? info.element : SUIT_EL[dom];

  const advice = [OPEN[dom]];
  advice.push(`${main.name}${mainX.r ? ', que salió invertida,' : ''} te acompaña con esta idea: ${lower(info.self)}${mainX.r ? ' Puede que hoy esta energía se sienta más hacia adentro o cueste un poco más; no te exijas.' : ''}`);

  if (N.length) {
    const w = (p: string) => (['Sol', 'Luna', 'Ascendente'].includes(p) ? 2 : 1);
    const tally: Record<string, number> = {};
    N.forEach(([p, s]) => { const e = ELEM[s]; if (e) tally[e] = (tally[e] || 0) + w(p); });
    const max = Math.max(...Object.values(tally)), mine = tally[el] || 0;
    const holders = N.filter(([, s]) => ELEM[s] === el).slice(0, 2).map(([p, s]) => `${p === 'Ascendente' ? 'tu Ascendente' : `tu ${p}`} en ${s}`);
    if (mine >= max * .8 && holders.length) advice.push(`${EL_TXT[el].charAt(0).toUpperCase() + EL_TXT[el].slice(1)} está fuerte en tu carta (${holders.join(' y ')}), así que esta energía te sale natural. Úsala a tu favor, sin pasarte.`);
    else if (mine === 0) advice.push(`${EL_TXT[el].charAt(0).toUpperCase() + EL_TXT[el].slice(1)} casi no aparece en tu carta natal, por eso esta energía puede sentirse ajena. Tómala con curiosidad: hoy te está mostrando algo que no practicas tanto.`);
    else if (holders.length) advice.push(`En tu carta, ${holders.join(' y ')} conversa con esta energía. Ahí tienes una pista de por dónde entrarle.`);

    const s = sky(r.date, N), moon = s?.find(p => p.n === 'Luna'), natMoon = N.find(p => p[0] === 'Luna');
    if (moon && natMoon) {
      const a = ELEM[moon.sign], b = ELEM[natMoon[1]];
      const rel = a === b ? 'fluye con tu Luna' : FRIENDS[a] === b ? 'acompaña a tu Luna' : 'le mueve el piso a tu Luna';
      advice.push(`La Luna de hoy está en ${moon.sign}, ${MOON_FEEL[a]}, y ${rel} en ${natMoon[1]}.`);
    }
  }

  const majorNum = main.suit === 'mayor' ? main.num : -1;
  const pool = majorNum >= 0 ? [Q_MAJOR[majorNum]] : Q_SUIT[dom as Exclude<Suit, 'mayor'>];
  const question = pool[hash(r.date + r.id) % pool.length];
  return { advice, question };
}

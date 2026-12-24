import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import rawPhrases from './data.json';

export type Phrase = { id: string; category: string; pt: string; en: string; note: string };
export type CardState = { box: number; due: number; reps: number; lapses: number; lastRating?: string };
export type FalaState = { cards: Record<string, CardState>; category: string; currentId?: string; sessionIds?: string[]; sessionIndex?: number };
export type FalaProps = { initial?: Partial<FalaState>; onChange?: (state: FalaState) => void; embedded?: boolean };

export const phrases = rawPhrases as Phrase[];
export const categories = [...new Set(phrases.map((p) => p.category))];
const day = 86400000;
const intervals = [0, 1, 3, 7, 14, 30, 60];
const freshCard = (): CardState => ({ box: 0, due: 0, reps: 0, lapses: 0 });
function normalise(raw?: Partial<FalaState>): FalaState {
  const cards: Record<string, CardState> = {};
  for (const phrase of phrases) {
    const card = raw?.cards?.[phrase.id];
    cards[phrase.id] = card ? { box: Math.max(0, card.box || 0), due: card.due || 0, reps: card.reps || 0, lapses: card.lapses || 0, lastRating: card.lastRating } : freshCard();
  }
  return { cards, category: raw?.category && (raw.category === 'All' || categories.includes(raw.category)) ? raw.category : 'All', currentId: raw?.currentId, sessionIds: raw?.sessionIds, sessionIndex: raw?.sessionIndex };
}
function dueFor(card: CardState, rating: string, now: number) {
  if (rating === 'again') return { ...card, box: 0, due: now + 60000, lapses: card.lapses + 1, reps: card.reps + 1, lastRating: rating };
  if (rating === 'hard') return { ...card, box: Math.max(1, card.box), due: now + 10 * 60000, reps: card.reps + 1, lastRating: rating };
  const nextBox = rating === 'easy' ? Math.min(6, card.box + 2) : Math.min(6, card.box + 1);
  const days = intervals[nextBox] ?? 1;
  return { ...card, box: nextBox, due: now + days * day, reps: card.reps + 1, lastRating: rating };
}
function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR'; utterance.rate = 0.82; utterance.pitch = 1;
  const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith('pt'));
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}
function makeSession(state: FalaState, category: string) {
  const now = Date.now();
  const pool = phrases.filter((p) => category === 'All' || p.category === category).filter((p) => state.cards[p.id].due <= now);
  const due = pool.length ? pool : phrases.filter((p) => category === 'All' || p.category === category);
  return [...due].sort((a, b) => {
    const ca = state.cards[a.id]; const cb = state.cards[b.id];
    return (ca.lapses - cb.lapses) * -4 + ca.box - cb.box || Math.random() - 0.5;
  }).map((p) => p.id);
}
function pct(done: number, total: number) { return total ? Math.round((done / total) * 100) : 0; }

export function FalaApp({ initial, onChange, embedded = false }: FalaProps) {
  const [state, setState] = useState<FalaState>(() => normalise(initial));
  const [mode, setMode] = useState<'home' | 'study'>('home');
  const [revealed, setRevealed] = useState(false);
  const [categoryDraft, setCategoryDraft] = useState(state.category);
  const [session, setSession] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [notice, setNotice] = useState('');
  const activeCategory = state.category;
  const filtered = useMemo(() => phrases.filter((p) => activeCategory === 'All' || p.category === activeCategory), [activeCategory]);
  const learned = filtered.filter((p) => state.cards[p.id].box >= 3).length;
  const dueCount = filtered.filter((p) => state.cards[p.id].due <= Date.now()).length;
  const current = session[index] ? phrases.find((p) => p.id === session[index]) : undefined;

  useEffect(() => { onChange?.(state); }, [state, onChange]);
  useEffect(() => { setCategoryDraft(activeCategory); }, [activeCategory]);

  const start = () => {
    const next = normalise({ ...state, category: categoryDraft });
    const ids = makeSession(next, categoryDraft);
    setState(next); setSession(ids); setIndex(0); setRevealed(false); setNotice(''); setMode('study');
  };
  const rate = (rating: string) => {
    if (!current) return;
    const nextCards = { ...state.cards, [current.id]: dueFor(state.cards[current.id], rating, Date.now()) };
    let nextSession = session;
    let nextIndex = index + 1;
    if (rating === 'again') {
      nextSession = [...session.slice(0, index + 1), current.id, current.id, ...session.slice(index + 1)];
      nextIndex = index + 1;
    }
    setState({ ...state, cards: nextCards, category: categoryDraft });
    setSession(nextSession); setIndex(nextIndex); setRevealed(false);
    if (nextIndex >= nextSession.length) setNotice('Session complete — the cards you missed were scheduled again.');
  };
  const resetProgress = () => {
    if (!window.confirm('Reset progress for this stream?')) return;
    const cards = Object.fromEntries(phrases.map((p) => [p.id, freshCard()]));
    setState({ ...state, cards }); setMode('home'); setNotice('Progress reset.');
  };
  const containerClass = `fala-shell${embedded ? ' fala-embedded' : ''}`;
  if (mode === 'study' && current) return <main className={containerClass}>
    <header className="fala-top"><button className="text-button" onClick={() => setMode('home')}>← Streams</button><div className="session-count">{Math.min(index + 1, session.length)} / {session.length}</div><div className="mini-progress"><span style={{ width: `${pct(index, session.length)}%` }} /></div></header>
    <section className="study-card">
      <div className="card-meta"><span>{current.category}</span><span>Portuguese · Brazil</span></div>
      <p className="prompt-label">How would you say this?</p>
      <h1>{current.en}</h1>
      <p className="recall-hint">Say it aloud before revealing the answer.</p>
      {!revealed ? <button className="reveal-button" onClick={() => setRevealed(true)}>Reveal answer</button> : <div className="answer">
        <div className="portuguese">{current.pt}</div>
        <button className="audio-button" onClick={() => speak(current.pt)} aria-label="Play Portuguese pronunciation">🔊 Listen</button>
        {current.note ? <p className="card-note">{current.note}</p> : null}
      </div>}
    </section>
    {revealed ? <section className="rating-panel"><p>How well did you know it?</p><div className="ratings"><button className="again" onClick={() => rate('again')}><b>Again</b><small>1 min · repeat soon</small></button><button className="hard" onClick={() => rate('hard')}><b>Hard</b><small>10 min</small></button><button className="good" onClick={() => rate('good')}><b>Good</b><small>{Math.max(1, intervals[Math.min(6, state.cards[current.id].box + 1)] ?? 1)} days</small></button><button className="easy" onClick={() => rate('easy')}><b>Easy</b><small>{Math.max(3, intervals[Math.min(6, state.cards[current.id].box + 2)] ?? 3)} days</small></button></div></section> : null}
    {notice ? <p className="notice">{notice}</p> : null}
  </main>;
  return <main className={containerClass}>
    <header className="fala-hero"><div className="eyebrow">TRAVEL PORTUGUESE / ACTIVE RECALL</div><h1>Fala<span>.</span></h1><p>200 useful phrases for getting around, making friends, and feeling more at home in Portuguese-speaking places.</p></header>
    <section className="dashboard-strip"><div><strong>{learned}</strong><span>learned in {activeCategory === 'All' ? 'all streams' : activeCategory.toLowerCase()}</span></div><div><strong>{dueCount}</strong><span>ready to practise</span></div><div><strong>{pct(learned, filtered.length)}%</strong><span>stream progress</span></div></section>
    <section className="stream-panel"><div className="section-heading"><div><div className="eyebrow">CHOOSE YOUR ROUTE</div><h2>What do you need first?</h2></div><span className="count-pill">{filtered.length} phrases</span></div><div className="stream-grid">{['All', ...categories].map((category) => <button key={category} className={`stream ${categoryDraft === category ? 'active' : ''}`} onClick={() => setCategoryDraft(category)}><span className="stream-icon">{category === 'All' ? '✦' : category === 'Hotels' ? '⌂' : category === 'Food' ? '✣' : category === 'Emergencies' ? '!' : category === 'Romance' ? '♡' : '→'}</span><span><b>{category === 'All' ? 'All tourist phrases' : category}</b><small>{category === 'All' ? 'A balanced trip starter' : `${phrases.filter((p) => p.category === category).length} phrases`}</small></span></button>)}</div><button className="start-button" onClick={start}>Start a {categoryDraft === 'All' ? 'balanced' : categoryDraft.toLowerCase()} session <span>→</span></button></section>
    {notice ? <p className="notice">{notice}</p> : null}<button className="reset-link" onClick={resetProgress}>Reset progress for this stream</button>
  </main>;
}

export const initialState = (): FalaState => normalise();
export const styles = `__INLINE_STYLES__`;

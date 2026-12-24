import { createRoot } from 'react-dom/client';
import { FalaApp, initialState } from './FalaApp';
import './styles.css';

const key = 'fala-portuguese-progress-v1';
let saved = initialState();
try { const raw = localStorage.getItem(key); if (raw) saved = JSON.parse(raw); } catch { /* use fresh state */ }
createRoot(document.getElementById('root')!).render(<FalaApp initial={saved} onChange={(state) => localStorage.setItem(key, JSON.stringify(state))} />);

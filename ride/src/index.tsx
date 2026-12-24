import type { FairgroundPlugin, PluginSnapshot } from '@fairground/runtime';
import { createRoot } from 'react-dom/client';
import { FalaApp, initialState, type FalaState } from '../../src/FalaApp';
import css from '../../src/styles.css?inline';
import { manifest } from './manifest';

export { manifest };
export const plugin: FairgroundPlugin = {
  manifest,
  create(ctx, initialSnapshot) {
    let state: FalaState = initialState();
    const raw = initialSnapshot?.state as Partial<FalaState> | undefined;
    if (raw) state = { ...state, ...raw };
    return {
      mount(container) {
        const root = document.createElement('div'); root.className = 'fala-ride-root';
        const style = document.createElement('style'); style.textContent = css;
        container.append(style, root);
        const reactRoot = createRoot(root);
        reactRoot.render(<FalaApp embedded initial={state} onChange={(next) => { state = next; ctx.progress.report({ status: 'in-progress', percent: Math.round(Object.values(next.cards).filter((card) => card.box >= 3).length / 200 * 100), label: `${Object.values(next.cards).filter((card) => card.box >= 3).length} of 200 phrases learned`, completedUnits: Object.values(next.cards).filter((card) => card.box >= 3).length, totalUnits: 200 }); ctx.storage.requestSave(); }} />);
        return () => { reactRoot.unmount(); style.remove(); root.remove(); };
      },
      getSnapshot(): PluginSnapshot {
        const learned = Object.values(state.cards).filter((card) => card.box >= 3).length;
        return { schemaVersion: manifest.stateSchemaVersion, savedAt: new Date().toISOString(), state: structuredClone(state), progress: { status: learned ? 'in-progress' : 'not-started', percent: Math.round(learned / 200 * 100), label: `${learned} of 200 phrases learned`, completedUnits: learned, totalUnits: 200 } };
      },
      restore(snapshot) { state = { ...state, ...((snapshot.state ?? {}) as Partial<FalaState>) }; },
    };
  },
};
export default plugin;

import type { PluginManifest } from '@fairground/runtime';

export const manifest: PluginManifest = {
  id: 'portuguese-tourist-anki',
  version: '1.0.0',
  apiVersion: '1',
  title: 'Fala — Portuguese for Travel',
  shortDescription: 'A 200-phrase active-recall deck for travelling in Portuguese-speaking places.',
  category: 'focus',
  icon: '◌',
  accent: '#d45b35',
  maturity: 'pilot',
  entry: 'native',
  capabilities: {
    persistence: 'cloud',
    authentication: 'optional',
    sharing: 'none',
    leaderboard: 'none',
    network: 'none',
    notifications: false,
    export: false,
  },
  progress: {
    schemaVersion: 1,
    unit: 'items',
    completionModel: 'percentage',
    streakEnabledByDefault: false,
    supportsResume: true,
    supportsReset: true,
  },
  stateSchemaVersion: 1,
  privacy: { sensitivity: 'low', cloudSyncDefault: 'on' },
  routes: [],
};

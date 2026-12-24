import type { PluginManifest } from '@fairground/runtime';
export const manifest: PluginManifest = {
  id: 'portuguese-tourist-anki',
  title: 'Fala — Portuguese for Travel',
  description: 'A 200-phrase active-recall deck for travelling in Portuguese-speaking places.',
  icon: '◌',
  category: 'Focus',
  tags: ['Portuguese', 'Travel', 'Language', 'Anki'],
  version: '1.0.0',
  stateSchemaVersion: 1,
  privacy: { sensitivity: 'normal', retention: 'until-deleted', analytics: false },
  capabilities: { authentication: 'optional', sharing: 'none', leaderboard: 'none', network: 'none', notifications: false, export: false },
};

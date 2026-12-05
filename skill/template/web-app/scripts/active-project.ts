// Active project for the node scripts (scripts/project-env.ts picks the
// config file: NOTES_PROJECT_FILE, NOTES_PROJECT=<id>, ../notes.config.ts or
// project.config.ts). The default export is the config; `projectEnv` also
// carries the resolved folders (content, tex, decks, output, packs).
import type { ProjectConfig } from '../projects/types.ts';
import { loadProject } from './project-env.ts';

export const projectEnv = await loadProject();
const config: ProjectConfig = projectEnv.config;

export default config;

import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** How many projects the home page shows. */
export const HOME_COUNT = 2;

/* ------------------------------------------------------------------
   Repository check. At build time each project's GitHub repo is looked
   up once; a project whose repo no longer exists (deleted, renamed or
   made private) is hidden and a warning is printed in the build log.
   If GitHub can't be reached the project is kept, so an offline build
   never loses projects. Set SKIP_REPO_CHECK=1 to skip the check, or
   `checkRepo: false` on a project to keep it whatever happens.
   ------------------------------------------------------------------ */
type RepoState = 'exists' | 'missing' | 'unknown';

const repoStates = new Map<string, Promise<RepoState>>();

function checkRepo(repo: string): Promise<RepoState> {
  let state = repoStates.get(repo);
  if (!state) {
    state = fetch(`https://github.com/${repo}`, {
      method: 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    })
      .then((res): RepoState => (res.ok ? 'exists' : res.status === 404 ? 'missing' : 'unknown'))
      .catch((): RepoState => 'unknown');
    repoStates.set(repo, state);
  }
  return state;
}

const skipRepoCheck = ['1', 'true'].includes(String(process.env.SKIP_REPO_CHECK ?? '').toLowerCase());
const warned = new Set<string>();

function warnOnce(key: string, message: string) {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[projects] ${message}`);
}

async function isShown(project: Project): Promise<boolean> {
  const p = project.data;
  if (!p.visible) return false;
  if (!p.repo || !p.checkRepo || skipRepoCheck) return true;
  const state = await checkRepo(p.repo);
  if (state === 'missing') {
    warnOnce(
      `missing:${p.slug}`,
      `"${p.name}" is hidden: github.com/${p.repo} doesn't exist (or is private). ` +
        `Fix the repo field, set checkRepo: false, or delete src/content/projects/${p.slug}.md.`,
    );
    return false;
  }
  if (state === 'unknown') warnOnce(`unknown:${p.slug}`, `couldn't check github.com/${p.repo}; keeping "${p.name}".`);
  return true;
}

async function loadProjects(): Promise<Project[]> {
  const all = await getCollection('projects');
  const shown = await Promise.all(all.map(isShown));
  return all
    .filter((_, i) => shown[i])
    .sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
}

// Built once per build; in `npm run dev` it is rebuilt on every request so
// edits to the project files show up straight away (repo checks stay cached).
let cached: Promise<Project[]> | undefined;

/** Projects shown on the site, by `order` (lower first), then by name. */
export function getProjects(): Promise<Project[]> {
  if (import.meta.env.DEV) return loadProjects();
  cached ??= loadProjects();
  return cached;
}

/** The projects marked `home: true`, at most HOME_COUNT, by `order`. */
export async function getHomeProjects(): Promise<Project[]> {
  const home = (await getProjects()).filter((p) => p.data.home);
  if (home.length > HOME_COUNT) {
    warnOnce(
      'home:too-many',
      `${home.length} projects have home: true; showing the first ${HOME_COUNT} by order ` +
        `(${home
          .slice(0, HOME_COUNT)
          .map((p) => p.data.name)
          .join(', ')}).`,
    );
  }
  if (home.length === 0) warnOnce('home:none', 'no project has home: true; the home page shows no projects.');
  return home.slice(0, HOME_COUNT);
}

export function repoUrl(repo: string): string {
  return `https://github.com/${repo}`;
}

/** Display form of a URL without protocol, e.g. "meium.space". */
export function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

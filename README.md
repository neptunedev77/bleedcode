# bleedcode

Source of [bleedcode.space](https://bleedcode.space): a small portfolio of web apps and side projects.

Static [Astro](https://astro.build) site: TypeScript strict, plain CSS, self-hosted fonts. The only JavaScript is one small file, `public/js/site.js` (click-to-copy email, the hover border trace and the animated project filters); everything still works without it.

## Run it

Requires Node 22.23.4 or later (see `engines` in `package.json`).

```sh
npm install
npm run dev       # http://localhost:4321
npm run check     # astro check (types + templates)
npm run build     # static output in dist/
npm run preview   # serve dist/
```

## Manage the projects

Every project is one markdown file in `src/content/projects/`. Everything below can be done
from github.com in the browser, with no terminal: open the file, click the pencil, change it,
commit. Vercel redeploys on its own in about a minute.

| To | Do |
|---|---|
| Hide a project | set `visible: false` (the file stays, nothing is lost) |
| Choose the 2 projects on the home page | set `home: true` on those two, `home: false` on the rest; they appear by `order` |
| Reorder | change `order` (lower comes first) on the home page and on `/projects` |
| Edit details | change `tagline`, `status`, `url`, `stack`, `features` or the text below the `---` |
| Add screenshots | upload images to `src/assets/screenshots/<slug>/` (see the README in that folder) |
| Remove a project for good | delete its `.md` file (and its screenshot folder) |

**Deleted repos hide themselves.** At build time each project's `repo` is checked on GitHub.
If it no longer exists (deleted, renamed or made private), the project is hidden and the build
log says so: `[projects] "name" is hidden: github.com/... doesn't exist`. Fix the `repo` field,
or set `checkRepo: false` to keep the project anyway (e.g. for a private repo). If GitHub can't
be reached, nothing is hidden. Set `SKIP_REPO_CHECK=1` to skip the check entirely.

### Add a project

Add one markdown file, e.g. `src/content/projects/myapp.md`:

```md
---
name: MyApp
slug: myapp            # must match the file name; used in the URL
tagline: One line about what it does.
status: wip            # live | done | wip
url: https://myapp.example.com       # optional, live site ("visit" button)
repo: neptunedev77/myapp             # optional, owner/name (GitHub button + check)
stack: [astro, typescript]
kind: personal         # personal | academic
visible: true          # false hides it everywhere
home: false            # true = one of the 2 projects on the home page
order: 7               # lower = shown earlier
icon: terminal         # pixel icon from src/lib/icons.ts, used when there is no logo
logo: /logos/myapp.svg # optional, file in public/logos/, replaces the icon
features:              # optional, up to 4 short points for the project page
  - "First thing it does"
  - "Second thing it does"
---

Longer description for the project page.
```

It shows up on `/projects`, gets its own page at `/projects/myapp`, and lands in the sitemap.
The schema lives in `src/content.config.ts`; a wrong field fails the build, so a typo never
reaches the live site.

## Where things are

| Path | What |
|---|---|
| `src/site.config.ts` | Hero lines, email, GitHub, default description |
| `src/data/me.ts` | /me content: bio, education, interests |
| `src/i18n/` | UI strings (English now; add `pt.ts` for `/pt/...`) |
| `src/styles/global.css` | Colour, type, spacing and motion tokens; page transitions |
| `src/layouts/Card.astro` | The one layout: card, header, footer, meta tags |
| `src/lib/icons.ts` | 16×16 pixel icons for projects; add one as a text grid |
| `public/js/site.js` | The site's only script |
| `scripts/build-cat.py` | Regenerates the cat sprite, favicon, touch icon and OG image from `design/mockup/gato_v4.png` (`python scripts/build-cat.py`, needs Pillow) |
| `vercel.json` | Security headers and asset caching |

## Deploy (Vercel)

1. Import `github.com/neptunedev77/bleedcode` in Vercel. The framework is auto-detected as Astro; no build settings or environment variables are needed.
2. In the project's **Domains**, add `bleedcode.space` (apex) and `www.bleedcode.space`, and point DNS as Vercel instructs.

`vercel.json` sends a strict Content-Security-Policy (`script-src 'self'`, no inline scripts except the speculation rules), HSTS, `X-Frame-Options: DENY`, `nosniff`, a referrer policy and a permissions policy, and caches the hashed files in `/_astro/` for a year. If you add an external resource (an embed, analytics, a CDN), allow its origin in the CSP first.

# Prompt for a new chat: continue work on klinares.github.io

Paste everything below the line into a new Claude Code chat opened in `D:\repos\klinares.github.io`.
This file is committed to the public repo but is not part of the site: it is not in `_quarto.yml`'s
render list, so it is never deployed. Keep anything private out of it.

---

You are helping me (Kevin Linares) with my personal website, a Quarto site in
`D:\repos\klinares.github.io`, published at https://klinares.github.io. It is a **public** repo.
Read this whole prompt before you change anything.

## 1. Where it stands

- Branch `main`. The site last changed in `4a5d078` ("Simplify the home page: shorter intro, Ask me
  banner, tighter spacing"); live and matching `main`.
- Pushing `main` triggers `.github/workflows/publish.yml` ("Publish site"), which renders and
  deploys. `_site/` is git-ignored. The run shows a harmless Node.js 20 deprecation notice.
- Render locally with `quarto render` (or `quarto render index.qmd` for one page). Preview by serving
  `_site/` on a local port (for example `python -m http.server 8791` inside `_site`); the browser
  may cache `assets/*.js`, so reload with the cache bypassed after JS changes. Fade-ins can take a
  few seconds to appear in a preview pane before you screenshot.

## 2. How the site is built

- `_quarto.yml`: renders `index.qmd`, `coursework.qmd`, `methods.qmd`, `404.qmd`; `page-layout:
  custom`; theme `[default, assets/theme.scss]`; `include-in-header: assets/head.html`,
  `include-before-body: assets/nav.html` (the site's own menu: KL, Work, Methods, Coursework, Ask me,
  GitHub), `include-after-body: assets/scripts.html` (footer only). `resources` must list every
  asset JS file (site.js, film.js, methods.js) or it is not deployed.
- `assets/theme.scss`: the whole look. Dark slate theme (`--bg #1a2130`, surfaces `#252f41` /
  `#2d384c`, text `#eef1f6` / `#bcc4d3`, accent `#f08a62`), Inter everywhere, h2/h3 at 18px,
  italics forced off, mobile menu rules.
- `assets/site.js`: current-page highlight in the menu, fade-in on scroll, the "Ask me" slide-up
  panel (iframe `https://01a28f92-b023-584a-c721-a5bf4b7b0320.share.connect.posit.cloud/?theme=dark`, loaded only when opened). Any
  element with `data-ask` opens it.
- `assets/film.js`: the hero's statistics animation (4 scenes: latent classes, regression with its
  95% confidence band, Bayesian updating, sampling distribution of sample means). Plain-language
  labels in 12px Inter, no equations or axis symbols. Needs `#film-canvas` in `.film` and the
  `.film-hud` elements (caption, reel, pause button side by side).
- `assets/methods.js` + `methods.qmd`: the Methods atlas of survey error frameworks; opens on the
  total survey error tab.
- `coursework.qmd`: 18 course reference notes grouped Design / Measure / Model / Deliver, linking to
  pre-rendered `courses/**/SURVxxx_reference.html`.
- The home page's styles and scripts (flip cards, "Show more", spacing) are inline in `index.qmd`.
- `data/projects.yml` does not drive the site (the cards are static HTML in `index.qmd`); it still
  feeds the GitHub profile README. `_templates/*.ejs` are unused.
- The Project Harness network (`assets/network.js`) was removed; it is only in git history.

## 3. The home page (`index.qmd`), top to bottom

1. **Hero** (`section.film`): `Kevin Linares, M.S., M.A.` (degrees in a smaller `span.deg`), a
   two-paragraph intro (survey methodologist at the intersection of psychology, AI and data
   science; the research question "how can AI help us measure what people think without distorting
   it?"; the total survey error framework, linked to `/methods.html` and the intro's only link,
   applied to evaluating questionnaires, imputing missing answers and labeling segments), a
   three-step path (Behavioral scientist, Survey statistician, Data scientist, each with one short
   line), and the film canvas.
2. **What I bring** (`section.band.alt`): a prominent "Ask me" banner (`button.askme[data-ask]`,
   gradient border), four animated step tiles (Design, Measure, Model, Deliver; inline SVGs), and
   a line naming total survey error as the thread through every step.
3. **Selected work** (`section#work`): 13 flip cards, 6 shown and "Show 7 more projects"
   (`[data-more]`) for the rest. Front: kind, title, the gap, tags, "See the impact". Back: title,
   Impact, How, GitHub link, "Back". A click anywhere on a card flips it; the hidden face is
   `inert`.
4. **Publications** (5, newest first, full width), then **Education** (3 columns).
5. Footer. There are no section numbers (01, 02, 03) anywhere, and no link strip under the hero.
   `.band` sections use 3.25rem padding with `scroll-margin-top` so "Work" clears the sticky menu.

## 4. My rules for the site (all of these came from me; keep them)

- Dark theme but not black; one font (Inter); headings one uniform size; **no italics**.
- Everything is about impact: the gap, how I closed it, the impact. Concise; visuals over sentences.
- Title "Survey Data Scientist". Name appears once per page (tab titles are "Page – Kevin Linares").
- **Never post anything about my work experience** (employers, roles and the like). That lives in
  my resume only.
- No years on education, no GPA, no CV download, no presentations section, no list of courses on the
  home page.
- Publications: no page numbers; the 2013 chapter has no "Reprint of the 2011 article" note.
- Personal story: none on the page now (the LA riots line was removed from the intro at my request).
  Nothing from my personal essays.
- Statistical animations stay. Equations were tried in the film and removed: do not add them back.
- The Play tab / walkable game was tried and removed, and so was the Project Harness network that
  replaced it: the flip cards are the format. Do not bring either back.
- Keep the intro short and simple; no project links in it, only the total survey error link.
- I review before anything goes live: build and check locally, show me, and **ask before pushing**.

## 5. How to work

- Test every change in a browser at desktop width (about 1280) **and** phone width (375); check the
  console for errors and for horizontal overflow.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never
  force-push. After a push, wait for the "Publish site" run (`gh run list --workflow publish.yml`)
  and confirm the live page changed.
- Keep my email and private details out of everything you send anywhere, including this file.
- Never save a file I already have under the same name when it is a deliverable for me; make a new
  name (-v2, -v3).

## 6. Open ideas I may pick up (none started)

- Hide the floating "Ask me about my work" button on the home page, now that the banner is there.
- Update the Ask me chat's knowledge (`chat/knowledge.md`) to match the new intro.
- Tighten spacing on Methods and Coursework to match the home page.
- Gemini may redraw the "What I bring" step pictures; the SVGs are inline in `index.qmd`.
- Mentor feedback on the redesign may come in.

Start by reading `index.qmd` and `assets/theme.scss`, then ask me what I want to change.

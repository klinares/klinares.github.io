# klinares.github.io

Source for [klinares.github.io](https://klinares.github.io), built with Quarto 1.5.

```
_quarto.yml                  site config: navbar, footer, theme, what gets rendered/copied
index.qmd                    portfolio (about, skills, projects by group)
coursework.qmd               graduate coursework, one listing per semester
404.qmd                      not-found page
methods.qmd                  interactive TSE atlas: its content and script, styled by the site theme
courses/                     per-course reference summaries + syllabi, copied as-is
data/projects.yml            every project card AND the profile README badges
data/courses.yml             every course card
_templates/*.ejs             card markup for the two listings
assets/theme.scss            the design system (dark/light variables, motion, chat panel)
assets/film.js               the homepage hero: a five-scene particle animation on a canvas
assets/site.js               theme toggle, scroll reveals, project filters, the chat panel
chat/                        "Ask Kevin": the Shiny + shinychat app the chat panel embeds
assets/head.html             sets dark/light before first paint
assets/scripts.html          loads site.js and film.js on every page
assets/favicon.svg
R/build_profile_readme.R     writes ../klinares/README.md from data/projects.yml
.github/workflows/publish.yml  render + deploy to GitHub Pages on push to main
```

## Everyday edits

- **Add or change a project:** edit `data/projects.yml`. Give it a `badge:` to also show it on the GitHub profile.
- **Preview:** `quarto preview`
- **Update the GitHub profile README:** `Rscript R/build_profile_readme.R --dry-run`, then without `--dry-run`; commit and push in `../klinares`.
- **Publish:** push to `main`; the workflow renders and deploys.

## The chat ("Ask me")

The chat panel embeds `chat/`, a small Shiny app (shinychat + ellmer) in which an AI version of me
answers questions about my work, in my voice, using Gemma 4 through OpenRouter. It knows only what is
in `chat/knowledge.md` (built from this site's own files) and follows the rules in `chat/persona.md`.
The OpenRouter key is a secret on the host only; nothing in this repository holds it.

- **After editing** `index.qmd`, `data/projects.yml` or `data/courses.yml`, rebuild what the chat knows:
  `Rscript --no-init-file chat/build_knowledge.R`, then commit `chat/knowledge.md`.
- **Run it locally:** `shiny::runApp("chat")` with `OPENROUTER_API_KEY` set.
- **Limits** (top of `chat/app.R`): 20 questions per visit, 400 a day in all. Also set a credit limit
  on the OpenRouter key itself as the hard stop.

### Deploy on Posit Connect Cloud

1. Sign in at connect.posit.cloud with GitHub.
2. Publish → Shiny → repository `klinares/klinares.github.io`, branch `main`, primary file `chat/app.R`
   (Connect Cloud reads `chat/manifest.json` for the R packages; refresh it with
   `rsconnect::writeManifest("chat")` when packages change).
3. Under the advanced settings, add the variable `OPENROUTER_API_KEY` with your key, marked secret.
4. Publish. Copy the app's URL into `CHAT_URL` at the top of `assets/site.js`, commit and push.

## Notes

- `courses/` is about 590 MB and is copied into `_site/` on every render. GitHub Pages sites are limited to 1 GB.
- Syllabus links use absolute `github.com/.../blob/...` URLs because GitHub Pages returns 403 on directory paths.
- SURV 772 on the transcript is the UMich design seminar; its folder is `courses/design_seminar_SURV670`.
- `methods.qmd` maps the atlas's own color names onto the site variables in its `.atlas` block; its three arm colors (representation, measurement, inference) are set there for dark and light.

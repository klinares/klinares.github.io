# build_knowledge.R -- writes chat/knowledge.md, everything the chat may say about Kevin's work.
#   Sources (the website's own files, so the chat and the site never disagree):
#     index.qmd          the About text (its markdown paragraphs)
#     data/projects.yml  every project card
#     data/courses.yml   every course
#   Run from the repository root after editing any of them, then commit chat/knowledge.md:
#     Rscript --no-init-file chat/build_knowledge.R

library(yaml)

strip_html <- function(x) gsub("\\s+", " ", gsub("<[^>]+>", "", x %||% ""))
`%||%` <- function(a, b) if (is.null(a) || length(a) == 0) b else a
md_links <- function(x) gsub("\\[([^]]+)\\]\\(([^)]+)\\)", "\\1", x)

# About: the hero of index.qmd: its intro paragraphs and the three-step path.
page <- paste(readLines("index.qmd", encoding = "UTF-8", warn = FALSE), collapse = "\n")
grab <- function(re) regmatches(page, gregexpr(paste0("(?s)", re), page, perl = TRUE))[[1]]
intro <- strip_html(sub('^<p class="intro">', "", grab('<p class="intro">.*?</p>')))
steps <- grab('<li><span class="dot"></span><div>.*?</div></li>')
steps <- vapply(steps, function(s) {
  b <- strip_html(sub("(?s).*?<b>(.*?)</b>.*", "\\1", s, perl = TRUE))
  sp <- strip_html(sub("(?s).*?</b><span>(.*?)</span>.*", "\\1", s, perl = TRUE))
  em <- strip_html(sub("(?s).*?<em>(.*?)</em>.*", "\\1", s, perl = TRUE))
  paste0("- ", b, ": ", sp, ". ", em)
}, "", USE.NAMES = FALSE)
stopifnot(length(intro) >= 1, length(steps) == 3)
about <- c(intro, "", "My path:", steps)

groups <- c(featured = "Featured", measurement = "Measurement & latent variables", design = "Sample design",
            found = "Found data & language models", modeling = "Modeling, ML & visualization")
projects <- read_yaml("data/projects.yml")
proj_md <- vapply(projects, function(p) {
  paste0("### ", p$title, "\n",
         "- Area: ", groups[[p$group]], "\n",
         "- Repository: ", p$repo, "\n",
         "- Summary: ", strip_html(p$summary), "\n",
         if (!is.null(p$facts)) paste0("- Key numbers: ", p$facts, "\n") else "",
         if (!is.null(p$detail)) paste0("- Detail: ", strip_html(p$detail), "\n") else "",
         if (!is.null(p$links)) paste0("- Links: ", paste(vapply(p$links, function(l) paste0(l$text, " <", l$href, ">"), ""), collapse = "; "), "\n") else "",
         "- Tags: ", paste(vapply(p$tags %||% list(), function(t) t$label, ""), collapse = ", "), "\n")
}, "")

courses <- read_yaml("data/courses.yml")
course_md <- vapply(courses, function(c)
  paste0("- ", c$semester, " · ", c$code, " · ", c$title, ": ", strip_html(c$summary)), "")

out <- c(
  "# What I (Kevin Linares) can talk about",
  "",
  "## About me",
  "",
  about,
  "",
  "## Credentials",
  "",
  "- MS in Survey and Data Science, University of Maryland Joint Program in Survey Methodology (JPSM), with the University of Michigan Survey Research Center (18 SURV courses).",
  "- MA in Psychology, California State University, Los Angeles.",
  "- Postgraduate work in Human Development, University of Illinois Urbana-Champaign.",
  "",
  "## Where to find more",
  "",
  "- Portfolio: https://klinares.github.io",
  "- Methods atlas (interactive Total Survey Error atlas): https://klinares.github.io/methods.html",
  "- Coursework page: https://klinares.github.io/coursework.html",
  "- GitHub: https://github.com/klinares",
  "",
  "## Projects",
  "",
  proj_md,
  "## Graduate coursework (in the order taken)",
  "",
  course_md
)
writeLines(enc2utf8(out), "chat/knowledge.md", useBytes = TRUE)
cat("chat/knowledge.md:", length(projects), "projects,", length(courses), "courses,",
    format(sum(nchar(out)), big.mark = ","), "characters\n")

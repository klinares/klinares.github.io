# build_corpus.R -- snapshots the documentation of every project repository into chat/corpus.rds,
#   which the chat searches (search_my_projects) before it answers.
#   Repositories: every GitHub repo linked from data/projects.yml (public, Kevin's own).
#   Files: README and other .md / .qmd / .Rmd documents, split into passages by heading.
#   Code and other files are not snapshotted; the chat reads those live with read_repo_file.
#   Run from the repository root (optionally with GITHUB_PAT set for a higher API limit), then
#   commit chat/corpus.rds:
#     Rscript --no-init-file chat/build_corpus.R

library(yaml)
library(httr2)

MAX_FILES_PER_REPO <- 40
MAX_FILE_BYTES <- 120000
CHUNK_CHARS <- 1800
SKIP <- "(^|/)(renv|node_modules|_site|_freeze|site_libs|\\.quarto|\\.github|_extensions|[^/]*_files)(/|$)"
DOCS <- "\\.(md|qmd|rmd)$"
# Left out: notes written for AI agents, indexed source material (data/), test reports, licenses.
AGENT_NOTES <- "(^|/)(CLAUDE|AGENTS|GEMINI)\\.md$|(^|/)(manager|reflexes|reflex_materials|skills|\\.claude)/|(^|/)(HANDOVER|QUEUE|STATUS)\\.md$|_prompt\\.md$|(^|/)(data|tests)/|LICENSE"

gh_get <- function(path) {
  req <- request("https://api.github.com") |> req_url_path_append(path) |>
    req_headers(Accept = "application/vnd.github+json", `User-Agent` = "ask-kevin-corpus") |>
    req_retry(max_tries = 3)
  pat <- Sys.getenv("GITHUB_PAT")
  if (nzchar(pat)) req <- req_auth_bearer_token(req, pat)
  resp_body_json(req_perform(req))
}
raw_get <- function(repo, branch, path) {
  url <- paste0("https://raw.githubusercontent.com/", repo, "/", branch, "/",
                paste(vapply(strsplit(path, "/")[[1]], URLencode, "", reserved = TRUE), collapse = "/"))
  tryCatch(resp_body_string(req_perform(req_retry(request(url), max_tries = 3))), error = function(e) NA_character_)
}

clean <- function(x) {
  x <- sub("^---\\n.*?\\n---\\n", "", x, perl = TRUE)                 # front matter
  x <- gsub("!\\[[^]]*\\]\\([^)]*\\)", "", x, perl = TRUE)                       # images
  x <- gsub("data:[a-z/+-]+;base64,[A-Za-z0-9+/=]+", "", x)           # inline data
  x <- gsub("<[^>]{1,400}>", "", x, perl = TRUE)                                 # html tags
  x <- gsub("\n{3,}", "\n\n", x)
  trimws(x)
}

chunk <- function(text) {
  secs <- strsplit(text, "\n(?=#{1,3} )", perl = TRUE)[[1]]
  out <- character(); cur <- ""
  for (s in secs) {
    if (nchar(cur) + nchar(s) > CHUNK_CHARS && nzchar(cur)) { out <- c(out, cur); cur <- "" }
    while (nchar(s) > CHUNK_CHARS * 1.5) {                            # very long section: cut by paragraphs
      cut <- regexpr("\n\n", substr(s, CHUNK_CHARS, nchar(s)))
      at <- if (cut > 0) CHUNK_CHARS + cut else CHUNK_CHARS
      out <- c(out, substr(s, 1, at)); s <- substr(s, at + 1, nchar(s))
    }
    cur <- paste0(cur, if (nzchar(cur)) "\n" else "", s)
  }
  if (nzchar(trimws(cur))) out <- c(out, cur)
  out[nchar(trimws(out)) > 40]
}

repos <- unique(sub("^https://github.com/([^/]+/[^/#?]+).*$", "\\1",
                    vapply(read_yaml("data/projects.yml"), function(p) p$repo, "")))
rows <- list()
for (repo in repos) {
  info <- tryCatch(gh_get(paste0("repos/", repo)), error = function(e) NULL)
  if (is.null(info) || isTRUE(info$private) || isTRUE(info$fork)) { message("skip ", repo); next }
  branch <- info$default_branch
  tree <- gh_get(paste0("repos/", repo, "/git/trees/", branch, "?recursive=1"))$tree
  files <- Filter(function(f) f$type == "blob" && grepl(DOCS, tolower(f$path)) && !grepl(SKIP, f$path) && !grepl(AGENT_NOTES, f$path) &&
                    (f$size %||% 0) <= MAX_FILE_BYTES, tree)
  paths <- vapply(files, `[[`, "", "path")
  depth <- lengths(regmatches(paths, gregexpr("/", paths)))
  readme <- grepl("(^|/)readme\\.md$", tolower(paths))
  paths <- head(paths[order(!readme, depth, nchar(paths))], MAX_FILES_PER_REPO)
  for (p in paths) {
    txt <- raw_get(repo, branch, p)
    if (is.na(txt)) next
    for (ch in chunk(clean(txt)))
      rows[[length(rows) + 1]] <- data.frame(
        repo = sub("^[^/]+/", "", repo), path = p, text = ch,
        url = paste0("https://github.com/", repo, "/blob/", branch, "/", gsub(" ", "%20", p)))
  }
  message(sprintf("%-40s %3d docs", repo, length(paths)))
}
corpus <- do.call(rbind, rows)
saveRDS(corpus, "chat/corpus.rds", compress = "xz")
cat("chat/corpus.rds:", nrow(corpus), "passages from", length(unique(corpus$repo)), "repositories,",
    format(sum(nchar(corpus$text)), big.mark = ","), "characters\n")

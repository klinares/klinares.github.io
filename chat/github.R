# github.R -- what the chat can look up in Kevin's project repositories.
#   search_my_projects  BM25 keyword search over chat/corpus.rds (READMEs and docs, built by
#                       build_corpus.R)
#   list_repo_files     the file list of one repository, live from the GitHub API
#   read_repo_file      one text file, live from raw.githubusercontent.com
#   Only the repositories in the corpus (Kevin's public project repos) can be read.
#   Optional host secret GITHUB_TOKEN raises the GitHub API limit (60/hour without it, per server).

library(httr2)

load_corpus <- function(file) {
  corpus <- readRDS(file)
  stop_words <- c("the","and","for","with","that","this","from","are","was","were","into","its","not",
                  "but","have","has","you","your","our","their","what","how","why","when","which",
                  "a","an","of","to","in","on","is","it","as","by","or","be","at","i","my","me","do","does","did")
  tok <- function(x) { w <- strsplit(tolower(x), "[^a-z0-9]+")[[1]]; w[nchar(w) > 1 & !w %in% stop_words] }
  docs <- lapply(paste(corpus$repo, corpus$path, corpus$text), tok)
  len <- lengths(docs); avg <- mean(len)
  tf <- lapply(docs, table)
  df <- table(unlist(lapply(docs, unique)))
  idf <- log(1 + (length(docs) - as.numeric(df) + 0.5) / (as.numeric(df) + 0.5)); names(idf) <- names(df)
  search <- function(query, k = 6) {
    q <- unique(tok(query)); q <- q[q %in% names(idf)]
    if (!length(q)) return(integer())
    s <- vapply(seq_along(tf), function(i) {
      f <- as.numeric(tf[[i]][q]); f[is.na(f)] <- 0
      sum(idf[q] * f * 2.2 / (f + 1.2 * (0.25 + 0.75 * len[i] / avg)))
    }, 0)
    head(order(-s)[s[order(-s)] > 0], k)
  }
  list(corpus = corpus, search = search, repos = sort(unique(corpus$repo)))
}

TEXT_EXT <- "\\.(md|qmd|rmd|r|py|stan|sql|yml|yaml|json|txt|csv|tsv|toml|cfg|ini|sh|bib|tex|do|sps)$"

make_tools <- function(index, owner = "klinares", per_question = function() TRUE) {
  allowed <- index$repos
  check_repo <- function(repo) {
    hit <- allowed[tolower(allowed) == tolower(trimws(repo))]
    if (!length(hit)) stop("Unknown repository '", repo, "'. Available: ", paste(allowed, collapse = ", "), call. = FALSE)
    hit[[1]]
  }
  cache <- new.env()
  gh_api <- function(path) {
    key <- paste0("api:", path)
    hit <- cache[[key]]
    if (!is.null(hit) && difftime(Sys.time(), hit$at, units = "mins") < 60) return(hit$value)
    req <- request("https://api.github.com") |> req_url_path_append(path) |>
      req_headers(Accept = "application/vnd.github+json", `User-Agent` = "ask-kevin") |> req_timeout(20)
    tok <- Sys.getenv("GITHUB_TOKEN")
    if (nzchar(tok)) req <- req_auth_bearer_token(req, tok)
    value <- resp_body_json(req_perform(req))
    cache[[key]] <- list(at = Sys.time(), value = value)
    value
  }
  branch_of <- function(repo) gh_api(paste0("repos/", owner, "/", repo))$default_branch
  budget <- function() if (!per_question()) stop("Lookup limit for this question reached; answer with what you have.", call. = FALSE)

  list(
    ellmer::tool(
      function(query) {
        budget()
        ix <- index$search(query)
        if (!length(ix)) return("No passages matched. Try other words, or list_repo_files.")
        c <- index$corpus[ix, ]
        paste(sprintf("[%s / %s](%s)\n%s", c$repo, c$path, c$url, substr(c$text, 1, 1500)), collapse = "\n\n---\n\n")
      },
      name = "search_my_projects",
      description = paste("Search the READMEs and documentation of all my project repositories.",
                          "Use this first for any question about a project's methods, data, results or code."),
      arguments = list(query = ellmer::type_string("Keywords, e.g. 'Detroit composite measure of size PPS'."))),
    ellmer::tool(
      function(repo, path_prefix = "") {
        budget()
        repo <- check_repo(repo)
        tree <- gh_api(paste0("repos/", owner, "/", repo, "/git/trees/", branch_of(repo), "?recursive=1"))$tree
        p <- vapply(Filter(function(f) f$type == "blob", tree), `[[`, "", "path")
        p <- p[startsWith(p, path_prefix) & grepl(TEXT_EXT, tolower(p)) & !grepl("(^|/)(renv|_site|site_libs|[^/]*_files)/", p)]
        if (!length(p)) return("No readable text files there.")
        paste(c(sprintf("%s (%d text files%s):", repo, length(p), if (length(p) > 200) ", first 200" else ""), head(p, 200)), collapse = "\n")
      },
      name = "list_repo_files",
      description = paste("List the text files (code, docs, data descriptions) in one of my repositories.",
                          "Repositories:", paste(allowed, collapse = ", ")),
      arguments = list(
        repo = ellmer::type_string("Repository name, e.g. 'eight-mile-sample'."),
        path_prefix = ellmer::type_string("Optional folder to list, e.g. 'R/'.", required = FALSE))),
    ellmer::tool(
      function(repo, path) {
        budget()
        repo <- check_repo(repo)
        if (!grepl(TEXT_EXT, tolower(path))) stop("Only text files can be read.", call. = FALSE)
        br <- branch_of(repo)
        url <- paste0("https://raw.githubusercontent.com/", owner, "/", repo, "/", br, "/",
                      paste(vapply(strsplit(path, "/")[[1]], URLencode, "", reserved = TRUE), collapse = "/"))
        txt <- resp_body_string(req_perform(req_timeout(request(url), 20)))
        if (nchar(txt) > 15000) txt <- paste0(substr(txt, 1, 15000), "\n\n[... truncated ...]")
        sprintf("%s/%s  (https://github.com/%s/%s/blob/%s/%s)\n\n%s", repo, path, owner, repo, br, path, txt)
      },
      name = "read_repo_file",
      description = "Read one text file from one of my repositories (README, R script, Quarto document, config).",
      arguments = list(
        repo = ellmer::type_string("Repository name."),
        path = ellmer::type_string("File path inside the repository, as list_repo_files shows it.")))
  )
}

# survai.R -- the survey library tool: the chat's way into SurvAI Expert.
#   SurvAI Expert (github.com/klinares/DrSvyR, SurvAI_Expert/) is a library of graduate survey methodology
#   course materials with a hybrid search (keywords and embeddings, fused by rank). This file loads its
#   PUBLIC library -- the copy built without any private document -- and SurvAI's own search code, both
#   copied into chat/survai/ by chat/build_survai.R, and offers one tool: search_survey_library.
#
#   The search runs here, in the chat's own R process: no call to the SurvAI app. Each search makes one
#   embedding call for the question (text-embedding-3-large on OpenRouter, about $0.00001) with the
#   chat's own OPENROUTER_API_KEY; without a key, or if that call fails, it searches by keywords only.
#   No model is asked to rerank: the chat's own model reads what comes back.
#
#   With chat/survai/ missing (a fresh clone before build_survai.R), survai_tool() returns NULL and the
#   chat runs without the tool.

SURVAI_FILES <- c("memory.R", "retrieve.R", "embed.R")
SURVAI_K <- c(passages = 5L, formulas = 3L, code = 2L)   # what one search returns
SURVAI_PASSAGE_CHARS <- 1200L                           # text of a passage shown to the model
SURVAI_CODE_CHARS <- 900L
SURVAI_EMBED <- list(base_url = "https://openrouter.ai/api/v1", id = "openai/text-embedding-3-large",
                     dimensions = 1536L, batch = 64L, max_chars = 24000L, price = 0.13)

# SurvAI's files need dplyr, purrr, stringr and tibble attached. They are loaded into their own
#   environment instead, whose parent holds those packages' exports, so nothing is attached to the
#   chat's search path and SurvAI's names (it has its own INDEX) never meet the chat's.
# Never run: it names the packages where a deploy (rsconnect, renv) looks for them, so the server installs them.
if (FALSE) { library(dplyr); library(purrr); library(stringr); library(tibble); library(httr2) }
survai_env <- function(dir) {
  imports <- new.env(parent = globalenv())
  for (p in c("tibble", "stringr", "purrr", "dplyr"))
    for (n in getNamespaceExports(p)) assign(n, getExportedValue(p, n), envir = imports)
  env <- new.env(parent = imports)
  for (f in SURVAI_FILES) sys.source(file.path(dir, "R", f), envir = env, keep.source = FALSE)
  # What SurvAI's app.R and pipeline.R would give: the embedding model, and its pace.
  env$EMBED_PER_MINUTE <- 600
  env$profile_model <- function(profile, role) SURVAI_EMBED
  env
}

# The text the model reads: numbered passages with their document, the formulas (LaTeX) and the R code.
survai_format <- function(r) {
  p <- r$passages
  if (!NROW(p)) return("The survey library has nothing on that. Say so, and answer only in general terms if at all.")
  where <- function(title, heading, pages) paste0(title, ifelse(nzchar(heading), paste0(" > ", heading), ""),
                                                  ifelse(nzchar(pages), paste0(" (", pages, ")"), ""))
  out <- c(paste0("From the survey methodology library (SurvAI Expert; search: ", r$mode, "). ",
                  "Cite the document you use by its title."),
           sprintf("[%d] %s\n%s", seq_len(nrow(p)), where(p$title, p$heading_path, p$pages),
                   substr(p$text, 1, SURVAI_PASSAGE_CHARS)))
  f <- r$formulas
  if (NROW(f)) out <- c(out, "Formulas (LaTeX):",
                        sprintf("- %s: $%s$  (%s)", ifelse(nzchar(f$name %||% ""), f$name, "formula"), f$latex, f$title))
  k <- r$code
  if (NROW(k)) out <- c(out, "R code from the library:",
                        sprintf("%s\n```r\n%s\n```", k$task, substr(k$code, 1, SURVAI_CODE_CHARS)))
  paste(out, collapse = "\n\n")
}

# Loads the library once (at start-up, shared by every visitor) and returns function(budget) that makes
#   the tool for one session, or NULL when the library is not there. budget(): the per-question lookup limit.
survai_tool <- function(dir, key = function() Sys.getenv("OPENROUTER_API_KEY")) {
  if (!dir.exists(file.path(dir, "store")) || !all(file.exists(file.path(dir, "R", SURVAI_FILES)))) {
    message("No survey library in ", dir, ": run chat/build_survai.R. The chat runs without it.")
    return(NULL)
  }
  env <- survai_env(dir)
  con <- env$memory_store(file.path(dir, "store"))
  if (length(env$store_private_docs(con))) stop("The survey library in ", dir, " holds private documents.", call. = FALSE)
  search <- function(question) env$search_library(con, question, k = SURVAI_K, profile = "website", key = key(),
                                                  mode = "hybrid", rerank = FALSE)
  function(budget = function() NULL) ellmer::tool(
    function(question) {
      budget()
      survai_format(search(question))
    },
    name = "search_survey_library",
    description = paste("Search my survey methodology library (SurvAI Expert): graduate course materials on sampling,",
                        "weighting, variance estimation, nonresponse, questionnaire design, total survey error and",
                        "survey analysis in R. Returns passages with their source, formulas and R code.",
                        "Use it for any general survey methods question."),
    arguments = list(question = ellmer::type_string(
      "The question in plain words, e.g. 'how do I know if my complex design reached the effective sample size I need'.")))
}

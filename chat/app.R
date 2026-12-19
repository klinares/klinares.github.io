# Ask Kevin -- the chat embedded on klinares.github.io ("Ask me" panel).
#   An AI version of Kevin that answers questions about his work in his voice. It knows
#   chat/knowledge.md (built from the website's own files by chat/build_knowledge.R), follows
#   chat/persona.md, and looks into his project repositories on GitHub with three tools (github.R):
#   a search of their READMEs and docs (chat/corpus.rds, built by chat/build_corpus.R) and live
#   listing and reading of any text file. For general survey methods questions it searches the public
#   library of SurvAI Expert (survai.R, search_survey_library). Gemma 4 through OpenRouter; streaming with shinychat.
#
#   The key: the environment variable OPENROUTER_API_KEY, set as a Variable of the content on Posit
#   Connect Cloud (locally, from chat/.Renviron, git-ignored and never uploaded). It is read on the
#   server only and never sent to the browser. Nothing committed to this repository holds it.
#
#   Run locally:  shiny::runApp("chat")   with OPENROUTER_API_KEY in your environment.

library(shiny)
library(bslib)
library(shinychat)
library(ellmer)

# ---- settings ----------------------------------------------------------------
MODEL <- "google/gemma-4-31b-it"        # cheaper alternative: "google/gemma-4-26b-a4b-it"
MAX_TOKENS <- 700                        # longest answer
MAX_INPUT_CHARS <- 1200                  # longest question accepted
PER_VISIT <- 20                          # questions per visit (browser session)
PER_DAY <- 400                           # questions per day, all visitors (resets with the server)
LOOKUPS_PER_QUESTION <- 6                # repository searches / file reads per question

here <- function(f) {                    # works from the repo root and from inside chat/
  for (p in c(f, file.path("chat", f))) if (file.exists(p)) return(p)
  stop("Cannot find ", f)
}
source(here("github.R"))
INDEX <- load_corpus(here("corpus.rds"))   # READMEs and docs of every project repo (build_corpus.R)
source(here("survai.R"))
SURVEY_TOOL <- survai_tool(file.path(dirname(here("app.R")), "survai"))   # SurvAI's public library (build_survai.R), or NULL

SYSTEM <- paste0(
  paste(readLines(here("persona.md"), encoding = "UTF-8", warn = FALSE), collapse = "\n"),
  "\n\nRepositories you can look into with your tools: ", paste(INDEX$repos, collapse = ", "), ".",
  "\n\n=== KNOWLEDGE ===\n\n",
  paste(readLines(here("knowledge.md"), encoding = "UTF-8", warn = FALSE), collapse = "\n"))

SUGGESTIONS <- c(
  "What is Latent-to-Language about?",
  "How did you design the Detroit transportation sample?",
  "Why does total survey error matter for LLM data?",
  "What did you study at JPSM?")

# shinychat turns <span class="suggestion"> into a click-to-ask chip.
GREETING <- paste0(
  "Hi, I'm an **AI version of Kevin Linares**. Ask me about my projects, methods or training. ",
  "I answer from my portfolio, and I can be wrong.\n\n",
  paste0("- <span class=\"suggestion\">", SUGGESTIONS, "</span>", collapse = "\n"))

day_count <- local({                     # shared by every session in this R process
  day <- Sys.Date(); n <- 0L
  function(add = 0L) { if (Sys.Date() != day) { day <<- Sys.Date(); n <<- 0L }; n <<- n + add; n }
})

new_client <- function() chat_openai_compatible(
  base_url = "https://openrouter.ai/api/v1", name = "OpenRouter",
  system_prompt = SYSTEM, credentials = function() Sys.getenv("OPENROUTER_API_KEY"),
  model = MODEL, params = params(max_tokens = MAX_TOKENS, temperature = 0.4), echo = "none")

ui <- page_fillable(
  title = "Ask Kevin (AI)",
  padding = 0, gap = 0,
  theme = bs_theme(version = 5, bg = "#07090f", fg = "#e9edf4", primary = "#f08a62",
                   base_font = font_google("Inter"), code_font = font_google("JetBrains Mono")),
  tags$head(tags$link(rel = "stylesheet", href = "style.css"), tags$script(src = "theme.js")),
  chat_ui("chat", greeting = GREETING, placeholder = "Ask about my work…", width = "100%",
          footer = div(class = "chat-note", "AI version of Kevin · answers from his portfolio · can be wrong"))
)

server <- function(input, output, session) {
  if (!nzchar(Sys.getenv("OPENROUTER_API_KEY"))) {
    chat_append("chat", "The chat isn't configured yet (no API key on the server). Please explore the portfolio instead.")
    return()
  }
  client <- new_client()
  asked <- 0L
  lookups <- 0L
  per_question <- function() { lookups <<- lookups + 1L; lookups <= LOOKUPS_PER_QUESTION }
  survey <- if (!is.null(SURVEY_TOOL))
    list(SURVEY_TOOL(function() if (!per_question()) stop("Lookup limit for this question reached; answer with what you have.", call. = FALSE)))
  client$set_tools(c(make_tools(INDEX, per_question = per_question), survey))

  observeEvent(input$chat_user_input, {
    q <- trimws(input$chat_user_input)
    if (!nzchar(q)) return()
    if (nchar(q) > MAX_INPUT_CHARS)
      return(chat_append("chat", sprintf("That's a long one. Could you shorten it to under %d characters?", MAX_INPUT_CHARS)))
    if (asked >= PER_VISIT)
      return(chat_append("chat", "That's the limit for one visit. Thanks for the questions! The repositories on GitHub (github.com/klinares) go deeper."))
    if (day_count() >= PER_DAY)
      return(chat_append("chat", "I've answered a lot of questions today and I'm resting until tomorrow. The portfolio and GitHub have the details."))
    asked <<- asked + 1L; day_count(1L); lookups <<- 0L
    prompt <- q
    if (!is.null(SURVEY_TOOL) && is_methods_question(q)) {   # survai.R: the app searches the library itself
      found <- tryCatch(attr(SURVEY_TOOL, "search")(q), error = function(e) { message("survey search failed: ", conditionMessage(e)); NULL })
      if (!is.null(found)) prompt <- paste0(q, survai_context(found))
    }
    stream <- client$stream_async(prompt, stream = "content")  # "content" lets shinychat show each lookup
    promises::catch(chat_append("chat", stream), function(e) {
      message("chat call failed: ", conditionMessage(e))       # server log only
      chat_append("chat", "Sorry, I couldn't answer just now. Please try again in a moment.")
    })
  })
}

shinyApp(ui, server)

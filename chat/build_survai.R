# build_survai.R -- copies SurvAI Expert's PUBLIC library and its search code into chat/survai/
#   (git-ignored; deployed with the chat), for the search_survey_library tool (chat/survai.R).
#   Run after SurvAI's public store is rebuilt (in SurvAI_Expert/: Rscript build/store.R public), then redeploy.
#
#   Rscript --no-init-file chat/build_survai.R [path to SurvAI_Expert]
#
#   Only the public store (data/store/mem/public/) is copied, never mem/full/: it is built without any
#   private_ document, and this stops if one is found anyway.

args <- commandArgs(trailingOnly = TRUE)
src <- if (length(args)) args[[1]] else "D:/repos/DrSvyR/SurvAI_Expert"
dest <- if (dir.exists("chat")) "chat/survai" else "survai"
store <- file.path(src, "data", "store", "mem", "public")
code <- file.path(src, "R", c("memory.R", "retrieve.R", "embed.R"))
if (!dir.exists(store)) stop("No public store at ", store, ": in SurvAI_Expert/ run Rscript build/store.R public.", call. = FALSE)
if (!all(file.exists(code))) stop("SurvAI's search code is not at ", file.path(src, "R"), call. = FALSE)

docs <- readRDS(file.path(store, "docs.rds"))
private <- startsWith(basename(docs$markdown), "private_")
if (any(private)) stop("The public store holds ", sum(private), " private document(s); not copied.", call. = FALSE)

unlink(dest, recursive = TRUE)
dir.create(file.path(dest, "R"), recursive = TRUE)
dir.create(file.path(dest, "store"))
stopifnot(file.copy(code, file.path(dest, "R")),
          file.copy(list.files(store, full.names = TRUE), file.path(dest, "store")))
writeLines(c(paste("Copied", format(Sys.time(), "%Y-%m-%d %H:%M"), "from", normalizePath(src, winslash = "/")),
             paste(nrow(docs), "documents, none private")), file.path(dest, "SOURCE.txt"))
cat("Copied the public library (", nrow(docs), " documents, ",
    round(sum(file.size(list.files(dest, recursive = TRUE, full.names = TRUE))) / 2^20), " MB) to ", dest, "\n", sep = "")

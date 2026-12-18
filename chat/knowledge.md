# What I (Kevin Linares) can talk about

## About me

I am a survey methodologist working at the intersection of psychology, AI, and data science. My research question: how can AI help us measure what people think without distorting it?
The total survey error framework guides my approach: find where error enters, then test whether AI reduces it. I apply it to evaluating questionnaires, imputing missing answers, and labeling segments.

My path:
- Behavioral scientist: Cross-cultural psychology, psychometrics, community health research. How culture, wording and context shape an answer.
- Survey statistician: Sampling, weighting, small area estimation, total survey error. Reaching people who are hard to count, and saying how sure we are.
- Data scientist: MS in Survey and Data Science. Bayesian models, machine learning and LLMs, tested before they are trusted.

## Credentials

- MS in Survey and Data Science, University of Maryland Joint Program in Survey Methodology (JPSM), with the University of Michigan Survey Research Center (18 SURV courses).
- MA in Psychology, California State University, Los Angeles.
- Postgraduate work in Human Development, University of Illinois Urbana-Champaign.

## Where to find more

- Portfolio: https://klinares.github.io
- Methods atlas (interactive Total Survey Error atlas): https://klinares.github.io/methods.html
- Coursework page: https://klinares.github.io/coursework.html
- GitHub: https://github.com/klinares

## Projects

### Latent-to-Language: Psychometric-Informed Prompts for LLM-Based Survey Imputation
- Area: Featured
- Repository: https://github.com/klinares/Latent_to_Language
- Summary: Translates psychometric model conclusions (predictions, confidence, adjustment direction) into natural-language prompts, so a large language model refines the IRT/CFA starting point for each missing survey item instead of treating items as arbitrary tabular features.
- Key numbers: LAPOP Mexico 2023 · n = 1,430  ·  Latinobarómetro Colombia 2023 · n = 1,073  ·  5-fold CV · m = 5
- Detail: Four imputation methods (two tree-based benchmarks, two LLMs) are compared across three information tiers with per-fold CFA refitting and IRT/GRM estimation. Psychometric context reduces item-level error monotonically (Claude Sonnet weighted kappa .645 → .667 → .675 on LAPOP), and the anchor helps most under heavy masking. Because LLM and tree-based imputers carry structurally different error, the paper argues for stacking them rather than choosing one.
- Links: Manuscript (PDF) <https://github.com/klinares/Latent_to_Language/blob/main/manuscript/final_paper_linares.pdf>
- Tags: R, Psychometrics, LLM Imputation, Multiple Imputation, Quarto

### WISE: Weighted Inference Survey Estimation
- Area: Measurement & latent variables
- Repository: https://github.com/klinares/weighted_inference_survey_estimation
- Summary: Latent class and confirmatory factor analysis for complex survey data, with one stratified jackknife (JKn) replicate design generating every standard error, from the measurement model through domain estimates and the corrections applied to them.
- Key numbers: LCA + CFA arms  ·  one replicate design  ·  naive vs. design-based vs. corrected
- Detail: Replication rather than linearization, so new statistics need no new variance code. Neither arm chooses the number of segments or factors: each renders the search evidence and waits for the analyst's number in the config. Both reports print the ratio of the design-based standard error to the default one, parameter by parameter and cell by cell.
- Tags: R / survey, Latent Class Analysis, CFA / lavaan, JKn Replication, Quarto

### DrSvyR svysegment: Respondent Types With Design-Based Intervals
- Area: Measurement & latent variables
- Repository: https://github.com/klinares/DrSvyR/tree/main/svysegment
- Summary: A Shiny tool that finds a small number of respondent types in a battery of survey questions with a weighted latent class model, and compares them across groups with intervals built from the design the file records.
- Key numbers: 200 starts per candidate K  ·  analyst confirms every decision  ·  SPSS / Stata in, report + data out
- Detail: One of the four DrSvyR tools, which share one engine: a chat interviews the analyst and fills the fields, R checks every value and computes every number, and nothing that can change a result applies until the analyst presses Confirm. Protocol is enforced in code (a single-PSU stratum halts the run; the classification table is rebuilt inside every replicate), and the analyst picks the number of segments. A test run on a public LAPOP survey reproduces two saved sets of results exactly.
- Tags: R / Shiny, Latent Class Analysis, Design-Based SEs, LLM Assistant

### DrSvyR QuestionR: Expert Review and Item Writing for Questionnaires
- Area: Measurement & latent variables
- Repository: https://github.com/klinares/DrSvyR/tree/main/QuestionR
- Summary: A Shiny tool that puts a language model in the role of an expert reviewer and item writer, aimed at measurement error that comes from the questionnaire itself: wording, response options and order.
- Key numbers: evaluate or write  ·  1 to 10 items per run  ·  every prompt steered by written rules
- Detail: The analyst gives the brief (research question, population, country, mode) and confirms what the model is told before Run. A review gives a bottom line and one row per question (Fix, Consider, None found); written items show what the editor changed. Every call is steered by text files grounded in survey methodology, and every result is labelled an expert-review appraisal or a first draft. It is not a pretest.
- Tags: R / Shiny, Questionnaire Design, Measurement Error, LLM Review

### UM-IHC Summer 2025: AI in Survey & Health Measurement
- Area: Measurement & latent variables
- Repository: https://github.com/klinares/UM-IHC_summer_2025
- Summary: Applies Tourangeau's cognitive response process framework to large language models built into patient-reported outcome measures (LLM-PROMs), identifying validity threats at each stage from comprehension to response.
- Key numbers: UMD Institute for Health Computing  ·  presented at DC-AAPOR, September 2025
- Detail: Argues that classic survey-methodology theory, in particular the measurement-error component of the Total Survey Error framework, provides the conceptual tools needed to evaluate AI-enhanced measurement.
- Tags: LLM / PROMs, Cognitive Response Process, Measurement Validity

### Detroit Transportation Multi-Stage Survey Design
- Area: Sample design
- Repository: https://github.com/klinares/eight-mile-sample
- Summary: A three-stage area probability sample whose composite measure of size delivers self-weighting age-domain samples and equal interviewer workload across PSUs.
- Key numbers: 265 tracts · 612 block groups  ·  n = 1,000 across 4 age domains
- Detail: Built on 2020 Decennial Census DHC data, with Madow systematic PPS selection (sampling::UPsystematic), Kish (1965) tract linking, and a paired-strata variance estimator to handle the zero joint inclusion probabilities inherent in systematic PPS.
- Tags: R, PPS Sampling, Multi-Stage Design, Composite MOS, Quarto

### Michigan Teen Smoking & Drug Use Survey Design
- Area: Sample design
- Repository: https://github.com/klinares/michigan-teen-survey-design
- Summary: A two-stage stratified cluster design for the Michigan Department of Education that meets CV ≤ 0.05 on three outcomes within a $500K budget.
- Key numbers: 88 schools · ~4,721 students  ·  frame of 830,138  ·  9 regional strata
- Detail: Schools are selected with probability proportional to estimated size and students systematically within school. Optimal cluster size comes from pilot-study DEFFs, three candidate clustering options are evaluated, and the design adjusts for 30% school and 70% student response rates.
- Tags: R, Stratified PPeS, DEFF / roh, Optimal Allocation, Quarto

### RCAA 2026 Membership Survey Pipeline
- Area: Sample design
- Repository: https://github.com/klinares/ask-the-rotarians
- Summary: A reproducible end-to-end pipeline for a club membership survey: labelled SPSS in, a Word briefing and a self-contained interactive HTML dashboard out, with no live server runtime.
- Key numbers: haven → tidyverse → Word briefing + static dashboard
- Detail: Derives demographic groupings (age, tenure, retirement status) and assembles the full deliverable chain (cleaning, codebook, briefing, dashboard) into one Quarto project a client organization can host on any static server.
- Tags: R / tidyverse, Survey Processing, Quarto Dashboard

### DOGE Days on Reddit: Public Sentiment in a Federal Shakeup
- Area: Found data & language models
- Repository: https://github.com/klinares/DOGE_Days_R_Over
- Summary: A two-paper pipeline on public discourse about federal workforce reductions, read through the Total Error Framework: hand-coded stance, then supervised ML against zero-shot LLM classification.
- Key numbers: 557 posts · 12,553 comments · 19 subreddits  ·  400 hand-coded by 4 raters
- Detail: Hand coding found 54% opposed, 28% in favor and 18% neutral. The companion paper compares SVM and KNN with zero-shot LLaMA 3.2B and Gemma 3.12B for stance detection, asking how non-probability digital trace data can complement probability surveys.
- Tags: R, NLP / Sentiment, LLM Zero-Shot, SVM / KNN, Quarto

### Hot Topic: Topic Trends and Stance in Large Text
- Area: Found data & language models
- Repository: https://github.com/klinares/hot_topic
- Summary: Structural topic models estimate what a corpus is about and how each subject's share moved over time, with intervals; a separate stance step codes every passage for or against one claim.
- Key numbers: STM with year as a natural spline  ·  P(favor) = P(addresses) × P(favor | addresses)
- Detail: The unit is the paragraph, not the document. A language model drafts names for the topics the statistical model found and codes stance, but never decides what the topics are. Stance estimates separate salience from direction, use intervals clustered by document, and come with a hand-coded agreement check (Cohen's kappa).
- Tags: R, Topic Models (STM), Stance Detection, Quarto

### DrSvyR SurvAI Expert: An AI Survey Methodologist
- Area: Found data & language models
- Repository: https://github.com/klinares/DrSvyR/tree/main/SurvAI_Expert
- Summary: A retrieval-augmented Shiny assistant that answers survey-methodology questions only over indexed JPSM coursework and two open survey textbooks, citing its sources and auditing every formula and citation against them.
- Key numbers: 108-question check  ·  right source file in top 5: 88%  ·  right course in top 5: 93%
- Detail: Vector and keyword search in DuckDB with rank fusion; answers render LaTeX and end with an audit line that flags anything not found in the retrieved sources. The weakest spot it reports is R-code questions, where models substitute a package for the course's own code.
- Tags: R / Shiny, RAG, DuckDB

### DrSvyR chaRt: Publishable Charts From a Data File
- Area: Modeling, ML & visualization
- Repository: https://github.com/klinares/DrSvyR/tree/main/chaRt
- Summary: A Shiny tool that reads one data file, builds its data dictionary with the analyst, and draws charts that follow written visualization rules, changed in plain words and exported as a dashboard page, a codebook and the R code that redraws every chart.
- Key numbers: summary statistics with no model  ·  seven chart styles  ·  every number in a headline checked by R
- Detail: Before any chart, the analyst confirms which values mean missing (R flags codes such as -99) and what one row is. The model proposes charts and drafts headlines; R computes the data behind each chart and refuses a headline whose numbers it cannot find there. The chat may quote only numbers the analyst typed or confirmed. No row of the file is sent to the model as text, and every chart describes the file, not a population.
- Tags: R / Shiny, Data Visualization, LLM Assistant

### Civilian Harm in Gaza: Open-Source Data Analysis
- Area: Found data & language models
- Repository: https://github.com/klinares/airwars_scraping_project
- Summary: Official casualty counts in Gaza do not separate civilians, and the open-source record from Airwars (a UK-based non-profit that documents civilian harm) sat in hundreds of web pages no one could analyze. I scraped every incident page into a public SQLite database, geocoded attack sites (schools, hospitals, places of worship, refugee camps), scored each incident report's emotional tone with a language model, and clustered incidents. Adjusted for population size, children's share of casualties rises from 27% to 40%.
- Key numbers: 859 incidents  ·  11,217 civilian casualties  ·  hierarchical clustering, k = 3
- Links: Report <https://klinares.github.io/airwars_scraping_project/documentation/gaza_incidents_report.html>
- Tags: R, Web Scraping, Data Visualization, Quarto

### Predicting MMR Vaccine Dropout in Afghan Children
- Area: Modeling, ML & visualization
- Repository: https://github.com/klinares/MMR_dropout_XGBoost
- Summary: Supervised classification on the 2023 UNICEF MICS to predict measles vaccination dropout, enriching complex-survey microdata with administrative indicators.
- Key numbers: 5 algorithms · 10-fold CV  ·  best F1 = 0.722, AUC = 0.633 (neural network)
- Detail: Benchmarks logistic regression, bagging, random forest, a neural network and XGBoost in a tidymodels pipeline with an 80/20 split and F1-optimized tuning. Provincial population density and household characteristics emerge as key predictors.
- Tags: R / tidymodels, XGBoost, MICS Cluster Survey, Classification, Quarto

### Player Market Value in Elite European Football
- Area: Modeling, ML & visualization
- Repository: https://github.com/klinares/Moneyball_FC
- Summary: A cross-classified multilevel model treating players and clubs as crossed random effects, the same structure as respondents who move between clusters in a panel.
- Key numbers: 7,023 player-seasons · 2,159 players · 21 clubs · 2013–2024
- Detail: Cubic time terms centered on 2020 isolate the COVID-era correction; fit in lme4 via REML (BOBYQA) with Satterthwaite tests. Valuation peaks around age 27, with a 42% premium per SD of within-club playing time and a 17% domestic-citizenship discount.
- Tags: R / lme4, Cross-Classified MLM, Crossed Random Effects, Quarto

### Dog Breed Explorer: A Data-Visualization Dashboard
- Area: Modeling, ML & visualization
- Repository: https://github.com/klinares/Who_let_the_dogs_stat
- Summary: An interactive Quarto dashboard comparing AKC breeds with mosaic plots, small multiples and a 2-to-4-breed comparison tool, framed as a presentation to a non-technical audience.
- Key numbers: 391 AKC breeds  ·  Tufte data-ink, small multiples
- Tags: R / ggplot2, Web Scraping, Data Visualization, Quarto Dashboard

## Graduate coursework (in the order taken)

- Fall 2024 · SURV 615 · Statistical Methods and Machine Learning I: First course in a three-term sequence in applied statistical methods and machine learning for complex datasets. Covers linear model theory and regression as the basis for handling survey and observational data, with emphasis on the proper application of techniques (model assumptions, diagnostics, interpretation) rather than derivation of theoretical properties. Implemented in R using Faraway and James, Witten, Hastie, and Tibshirani as core texts.
- Fall 2024 · SURV 621 · Fundamentals of Data Collection I: First semester of a two-semester sequence on the processes that generate data, both designed (primarily survey data) and found (administrative records, smartphone sensor data, social media). Introduces the Total Survey Error framework and its extension to found data, then works through coverage error, nonresponse error, sources of measurement error in questionnaire writing, and modes of data collection from classic (mail, face-to-face, telephone, web) to emerging (text/SMS, video) and mixed-mode designs.
- Fall 2024 · SURV 632 · Cognition, Communication, and Survey Measurement: Covers major sources of survey measurement error from the perspective of the social sciences, particularly cognitive psychology. The first part of the course follows the sequence of cognitive processes a respondent carries out to produce an answer — comprehension, retrieval, judgment, response — and the errors that arise at each stage (misunderstanding questions, forgetting relevant information, imprecise estimation, question and response order effects). The second part covers special topics: classification and coding, technology-mediated responding, survey satisficing, and cross-cultural survey research.
- Fall 2024 · SURV 727 · Fundamentals of Computing and Data Display: A computational methods course for empirical social scientists working with data that extends beyond structured, ready-to-handle survey data. The first half covers web scraping and APIs for gathering data from the web and storing and managing data from diverse sources efficiently; the second half covers techniques for exploring and finding patterns in non-standard data with a focus on data visualization. Built around R, with excursions into SQL and big-data processing tools, and uses Git and GitHub for reproducible, collaborative research.
- Spring 2025 · SURV 613 · Machine Learning for Social Science: An introduction to supervised statistical learning techniques — decision trees, random forests, boosting, and related methods — and their potential applications in the social sciences. Where traditional regression focuses on causation, predictive methods focus on learning a function f(X) that predicts an outcome Y, opening different research perspectives and providing a valuable extension to empirical social scientists' toolkits as new data sources become more prominent. Covers the full ML workflow (data preparation, model building, validation, testing), the bias-variance tradeoff, and evaluation by both performance metrics and fairness measures.
- Spring 2025 · SURV 616 · Statistical Methods and Machine Learning II: Second course in the three-term applied statistics sequence, building on SURV 615 by introducing methods for categorical data and classification problems — predicting binary outcomes, classifying cases, and reasoning about how various perspectives can be applied to the same data analysis problem. Emphasis on comprehending the techniques and their assumptions rather than deriving their theoretical properties, applied through weekly homework, a paper, and a final exam.
- Spring 2025 · SURV 622 · Fundamentals of Data Collection II: Second semester of the two-semester data-collection sequence, reversing the focus from designed to found data. Covers data augmentation across sources, repurposed data with an emphasis on linkage to administrative records and extraction from online sources, text classification (turning written documents into usable data, including machine-learning techniques for automated coding of open responses), special issues in longitudinal data, and methods for evaluating the quality of survey and non-survey data.
- Spring 2025 · SURV 625 · Applied Sampling: An applied statistical methods course concerned almost exclusively with the design of data collection through probability sampling. Covers the main techniques used in sampling practice — simple random sampling, stratification, systematic selection, cluster sampling, probability proportional to size, and multistage sampling — along with sampling cost models, sampling error estimation, non-sampling errors, missing data, and nonprobability samples. Focuses on competency in computing and reasoning about sampling variances for means and proportions under each technique.
- Fall 2025 · SURV 617 · Applications of Statistical Modeling: Required for all three tracks of the JPSM and MPSDS programs, this course covers applications of more advanced statistical modeling tools for substantive and methodological investigations: multilevel and marginal modeling for clustered or longitudinal data (with applications to interviewer effects and to trend modeling in the Health and Retirement Study), structural equation modeling (with latent class models applied to measurement-error studies), and machine learning algorithms (with an application to response propensity prediction). Each technique is supplemented with methods for handling complex sample designs when fitting models.
- Fall 2025 · SURV 626 · Sampling I: An applied statistics methods course concerned with the design of data collection rather than the analysis of collected data, focused on the particular problems of sampling human populations. Covers the basic ideas, concepts, and principles of probability sampling from an applied perspective; identification and appropriate application of sampling techniques to survey design problems; sample-size calculation for a variety of designs; the impact of sample design on survey estimates; and precision estimation using different techniques.
- Fall 2025 · SURV 720 · Total Survey Error and Data Quality I: A focused treatment of the major sources of error in estimates derived from survey data, excluding random sampling error. Covers coverage error (failure to give every member of the population a chance of selection), nonresponse error (failure to collect data on all sampled cases), measurement error (failure of recorded responses to reflect respondents' true characteristics), and editing, processing, and analysis errors, along with errors specific to newer data sources. Examines the interplay of errors and costs in survey designs and the tradeoffs that arise when reducing one source can increase another.
- Fall 2025 · SURV 740 · Fundamentals of Inference: One of the three fundamental courses required by all students in the JPSM and MPSDS master's programs. Focused on the fundamentals of statistical inference in the finite population setting — the foundational theory that distinguishes survey statistics from standard inferential statistics, and the basis on which design-based methods for variance estimation and inference under complex sample designs are built.
- Fall 2025 · SURV 752 · Introduction to Data Visualization: A short, intensive course on data visualization as a methodology for social science analysis rather than simply turning data into visual objects. Covers principles of analytic design and graphical perception, the distinction between high-level goals (exploration vs. presentation) and low-level goals (specific comparisons, revealing specific patterns), and the comparative merits of familiar formats — bar, dot, and line charts — alongside less well-known formats such as slope graphs, sparklines, bullet graphs, and small multiples. Implemented in R.
- Spring 2026 · SURV 701 · Analysis of Complex Sample Survey Data: An introduction to the statistical procedures developed for the analysis of complex sample survey data. Covers selection and compensatory weights, the effects of stratification and clustering on estimation and inference, alternative variance estimation procedures (Taylor series linearization and replication-based methods including JRR and BRR), methods and software that take complex sample designs into account, and methods for handling missing data through weighting adjustment and imputation. Built around West, Heeringa, and Berglund's Applied Survey Data Analysis.
- Spring 2026 · SURV 721 · Total Survey Error and Data Quality II: A research-and-writing companion to SURV 720. Where the first term reviewed the existing research on total survey error, the second term gives students the opportunity to plan methodological research, conduct analysis on a specific form of survey error or data quality, and write a journal-article-style paper. The instructors take on the role of reviewers, with the explicit goal that final papers meet the standards of journals such as Public Opinion Quarterly, the Journal of Official Statistics, and the Journal of Survey Statistics and Methodology.
- Spring 2026 · SURV 745 · Practical Tools for Study Design and Inference: A hands-on sampling-statistics course for second-year master's and doctoral students, combining applications with a review of the theory behind different approaches to sampling and weighting. Topics include sample-size calculation using relative standard error, margin of error, and power; mathematical programming for sample-size optimization across multiple subgroups; resources for area probability sample design; sample allocation in multistage designs; base weights, nonresponse adjustments, and auxiliary-data uses; nonresponse adjustment via weighting cells, regression-tree cells, and propensity scores; calibration via poststratification, raking, and general regression estimation; and weighting for nonprobability samples. Implemented in R (PracTools, survey, tidycensus) and Excel.
- Spring 2026 · SURV 751 · Introduction to Machine Learning and Big Data: A focused introduction to how Big Data concepts and machine-learning methods are used in the context of survey research. Covers Big Data terminology and common data-generating processes; primary issues in linking Big Data with survey data; coverage and measurement error in the Big Data context; inference versus prediction; general ML concepts, signal detection, and information extraction; and key analytic techniques (classification trees, random forests, conditional forests) applied to Big Data problems. Implemented in R with example code, illustrated with survey-research examples including tailored survey designs and nonresponse adjustment evaluation.
- Spring 2026 · SURV 772 · Survey Design Seminar: A practical training element preparing students to work with real-world clients on methodological problems, with instruction in consulting skills, professional presentations, developing research proposals in response to requests for proposals, and professional conduct in survey design, data collection, analysis, and data science. Includes student and client presentation sessions in which teams present solutions to design issues raised by external sponsors, with readings drawn from literatures not covered in other classes and practical consulting problems addressed directly.

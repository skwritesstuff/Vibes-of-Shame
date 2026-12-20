# School or Work

**Your experience. Your priorities. Your next step.**

A self-study prototype built while comparing graduate programs with an industry career. Five priority sliders and a reviewed employment-history assessment rank six paths, alongside a sourced tuition and foregone-compensation calculator. The synthetic technical demo is separate.

Open [index.html](./index.html) locally (PDF import requires HTTP hosting), or use the current deployment URL in the repository's **Settings → Pages**. Site assets and internal links are relative; neither this document nor the app hardcodes the repository name or a Pages project URL.

## Origin and personal decision

My background is **enterprise SaaS sales and business development**: Business Development Director at Skyline Communications; Director of Sales at Bitcentral; Enterprise Account Executive at Vimeo; and Global Account Executive at Bitmovin. **Skyline is the most significant connection to enterprise AI**: business-development work around DataMiner, operational context, and automation. The earlier roles establish the broader enterprise-sales track record across media, broadcast, streaming, and sports. At Skyline, I built a repeatable monitoring and orchestration use case for ST 2110-enabled arenas and stadiums.

The commercial story includes winning, expanding, winning back, and retaining Now That’s TV across Vimeo and Bitcentral. Through **Pronounced GIF, my independent app studio**, I also directed AI coding agents to build and ship six iOS apps across seven languages. The next step is helping the buyers I know put AI to work. I built this while exploring graduate programs and decided not to pursue a program, instead focusing on **enterprise sales at a leading AI solutions vendor**. My leverage combines that Skyline context with closing complex enterprise deals, supported by continued technical self-study. Role history is also listed on [my professional site](https://seamus.online/).

The decision reflects learning velocity, compounding commercial experience, and proximity to frontier AI. I would revisit it if program-specific evidence shows that a credential is needed for the work I want, or if real role and cost evidence changes the trade-off. Review again in 12–18 months, or sooner if that evidence appears.

— Seamus Kelleher

That personal decision is distinct from the live evaluator result. The page starts with **equal weights**, not the builder’s Industry preset. The matrix expresses preference fit under hand-authored assumptions; it is not independent evidence for a career decision.

## Your employment history

Step 1 includes an optional **Your background** panel: name, role direction, LinkedIn reference URL, employment history, and one accomplishment to use in outreach. Paste your history or import a LinkedIn **Save to PDF** profile export or a `.txt` file. Imports are limited to 5 MB and 25 PDF pages; extracted text is editable before use. When an Experience heading is found, the importer extracts that section through the next recognized profile heading. Otherwise it presents the available text for review. Scanned/image-only PDFs require pasted text; there is no OCR or LinkedIn lookup.

Files are read in the browser, with no upload, account connection, model call, or persistent storage. The PDF parser and worker are vendored locally as [PDF.js 6.5.438](./assets/vendor/pdfjs/README.md). A LinkedIn URL is a reference only and is never fetched. Background fields reset on refresh; clearing them leaves existing drafts untouched.

**Use my background in the brief** fills the work-experience section, with confirmation before replacing prior writing. Full exports also include the current background fields. **Draft from my background** uses the visitor’s own name, chosen role direction, and selected accomplishment. It does not infer credentials or employment claims. Changing profile fields or company selection does not silently rewrite existing drafts. The builder’s sales example remains a separate, optional action. Use **Assess my experience** to connect history to the ranking, as described below.

PDF import works on the hosted site or a local HTTP server. If you open the HTML file directly, paste history or import a text file instead. To serve locally, run `python3 -m http.server 8000` in the repository and open `http://localhost:8000/`.

## How employment history affects the evaluation

**Assess my experience** scans the employment-history text locally for six areas: commercial/customer work, technical delivery, applied AI, research, quantitative foundations, and independent learning/projects. Each suggestion shows up to three exact matching passages and the matching rule. Common negative and aspirational sentences are skipped. This is a deterministic text-matching rubric, not an LLM or a semantic résumé review; it can miss context or misread a passage. Company names, identity, age, and dates are not scored.

A match proposes **70 (relevant experience)**. Visitors review every suggestion, correct the rating, and can add supporting notes. The available ratings are unknown, a confirmed gap (0), limited exposure (40), relevant experience (70), and sustained ownership with outcomes (100). **Apply reviewed assessment** connects these ratings to the live ranking. Unmatched areas remain unknown; unknown uses a neutral 50 and is excluded from reported known coverage. Missing text is not treated as proof of a skill gap.

Each experience-alignment row below totals 100. These are explicit assumptions, not measured job requirements. The vendor row represents commercial/customer-facing work, not every role at an AI company.

| Path | Commercial | Technical delivery | Applied AI | Research | Quantitative | Self-study |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Research PhD | 0 | 10 | 15 | 35 | 30 | 10 |
| Applied AI graduate program | 5 | 15 | 20 | 10 | 25 | 25 |
| AI solutions vendor | 45 | 20 | 15 | 0 | 5 | 15 |
| Self-directed study | 5 | 10 | 15 | 10 | 15 | 45 |
| Employer-supported learning | 20 | 25 | 15 | 5 | 10 | 25 |
| Industry research role | 0 | 20 | 20 | 35 | 20 | 5 |

```text
experience_alignment = sum(reviewed_rating[i] × experience_path_weight[i]) / 100
final_fit = (1 − influence) × priority_fit + influence × experience_alignment
```

Experience influence defaults to 30% and is adjustable from 0–50%. Without an applied assessment, influence is zero. The before/after table shows priority fit, experience alignment, known coverage, final fit, and the change for all six paths. Path-specific notes identify supporting areas and concrete evidence to verify or develop. This assesses alignment with existing experience; it does not measure ability to learn, admission odds, or hiring probability.

Editing history invalidates the assessment and restores priorities-only ranking. Editing ratings or evidence notes requires applying them again. Clearing background removes the assessment. **Use priorities only** retains the review but removes its influence. All-zero priorities still produce no ranking. Exports include applied ratings, source passages, notes, influence, path weights, coverage, and component scores. No assessment data leaves the browser.

## Program Evaluator: how scoring works

Each slider is an importance weight from 0 to 100. For each path:

```text
priority_fit = sum(priority_weight[i] × path_score[i]) / sum(priority_weight[i])
```

The following path scores are explicit, hand-authored assumptions, not measured program or employer statistics. Higher means a closer assumed match to that criterion.

| Path | Learning velocity | Enterprise/systems leverage | Applied AI depth | Frontier access | Research depth |
| --- | ---: | ---: | ---: | ---: | ---: |
| Research PhD | 65 | 55 | 90 | 90 | 100 |
| Applied AI graduate program | 70 | 50 | 85 | 65 | 60 |
| AI solutions vendor | 95 | 95 | 90 | 95 | 20 |
| Self-directed study | 95 | 60 | 75 | 65 | 50 |
| Employer-supported learning | 80 | 90 | 80 | 75 | 45 |
| Industry research role | 65 | 65 | 95 | 95 | 75 |

The following results apply before an experience assessment is applied (or with its influence set to 0%):

- **Equal weights (initial state and reset):** `50 / 50 / 50 / 50 / 50`. Research PhD leads at **80.0/100**. Equal weighting does not make the underlying matrix objective.
- **Load builder's priorities (Industry):** `80 / 90 / 75 / 85 / 15`, in table-column order. AI solutions vendor leads at approximately **90.65/100**.
- **Test PhD-leaning priorities:** `20 / 10 / 60 / 70 / 100`. Research PhD leads at approximately **90.58/100**.
- Raising Research Depth alone to 100 from the builder preset makes Research PhD lead at approximately **80.35/100**, using the same formula. There is no winner override.
- Moving any slider refreshes the hero verdict, #1 badge, ranked overview, card ordering, all six fit pills, and the decision brief’s live summary. The hero, brief, and exports use the same ranking-summary function, including any applied experience assessment. Written decisions and manually selected paths stay separate. The collapsible matrix shows current raw/normalized weights, a worked example, and the result under all three presets.
- A zero weight excludes a criterion. All-zero weights produce **no ranking**, avoiding division by zero. Exact ties are labeled and shown in matrix order. Rankings use full precision; pills show one decimal. Path filters do not change the scoring pool.

The matrix reflects a choice of model: research depth is strongest for the PhD path, delivery and enterprise leverage for vendor work, structured applied practice for applied study, autonomy and speed for self-study, work-study continuity for employer-supported learning, and technical work within an employer agenda for industry research. Inspect and question those assumptions.

## Employer exploration

The public narrative describes enterprise sales, strategic-account, and media-partnership work at leading AI solutions vendors. An optional dropdown offers **20 company examples**, alphabetically, with nothing preselected. Selecting one reveals its careers link and carries the choice into the outreach tool. These are exploration options, not a declared personal target list or an employer ranking.

The outreach dropdown uses the same 20 options and also accepts a custom company or program. Changing the selection does not overwrite an existing draft; the builder-example button loads a new draft when requested. Clearing the selection makes the next generated draft use generic wording.

The next-step checklist calls for analyzing 20 postings, speaking with 3 practitioners, and running the cost scenarios with actual inputs before drawing a role-specific conclusion.

## Real Tuition & Foregone-Comp Math

Tab 2 compares three named programs with an **Industry Annual Comp** slider from **$80,000 to $350,000** (default $180,000 is a scenario, not a claimed salary). Cost inputs do not secretly modify the five-axis fit scores.

| Program | Published inputs and scenario | Calculation |
| --- | --- | --- |
| MIT EECS PhD | Full tuition covered under a funded assistantship; five years of uninterrupted funding assumed. Stipend envelope $51,226–$56,340/year. | `5 × (annual comp − annual stipend)`; at $180k comp, **$618,300–$643,870**. |
| Stanford MS CS, full-time | 2025–26: $22,562/quarter at 11–18 units or $14,660 at 8–10. 2026–27: $23,239 or $15,100 respectively. Select 3–6 billed quarters; assume two years away from work. | `quarters × quarterly tuition + 2 × annual comp`; default six quarters at $22,562 and $180k comp gives **$495,372**, before non-tuition fees. |
| Stanford MS CS, part-time HCP | Stanford Online's current estimate is approximately $75,000 including fees; $1,622/unit and 45 units. Assumes continued employment at unchanged pay. | Approximately **$75,000**, with $0 assumed foregone comp. |
| Georgia Tech OMSCS | Fall 2026: $227/credit Georgia resident, $236 U.S. nonresident, $248 out of country; 30 credits. Fees: $212/term below 4 credits, $531 at 4+ credits. | `30 × credit rate + terms × fee`; default 6 credits/term, five terms at the resident rate gives **$9,465**, with $0 assumed foregone comp. |

The Stanford degree requires 45 units. Six quarters at 11–18 units is an adjustable scenario, not the required enrollment schedule or an official degree-price quote. OMSCS pacing and residency change the total. No model assumes an employer will reimburse tuition.

Sources, checked December 20, 2026:

- MIT: [EECS funding conditions](https://www.eecs.mit.edu/academics/graduate-programs/funding/), [AY2025–26 doctoral RA baseline of $51,226](https://gue.mit.edu/news/faq-ay2026-stipend-levels-additional-support-for-graduate-students/), and [EECS TA listing of $4,695/month](https://www.eecs.mit.edu/academics/graduate-programs/funding/ta-appointments/). The latter annualizes to $56,340; its AY2026–27 page flags rates as not finalized. The [November 2026 central base rates](https://oge.mit.edu/graduate-admissions/costs-funding/stipend-rates/) differ: doctoral RA $53,018.91 and doctoral TA $54,264.02. The displayed envelope is a sourced scenario, not a guaranteed package.
- Stanford: [2025–26 engineering tuition](https://studentservices.stanford.edu/tuition-rates/2025-2026-graduate-and-professional-tuition-rates), [2026–27 engineering tuition](https://studentservices.stanford.edu/tuition-rates/2026-2027-graduate-and-professional-tuition-rates), [HCP tuition and fees](https://online.stanford.edu/masters-degrees/tuition-fees), and [CS HCP / degree details](https://www.cs.stanford.edu/masters-honors-cooperative-program).
- Georgia Tech: [Fall 2026 tuition and mandatory fees](https://bursar.gatech.edu/Fall_2026) and [30-credit degree requirement](https://omscs.gatech.edu/degree-requirements). Published residency waivers may apply to students who matriculated before Fall 2025.

All scenarios hold compensation, tuition, and stipends constant. They exclude living costs, taxes, financing, raises, benefits, study-time cost, reimbursement, other aid, and post-degree earnings. The totals span different durations; they are gross, undiscounted opportunity-cost scenarios, not lifetime-return forecasts.

## Technical Demo (Separate)

The token-pruning simulator is an **Illustrative Conceptual Model (Synthetic Trade-offs)**. Its latency, PSNR, memory, throughput, and charts use invented browser formulas. No model inference, dataset evaluation, hardware measurement, or API call runs in the technical demo. These controls have no effect on career scores or program costs.

The builder's industry rationale and Enterprise AI Solutions Value Proposition remain in the evaluator. The separate demo contains only its technical context and self-study concept notes.

## Local drafts and operation

Open [index.html](./index.html) in a modern browser; no build step is required. GitHub Pages serves `main` at `/`. Tailwind CSS, Chart.js, Lucide, and Google Fonts load from external services. University source links are external; site-local paths stay relative.

Reusable decision and outreach templates retain neutral `[Your Name]` placeholders. **Load builder’s sales example** creates a separate outreach draft for Seamus using the stated enterprise sales and business-development background, with Skyline’s AI relevance explicit and an optional company selection or custom program name. It includes no invented contact details, customer-success history, technical-account-management history, or solutions-architect credentials. No company is selected by default. Edits and builder examples are retained when switching conversation types.

Background fields and notes stay in the current page session and reset on refresh or closure. Downloads include the current background, edits, live ranking summary, matrix assumptions, and cost inputs with sources. The About modal is a local scratchpad. No outreach, application, or note is submitted or emailed.

The six-step navigation wraps on small screens, and toast messages dismiss after 2.2 seconds.

## Verification

Run the local assessment checks with `node --test tests/experience.test.cjs`. The browser flow also supports paste/import, evidence review, applied ranking, and export without a build step.

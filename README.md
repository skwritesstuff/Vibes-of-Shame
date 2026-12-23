# AI Path | School or Work?

## Part of AI Path Toolkit

Three free, browser-only tools for career decisions, enterprise AI cost planning and AI experimentation. [Explore all three repositories on GitHub](https://github.com/topics/ai-path-toolkit).

| Purpose | Tool | What it helps with |
| --- | --- | --- |
| **Decide** | [School or Work](https://skwritesstuff.github.io/school-or-work/) · [Source](https://github.com/skwritesstuff/school-or-work) | Compare postgraduate study and industry using priorities, experience and opportunity-cost math. |
| **Forecast** | [Enterprise AI Consumption Forecaster](https://skwritesstuff.github.io/enterprise-ai-consumption-forecaster/) · [Source](https://github.com/skwritesstuff/enterprise-ai-consumption-forecaster) | Model annual commit drawdown, usage-spike overage and mid-term restructures for enterprise AI deals. |
| **Explore** | [Token Pruning Sandbox](https://skwritesstuff.github.io/token-pruning-sandbox/) · [Source](https://github.com/skwritesstuff/token-pruning-sandbox) | Explore synthetic AI performance trade-offs; no live benchmarks or model inference. |

Each app links to both siblings. School or Work and Token Pruning Sandbox share a toolkit bar that highlights the current app and opens siblings in new tabs to keep current drafts open; the forecaster links to both from its footer; no profile text, notes or settings are transferred between tools. Each repository retains its own release and application logic. The common GitHub topic is [`ai-path-toolkit`](https://github.com/topics/ai-path-toolkit).

**Interactive Grad School vs. Industry Decision Tool**

A self-study prototype built while comparing postgraduate programs with an industry career. Five priority sliders and a reviewed employment-history assessment rank six paths, alongside a sourced tuition and foregone-compensation calculator. Related standalone tools are linked in the footer.

Open [index.html](./index.html) locally (PDF import requires HTTP hosting), or use the current deployment URL in the repository's **Settings → Pages**. Runtime assets and internal links stay relative. OpenGraph and Twitter metadata use the canonical absolute Pages URL required by social crawlers; update those metadata URLs if the repository is renamed.

## Origin

Built while weighing postgraduate study against industry; it helped me decide to continue my career and forego additional studies based on factors related to past employment, age, earning potential, publicly available estimated costs of degrees (multiple PhD or Masters programs included) and calculated return on investment scenarios. Every outcome is uniquely personalized around multiple factors I weighed in the process and hope you do too— and that you find this useful in deciding between two promising paths, both offering positive, life-changing potential! Good luck. — Seamus Kelleher

The public tool supports each visitor’s own decision. It starts with equal priorities and no personal background or employer selected. Its scoring rubrics are inspectable assumptions, not independent evidence of hiring or admission prospects.

## Your employment history

Step 1 includes an optional **Your background** panel, collapsed by default so the priority sliders and ranking stay prominent. Expand the summary to access: name, role direction, LinkedIn reference URL, employment history, and one accomplishment to use in outreach. Paste your history or import a LinkedIn **Save to PDF** profile export or a `.txt` file. Imports are limited to 5 MB and 25 PDF pages; extracted text is editable before use. When an Experience heading is found, the importer extracts that section through the next recognized profile heading. Otherwise it presents the available text for review. Scanned/image-only PDFs require pasted text; there is no OCR or LinkedIn lookup.

Files are read in the browser, with no upload, account connection, model call, or persistent storage. The PDF parser and worker are vendored locally as [PDF.js 6.5.438](./assets/vendor/pdfjs/README.md). A LinkedIn URL is a reference only and is never fetched. Background fields reset on refresh; clearing them leaves existing drafts untouched.

**Use my background in the brief** fills the work-experience section, with confirmation before replacing prior writing. Full exports also include the current background fields. **Draft from my background** uses the visitor’s own name, chosen role direction, and selected accomplishment. It does not infer credentials or employment claims. Changing profile fields or company selection does not silently rewrite existing drafts. A generic enterprise-sales example remains a separate, optional action with neutral placeholders. Use **Assess my experience** to connect history to the ranking, as described below.

PDF import works on the hosted site or a local HTTP server. If you open the HTML file directly, paste history or import a text file instead. To serve locally, run `python3 -m http.server 8000` in the repository and open `http://localhost:8000/`.

## How employment history affects the evaluation

**Assess my experience** scans the employment-history text locally for six areas: commercial/customer work, technical delivery, applied AI, research, quantitative foundations, and independent learning/projects. Each suggestion shows up to three exact matching passages and the matching rule. Common negative and aspirational sentences are skipped. This is a deterministic text-matching rubric, not an LLM or a semantic résumé review; it can miss context or misread a passage. Company names, identity, age, and dates are not scored.

A match proposes **70 (relevant experience)**. Visitors review every suggestion, correct the rating, and can add supporting notes. The available ratings are unknown, a confirmed gap (0), limited exposure (40), relevant experience (70), and sustained ownership with outcomes (100). **Apply reviewed assessment** connects these ratings to the live ranking. Unmatched areas remain unknown; unknown uses a neutral 50 and is excluded from reported known coverage. Missing text is not treated as proof of a skill gap.

Each experience-alignment row below totals 100. These are explicit assumptions, not measured job requirements. The vendor row represents commercial/customer-facing work, not every role at an AI company.

| Path | Commercial | Technical delivery | Applied AI | Research | Quantitative | Self-study |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Research-oriented master’s | 0 | 15 | 15 | 20 | 30 | 20 |
| Applied/professional master’s | 5 | 20 | 20 | 5 | 25 | 25 |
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
| Research-oriented master’s | 75 | 65 | 90 | 80 | 90 |
| Applied/professional master’s | 85 | 75 | 95 | 75 | 55 |
| AI solutions vendor | 95 | 95 | 90 | 95 | 20 |
| Self-directed study | 95 | 60 | 75 | 65 | 50 |
| Employer-supported learning | 80 | 90 | 80 | 75 | 45 |
| Industry research role | 65 | 65 | 95 | 95 | 75 |

The following results apply before an experience assessment is applied (or with its influence set to 0%):

- **Equal weights (initial state and reset):** `50 / 50 / 50 / 50 / 50`. Research-oriented master’s leads at **80.0/100**. Equal weighting does not make the underlying matrix objective.
- **Try industry priorities:** `80 / 90 / 75 / 85 / 15`, in table-column order. AI solutions vendor leads at approximately **90.65/100**.
- **Try postgraduate priorities:** `20 / 10 / 60 / 70 / 100`. Research-oriented master’s leads at approximately **85.19/100**.
- Raising Research Depth alone to 100 from the industry preset makes Research-oriented master’s lead at approximately **80.00/100**, using the same formula. There is no winner override.
- Moving any slider refreshes the hero verdict, #1 badge, ranked overview, card ordering, all six fit pills, and the decision brief’s live summary. The hero, brief, and exports use the same ranking-summary function, including any applied experience assessment. Written decisions and manually selected paths stay separate. The collapsible matrix shows current raw/normalized weights, a worked example, and the result under all three presets.
- A zero weight excludes a criterion. All-zero weights produce **no ranking**, avoiding division by zero. Exact ties are labeled and shown in matrix order. Rankings use full precision; pills show one decimal. Path filters do not change the scoring pool.

The matrix reflects a choice of model: research depth is strongest for the research-oriented master’s path, delivery and enterprise leverage for vendor work, structured applied practice for applied study, autonomy and speed for self-study, work-study continuity for employer-supported learning, and technical work within an employer agenda for industry research. Inspect and question those assumptions.

## Share numeric settings

**Copy shareable link (weights only)** copies a URL fragment with exactly seven numeric controls: the five priority sliders, experience influence, and the industry-compensation assumption. The fragment keys are `velocity`, `leverage`, `applied`, `frontier`, `research`, `experience`, and `comp`. Links use the current site URL, so repository renames do not require code changes. Existing query parameters and unrelated hash data are stripped from copied links.

No age or planning horizon, profile fields, PDF text, assessed ratings or evidence, outreach, or notes are serialized. Experience influence is restored, but an experience assessment must be supplied and reviewed separately; the recipient may get a different ranking. Shared values restore on page load and hash navigation. Valid numbers are clamped to each slider’s min/max and rounded to its step (priorities: 0–100/1; experience: 0–50/5; compensation: 80,000–500,000/5,000). Missing, duplicated, nonnumeric, nonfinite, and unrecognized values are ignored; oversized fragments are ignored. Sharing on a directly opened local HTML file is disabled to avoid copying a device-specific file path.

## Social previews and result summaries

The static [preview card](./assets/og-preview.png) is a 1200×630 PNG in the Evergreen brand style, with the browser-only/no-login line. OpenGraph and Twitter Card metadata reference its canonical public URL. The [asset notes](./assets/og-preview-notes.md) record the image-generation prompt.

**Copy result summary** copies three lines: the top two **priority-only** paths and scores; Stanford full-time/HCP, an MIT funded-doctoral reference, and the lower-cost OMSCS scenario at the current compensation slider; and a numeric-settings link. It uses fixed default assumptions (Stanford 2025–26, six standard quarters; HCP estimate; MIT five-year stipend range with its provisional upper rate; OMSCS Fall 2026 resident rate at six credits per term). Other cost-form selections are not encoded in the link, so the summary labels its costs as defaults and includes the gross/pre-tax, funding, and excluded-cost caveats.

The summary never reads profile fields, imported PDF text, personal notes, age, or private experience assessments. Excluding private assessment scores makes its ranking reproducible from the shared weights. The on-page reviewed-experience result can differ. All-zero priorities produce an unranked summary, and tied leaders are labeled. If clipboard access fails, a read-only copy field shows only this numeric summary.

## Employer exploration

The employer explorer helps visitors investigate roles and requirements. An optional dropdown offers **20 company examples**, alphabetically, with nothing preselected. Selecting one reveals its careers link and carries the choice into the outreach tool. These are exploration options, not a declared personal target list or an employer ranking.

The outreach dropdown uses the same 20 options and also accepts a custom company or program. Changing the selection does not overwrite an existing draft; the example button loads a new draft when requested. Clearing the selection makes the next generated draft use generic wording.

The next-step checklist calls for analyzing 20 postings, speaking with 3 practitioners, and running the cost scenarios with actual inputs before drawing a role-specific conclusion.

## Real Tuition & Foregone-Comp Math

Tab 2 leads with **Stanford MS CS** (full-time or HCP) and an **MIT EECS funded-doctoral reference**. Georgia Tech OMSCS is an expandable, lower-cost alternative, closed by default. The **Example annual comp (adjust to yours)** slider ranges from **$80,000 to $500,000** in **$5,000 steps**, with **Senior / Enterprise · $325k** selected by default. Career-stage buttons update the slider, displayed value, selected chip, and all cost scenarios immediately. Moving the slider selects a chip only when the amount exactly matches a preset; otherwise all chips clear. Numeric shared links restore the same state. Moving the slider updates Stanford full-time and MIT costs together; HCP and OMSCS retain $0 assumed foregone compensation while working. Program examples do not change the six-path fit ranking. The ranked postgraduate paths remain master’s-level; MIT provides a separate cost reference. MIT EECS does not admit external applicants to a terminal master’s.

The helper reads: **Default: Senior / Enterprise ($325k/yr benchmark) — pick a career tier or drag to your target comp**. The expandable source notes link these U.S. AI/tech sales OTE examples, checked December 21, 2026:

| Planning tier | Experience guide | Preset | Published pay example |
| --- | --- | --- | --- |
| Early Career | 0–3 yrs | $140,000 | Upper end of [AssemblyAI BDR, $100k–$140k OTE](https://job-boards.greenhouse.io/assemblyai/jobs/4765275005). |
| Mid-Career | 4–7 yrs | $220,000 | [LangChain Commercial AE, $220k OTE](https://jobs.ashbyhq.com/langchain/01b42b2d-538f-4d5f-b9f1-2de1197bc0cb). |
| Senior / Enterprise | 8–12 yrs | $325,000 | Midpoint of [LangChain Enterprise AE, $300k–$350k OTE](https://jobs.ashbyhq.com/langchain/2e05a8c8-a9d8-4627-a651-6700923b2a70). |
| Principal / Director | 12+ yrs | $450,000 | Upper end of [Anthropic Strategic AE, Tech, $380k–$450k OTE](https://job-boards.greenhouse.io/anthropic/jobs/5138549008). |

These labels and experience bands are adjustable planning guides, not employer requirements, market averages, or a forecast of pay progression. Published roles use different titles, requirements, locations, and pay mixes. No tier is inferred from a visitor’s age or profile. OTE includes base salary and target variable compensation, excludes equity, and is not guaranteed. The calculator assumes unchanged annual earnings over each scenario.

| Program | Published inputs and scenario | Calculation |
| --- | --- | --- |
| Stanford MS CS, full-time | 2025–26: $22,562/quarter at 11–18 units or $14,660 at 8–10. 2026–27: $23,239 or $15,100 respectively. Select 3–6 billed quarters; assume two years away from work. | At $325k example comp, a 5–6-quarter standard-rate reference spans **$112,810–$139,434 tuition + $650,000 foregone comp = $762,810–$789,434**. The selected default of six 2025–26 quarters gives **$785,372**. Before optional CA/RA offsets and non-tuition fees. |
| Stanford MS CS, part-time HCP | $1,622/unit × 45 units = $72,990 tuition; Stanford Online estimates approximately $75,000 including fees. Assumes continued employment at unchanged pay. | Approximately **$75,000**, with $0 assumed foregone comp. |
| MIT EECS PhD — funded doctoral reference | 2026–27 tuition: $33,360 per fall/spring term, assumed fully covered. Stipend scenarios: $51,226/year (AY26 doctoral RA) to $56,340/year ($4,695/month annualized from the EECS TA page, which marks the newer rates as not yet established). | `5 × (annual comp − annual stipend)`. At $325k example comp: **$1,625,000** foregone gross pay less stipend = **$1,343,300–$1,368,870**, midpoint **$1,356,085**. Assumes continuous 12-month funding for five years; the upper stipend scenario is provisional. |
| Georgia Tech OMSCS — lower-cost alternative | Fall 2026: $227/credit Georgia resident, $236 U.S. nonresident, $248 international; 30 credits. Fees: $212/term below 4 credits, $531 at 4+ credits. | `30 × credit rate + terms × fee`: **$8,930–$9,465** resident; **$9,200–$9,735** U.S. nonresident; **$9,560–$10,095** international. Ranges compare ten 3-credit terms with five 6-credit terms; $0 assumed foregone comp. |

The Stanford degree requires 45 units. Five or six quarters at 11–18 units is a scenario, not the required enrollment schedule or an official degree-price quote. The reference range combines the lowest selected year/quarter count with the highest, holding each rate constant. **Stanford full-time totals are before any optional CA/RA funding offset; MS funding is not guaranteed.** MIT funding must be checked against actual appointment and renewal terms; annualizing the monthly TA rate does not guarantee summer support. No model assumes employer tuition reimbursement.

Sources, checked December 20, 2026:

- Stanford: [2025–26 engineering tuition](https://studentservices.stanford.edu/my-finances/tuition-fees/tuition-rates/past-tuition-rates/2025-2026-rates/2025-2026-graduate-and), [2026–27 engineering tuition](https://studentservices.stanford.edu/tuition-rates/2026-2027-graduate-and-professional-tuition-rates), [HCP tuition and fees](https://online.stanford.edu/masters-degrees/tuition-fees), [CS HCP / degree details](https://www.cs.stanford.edu/masters-honors-cooperative-program), and [MS funding guidance](https://www.cs.stanford.edu/admissions/masters-admissions-frequently-asked-questions).
- MIT: [graduate tuition](https://registrar.mit.edu/registration-academics/tuition-fees/graduate), [AY26 RA rate (CBA, p. 62)](https://hr.mit.edu/sites/default/files/mitgsu_cba_final.pdf#page=62), [EECS TA rates](https://www.eecs.mit.edu/academics/graduate-programs/funding/ta-appointments/), [funding terms](https://www.eecs.mit.edu/academics/graduate-programs/funding/), and [doctoral admission scope](https://www.eecs.mit.edu/academics/graduate-programs/admission-process/).
- Georgia Tech: [Fall 2026 tuition and mandatory fees (PDF)](https://bursar.gatech.edu/student/tuition/fa26/fa26_totals.pdf) and [30-credit degree requirement](https://omscs.gatech.edu/degree-requirements). Published residency waivers may apply to students who matriculated before Fall 2025.

**All opportunity-cost totals are gross, undiscounted pre-tax scenarios, excluding taxes, raises, living costs, and post-degree compensation lift.** Compensation, tuition, and modeled stipends stay constant. Financing, benefits, study-time cost, reimbursement, and unmodeled aid are also excluded. MIT’s displayed range subtracts stipend from foregone compensation; it is not the unadjusted five-year salary total. The totals span different durations and are not lifetime-return forecasts.

## Age and time horizon (optional)

Tab 2 includes **Optional: Factor in age and your planning horizon**. Enter current age and an age to plan through; both start blank, and no retirement age is assumed. Age affects only completion-age and cost-recovery arithmetic. It never changes preference fit, experience alignment, admission prospects, or employability.

The optional horizon comparison covers the master’s options. For the selected Stanford scenario, study duration is the existing two-year full-time assumption or an editable HCP scenario of 3, 4, or 5 years. Stanford describes [typical HCP completion in 3–5 years](https://www.cs.stanford.edu/masters-honors-cooperative-program). OMSCS duration is billed terms from the selected pace divided by 2 or 3 study terms per year. These timing scenarios assume study starts now; verify course availability and your actual schedule.

```text
horizon = chosen endpoint age − current age
completion age = current age + study years
years after study = max(0, horizon − study years)
required annual earnings uplift = modeled study investment / years after study
```

The uplift is the additional gross earnings over continued work at unchanged compensation needed to recover tuition/fees and foregone compensation within the selected horizon. It is a break-even target, not a forecast of a credential premium. With no post-study years in the horizon, the tool reports that no recovery period remains rather than dividing by zero. It assumes no extra earnings during study and excludes taxes, financing, raises, benefits, and discounting.

Only whole ages from 0–120 are accepted, with an endpoint later than current age; incomplete or invalid inputs suppress the results. **Clear time horizon** removes these inputs. Age and horizon remain in the page session and are included in locally downloaded briefs when valid; they are excluded from weights-only links. Background, scoring, PDF validation, and numeric-link validation remain independent.

## Related standalone tools

The footer opens two separate tools in new tabs:

- [Standalone Token Pruning Sandbox](https://skwritesstuff.github.io/token-pruning-sandbox/) explores synthetic video-AI latency, memory and quality trade-offs. It is not a live benchmark and has no effect on evaluator scores or costs.
- [Enterprise AI Consumption Forecaster](https://skwritesstuff.github.io/enterprise-ai-consumption-forecaster/) models annual commit drawdown, usage spikes and mid-term restructures for enterprise AI deals. It has no effect on evaluator scores or costs.

The embedded technical view, mode toggles and technical-demo print action have been removed. **About & notes** in the header still opens the private session scratchpad. Industry exploration and the Enterprise AI Solutions Value Proposition remain in this evaluator.

## Local drafts and operation

Use the hosted app in a modern browser; visitors need no installation or login. Its title is **AI Path | School or Work?**. Runtime JavaScript, compiled CSS, fonts, images, and the PDF.js worker are served locally with the site. University source links remain external; application asset paths stay relative, including when hosted under a renamed project path.

Tailwind 3.4.17 runs only during development and CI. Chart.js 4.4.1, Lucide 0.469.0, PDF.js 6.5.438, and the two fonts are vendored with their licenses. Versions and package integrity are locked; the check script verifies vendor files against the installed packages. See [dependency provenance and update instructions](./assets/vendor/README.md).

Reusable decision and outreach templates use neutral `[Your Name]` placeholders. **Load enterprise sales example** supplies generic prompts for the visitor’s own background, contribution, and outcome. **Draft from my background** uses only information the visitor enters. An optional company selection or custom program name can personalize either draft. No company is selected by default; edits persist when switching conversation types.

Background fields and notes stay in the current page session and reset on refresh or closure. Downloads include the current background, edits, live ranking summary, matrix assumptions, and cost inputs with sources. The About modal is a local scratchpad. No outreach, application, or note is submitted or emailed.

The six-step navigation wraps on small screens, and toast messages dismiss after 2.2 seconds.

## Verification

For development, use Node.js 24:

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm run verify
node scripts/serve.cjs
```

The final command serves the verified `dist/` site at `http://127.0.0.1:8765/`. Browser tests also run under `/renamed-project/` to catch absolute-path regressions. `npm run verify` builds the CSS and deployable files, checks syntax and asset policies, runs the unit tests, and exercises the site in Chromium. Tests use synthetic profiles and PDFs; no personal attachments are committed or used in CI.

After changing dependency versions, run `npm run vendor`, review the copied assets and licenses, and run verification. Commit the resulting `assets/site.css` as well as any vendor updates. Dependabot opens update PRs for npm packages and pinned GitHub Actions; it does not merge updates automatically.

## Security and deployment

- The early CSP meta tag allows only same-origin scripts, CSS, fonts, images, and workers. It blocks inline scripts/event handlers, inline style attributes, external connections, frames, objects, base-URL changes, and form submissions. No `unsafe-inline` or `unsafe-eval` exception is present. Application DOM updates use text/value APIs, with zero `innerHTML` usage.
- No third-party CDN code executes in a visitor's session. PDF.js still has evaluation and XFA disabled, with the existing 5 MB, 25-page, 20,000-character, file-type, and malformed/password-protected PDF handling preserved.
- The CSP is a **meta policy**, because GitHub Pages does not provide custom response-header configuration. It does not provide header-only protections such as `frame-ancestors`; this is not a claim of complete isolation or protection against every browser vulnerability. Public frontend code remains accessible to visitors.
- Pages uses **GitHub Actions**, replacing direct branch publishing so tests can gate deployment. [The workflow](./.github/workflows/pages.yml) runs on `main` pushes and pull requests. The deploy job depends on successful syntax/policy checks, unit and browser tests, a dependency audit, and a reproducible CSS build. Failed verification leaves the last deployed site in place. Only `index.html` and `assets/` are packaged.
- Direct pushes to `main` remain permitted. Active repository rules block force pushes and deletion, with no bypass actors. HTTPS, secret scanning, and secret push protection are enabled; Issues, Wikis, Projects, and Discussions are disabled. Workflow jobs have read-only permissions except the separate deployment job's Pages/OIDC permissions. GitHub Actions are pinned to full commit IDs.

The browser checks cover local asset requests, CSP enforcement, PDF validation, priority rankings, cost math, age horizon, privacy-safe sharing, local exports, DOM references, and mobile navigation. These checks reduce regressions; they cannot prevent an authorized account from deliberately changing the workflow or code.

## Search indexing setup

The page has a self-referencing canonical URL, plus root-level [`robots.txt`](robots.txt) and [`sitemap.xml`](sitemap.xml) files. Keep these absolute URLs in sync if the repository or hosting address changes.

For Google Search Console, add the URL-prefix property `https://skwritesstuff.github.io/school-or-work/` and submit `https://skwritesstuff.github.io/school-or-work/sitemap.xml`. Ownership verification and sitemap submission are separate from deployment; no Google verification token is bundled. A verified parent property can auto-verify child properties. Otherwise use the HTML tag or file method shown in your Google account, publish the supplied token, and select **Verify**. See [Google’s verification instructions](https://support.google.com/webmasters/answer/9008080).

GitHub project sites live below a path. Google reads robots rules only at `https://skwritesstuff.github.io/robots.txt`, not at this project's `/robots.txt`. The requested project file is supplied for portability, but direct sitemap submission is the reliable setup step for this deployment. See [Google’s robots.txt scope rules](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec). Search indexing is not guaranteed by these files.

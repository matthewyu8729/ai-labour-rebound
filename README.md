# Human Labour Rebound Lab

[Open the research site](https://matthewyu8729.github.io/ai-labour-rebound/) · [Compare occupations](https://matthewyu8729.github.io/ai-labour-rebound/comparison/) · [Play AI Tycoon](https://matthewyu8729.github.io/ai-labour-rebound/game/)

**When AI reduces the human time required for a service, how much of that saving returns as demand for paid human work?** The Lab explores a labour-market version of Jevons’ paradox. A faster process can lower prices, make previously unaffordable projects viable, or allow an organization to work through its backlog. These responses can offset some or all of the original time saving.

Suppose a service takes 1,000 paid hours a year. AI reduces that to 800 hours at the same volume. If demand then raises the workload to 950 hours, 150 of the 200 saved hours return. Rebound is **75%** and paid hours fall **5%**. If the workload rises above 1,000 hours, rebound exceeds 100%.

## Explore the site

| Section | What you can do |
| --- | --- |
| [Playground](https://matthewyu8729.github.io/ai-labour-rebound/#workspace) | Edit tasks, buyer behaviour, prices, funded work and new services. Inspect the waterfall, six chart views, and the equations with your numbers. Save, export, import or share a scenario. |
| [Learn the Paradox](https://matthewyu8729.github.io/ai-labour-rebound/learn/) | Work through 11 chapters, historical illustrations, interactive experiments and a quiz. |
| [Follow the model](https://matthewyu8729.github.io/ai-labour-rebound/model-flow/) | Trace a scenario from individual assumptions through intermediate calculations to total hours. Inactive alternatives appear as dashed paths. |
| [Comparison](https://matthewyu8729.github.io/ai-labour-rebound/comparison/) | Explore low, central and high cases, inspect the inputs behind each marker and try common time-saving and price-cut controls. |
| [AI Tycoon](https://matthewyu8729.github.io/ai-labour-rebound/game/) | Manage a fictional law firm for up to ten years. Inspect annual reports and open the core pricing scenario in the Playground. [Game methods and assumptions](AI-TYCOON.md) |
| [Original calculator](https://matthewyu8729.github.io/ai-labour-rebound/legacy.html) | Reproduce the original single-market model with 11 inputs. |

The five studies cover [U.S. lawyers](https://matthewyu8729.github.io/ai-labour-rebound/occupations/lawyers/), [software developers](https://matthewyu8729.github.io/ai-labour-rebound/occupations/software-developers/), [graphic designers](https://matthewyu8729.github.io/ai-labour-rebound/occupations/graphic-designers/), [customer service representatives](https://matthewyu8729.github.io/ai-labour-rebound/occupations/customer-service-representatives/) and [written translation](https://matthewyu8729.github.io/ai-labour-rebound/occupations/written-translation/). Each study includes calibration notes, sources, editable assumptions and break-even calculations.

## Mathematical methodology

The outcome is paid human hours for a defined type of labour over one annual period. Keep the service definition, quality, currency, geography and time period consistent within each comparison. Split the work into non-overlapping segments. The model uses fractions internally for the scenario worksheets. The interface displays many of them as percentages.

### 1. Estimate time remaining at fixed output

Let $r$ be the share of baseline time still required per unit. If $z$ is fully automated, $a$ is the assisted share of the remaining work and $g$ is the proportional throughput gain on assisted work, then

$$
r = (1-z)\left(1-a+\frac{a}{1+g}\right).
$$

Alternatively, the task worksheet uses $r=1-\sum_j b_j u_j s_j$. Task weights $b_j$ sum to one, $u_j$ measures AI reach within the task, and $s_j$ is time saved on the affected work. A task throughput gain converts to $s_j=g_j/(1+g_j)$. Only the selected method enters the result.

### 2. Allow work to respond

**Market-priced work.** Baseline volume is $Q_0$, hours per unit are $h_0$, and $P_0$ is the unit price. The employer pays $w$ per hour and incurs incremental AI cost $k$ per unit. Pass-through $\tau$ determines how much of the net dollar saving reaches buyers.

$$
h_1=r h_0,\qquad P_1=P_0-\tau\left[w(h_0-h_1)-k\right]
$$

$$
Q_1=Q_0(P_1/P_0)^{-\varepsilon},\qquad H_{\mathrm{existing}}=h_1Q_1.
$$

A nonpositive price suspends demand-dependent results. The elasticity magnitude $\varepsilon$ can be entered directly or estimated from buyer behaviour. At reference discount $d$, existing buyers increase purchases by $i$. There are $L$ prospective entrants per existing buyer, a share $c$ converts and each entering buyer purchases $v$ times the baseline average. The worksheet gives $\varepsilon=\ln(1+i+Lcv)/[-\ln(1-d)]$. This already includes new buyers of the existing service.

**Funded work.** For baseline paid hours $H_0$, desired workload multiplier $D$ and authorized hours multiplier $F$, the result is $H_{\mathrm{existing}}=H_0\min(rD,F)$. An organization can take on more work only within its funded hours.

**Genuinely new services.** Enter annual incremental revenue $M$ once for the scenario. The selected comparable market supplies the assumed post-AI labour intensity $h_1/P_1$, so $H_{\mathrm{new}}=M h_1/P_1$. A positive $M$ requires a valid benchmark. The user must exclude purchases already counted in existing demand.

### 3. Aggregate hours before calculating rebound

Sum baseline hours, hours at fixed output and responsive existing hours across segments. Let $H_f=\sum_j r_j H_{0j}$, $S=H_0-H_f$ and $H_1=\sum_j H_{\mathrm{existing},j}+H_{\mathrm{new}}$.

$$
\text{Rebound (percent)}=100\frac{H_1-H_f}{S},\qquad
\text{Net change (percent)}=100\left(\frac{H_1}{H_0}-1\right).
$$

Negative rebound means hours fell below the fixed-output case. At 100%, total hours return to baseline. Above 100%, total hours exceed baseline. When $S=0$, rebound is undefined and net change remains informative.

### Interpreting the studies

The studies combine published evidence with explicit assumptions about adoption, prices, demand and funding. Low and high cases explore sensitivity. They carry no assigned probabilities. The 20% time-saving control sets $r=0.8$ and recalculates costs and prices. The 10% price-cut control sets market prices to $0.9P_0$ while retaining the scenario’s productivity and funded-work inputs.

The translation study covers a selected 5,000-hour portfolio, with 4,000 purchased hours and 1,000 in-house hours. Compare percentages with attention to differences in scope. A change in required hours alone cannot establish a change in headcount. The lesson uses simplified examples, and the game adds fictional commercial conditions.

## Local development

The checked-in `dist/` directory contains the editable HTML, CSS, JavaScript, data and media. The site runs in the browser without a server backend, account, API key or package installation. Use an HTTP server so JavaScript modules and the image manifest load correctly.

With Node.js 24 and Python 3 installed, run the following from a terminal.

```sh
git clone https://github.com/matthewyu8729/ai-labour-rebound.git
cd ai-labour-rebound
node scripts/test.mjs
node production-check.js --build
cp scripts/browser-tests.html _site/
python3 -m http.server 8769 --bind 127.0.0.1 --directory _site
```

Open the [local production build](http://127.0.0.1:8769/ai-labour-rebound/) or the [browser test suite](http://127.0.0.1:8769/browser-tests.html). Use a fresh local origin for the browser suite. It creates and removes a test campaign and stops if it finds an existing save. Rebuild after editing. For a faster edit and refresh cycle, serve the source directly with `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` and open [localhost](http://127.0.0.1:8080/).

### Repository map

| Path | Contents |
| --- | --- |
| `dist/model.js`, `dist/scenario-model.js` | Market equations, segment accounting, thresholds, serialization and legacy input migration |
| `dist/index.html`, `dist/*.css`, `dist/*.js` | Playground, controls, charts, navigation, occupation data and study logic |
| `dist/occupations/`, `dist/comparison/` | Detailed studies, supplementary pages and scenario comparisons |
| `dist/learn/`, `dist/images/learn/`, `dist/assets/` | Lesson, interactive exercises, image manifest, credits and shared artwork |
| `dist/model-flow/`, `dist/model-flow*.js` | Interactive dependency diagram and scenario handoff |
| `dist/game/` | AI Tycoon modules, artwork, font and license |
| `scripts/`, `*tests.js`, `*tests.mjs`, `graph-checks.js` | Research data utilities, test runner, numerical and browser checks |
| `production-check.js`, `.github/workflows/pages.yml` | Static asset checks, production build and GitHub Pages deployment |

### Evidence and reproducibility

The published data modules contain the records used by the studies. Tests check numerical fixtures, preset outcomes, chart calculations, data references, saved scenarios and seeded campaigns. They establish how the implementation behaves under the stated assumptions.

The optional extraction scripts use separate local research packages. The website build needs none of the raw workbooks, reports or input files. With those packages and Python’s `openpyxl` available, run `python3 scripts/compare-occupations.py PATH_TO_PACKAGE_PARENT` to reconcile the five studies without writing pages. The parent holds `Lawyers_Jevons`, `Software_Jevons`, `Graphic_Jevons`, `Customer_Jevons` and `Translation_Jevons`. The individual extractors take the corresponding package directory. Review generated changes before committing because some utilities also regenerate page templates.

### Deployment and storage

[GitHub Actions](https://github.com/matthewyu8729/ai-labour-rebound/actions/workflows/pages.yml) tests and builds each push to `main`. The workflow copies the verified build from `_site/ai-labour-rebound/` to the `gh-pages` publishing branch, adds a `.nojekyll` marker and a public commit identifier, requests a Pages build, then checks the live revision. Make edits on `main` because publication replaces the generated branch contents. Each directory has its own entry page and relative links, so direct visits and refreshes work under the project prefix. A manual workflow run is also available.

Saved scenarios and campaigns belong to the browser origin. Use the Playground’s JSON export and import to move scenarios between hosts. Scenario links include the worksheet values in the URL. Avoid entering confidential information in a scenario you plan to share.

See the [illustration credits](https://matthewyu8729.github.io/ai-labour-rebound/images/learn/credits.html), the Playground image attribution and the [Space Grotesk font license](dist/game/assets/space-grotesk-OFL.txt) for individual asset terms.

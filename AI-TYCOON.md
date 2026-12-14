# AI Tycoon · The Efficiency Revolution

The legal services campaign is served at [`/game/`](https://matthewyu8729.github.io/ai-labour-rebound/game/). The Playground, comparison page and occupation studies link to it in the main navigation. It links back to the Playground and Lawyers study. Game saves and the badge cabinet use the current browser’s local storage.

## Play and reproduce

Run `python3 -m http.server 8784 --bind 127.0.0.1 --directory dist` from the site checkout and open `http://127.0.0.1:8784/game/`. The static site uses browser JavaScript modules and the Lab’s existing calculations.

A run lasts up to ten years. Each year starts with a dispatch and lets the player stage a technology, staffing and training decisions, a core fee, and a practice opening. The same seed reproduces both the district market profile and event order. The seed `47941` loads the Mixed docket used in the acceptance fixtures. The opening wire describes the local market. Casual, Standard and Expert change starting cash, overhead, hiring and competitive pressure.

## Code map

| File | Role |
| --- | --- |
| `dist/game/legal.mjs` | Campaign registry, research anchors, technologies, service lines, district profiles, pricing and events |
| `dist/game/economy.mjs` | Annual forecast, shared-model adapter, case and hour accounting, firm cash and model export |
| `dist/game/state.mjs` | Seeded schedules, staged decisions, turn validation and versioned local saves |
| `dist/game/progression.mjs` | Achievement conditions, discovery, scoring and ending profiles |
| `dist/game/game.mjs`, `screens.mjs`, `reports.mjs`, `present.mjs` | Navigation, menus, planning, reports, charts and formatting |
| `dist/game/art.mjs`, `game.css`, `assets/` | Evolving isometric office, original vector artwork, motion and local media |
| `game-tests.mjs` | Model, finance, capacity, strategy and save checks |
| `dist/occupation-nav.css` and research HTML headers | Research site entry points |

## Model and evidence

The game calls the Lab’s `ScenarioModel.timeEstimate`, `ScenarioModel.elasticityEstimate`, `ReboundModel.calculate` and `ReboundModel.classify`. The U.S. Lawyers external segment supplies task weights and conditional per-task time savings, the $110.80 employer cost per hour, the $1 variable AI fee anchor, 25% illustrative central pass-through and the direct derivation of central and higher buyer elasticities (0.262 and 2.343). The source case units are an occupation-study proxy. The game uses fictional service bundles with their own hours and fees. [U.S. Lawyers calibration](https://matthewyu8729.github.io/ai-labour-rebound/occupations/lawyers/)

The Legal Services Corporation study documents unmet civil legal need. The game models distinct, finite buyer pools and a limited intake budget for new programs. Unmet need does not enter the game as a measured elasticity or a sales count. [Justice Gap executive summary](https://justicegap.lsc.gov/resource/executive-summary/)

- Tech and training change the share of work reached and the time saved on it. Additional tools reach the remaining share of each task. The tech-specific coverage, calendar progress and reliability shocks are gameplay assumptions.
- Existing purchases respond to net cost savings passed through to each buyer pool. Core transfers move cases between the player and rivals and cancel in market demand totals. Newly viable buyers sit in separate service tiers with finite demand ceilings. A same-year AI reliability shock can remove enquiries.
- The district labour comparison holds the buyer mix, business choices and exogenous conditions constant. It compares the no-AI baseline, AI at the old volume, and AI with the simulated demand response. District hours are required hours in the commercial legal market represented in the game. Firm payroll hours come from staffing, while delivered hours are limited by productive case capacity.
- Paid capacity uses 1,500 hours per full-year employee. A hire contributes 75% of a year and a departure still uses 25%. Training reduces productive capacity. Staffing, prices, salaries relative to the base anchor, incomes, credit-free cash rules, future AI progression, events, local market profiles and competitor demand are fictional.
- Whole cases served generate revenue. Annual payroll, occupancy, recurring software and service expenses, and upfront purchases are deducted to obtain profit. The year closes with opening reserves plus profit. No upfront choice can spend more cash than the firm has at the start of the year. A negative closing reserve triggers bankruptcy.
- Full rebound occurs when required district hours exactly restore the baseline within numerical tolerance. A workload pact can seek that price within the positive savings available to pass through. The discovery award requires positive initial savings, lower time per core case, and higher district hours and district demand than the no-AI baseline.
- The Playground link reconstructs the year’s core price mechanism in a normal Lab scenario. It carries the core no-AI price and quantity, AI price response, core time ratio and the offer’s elasticity. The wider district and firm capacity are accounted for in the game reports.

All outcomes are illustrative. An occupation forecast would need separate evidence on future firm and buyer responses, labour markets, in-house and public practice, and general equilibrium effects.

## Art direction and assets

Three concepts were compared before implementation. Copper District had the strongest warm office character but a busier HUD. Night Counsel kept the playfield and financial readouts easy to scan and translated well to a modular scene. The Case Club made market news approachable, though its character-led layout left less room for management controls. The final package uses Night Counsel’s framing, Copper District’s warm materials and a compact Market wire inspired by The Case Club. [Editable Figma direction board](https://www.figma.com/design/TFVPuPcCoOKBbdI8tr1RER?node-id=1-11)

The title illustration was generated for this project using OpenAI image generation and packaged as desktop and mobile WebP crops. The logo, office geometry, figures, badges and dispatch graphics are original vectors. Space Grotesk is bundled with its SIL Open Font License 1.1 notice in `dist/game/assets/space-grotesk-OFL.txt`. The title illustration follows the applicable OpenAI output terms. All gameplay assets are served from the research site. [Space Grotesk license](https://github.com/google/fonts/blob/main/ofl/spacegrotesk/OFL.txt) · [OpenAI output terms](https://openai.com/policies/terms-of-use/#content)

The design used visible progression, incremental research unlocks, a city-view feedback loop and achievement collections as genre references. The shipped art and UI were made for AI Tycoon. [Game Dev Tycoon](https://www.greenheartgames.com/app/game-dev-tycoon/) · [Universal Paperclips](https://www.decisionproblem.com/paperclips/index2.html) · [AdVenture Capitalist](https://hyperhippo.com/games/adventure-capitalist/) · [Cookie Clicker](https://orteil.dashnet.org/cookieclicker/) · [SimCity](https://www.ea.com/games/simcity/simcity)

## Checks and future campaigns

Run `node game-tests.mjs` along with the existing root-level research suites. Model checks include eight strategy fixtures, 162 extra seeded campaigns, rebound outcomes, ledger reconciliation, capacity, case transfers, model-link round trips, corrupted saves and duplicate turns. Browser playtests use contrasting styles, normal UI controls, desktop, tablet and phone widths, and save/resume through an annual close.

Add each future industry as a dedicated campaign configuration with its own task mix, service units, offer costs, demand assumptions, tech branches, event copy and visual assets. Validate its inputs against the matching existing occupation study. Where commercial purchases and internally funded work coexist, model them as distinct buyer mechanisms before adding a campaign-level hours comparison. Add strategy fixtures for the new industry before enabling it in the setup screen.

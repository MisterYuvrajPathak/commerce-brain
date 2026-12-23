![Commerce Brain](banner.svg)

# 🧠 Commerce Brain

![Vanilla JS](https://img.shields.io/badge/vanilla-JS-f7df1e?style=flat-square) ![No build](https://img.shields.io/badge/build-none-f59e0b?style=flat-square) ![License](https://img.shields.io/badge/license-MIT-ea580c?style=flat-square) ![Offline](https://img.shields.io/badge/runs-offline-fbbf24?style=flat-square)

**E-commerce & dropshipping decision system** — product research scoring, supplier trust, India COD/RTO pricing, ad ROAS simulation and order tracking in one glass UI. No build step, no backend, runs from a single folder.

Most sellers calculate profit on *orders placed*. Commerce Brain calculates profit on *money actually collected* — after RTO, COD fees, return shipping and ad cost. That one difference decides whether a store lives or dies.

## Features

| Module | What it does |
|---|---|
| 🔎 Product Research Score | Weighted 0–100 score: demand, wow factor, margin, competition, shipping ease, repeat purchase — plus the weakest link to fix first |
| 🏭 Supplier Trust | 0–100 trust grade (A–D) from rating, track record, on-time %, defect % and response time |
| 💰 Pricing & Profit (COD/RTO) | Profit per shipped & per delivered order, collected revenue, max affordable CAC, break-even ROAS, GST-aware |
| 📣 Ad ROAS Simulator | Budget + CPC + CVR → clicks, orders, delivered orders, gross vs **collected** ROAS, CAC |
| 📦 Order Tracker | localStorage order log with live revenue, cost, profit and RTO rate; JSON export |
| 🎛️ Presets | 🇮🇳 India COD Gadget · 💄 Beauty Repeat-Buy · 🌍 Global Dropship |

## Interface

Dark premium commerce UI: aurora gradient mesh over a `#05070d` base, glassmorphism cards with gradient borders and layered shadows, amber/orange accent, tabular numbers for every rupee figure, gradient range sliders, custom scrollbars, visible keyboard focus, live-region results, and `prefers-reduced-motion` support. Pure CSS — no framework, no build step.

## Quick start

```bash
git clone https://github.com/MisterYuvrajPathak/commerce-brain.git
cd commerce-brain
# open index.html in any browser — that's it
```

## How the COD/RTO maths works

Per shipped order, with RTO rate `r`:

- **Collected** = price × (1 − r) — COD cash arrives only on delivery
- **Shipping burden** = forward + return × r — you pay return freight on every RTO
- **Profit / shipped** = collected − product − shipping − COD fee − CAC
- **Max CAC** = the most you can pay per order and still break even
- **Break-even ROAS** = collected ÷ (collected − non-ad costs)

Full formulas and assumptions: [docs/methodology.md](docs/methodology.md)

## Project structure

```
index.html          UI shell + SEO meta
css/styles.css      dark premium glass theme (amber accent)
js/core.js          pure logic — scoring, trust, pricing, ROAS, order stats (Node-testable)
js/app.js           DOM wiring, presets, localStorage orders
docs/               methodology + roadmap
```

## Roadmap

See [docs/roadmap.md](docs/roadmap.md) — CSV order import, pincode RTO heatmap, creative-angle scorer.

## Disclaimer

Planning/research tool, not financial advice. Always validate with real test orders before scaling ad spend.

## License

MIT — see [LICENSE](LICENSE).

## 🚀 Try it in 30 seconds

```bash
git clone https://github.com/MisterYuvrajPathak/commerce-brain.git
cd commerce-brain
# open index.html in your browser — that's it, no build step
```

**First thing to try:** Load the India COD preset, change price/RTO/ad cost, and see profit per shipped order and break-even ROAS instantly.

## ⭐ Why star this repo?

E-commerce decisions on money actually collected — after RTO, COD fees and ad cost.

- **Free & open source (MIT)** — use it, fork it, learn from it
- **No signup, no tracking** — everything runs locally in your browser
- **Readable vanilla code** — HTML/CSS/JS you can actually study, no framework magic

If this saved you time or taught you something, a ⭐ star helps other creators/developers discover it — and tells me to keep building tools like this. Issues and pull requests are welcome.

---
Built by [Yuvraj Pathak](https://github.com/MisterYuvrajPathak) — independent developer building UI/UX, web tools and AI products.

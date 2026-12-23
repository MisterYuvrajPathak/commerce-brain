![Commerce Brain](banner.svg)

# 🧠 Commerce Brain

![Vanilla JS](https://img.shields.io/badge/vanilla-JS-f7df1e) ![No build](https://img.shields.io/badge/build-none-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)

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
css/styles.css      glassmorphism theme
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

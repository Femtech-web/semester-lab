# Semester and Semester Yield: publication package

> **In the public repository:** files marked as local are generated on your machine and git-ignored, because they hold third-party data (see `../DATA_POLICY.md`).
> - **Local:** `data/results/historical.json`, `data/results/daily.csv`, `data/results/harvest-*.csv`, and the datasets for charts 1, 2, 4a and 4b. Produce them with `npm run fetch && npm run analyze && npm run charts`; they appear under `results/` and `charts/data/` at the repository root.
> - **Linked, not copied:** the original Semester evidence (`data/original/…`) is at [Femtech-web/semester @ 18bde95](https://github.com/Femtech-web/semester/tree/18bde95/docs/results).
> - **Snippets:** they live in `snippets/` at the repository root.


This is the evidence package for the builder-stories article *"How Many Weeks of University Can a Token Pay For?"*, prepared 21 Dec 2026.

| File | Use it for |
|---|---|
| `PUBLICATION_HANDOFF.md` | The verified narrative, findings, technical decisions, Kamino caveats and superseded figures |
| `ACCURACY_CHECKLIST.md` | What each kind of result may and may not be called; read it before publishing |
| `DATA_MANIFEST.md` + `data-manifest.json` | Datasets, every number, formulas, assumptions, timestamps, sources and the Bobby Ong attribution |
| `EVIDENCE_MANIFEST.md` + `evidence-manifest.json` | Explorer links, state changes, failure cases, Pulse sandbox receipts and screenshots |
| `VISUAL_ASSETS.md` | Captions, alt text and the claim behind each chart and screenshot |
| `REPRODUCIBILITY.md` | How to rerun or verify everything without the author's credentials |
| `assets/charts/` | 8 charts: SVG (adapts to light and dark), PNG light, PNG dark (2×) |
| `assets/screens/`, `assets/original/` | New devnet and Pulse-sandbox screenshots; original Semester screens and diagrams |
| `data/` | Chart datasets, result files, and copies of the original evidence (hashed) |
| `../snippets/` | Six short code examples |

**Sources:** the JSON manifests are generated from the lab's result files by `src/09-publication.ts`. Numbers in the Markdown files come from those manifests.

**Clean:** no credentials, private keys or personal bank details. See the secrets check in `ACCURACY_CHECKLIST.md`.

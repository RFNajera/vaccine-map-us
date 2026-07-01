# 💉 Vaccine Quest — 8-Bit School Immunization Map of the USA

An interactive, retro **8-bit pixel-art map** of the United States and its
territories that shows, for every state and territory:

- ✅ Whether **vaccines are required** for school attendance, and **which vaccines**
- 📋 The **school-entry immunization requirements** (K–12)
- 🚪 What **exemptions** are allowed (medical, religious, philosophical/personal-belief) and how they work
- 🔗 A direct link to each jurisdiction's **health department**

Built entirely with **vanilla HTML, CSS, and JavaScript** — no frameworks, no build step.

![Vaccine Quest map](docs/preview.png)

## 🎮 How to use

- **Hover** over any tile to see the jurisdiction's name and a link to its health department.
- **Click** a tile to open a pop-up window with its full school vaccine requirements, required vaccine list, and exemption rules.
- The map is a **tile-grid cartogram** — every state and territory is an equal-sized pixel tile, so small states and the five U.S. territories are all clearly visible and clickable.
- Fully **keyboard accessible**: `Tab` to move between tiles, `Enter` to open, `Esc` to close.

## 🎨 Color legend (exemptions allowed)

| Color | Meaning |
|-------|---------|
| 🟥 Red | **Medical only** — strictest; no non-medical exemptions |
| 🟨 Yellow | **Medical + Religious** |
| 🟩 Green | **Medical + Religious + Philosophical / personal belief** |

## 🗂️ Project structure

```
vaccine-map-us/
├── index.html            # Page structure
├── style.css             # 8-bit pixel-art styling (CRT scanlines, pixel fonts)
├── js/
│   ├── grid.js           # Tile-grid layout (row/col for each jurisdiction)
│   └── app.js            # Rendering, hover tooltip, click modal
├── data/
│   └── vaccine_data.json # Requirements, exemptions, sources for all 56 jurisdictions
└── README.md
```

## 🔬 Data sources & accuracy

Data was compiled for the **2025–26 school year** from authoritative sources,
including state and territory health departments, the CDC, the
[National Conference of State Legislatures (NCSL)](https://www.ncsl.org/health/state-non-medical-exemptions-from-school-immunization-requirements),
[immunize.org](https://www.immunize.org/official-guidance/state-policies/vaccine-requirements/exemptions-child-school-2025/),
and KFF. The religious/philosophical exemption classification for the 50 states + DC
is reconciled against the immunize.org state-exemptions table (Oct 2025).

Each jurisdiction's pop-up lists the specific source URLs used.

## ⚠️ Disclaimers

- **Educational tool only.** Vaccine laws change frequently — including recent changes
  in states such as West Virginia, Mississippi, and Louisiana. Always confirm current
  requirements with your official state or territory health department.
- **No personal medical advice.** This site provides general information about school
  vaccine policies. It does **not** give personal medical, health, or legal advice.
  Consult a licensed healthcare provider for guidance about your own situation.
- **No personal information collected.** This site collects no personal information.
  It uses no cookies, no accounts, no analytics, no tracking, and no advertising.
  All data is static and runs entirely in your browser — nothing is sent to any server.

## 🕹️ Running locally

No build step required. Serve the folder with any static server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

(Opening `index.html` directly via `file://` may block the `fetch` of the data
file in some browsers, so a local server is recommended.)

## 📜 License

Licensed under the [**Creative Commons Attribution-NonCommercial-ShareAlike 4.0
International (CC BY-NC-SA 4.0)**](https://creativecommons.org/licenses/by-nc-sa/4.0/) license.

You are free to share and adapt this work, provided that you:

- **Attribution** — give appropriate credit and link to the license;
- **NonCommercial** — do not use it for commercial purposes;
- **ShareAlike** — distribute any derivatives under the same license.

See the [LICENSE](LICENSE) file for full terms.

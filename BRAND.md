# Porto Bouldering — brand guide

Quick reference for colours, type, imagery and voice, so new pages, posts and merch stay consistent.

## Name and contacts

- **Name:** Porto Bouldering (always two words; set in capitals in logos: `PORTO BOULDERING`)
- **Website:** https://portobouldering.pt
- **Instagram:** [@portobouldering](https://www.instagram.com/portobouldering/)
- **Email:** portobouldering@gmail.com
- **Language:** Portuguese (pt-PT) first.

## Colours

### Core palette

| Name | Hex | Use |
|---|---|---|
| Castanho Raiz | `#2D1F18` | Dark merch colour |
| Creme | `#F1E3C8` | Main text and prints on dark backgrounds |
| Creme suave | `#CDB99A` | Secondary text (taglines, contacts) |
| Preto | `#000000` | Logo and illustrations on light backgrounds |
| Branco | `#FFFFFF` | Logo and illustrations on dark backgrounds |

### Merch colours ("Ghost House" collection)

| Name | Hex |
|---|---|
| Azul Granito | `#3F5965` |
| Castanho Raiz | `#2D1F18` |
| Verde Líquen | `#6D7654` |
| Areia (sand t-shirt) | approx. `#E8DCC8`, taken from the mockup, so check it against the real fabric |

Prints on the merch colours are in Creme (`#F1E3C8`). On the sand t-shirt, prints are black.

### Identity guidelines palette

From the official guidelines (`GUIDELINES.jpg` in the design folder): cream `#EBDCC0`, white `#FFFFFF`, near-black `#23110D`.

### Website palette (current)

The site is black and white. The tokens live at the top of `css/site.css`:

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#000000` | Page background |
| `--fg` | `#FFFFFF` | Text, headings, hovered rocks |
| `--muted` | `#A8A8A8` | Secondary text, leader lines, "coming soon" rocks |
| `--accent` | `#D9D9D9` | Rock outlines, buttons, focus ring |
| (hatching) | `#D9D9D9` at 55% | Diagonal lines filling the clickable rocks ("riscado") |
| `--deco` | `#3A3A3A` | Outlines of the small decorative rocks |

## Typography

Official brand fonts (from the identity guidelines): **Avenir Black** for headlines, **Avenir Next Bold** for secondary text, and **Trattatello** in capitals for Ghost House only. Avenir is commercially licensed, so the website uses a free stand-in.

| Role | Brand font | Web stand-in | Notes |
|---|---|---|---|
| Headlines | Avenir Black | **Nunito Sans** 900 | On the site: all lowercase (page titles, menu, boulder labels), tight letter-spacing (`-0.01em`). The wordmark stays in capitals. |
| Body, labels | Avenir Next Bold | **Nunito Sans** 600–700 | Labels: uppercase with wide letter-spacing (`0.12em`–`0.35em`). |
| Ghost House | Trattatello | none | Print and illustration only, capitals only. |
| Fallbacks | | `"Avenir Next", Avenir, "Helvetica Neue", Arial, sans-serif` | Used if the web font fails to load. |

The site self-hosts one variable font file, `assets/fonts/nunito-sans-latin-wght.woff2` (Nunito Sans, SIL OFL), so there is no request to Google. If an Avenir licence is bought later, swap the `@font-face` in `css/site.css`.

Other lettering seen in the brand:
- **Merch prints** ("PORTO / BOULDERING" arched, "NUTS FOR BOULDERING") use a soft, rounded, retro bold serif in the style of Cooper Black. It isn't on Google Fonts, so it's for print and illustration only.
- **Hand-drawn lettering**: jagged, irregular brush capitals in the sketch artwork. Use it in illustrations, never set it as web text.

## Logo and mascot

- **Mascot: the ghost.** A friendly white ghost carrying a crash pad on its back, holding a toothbrush (for brushing holds) and making a shaka hand sign. Bold black outline, cartoon style.
- **Logo variants:**
  - Ghost + `PORTO BOULDERING` wordmark, black on white.
  - The same, white on black.
  - Ghost on its own, with no text. Use it for icons, avatars and small spaces.
- **Wordmark:** `PORTO` / `BOULDERING` stacked on two lines, left-aligned, heavy geometric sans, with the ghost to the upper right.
- **Clear space (suggested):** keep at least the height of the "O" in PORTO free around the logo.
- **Avoid (suggested):** recolouring the ghost, stretching it, adding effects (shadows, glows, gradients), or putting the black version on dark backgrounds.

## Imagery and illustration style

- **Line art:** black ink, thick confident outlines, flat fills, very little shading. Playful and cartoonish.
- **Recurring scenes:** the ghost at a Porto bus stop, the ghost on a boulder with a small house on top ("Ghost House"), the ghost carrying a crash pad.
- **Topo-map style** (the website's home page is a map of Lavadores with the menu laid out as boulders in this style):
  - Boulders are solid flat shapes with flat sides and rounded corners, separated by thin gaps.
  - Problems are numbered, with small arrows pointing to their start.
  - Sectors are labelled in condensed capitals (for example `SECTOR CORVO`).
  - A single curved line marks the trail or path.
  - On dark backgrounds, keep texture subtle: the site's terrain contour lines are white at 7% (desktop) and 11% (phones).

## Voice and taglines

- Short, casual, a bit cheeky. Climbing in-jokes are welcome.
- Portuguese first; English is fine for merch slogans.
- Taglines and phrases in use:
  - "Feito de pedra." (former website tagline; still in the home page's description)
  - "Brevemente" (coming-soon page)
  - "Que cor vais vestir?" (merch launch)
  - "Nuts for bouldering"
  - "This t-shirt will be covered in chalk…"
  - Merch collection name: **Ghost House**

## Website assets (in this repo)

| File | What it is |
|---|---|
| `assets/logo-white.png` | Ghost + wordmark, white, shown large on the desktop home page |
| `assets/ghost-white.png` | Ghost only, white, in the header |
| `assets/logo-og.jpeg` | Share image for link previews (`og:image`) |
| `assets/contours.svg`, `assets/contours-portrait.svg` | Terrain contour lines behind every page (desktop and phones) |
| `assets/fonts/nunito-sans-latin-wght.woff2` | Nunito Sans variable font (stand-in for Avenir) |
| `assets/favicon.ico`, `assets/favicon-16.png`, `assets/favicon-32.png` | Browser tab icons (ghost only, transparent background) |
| `assets/apple-touch-icon.png` | Home-screen icon for iPhone/iPad (ghost on Creme `#F1E3C8`) |

Generated files: `node tools/gen-map.js` rebuilds the Lavadores map (coast, rock platforms and road from `tools/lavadores-geo.json`, boulders and labels) in `index.html` and `en/index.html`; `node tools/gen-contours.js` rebuilds the two contour images.

Map credit: the Lavadores coastline, rock platforms and road are traced from OpenStreetMap data, (c) OpenStreetMap contributors (ODbL). Keep that credit if the map is published.

# Larkspur Editions · The Arcadia Edition

A frontend showcase built like a printed art book. Larkspur is a made-up workspace app, and this page is its Winter ’26 release, "The Arcadia Edition".

Each of the 8 chapters opens on a full-screen old-master painting with a huge white title. The painting then tears into cream paper, where a serif headline and a working demo show the update. There are no videos: every demo on the page really runs.

Plain HTML, CSS and JavaScript. No frameworks, no build step, no dependencies.

## What it shows off

| Part of the page | Frontend skill |
| --- | --- |
| Hero | Painting with a slow zoom, golden dust on a canvas, floating UI cards that follow the mouse, framed chapter index |
| Left rail | Fixed chapter list that turns white over paintings and dark over paper, with a dotted line on the current chapter |
| Phone menu | The rail becomes a floating chapter button with a pop-up list |
| Chapter covers | Letter-by-letter titles, scroll parallax, script initials revealed with `clip-path` |
| Torn paper | Each edge is a different jagged line made in JavaScript: an SVG fibre rim plus a CSS mask on the paper |
| Search (⌘K / Ctrl K / `/`) | `<dialog>` command palette with match highlighting and keyboard navigation |
| I. Assistant | Scripted chat, a floating cloud of saved prompts, type your own `/command` |
| II. Docs | A page that writes itself with a slash menu and checklist |
| III. Tasks | Drag and drop (mouse, touch long-press, arrow keys) and a FLIP sort animation |
| IV. Insights | SVG chart drawn at real pixel size, range switch, hover tooltip, figure cards computed from the data |
| V. Automations | SVG wires between nodes and a token that travels the chosen path |
| VI. Spaces | Live theme editor with CSS variables, saved in localStorage, copyable tokens |
| VII. Mobile | Phone mock-up with scroll-snap screens |
| VIII. Developer | Code tabs, a tiny syntax highlighter, a sample API response |
| Everywhere | Reveal on scroll, reduced-motion support, works from 360px up |

## Paintings

All paintings are public domain, from Wikimedia Commons. They are compressed copies in `art/`.

| Where | Painting |
| --- | --- |
| Cover | Thomas Cole, *The Arcadian or Pastoral State*, 1834 |
| I | Raphael, *The School of Athens*, 1511 |
| II | Antonello da Messina, *Saint Jerome in his Study*, c. 1475 |
| III | Pieter Bruegel the Elder, *The Tower of Babel*, 1563 |
| IV | Johannes Vermeer, *The Art of Painting*, c. 1667 |
| V | J. M. W. Turner, *Rain, Steam and Speed*, 1844 |
| VI | Hubert Robert, *Design for the Grande Galerie*, 1796 |
| VII | Caspar David Friedrich, *Wanderer above the Sea of Fog*, 1818 |
| VIII | Joseph Wright of Derby, *A Philosopher Lecturing on the Orrery*, c. 1766 |
| Demo backgrounds | William Morris, *Strawberry Thief* and *Willow Bough*; Claude Monet, *Water Lilies*; Vincent van Gogh, *Almond Blossom* |

## Run it locally

Serve the folder (opening the file directly also works, but a server is closer to the real thing):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy to Vercel

```bash
npx vercel        # preview
npx vercel --prod # live
```

No settings needed: Vercel serves the folder as a static site.

## Files

- `index.html`: all page content
- `style.css`: design tokens, layout and every component
- `main.js`: all behaviour, one block per section
- `art/`: the paintings
- `favicon.svg`: the larkspur logo

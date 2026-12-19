# Arthropoda 3D Explorer: viewer

Open `index.html` through a web server (GitHub Pages, or `python -m http.server` in the repo root, then
`http://localhost:8000/viewer/`). Opening the file directly from disk does not work, because browsers block ES modules on `file://`.

## Before every commit: cache-busting

```
python viewer/tools/stamp.py
```

This gives every JS/CSS file a content hash in `index.html` (`file.js?v=1a2b3c4d`), so visitors always get the
newest files after a change. If you skip it, some visitors may see a mix of old and new files.

## Shareable links

| Link | Opens |
|---|---|
| `#hexapoda` | the insect |
| `#crustacea/Gills` | the lobster with the gills locked in the inspector (X-ray on) |
| `#chelicerata+limulus` | the horseshoe crab |
| `#myriapoda+millipede/DefenceGlands` | the millipede, defence glands locked |
| `?lang=ar#hexapoda` | the Arabic version |

The 🔗 button on the inspector card copies the link for whatever is locked.

## Where things live

- `anatomy/`: procedural 3D animals (`millipede.js` and `horseshoe.js` are the example-chip variants)
- `data/`: all text: `subphyla.js` (panel, pins, compare), `anatomy-info.js` (inspector), `quiz.js`, `tours.js`;
  Arabic in `ar.js` and `ar-anatomy.js`
- `ui/`: label pins, modals, guided tour + "Find the organ" game, diagrams, language switch
- `vendor/three/`: the Three.js files the viewer needs (r160), so it works without a CDN

## Extra features (round 4)

- `ui/extras.js`: Index (all animals + full fact card), flow animations, explode view, size & life-cycle card, explorer badges, printable worksheet. It only talks to the viewer through the small API built at the end of `viewer.js`, wrapped in try/catch so the core viewer still works if it fails.
- `ui/compare3d.js`: 3D side-by-side compare (its own renderers, created on open and disposed on close).
- `data/animals.js`: per-animal facts (size, habitat, diet, fun fact, life-cycle stages) in English and Arabic, plus badge and flow definitions.
- `thumbs/`: Index pictures (480×320 JPEG), captured from the viewer.
- Models in `models/` are meshopt-compressed: after rebuilding one, run `sh tools/compress.sh`, then `python tools/stamp.py`.

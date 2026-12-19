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

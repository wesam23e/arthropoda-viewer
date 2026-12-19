# Blender model sources

Each `*.py` here builds one model with Blender's Python API (`bpy`) and exports it to `../../models/<name>.glb`
(run from this folder; output path is set at the bottom of each script — change it to `../../models/` if you rebuild).

    pip install bpy            # Blender as a Python module (or run inside Blender: blender -b -P beetle.py)
    python beetle.py

Rules every model follows (the viewer depends on them):
- one object per part, named `Shell_*` (exoskeleton regions) or `Organ_*` (internal organs);
- head toward +X, back up (+Y in the viewer), right side +Z;
- organ objects carry a custom property `info = {label, system}` (system: respiration, excretion, digestive, circulatory, nervous, other);
- the root empty carries `view` (camera position) and `zoom` custom properties.

After rebuilding, list the file in `data/models.js`, add text for any new part to `data/anatomy-info.js`
(+ `data/ar-anatomy.js` for Arabic), then run `sh tools/compress.sh` (about 3x smaller files) and `python tools/stamp.py`.

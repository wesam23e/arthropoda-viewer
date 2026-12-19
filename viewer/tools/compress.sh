#!/bin/sh
# Compress the Blender models (about 3x smaller) with meshopt + quantization. The viewer decodes them with
# three's MeshoptDecoder (vendor/three/examples/jsm/libs). Run after rebuilding a model, then run stamp.py.
#   sh viewer/tools/compress.sh            (needs Node.js; downloads @gltf-transform/cli on first use)
cd "$(dirname "$0")/../models" || exit 1
for f in *.glb; do npx --yes @gltf-transform/cli@4 meshopt "$f" "$f" --level medium; done

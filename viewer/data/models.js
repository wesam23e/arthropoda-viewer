// Blender-made models (.glb files in ./models), lazy-loaded when their tab or example chip is opened.
// Key = subphylum key (replaces that tab's main model) or a variant key (see SUBPHYLA[k].variants).
// If a file fails to load, the viewer falls back to the code-built model for that key (if any).
// The ?v= tags are written by tools/stamp.py so browsers fetch a model again only when it changes.
export const GLB_MODELS = {
  hexapoda: './models/beetle.glb?v=5fea2f03',
  chelicerata: './models/spider.glb?v=cad98f94',
  butterfly: './models/butterfly.glb?v=8bfd0146',
  ant: './models/ant.glb?v=4b6d5ee4',
  crab: './models/crab.glb?v=e449700a',
  bee: './models/bee.glb?v=979a00ca',
  grasshopper: './models/grasshopper.glb?v=622fdeba',
  scorpion: './models/scorpion.glb?v=77041f76',
  shrimp: './models/shrimp.glb?v=a5f3cfd1',
  tick: './models/tick.glb?v=cdd8ae4e',
  mite: './models/mite.glb?v=94f58faf',
  barnacle: './models/barnacle.glb?v=6eb29d27',
  woodlouse: './models/woodlouse.glb?v=86e5e8c1',
};

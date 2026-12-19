// Blender-made models (.glb files in ./models), lazy-loaded when their tab or example chip is opened.
// Key = subphylum key (replaces that tab's main model) or a variant key (see SUBPHYLA[k].variants).
// If a file fails to load, the viewer falls back to the code-built model for that key (if any).
// The ?v= tags are written by tools/stamp.py so browsers fetch a model again only when it changes.
export const GLB_MODELS = {
  hexapoda: './models/beetle.glb?v=217b7e3a',
  chelicerata: './models/spider.glb?v=76a770d9',
  butterfly: './models/butterfly.glb?v=8cd67202',
  ant: './models/ant.glb?v=d7e23526',
  crab: './models/crab.glb?v=2627c377',
  bee: './models/bee.glb?v=ce6d365a',
  grasshopper: './models/grasshopper.glb?v=70595dc1',
  scorpion: './models/scorpion.glb?v=b867d8f7',
  shrimp: './models/shrimp.glb?v=ce3a43f3',
  tick: './models/tick.glb?v=fe4c700e',
  mite: './models/mite.glb?v=51863d1a',
  barnacle: './models/barnacle.glb?v=27d63883',
  woodlouse: './models/woodlouse.glb?v=bb3ae455',
};

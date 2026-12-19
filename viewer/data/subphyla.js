// Subphylum-level data: panel text, compare table, annotation pins and example facts.
// The original body / respiration / excretion strings are kept verbatim from the first version of viewer.js.
//
// Pins are anchored to real mesh vertices at load time (see ui/pins.js):
//   mesh: name (or prefix) of a shell/organ mesh in the model
//   dir:  pick the vertex that sticks out furthest in this direction (model frame: head = +X, up = +Y, right side = +Z)
//         omit -> use the centre of the selected vertices (good for internal organs)
//   x:    [from, to] window along the body, as a fraction of that mesh's length (0 = tail end, 1 = head end)
//   organ: true -> pin only shows while the shell is in X-ray (it points at something inside)

export const SUBPHYLA = {
  hexapoda: {
    name: 'Hexapoda (Insects)', sub: 'Insects',
    taxon: 'Class: Insecta (+ Collembola, Protura, Diplura)', species: '1,000,000+ described species',
    model: 'Beetles',
    glb: './hexapoda.glb',
    variants: { Butterflies: 'butterfly', Ants: 'ant', Bees: 'bee', Grasshoppers: 'grasshopper' },
    variantPins: {
      butterfly: [
        { label: 'Head', mesh: 'Shell_Head', dir: [0.3, 1, 0] },
        { label: 'Scaled wings', mesh: 'Shell_Wings', dir: [-0.2, 0.3, 1] },
        { label: 'Proboscis', mesh: 'Shell_Proboscis', dir: [1, -1, 0] },
        { label: 'Antenna club', mesh: 'Shell_Antennae', dir: [1, 1, 0.4] },
        { label: 'Crop', mesh: 'Organ_Crop', organ: true },
        { label: 'Flight muscles', mesh: 'Organ_FlightMuscles', organ: true },
      ],
      ant: [
        { label: 'Head', mesh: 'Shell_Head', dir: [0.2, 1, 0] },
        { label: 'Elbowed antenna', mesh: 'Shell_Antennae', dir: [0.3, 1, 0.6] },
        { label: 'Mesosoma', mesh: 'Shell_Mesosoma', dir: [0, 1, 0] },
        { label: 'Petiole (waist)', mesh: 'Shell_Petiole', dir: [0, 1, 0.2] },
        { label: 'Gaster', mesh: 'Shell_Gaster', dir: [-0.3, 1, 0] },
        { label: 'Social stomach', mesh: 'Organ_SocialStomach', organ: true },
        { label: 'Venom gland', mesh: 'Organ_VenomGland', organ: true },
      ],
      bee: [
        { label: 'Head', mesh: 'Shell_Head', dir: [0.3, 1, 0] },
        { label: 'Branched hairs', mesh: 'Shell_Hair', dir: [0, 1, 0.3] },
        { label: 'Membranous wings', mesh: 'Shell_MembraneWings', dir: [-0.4, 0.6, 1] },
        { label: 'Pollen basket', mesh: 'Shell_PollenBaskets', dir: [0, 0, 1] },
        { label: 'Sting', mesh: 'Shell_Sting', dir: [-1, 0, 0] },
        { label: 'Honey stomach', mesh: 'Organ_HoneyStomach', organ: true },
        { label: 'Venom sac', mesh: 'Organ_VenomSac', organ: true },
      ],
      grasshopper: [
        { label: 'Head', mesh: 'Shell_Head', dir: [0.3, 1, 0] },
        { label: 'Pronotum', mesh: 'Shell_Pronotum', dir: [0, 1, 0] },
        { label: 'Tegmina', mesh: 'Shell_Tegmina', dir: [-0.3, 1, 0.5], x: [0.3, 0.6] },
        { label: 'Jumping leg', mesh: 'Shell_JumpingLegs', dir: [-0.3, 1, 1] },
        { label: 'Tympanum (ear)', mesh: 'Shell_Tympanum', dir: [0, 0, 1] },
        { label: 'Gastric caeca', mesh: 'Organ_GastricCaeca', organ: true },
        { label: 'Jumping muscles', mesh: 'Organ_JumpingMuscles', organ: true },
      ],
    },
    examples: ['Beetles', 'Butterflies', 'Ants', 'Bees', 'Grasshoppers'],
    exampleFacts: {
      Beetles: 'Order Coleoptera, the largest animal order (~400,000 species). Forewings hardened into elytra. This is the 3D model.',
      Butterflies: 'Order Lepidoptera. Wings covered in overlapping scales; complete metamorphosis via a chrysalis.',
      Ants: 'Family Formicidae (Hymenoptera). Eusocial colonies with a narrow "waist" (petiole) between thorax and gaster.',
      Bees: 'Hymenoptera (Anthophila). Branched hairs collect pollen; key pollinators of flowering plants.',
      Grasshoppers: 'Order Orthoptera. Enlarged hind femora for jumping; incomplete metamorphosis (nymphs).',
    },
    tagmata: ['Head', 'Thorax', 'Abdomen'],
    body: 'Divided into 3 tagmata: Head (1 pair of antennae, compound eyes), Thorax (3 pairs / 6 walking legs + usually 2 pairs of wings), and Abdomen. Exoskeleton is made of tough chitin + cross-linked proteins with a waxy waterproof epicuticle.',
    respType: 'trachea',
    respiration: 'Tracheal system: air enters through lateral pores called spiracles and travels directly to tissues through branching chitin-lined tubes (tracheae and tracheoles).',
    excretion: 'Malpighian tubules: slender blind-ended epithelial tubes extending from the midgut-hindgut junction into the hemolymph; they absorb nitrogenous waste and convert it into dry uric acid.',
    compare: {
      tagmata: 'Head · Thorax · Abdomen', antennae: '1 pair', legs: '3 pairs (6), on the thorax',
      respiration: 'Tracheae + spiracles', excretion: 'Malpighian tubules', waste: 'Uric acid (dry)',
      cuticle: 'Chitin + waxy epicuticle', habitat: 'Mostly terrestrial / aerial',
    },
    pins: [
      { label: 'Head', mesh: 'Shell_Head', dir: [0.3, 1, 0] },
      { label: 'Thorax', mesh: 'Shell_Thorax', dir: [0, 1, 0] },
      { label: 'Abdomen', mesh: 'Shell_Elytra', dir: [-0.4, 1, 0.2], x: [0, 0.5] },
      { label: 'Spiracles', mesh: 'Shell_Spiracles', dir: [0, 0.3, 1], x: [0.3, 0.7] },
      { label: 'Compound eye', mesh: 'Shell_CompoundEyes', dir: [0.4, 0.3, 1] },
      { label: 'Tracheal system', mesh: 'Organ_Tracheae', dir: [0, 0.2, 1], x: [0.4, 0.6], organ: true },
      { label: 'Malpighian tubules', mesh: 'Organ_MalpighianTubules', organ: true },
    ],
  },

  chelicerata: {
    name: 'Chelicerata', sub: 'Spiders, scorpions, mites & horseshoe crabs',
    variants: { 'Horseshoe Crabs': 'limulus', Scorpions: 'scorpion' },
    variantPins: {
      limulus: [
        { label: 'Prosoma', mesh: 'Shell_Prosoma', dir: [0.3, 1, 0] },
        { label: 'Opisthosoma', mesh: 'Shell_Opisthosoma', dir: [0, 1, 0.3] },
        { label: 'Lateral eye', mesh: 'Shell_LateralEyes', dir: [0, 0.6, 1] },
        { label: 'Telson', mesh: 'Shell_Telson', dir: [-1, 0.2, 0] },
        { label: 'Book gills', mesh: 'Organ_BookGills', organ: true },
        { label: 'Hepatopancreas', mesh: 'Organ_DigestiveGland', organ: true },
      ],
      scorpion: [
        { label: 'Prosoma', mesh: 'Shell_Carapace', dir: [0.3, 1, 0] },
        { label: 'Pedipalp (pincer)', mesh: 'Shell_Pedipalps', dir: [1, 0.3, 0.6] },
        { label: 'Metasoma (tail)', mesh: 'Shell_Metasoma', dir: [-1, 0.5, 0] },
        { label: 'Sting', mesh: 'Shell_Stinger', dir: [1, -0.5, 0] },
        { label: 'Pectines', mesh: 'Shell_Pectines', dir: [0, -1, 1] },
        { label: 'Book lungs', mesh: 'Organ_BookLung_R', organ: true },
        { label: 'Venom glands', mesh: 'Organ_StingVenomGlands', organ: true },
      ],
    },
    taxon: 'Classes: Arachnida, Merostomata (+ Pycnogonida)', species: '115,000+ described species',
    model: 'Spiders',
    glb: './chelicerata.glb',
    examples: ['Spiders', 'Scorpions', 'Ticks', 'Mites', 'Horseshoe Crabs'],
    exampleFacts: {
      Spiders: 'Order Araneae (~50,000 species). Silk from abdominal spinnerets; venom delivered through the fangs of the chelicerae. This is the 3D model.',
      Scorpions: 'Order Scorpiones. Pedipalps form large pincers; the tail (metasoma) ends in a venomous telson. Breathe with four pairs of book lungs.',
      Ticks: 'Order Ixodida. Blood-feeding parasites whose prosoma and opisthosoma are fused into one sac-like body.',
      Mites: 'Acari: the most diverse arachnids, many under 1 mm. Free-living, plant-feeding or parasitic.',
      'Horseshoe Crabs': 'Class Merostomata (Xiphosura). Marine "living fossils" that breathe with book gills under the opisthosoma.',
    },
    tagmata: ['Prosoma (cephalothorax)', 'Opisthosoma (abdomen)'],
    body: 'Divided into 2 tagmata: Cephalothorax (prosoma) and Abdomen (opisthosoma). No antennae; has chelicerae (fangs/pincers), pedipalps, and 4 pairs (8) of walking legs. Exoskeleton is composed of sclerotized chitin.',
    respType: 'booklung',
    respiration: 'Book lungs (folded leaf-like hemolymph-filled lamellae inside an air chamber) and/or tracheae in terrestrial spiders/scorpions; book gills in marine horseshoe crabs.',
    excretion: 'Malpighian tubules (endodermal blind tubules filtering hemolymph into the gut) paired with Coxal glands (sac-like nephridial organs opening at the base of the legs) that excrete guanine/uric acid.',
    compare: {
      tagmata: 'Prosoma · Opisthosoma', antennae: 'None (chelicerae instead)', legs: '4 pairs (8), on the prosoma',
      respiration: 'Book lungs / tracheae (book gills in Merostomata)', excretion: 'Malpighian tubules + coxal glands', waste: 'Guanine / uric acid',
      cuticle: 'Sclerotized chitin', habitat: 'Mostly terrestrial (horseshoe crabs marine)',
    },
    pins: [
      { label: 'Cephalothorax', mesh: 'Shell_Cephalothorax', dir: [0, 1, 0] },
      { label: 'Opisthosoma', mesh: 'Shell_Abdomen', dir: [-0.2, 1, 0] },
      { label: 'Chelicerae', mesh: 'Shell_Cephalothorax', dir: [1, -0.7, 0.35] },   // fang bin also holds the leg claws, so anchor on the chelicera bases
      { label: 'Spinnerets', mesh: 'Shell_Spinnerets', dir: [-1, 0, 0] },
      { label: 'Book lung', mesh: 'Organ_BookLung_L', organ: true },
      { label: 'Coxal glands', mesh: 'Organ_CoxalGlands', organ: true },
    ],
  },

  crustacea: {
    name: 'Crustacea', sub: 'Crabs, lobsters, shrimp & kin',
    taxon: 'Classes: Malacostraca, Maxillopoda, Branchiopoda & others', species: '67,000+ described species',
    model: 'Lobsters',
    variants: { Crabs: 'crab', Shrimp: 'shrimp' },
    variantPins: {
      crab: [
        { label: 'Carapace', mesh: 'Shell_Carapace', dir: [-0.3, 1, 0] },
        { label: 'Cheliped (claw)', mesh: 'Shell_Chelipeds', dir: [1, 0.3, 0.4] },
        { label: 'Stalked eye', mesh: 'Shell_Eyes', dir: [1, 0.6, 0.4] },
        { label: 'Walking legs', mesh: 'Shell_WalkingLegs', dir: [-0.3, 0.4, 1] },
        { label: 'Gills', mesh: 'Organ_Gills_R', organ: true },
        { label: 'Hepatopancreas', mesh: 'Organ_Hepatopancreas', organ: true },
      ],
      shrimp: [
        { label: 'Rostrum', mesh: 'Shell_Rostrum', dir: [1, 0.3, 0] },
        { label: 'Carapace', mesh: 'Shell_Carapace', dir: [0, 1, 0.3] },
        { label: 'Pleon (abdomen)', mesh: 'Shell_Pleon', dir: [0, 1, 0.3], x: [0.4, 0.6] },
        { label: 'Tail fan', mesh: 'Shell_TailFan', dir: [-1, -0.3, 0.5] },
        { label: 'Swimmerets', mesh: 'Shell_Swimmerets', dir: [0, -1, 1] },
        { label: 'Gills', mesh: 'Organ_Gills_R', organ: true },
        { label: 'Hepatopancreas', mesh: 'Organ_Hepatopancreas', organ: true },
      ],
    },
    glb: './crustacea.glb',
    examples: ['Crabs', 'Lobsters', 'Shrimp', 'Barnacles', 'Woodlice'],
    exampleFacts: {
      Crabs: 'Decapoda (Brachyura). The abdomen is reduced and tucked under a broad carapace.',
      Lobsters: 'Decapoda (Nephropidae). A long muscular abdomen powers the escape "tail-flip". This is the 3D model.',
      Shrimp: 'Decapoda / Caridea. Laterally flattened swimmers that row with abdominal pleopods.',
      Barnacles: 'Cirripedia. Sessile adults cemented head-down, kicking food in with feathery legs (cirri).',
      Woodlice: 'Isopoda. Fully terrestrial crustaceans that breathe with pleopodal "lungs" (pseudotracheae).',
    },
    tagmata: ['Cephalothorax (under carapace)', 'Abdomen (pleon)'],
    body: 'Typically has a Cephalothorax (often covered by a hard carapace) and Abdomen, with 2 pairs of antennae, mandibles, and biramous (two-branched) appendages. Exoskeleton is heavily calcified—chitin reinforced with calcium carbonate (CaCO₃).',
    respType: 'gill',
    respiration: 'Feathery gills (branchiae) attached to thoracic appendages or inside gill chambers, allowing gas exchange directly with water.',
    excretion: 'Antennal glands (Green glands) or Maxillary glands: paired tubular structures at the base of the antennae/maxillae consisting of an end sac, labyrinth, and bladder that excrete ammonia.',
    compare: {
      tagmata: 'Cephalothorax · Abdomen', antennae: '2 pairs', legs: 'Many biramous limbs (decapods: 5 pairs walking legs)',
      respiration: 'Gills (branchiae)', excretion: 'Antennal (green) / maxillary glands', waste: 'Ammonia',
      cuticle: 'Chitin + calcium carbonate', habitat: 'Mostly aquatic (woodlice terrestrial)',
    },
    pins: [
      { label: 'Cephalothorax', mesh: 'Shell_Carapace', dir: [0, 1, 0], x: [0.6, 0.85] },
      { label: 'Abdomen', mesh: 'Shell_Carapace', dir: [0, 1, 0], x: [0.2, 0.45] },
      { label: 'Cheliped (claw)', mesh: 'Shell_Chelipeds', dir: [1, 0.2, 0.6] },
      { label: 'Swimmerets', mesh: 'Shell_Swimmerets', dir: [0, -1, 0.6], x: [0.3, 0.7] },
      { label: 'Gills', mesh: 'Organ_Gills_L', organ: true },
      { label: 'Green gland', mesh: 'Organ_GreenGlands', organ: true },
    ],
  },

  myriapoda: {
    name: 'Myriapoda', sub: 'Centipedes & millipedes',
    variants: { 'Millipedes (Diplopoda)': 'millipede' },
    variantPins: {
      millipede: [
        { label: 'Head', mesh: 'Shell_Head', dir: [0.4, 1, 0] },
        { label: 'Collum', mesh: 'Shell_Collum', dir: [0, 1, 0.3] },
        { label: 'Diplosegments', mesh: 'Shell_Diplosegments', dir: [0, 1, 0], x: [0.45, 0.55] },
        { label: 'Ozopores', mesh: 'Shell_Ozopores', dir: [0, 0.3, 1], x: [0.6, 0.75] },
        { label: '2 leg pairs per ring', mesh: 'Shell_MillipedeLegs', dir: [0, -0.2, 1], x: [0.25, 0.4] },
        { label: 'Defence glands', mesh: 'Organ_DefenceGlands', dir: [0, 0.3, 1], x: [0.3, 0.45], organ: true },
      ],
    },
    taxon: 'Classes: Chilopoda, Diplopoda, Symphyla, Pauropoda', species: '~16,000 described species',
    model: 'Centipedes (Chilopoda)',
    glb: './myriapoda.glb',
    examples: ['Centipedes (Chilopoda)', 'Millipedes (Diplopoda)'],
    exampleFacts: {
      'Centipedes (Chilopoda)': 'Fast predators with one leg pair per segment; the first trunk legs are venom claws (forcipules). This is the 3D model.',
      'Millipedes (Diplopoda)': 'Slow detritivores with two leg pairs per diplosegment (fused segments); many defend with chemical glands.',
    },
    tagmata: ['Head', 'Trunk (many segments)'],
    body: 'Divided into 2 regions: a distinct Head (1 pair of antennae, mandibles, maxillae) and a long, multi-segmented Trunk with many leg pairs (1 pair/segment in centipedes; 2 pairs/diplosegment in millipedes). Made of flexible, non-waxy chitin (calcified in millipedes).',
    respType: 'trachea',
    respiration: 'Tracheal system with paired spiracles along the trunk segments leading into branching air tubes.',
    excretion: 'Malpighian tubules: long, thin ectodermal/endodermal tubules bathed in hemolymph that empty uric acid or ammonia waste into the hindgut.',
    compare: {
      tagmata: 'Head · Trunk', antennae: '1 pair', legs: '1 pair/segment (centipedes), 2/diplosegment (millipedes)',
      respiration: 'Tracheae + spiracles', excretion: 'Malpighian tubules', waste: 'Uric acid / ammonia',
      cuticle: 'Non-waxy chitin (calcified in millipedes)', habitat: 'Terrestrial, humid microhabitats',
    },
    pins: [
      { label: 'Head', mesh: 'Shell_Head', dir: [0.3, 1, 0] },
      { label: 'Forcipules', mesh: 'Shell_Forcipules', dir: [1, -0.3, 0.6], x: [0.9, 1] },
      { label: 'Trunk segments', mesh: 'Shell_Trunk', dir: [0, 1, 0], x: [0.45, 0.55] },
      { label: 'Spiracles', mesh: 'Shell_Spiracles', dir: [0, 0.3, 1], x: [0.6, 0.75] },
      { label: 'Walking legs', mesh: 'Shell_Legs', dir: [0, -0.2, 1], x: [0.25, 0.4] },
      { label: 'Tracheal system', mesh: 'Organ_TracheaSystem', dir: [0, 0, 1], x: [0.3, 0.45], organ: true },
    ],
  },

  trilobitomorpha: {
    name: 'Trilobitomorpha (Extinct)', sub: 'Extinct Paleozoic marine arthropods',
    taxon: 'Class: Trilobita', species: '20,000+ fossil species (≈521–252 Ma)',
    model: 'Trilobites (e.g., Elrathia, Phacops, Paradoxides)',
    glb: './trilobitomorpha.glb',
    examples: ['Trilobites (e.g., Elrathia, Phacops, Paradoxides)'],
    exampleFacts: {
      'Trilobites (e.g., Elrathia, Phacops, Paradoxides)': 'Elrathia is a small, common Cambrian trilobite; Phacops had large schizochroal eyes; Paradoxides reached ~40 cm. All died out in the end-Permian extinction. This is the 3D model.',
    },
    tagmata: ['Cephalon', 'Thorax', 'Pygidium'],
    body: 'Flattened oval body divided longitudinally into 3 lobes (axial lobe + 2 pleural lobes) and transversely into Cephalon (head with 1 pair of antennae), segmented Thorax, and Pygidium (tail). Exoskeleton was chitin heavily mineralized with calcite (CaCO₃).',
    respType: 'trilogill',
    respiration: 'Gill branches (exopodites): delicate filamentous gill combs on the upper branch of their biramous legs used for aquatic respiration.',
    excretion: 'Inferred Nephridia / Coxal-type segmental glands located near the limb bases that filtered coelomic/hemolymph fluid into the surrounding seawater.',
    compare: {
      tagmata: 'Cephalon · Thorax · Pygidium (+ 3 lobes)', antennae: '1 pair', legs: 'Biramous pair on most segments',
      respiration: 'Gill branches on exopodites', excretion: 'Inferred segmental glands', waste: 'Probably ammonia (inferred)',
      cuticle: 'Chitin + calcite', habitat: 'Marine (extinct)',
    },
    pins: [
      { label: 'Cephalon', mesh: 'Tril_Cephalon', dir: [0.4, 1, 0] },
      { label: 'Glabella', mesh: 'Tril_Glabella', dir: [0, 1, 0] },
      { label: 'Thorax (pleural lobes)', mesh: 'Tril_PleuralLobes', dir: [0, 1, 0.8], x: [0.4, 0.6] },
      { label: 'Axial lobe', mesh: 'Tril_AxialLobe', dir: [0, 1, 0], x: [0.3, 0.5] },
      { label: 'Pygidium', mesh: 'Tril_Pygidium', dir: [-0.4, 1, 0] },
      { label: 'Gill branches', mesh: 'Organ_Gill_Branches', dir: [0, 0, 1], x: [0.4, 0.6], organ: true },
    ],
  },
};

export const COMPARE_ROWS = [
  ['tagmata', 'Tagmata'], ['antennae', 'Antennae'], ['legs', 'Walking legs'],
  ['respiration', 'Respiration'], ['excretion', 'Excretory organ'], ['waste', 'Main nitrogenous waste'],
  ['cuticle', 'Exoskeleton'], ['habitat', 'Habitat'],
];

// Organ "system" tags: colour + label used by the tooltip, inspector, legend and Layers menu
export const SYSTEMS = {
  respiration: { label: 'Respiratory', color: '#7cc8ff' },
  excretion: { label: 'Excretory', color: '#f2c94c' },
  digestive: { label: 'Digestive', color: '#a7c957' },
  circulatory: { label: 'Circulatory', color: '#f0566b' },
  nervous: { label: 'Nervous', color: '#f3e7b5' },
  other: { label: 'Glands & other', color: '#c39bf0' },
  exoskeleton: { label: 'Exoskeleton', color: '#e5b96b' },
};

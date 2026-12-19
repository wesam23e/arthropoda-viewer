// Long-form content for the Active Organ Inspector.
// ORGANS: internal organs, keyed by mesh name without the "Organ_" prefix and without a _L / _R side suffix.
// REGIONS: exoskeleton regions / appendages, keyed by shell mesh name without the side suffix.
// Each entry: { what, how: [steps], links, role }. Short label + system tag come from the mesh itself
// (userData.info set in ./anatomy/*.js) or from `label` / `system` here.

export function infoKey(name) {
  return name.replace(/^Organ_/, '').replace(/(_?\d+)$/, '').replace(/_(L|R)$/, '');
}

const shared = {
  insectHeart: {
    what: 'The dorsal vessel: a muscular tube along the top of the body. Its rear part is the chambered heart; the front part (aorta) carries hemolymph into the head.',
    how: ['Hemolymph enters each heart chamber through paired valved slits (ostia) when the heart relaxes.', 'Waves of contraction run front-ward and push it through the aorta into the head.', 'It leaves the open vessel and bathes organs directly (open circulation), then drifts back to the abdomen.'],
    links: 'Ostia → heart chambers → aorta → head sinus; alary muscles suspend it from the dorsal body wall.',
    role: 'Because the tracheae carry oxygen, the blood only moves nutrients, hormones and immune cells, so a low-pressure open system is enough.',
  },
  ventralNerve: {
    what: 'A brain (cerebral ganglia) above the gut joined to a double nerve cord running along the belly, with a ganglion pair per segment.',
    how: ['The brain integrates input from eyes and antennae.', 'Segmental ganglia run the legs and local reflexes on their own.', 'Giant fibres in the cord carry fast escape signals the length of the body.'],
    links: 'Brain ↔ circum-oesophageal connectives (ring around the gut) ↔ ventral ganglia → nerves to each leg, wing and muscle.',
    role: 'Local ganglia let segments work semi-independently, so reflexes stay fast and a damaged part does not paralyse the whole animal.',
  },
  malpighian: {
    what: 'Blind-ended tubules that float in the hemolymph and open into the gut where midgut meets hindgut. They work as kidneys.',
    how: ['Pumps in the tubule wall move potassium ions into the lumen; water and waste follow by osmosis.', 'Uric acid and other wastes flow down into the hindgut.', 'The rectum takes back water and useful ions, leaving nearly dry uric acid crystals.'],
    links: 'Hemolymph → tubule lumen → midgut–hindgut junction → rectum → anus (with faeces).',
    role: 'Excreting dry uric acid instead of ammonia saves water, a key adaptation for life on land.',
  },
  gut: {
    what: 'A tube from mouth to anus in three parts: foregut and hindgut (both lined with cuticle) and the midgut, where digestion and absorption happen.',
    how: ['The foregut takes in and stores food (crop) and grinds it (proventriculus).', 'Midgut cells secrete enzymes and absorb nutrients, behind a protective peritrophic membrane.', 'The hindgut reabsorbs water and ions and forms faeces.'],
    links: 'Mouthparts → foregut → midgut (+ caeca) → hindgut ← Malpighian tubules → anus.',
    role: 'The cuticle-lined ends are moulted with the skeleton, and the peritrophic membrane shields the midgut from abrasive or toxic food.',
  },
};

export const ORGANS = {
  hexapoda: {
    NerveCord: shared.ventralNerve,
    Gut: shared.gut,
    Heart: shared.insectHeart,
    Tracheae: {
      what: 'A network of air-filled, chitin-lined tubes that deliver oxygen straight to the cells, with no help from the blood.',
      how: ['Air enters through valved spiracles on the thorax and abdomen.', 'Main tracheal trunks branch into ever-finer tubes.', 'Tracheoles (under 1 µm wide) end at the cells, where O₂ diffuses in and CO₂ out.', 'Pumping movements of the abdomen ventilate the large tubes.'],
      links: 'Spiracles → longitudinal trunks → tracheae → tracheoles → muscle and organ cells; air sacs branch off the trunks.',
      role: 'Fast enough to power flight muscles, but diffusion over long distances limits how big insects can get.',
    },
    AirSacs: {
      what: 'Thin-walled balloon-like widenings of the tracheae, without the stiffening spiral rings.',
      how: ['Body movements squeeze and refill them like bellows.', 'This pushes large volumes of air through the main tracheae.', 'They also lighten the body and leave room for organs to grow between moults.'],
      links: 'Branch off the main tracheal trunks in the abdomen and thorax.',
      role: 'Active ventilation for strong fliers (bees, locusts), going beyond what passive diffusion can supply.',
    },
    MalpighianTubules: shared.malpighian,
  },

  chelicerata: {
    Brain: {
      what: 'A fused central nervous system. The supra- and sub-oesophageal ganglia merge into one mass in the prosoma, around the oesophagus.',
      how: ['The front part processes vision from up to 8 eyes.', 'The rear part sends nerves to the chelicerae, pedipalps and 4 leg pairs.', 'Vibration sensors (slit sensilla) feed into it, so the spider can "read" its web.'],
      links: 'Optic nerves ← eyes; nerves → chelicerae, pedipalps, legs; abdominal nerves → opisthosoma.',
      role: 'Centralising control near the legs gives fast, coordinated hunting strikes.',
    },
    SuckingStomach: {
      what: 'A muscular pumping stomach in the prosoma. Spiders can only take in liquid food.',
      how: ['Digestive enzymes are poured onto or into the prey (external digestion).', 'Dilator muscles attached to the carapace widen the stomach and suck the liquid in.', 'Hair-fringed mouthparts filter out solid particles.'],
      links: 'Mouth → pharynx → sucking stomach → midgut and caeca.',
      role: 'Lets the spider feed on prey much larger than its mouth without chewing.',
    },
    Gut: {
      what: 'The midgut and its branching caeca (pouches), which reach into the leg bases and fill much of the opisthosoma.',
      how: ['Liquid food passes from the sucking stomach.', 'Caecal cells finish digestion inside the cells and absorb nutrients.', 'The large caeca store food, so spiders can survive weeks or months without eating.'],
      links: 'Sucking stomach → midgut → caeca (prosoma and opisthosoma) → stercoral pocket → anus.',
      role: 'Storage capacity suits an ambush lifestyle with irregular meals.',
    },
    Heart: {
      what: 'A tubular heart in the top of the opisthosoma, with several pairs of ostia.',
      how: ['Hemolymph enters through the ostia.', 'Contractions pump it forward to the prosoma through an anterior aorta.', 'Hemocyanin (a copper-based pigment) in the hemolymph carries oxygen from the book lungs.'],
      links: 'Book lungs → pericardial sinus → ostia → heart → aorta → prosoma and legs.',
      role: 'Hemolymph pressure also extends the legs hydraulically, because spiders have no extensor muscles at some leg joints.',
    },
    BookLung: {
      what: 'An air chamber holding 10–100+ thin, hemolymph-filled plates (lamellae) stacked like the pages of a book.',
      how: ['Air enters through a slit (spiracle) on the underside of the opisthosoma.', 'Struts keep the air spaces open between the lamellae.', 'O₂ diffuses into the hemolymph inside each lamella and travels to the heart.'],
      links: 'Ventral slit → atrium → lamellae → pulmonary veins → pericardial sinus → heart.',
      role: 'Probably evolved from the book gills of aquatic ancestors (like horseshoe crabs): an internal surface that does not dry out on land.',
    },
    MalpighianTubules: {
      ...shared.malpighian,
      what: 'Blind tubules from the midgut–hindgut junction (arising from the endoderm in arachnids, unlike in insects) that filter waste from the hemolymph.',
      role: 'They excrete guanine, very insoluble and nearly dry, which saves water. Spiders also use guanine crystals as white pigment.',
    },
    CoxalGlands: {
      what: 'Paired sac-like glands (from nephridia) that open at the bases (coxae) of the first or third walking legs.',
      how: ['A thin-walled end sac filters hemolymph.', 'A coiled tubule (labyrinth) takes back salts and useful solutes.', 'The final fluid leaves through a pore at the leg base.'],
      links: 'Hemolymph → end sac → labyrinth → coxal pore.',
      role: 'Balance salts and water. Most important in species that take in a lot of fluid (e.g. ticks after a blood meal).',
    },
    BookGills: {
      what: 'Five pairs of flap-like appendages under the opisthosoma of the horseshoe crab, each carrying about 100 thin lamellae, like the pages of a book.',
      how: ['The flaps beat rhythmically, pumping water over the lamellae.', 'Oxygen diffuses into hemolymph flowing inside each lamella.', 'The same beating flaps let young horseshoe crabs swim upside down.'],
      links: 'Opisthosomal appendages → lamellae → branchial veins → pericardial sinus → heart.',
      role: 'Considered the aquatic forerunner of the spider\'s book lung: the same stacked-page design, open to water instead of air.',
    },
    LimulusGut: {
      what: 'A gut with a surprising route: the mouth sits between the leg bases, the oesophagus runs forward and up to a grinding gizzard, then the intestine runs back to the anus.',
      how: ['Spiny leg bases (gnathobases) crush clams and worms and push them to the mouth.', 'The muscular, cuticle-lined gizzard grinds the food and spits out shell bits.', 'The midgut and hepatopancreas digest and absorb.'],
      links: 'Mouth (between legs) → oesophagus → gizzard → midgut + hepatopancreas → intestine → anus at the telson base.',
      role: 'Chewing with the legs means the animal eats while it walks over the sea floor.',
    },
    DigestiveGland: {
      what: 'The hepatopancreas: a large branched digestive gland filling much of the prosoma around the gut.',
      how: ['It secretes digestive enzymes.', 'Its cells absorb nutrients.', 'It stores reserves for long fasts and for moulting.'],
      links: 'Opens into the midgut through paired ducts.',
      role: 'Large reserves let horseshoe crabs survive months without food.',
    },
    LimulusHeart: {
      what: 'A long tubular heart along the midline of the prosoma and opisthosoma, with eight pairs of ostia.',
      how: ['Hemolymph enters through the ostia.', 'Arteries carry it forward into the prosoma and legs.', 'Hemocyanin, a copper protein, carries oxygen and turns the blood blue when oxygenated.'],
      links: 'Book gills → pericardial sinus → ostia → heart → arteries → tissue sinuses.',
      role: 'Horseshoe crab blood contains amoebocytes that clot around bacterial toxins. Medicine uses this (the LAL test) to check vaccines and implants for contamination.',
    },
    LimulusBrain: {
      what: 'A nerve ring around the oesophagus, with the brain in front and ganglia fused behind it. Long optic nerves run to the lateral eyes.',
      how: ['The brain processes input from the lateral compound eyes and median ocelli.', 'At night the brain sends signals that make the eyes up to a million times more sensitive.', 'A ventral cord serves the opisthosoma.'],
      links: 'Eyes → optic nerves → brain → ring → ventral cord → gills and telson.',
      role: 'Limulus eyes are a classic model in vision research: work on them helped earn a Nobel Prize in 1967.',
    },
    SilkGlands: {
      what: 'Several types of glands in the opisthosoma, each making a different silk protein (spidroin).',
      how: ['Liquid silk dope is stored in the gland.', 'As it is pulled down a tapering duct, ions are removed and the proteins line up into solid fibre.', 'It leaves through the spigots on the spinnerets.'],
      links: 'Silk glands → ducts → spinneret spigots.',
      role: 'Silk serves for prey capture, egg sacs, safety lines and ballooning. Dragline silk is tougher than steel by weight.',
    },
  },

  crustacea: {
    Gills: {
      what: 'Feathery branchiae attached to the bases of the thoracic legs, inside a gill chamber covered by the sides of the carapace.',
      how: ['The scaphognathite (a flap on the 2nd maxilla) beats to pull water forward through the chamber.', 'Water flows over thin filaments, where O₂ diffuses into the hemolymph.', 'Hemocyanin carries the oxygen to the heart through branchial veins.'],
      links: 'Water in at leg bases → gill filaments → out near the mouth; afferent sinus → gills → pericardial sinus → heart.',
      role: 'Protected inside the carapace, so they work in currents. Crabs keep them moist to make short trips on land.',
    },
    GreenGlands: {
      what: 'Antennal glands: paired excretory organs at the bases of the second antennae. Named for their greenish colour in lobsters.',
      how: ['The end sac filters hemolymph under pressure.', 'The labyrinth and nephridial canal take back glucose, amino acids and salts.', 'Urine is stored in a bladder and released through a pore at the antenna base.'],
      links: 'Hemolymph → end sac → labyrinth → bladder → excretory pore (antenna base).',
      role: 'Mainly osmoregulation. Most ammonia actually leaves through the gills; freshwater species make dilute urine to get rid of excess water.',
    },
    Stomach: {
      what: 'A two-chambered foregut. The cardiac stomach holds the gastric mill; the pyloric stomach works as a filter.',
      how: ['Calcified teeth in the gastric mill grind food, worked by muscles from the carapace.', 'Bristle filters in the pyloric chamber sort fine particles.', 'Fine particles go to the hepatopancreas; coarse material goes on to the intestine.'],
      links: 'Mouth → oesophagus → cardiac stomach → pyloric stomach → hepatopancreas / intestine.',
      role: 'Grinding inside the body means the mouthparts only need to tear, so decapods can eat hard and varied food.',
    },
    Hepatopancreas: {
      what: 'A large digestive gland made of many blind tubules; the main site of digestion and absorption.',
      how: ['It secretes enzymes into the stomach.', 'Tubule cells absorb nutrients and store fat and glycogen.', 'It also detoxifies and builds up calcium reserves before a moult.'],
      links: 'Connected to the pyloric stomach on both sides; fills much of the cephalothorax.',
      role: 'Stored reserves carry the animal through moults, when it cannot feed and its new shell is soft.',
    },
    Gut: {
      what: 'A straight intestine running through the muscular abdomen to the anus on the telson.',
      how: ['A short midgut absorbs nutrients.', 'The cuticle-lined hindgut takes back water and ions.', 'Faeces leave at the telson.'],
      links: 'Pyloric stomach → midgut → hindgut (through the abdomen) → anus.',
      role: 'Keeping the gut slim leaves room for the large tail muscles that power the escape tail-flip.',
    },
    Heart: {
      what: 'A compact single-chamber heart in a pericardial sinus at the top of the cephalothorax.',
      how: ['Hemolymph enters through 3 pairs of ostia.', 'Seven arteries carry it to the head, abdomen and limbs.', 'It drains into sinuses, passes through the gills and returns to the heart.'],
      links: 'Pericardial sinus → ostia → heart → arteries → tissue sinuses → gills → heart.',
      role: 'Routing all blood through the gills before it returns gives decapods an efficient, partly directed open circulation.',
    },
    NerveCord: {
      ...shared.ventralNerve,
      links: 'Supra-oesophageal ganglion (brain) ↔ connectives ↔ sub-oesophageal ganglion → ventral cord with a ganglion per segment → abdominal ganglia.',
      role: 'Lateral giant fibres in the cord trigger the lightning-fast tail-flip escape in under 20 ms.',
    },
  },

  myriapoda: {
    Gut: {
      ...shared.gut,
      what: 'A straight tube running the full length of the trunk, from the mouth to the anus on the last segment.',
      role: 'Simple and efficient for a predator (centipedes) or a slow detritivore (millipedes) that eats constantly.',
    },
    Heart: {
      ...shared.insectHeart,
      what: 'A long dorsal heart running the length of the trunk, with a pair of ostia in almost every segment.',
      links: 'Ostia (every segment) → dorsal heart → aorta and segmental arteries → body sinuses.',
      role: 'A long heart matches the long body, so hemolymph reaches every leg segment.',
    },
    NerveCord: {
      ...shared.ventralNerve,
      role: 'One ganglion per segment coordinates the wave-like leg rhythm that lets dozens of legs move without tripping.',
    },
    TracheaSystem: {
      what: 'Paired spiracles on most trunk segments lead into branching air tubes. In scolopendrid centipedes the tubes link up between segments.',
      how: ['Air enters through spiracles on the sides of the segments.', 'Tracheae branch to the muscles and organs of that region.', 'Gases diffuse at the tracheole tips.'],
      links: 'Segmental spiracles → tracheal tufts / anastomosing tubes → tissues.',
      role: 'Most spiracles cannot close and the cuticle is not waxy, so myriapods lose water fast and stay in damp microhabitats.',
    },
    MalpighianTubules: {
      ...shared.malpighian,
      what: 'One or two pairs of long thin tubules opening at the midgut–hindgut junction.',
      role: 'They excrete uric acid or ammonia depending on species and humidity. Millipedes in damp soil can afford more ammonia.',
    },
    DefenceGlands: {
      label: 'Defence (repugnatorial) glands',
      what: 'Paired chemical glands in most trunk rings, opening on the flanks through ozopores.',
      how: ['When disturbed, muscles squeeze the gland sacs.', 'An irritating fluid (benzoquinones, or cyanide-producing compounds in some species) oozes or sprays out.', 'Many millipedes also coil into a tight spiral, hiding the head and legs.'],
      links: 'Gland sac → duct → ozopore on the side of the ring.',
      role: 'Slow millipedes cannot run, so chemistry is their defence. Some monkeys and birds rub millipedes on their fur or feathers as insect repellent.',
    },
    VenomGlands: {
      what: 'Glands inside the forcipules (the first trunk legs, turned into venom claws) that make a protein-rich venom.',
      how: ['Muscles squeeze the gland.', 'Venom flows down a duct inside the claw.', 'It is injected through a pore near the sharp tip as the forcipules close on prey.'],
      links: 'Venom gland → duct → pore at the forcipule tip.',
      role: 'Lets centipedes overpower prey their own size, including insects, spiders and even small vertebrates.',
    },
  },

  trilobitomorpha: {
    Gill_Branches: {
      label: 'Gill branches (exopodites)',
      what: 'The upper (outer) branch of each two-branched leg, carrying rows of thin filaments. Preserved in exceptional fossils such as Olenoides and Triarthrus.',
      how: ['Filaments stuck out into the water under the pleural lobes.', 'Leg movement probably passed water over them.', 'Oxygen diffused across the thin cuticle into the hemolymph.'],
      links: 'Walking leg base (coxa) → exopodite shaft → filament comb; hemolymph lacunae inside.',
      role: 'Combining walking and breathing on one limb, so breathing kept pace with activity. Recent fossil work suggests the filaments were used for respiration.',
      inferred: true,
    },
    Gut: {
      what: 'A straight digestive tract from a mouth under the hypostome (a plate beneath the glabella) to the anus in the pygidium.',
      how: ['Food was moved forward by the leg bases (gnathobases) to the mouth.', 'It passed through a crop or stomach in the cephalon.', 'Digestion and absorption happened along the axial lobe.'],
      links: 'Mouth (under the hypostome) → stomach → intestine along the axial lobe → anus.',
      role: 'Different gut shapes show different diets: predators and scavengers vs. sediment and particle feeders.',
      inferred: true,
    },
    Stomach: {
      what: 'An enlarged foregut chamber under the glabella. Its position is shown by muscle scars on the glabella and gut traces in fossils.',
      how: ['Food from the mouth entered the stomach.', 'Muscles attached to the glabella may have worked it.', 'Paired digestive caeca in some species branched off it.'],
      links: 'Mouth → stomach (under the glabella) → intestine; caeca branching under the cephalon in some taxa.',
      role: 'A large glabella usually means a large stomach, a clue to how each trilobite fed.',
      inferred: true,
    },
    Heart: {
      what: 'A tubular dorsal heart running inside the axial lobe, inferred from living arthropods.',
      how: ['Hemolymph entered through ostia.', 'It was pumped forward to the cephalon.', 'It drained back through open sinuses, including those of the gill branches.'],
      links: 'Gill branches → sinuses → ostia → dorsal heart → cephalon.',
      role: 'An open circulation like that of all living arthropods, suited to the low oxygen demand of a bottom-dweller.',
      inferred: true,
    },
    Nephridia: {
      label: 'Nephridia (excretory glands)',
      what: 'Segmental excretory glands near the limb bases, like the coxal and antennal glands of living arthropods. Inferred, not directly fossilised.',
      how: ['An end sac filtered hemolymph.', 'A coiled duct adjusted the salt content.', 'Waste was released into the seawater near the leg bases.'],
      links: 'Hemolymph → end sac → duct → pore near the coxa.',
      role: 'In seawater, ammonia could simply diffuse away, so a simple filtering system was enough.',
      inferred: true,
    },
    Brain: {
      what: 'Fused cerebral ganglia in the cephalon, serving the eyes and antennae. Nervous tissue is preserved in a few Cambrian relatives.',
      how: ['Optic lobes processed images from the compound eyes.', 'The front part handled the antennae.', 'A ventral nerve cord ran back to each leg pair.'],
      links: 'Eyes → optic lobes → brain → connectives → ventral cord → legs.',
      role: 'Trilobites had some of the earliest complex eyes, with lenses made of calcite crystal. A capable brain handled that visual input.',
      inferred: true,
    },
  },
};

export const REGIONS = {
  hexapoda: {
    Shell_Head: { label: 'Head capsule', what: 'A rigid capsule of fused segments carrying the antennae, compound eyes and mouthparts.', how: ['Sensory input from the antennae and eyes goes to the brain inside.', 'Strong muscles anchored inside work the mandibles.', 'The neck membrane lets the head turn.'], links: 'Neck (cervix) → prothorax; houses the brain and foregut.', role: 'A fused capsule makes a stiff base for powerful biting mouthparts.' },
    Shell_Thorax: { label: 'Thorax', what: 'The movement centre: three segments (pro-, meso-, metathorax), each with a pair of legs; the last two usually carry wings.', how: ['Flight muscles fill the thorax.', 'They deform the thoracic box to beat the wings (indirect flight) or pull on wing bases (direct flight).', 'Leg muscles run from the thoracic plates (sternites) to the legs.'], links: 'Head ↔ thorax ↔ abdomen; 6 legs, 4 wings, 2 thoracic spiracle pairs.', role: 'Putting all locomotion in one tagma made insect flight possible.' },
    Shell_Abdomen: { label: 'Abdomen', what: 'Up to 11 segments with no walking legs, holding most of the gut, the Malpighian tubules, the heart and the reproductive organs.', how: ['Telescoping membranes let it expand after feeding or when full of eggs.', 'Muscles pump it to ventilate the tracheae.', 'The last segments carry the genitalia and cerci.'], links: 'Thorax → abdominal segments with spiracles → genitalia.', role: 'Leaving legs off the abdomen keeps it flexible for breathing, egg-laying and storage.' },
    Shell_Elytra: { label: 'Elytra (hardened forewings)', what: 'Beetle forewings hardened into protective covers.', how: ['At rest they close over the hindwings and abdomen.', 'In flight they lift and hold still while the hindwings do the work.', 'The space beneath traps humid air near the spiracles.'], links: 'Mesothorax → elytra; hindwings fold under them.', role: 'Protection plus less water loss: one reason beetles are so diverse.', system: 'exoskeleton' },
    Shell_Legs: { label: 'Jointed legs', what: 'Three pairs of jointed legs (coxa, trochanter, femur, tibia, tarsus) on the thorax.', how: ['Muscles inside each segment pull across the joints.', 'The legs move in an alternating tripod: three on the ground at all times.', 'Tarsal claws and pads grip surfaces.'], links: 'Thoracic sternites → coxa → … → tarsal claws.', role: 'The tripod gait is very stable. Legs are modified for jumping, digging, swimming or grabbing prey.' },
    Shell_Antennae: { label: 'Antennae', what: 'A single pair of segmented sensory feelers on the head.', how: ['Thousands of sensilla detect odours, touch and humidity.', 'Johnston\'s organ at the base senses vibration and wind.'], links: 'Head capsule → scape → pedicel → flagellum.', role: 'Finding food, mates (pheromones) and egg-laying sites.' },
    Shell_Mandibles: { label: 'Mandibles', what: 'Paired, heavily sclerotised jaws that move sideways.', how: ['Large muscles in the head close them.', 'Teeth and grinding surfaces cut and crush food.'], links: 'Head capsule; work with the maxillae and labium.', role: 'Chewing mouthparts are the ancestral insect type; others evolved into sucking, piercing or lapping forms.' },
    Shell_CompoundEyes: { label: 'Compound eyes', what: 'Eyes made of hundreds to thousands of ommatidia, each a separate light-sensing unit.', how: ['Each ommatidium has its own lens and photoreceptors.', 'The brain builds a mosaic image from them.', 'They are very good at detecting motion.'], links: 'Ommatidia → optic lobes of the brain.', role: 'Wide field of view and fast flicker detection for flight and escape.' },
    Shell_Spiracles: { label: 'Spiracles', what: 'Valved breathing pores on the sides of the thorax and abdomen.', how: ['Muscles open and close the valves.', 'Air enters the tracheal trunks.', 'Keeping them closed between breaths cuts water loss.'], links: 'Spiracles → tracheal trunks → tracheoles.', role: 'Controlling the openings lets insects breathe without drying out.', system: 'respiration' },
    Shell_Hindwings: { label: 'Hindwings', what: 'Membranous flight wings stiffened by veins.', how: ['They unfold from under the elytra.', 'Thoracic muscles beat them up to hundreds of times per second.'], links: 'Metathorax → wing hinge; veins carry hemolymph, nerves and tracheae.', role: 'Flight for dispersal, escape and finding mates.' },
    Shell_WingVeins: { label: 'Wing veins', what: 'Hollow, stiff ribs that support the wing membrane.', how: ['They make the wing a light, rigid frame.', 'They carry hemolymph, nerves and tracheae through the wing.'], links: 'Wing base → vein network.', role: 'Vein patterns are used to identify insect families.' },
  },
  chelicerata: {
    Shell_Cephalothorax: { label: 'Cephalothorax (prosoma)', what: 'The front tagma, covered by a single shield (carapace). It carries the eyes, chelicerae, pedipalps and all 8 legs.', how: ['Leg and sucking-stomach muscles attach inside.', 'The brain sits here, close to all the limbs.', 'Hemolymph pressure from here extends the legs.'], links: 'Narrow pedicel → opisthosoma.', role: 'Puts sensing, feeding and walking in one compact unit.' },
    Shell_Abdomen: { label: 'Opisthosoma (abdomen)', what: 'The rear tagma, soft and unsegmented in most spiders. It holds the book lungs, heart, gut caeca, silk glands and reproductive organs.', how: ['It expands after a large meal.', 'Book lung slits and spinnerets open on the underside.'], links: 'Pedicel → opisthosoma → spinnerets.', role: 'Flexible storage space for food and eggs, and a factory for silk.' },
    Shell_Legs: { label: 'Walking legs & pedipalps', what: 'Four pairs of 7-segment walking legs, plus a pair of leg-like pedipalps in front.', how: ['Flexor muscles bend the legs; hemolymph pressure straightens them.', 'Slit sensilla detect vibration.', 'Male pedipalps are modified to transfer sperm.'], links: 'Prosoma → coxae → … → tarsal claws.', role: 'Sensing vibration in webs and handling prey.' },
    Shell_Fangs: { label: 'Chelicerae (fangs)', what: 'The first pair of appendages: a stout base plus a hinged fang, with a venom duct opening at the tip.', how: ['The fang swings into the prey.', 'Venom from the glands is injected.', 'The chelicerae also tear and mash prey.'], links: 'In front of the mouth; venom glands in the base or prosoma.', role: 'Defining feature of the subphylum. Pincers in scorpions and mites, fangs in spiders.' },
    Shell_Prosoma: { label: 'Prosoma (horseshoe shield)', what: 'The domed, horseshoe-shaped front shield that gives the animal its name. It covers the eyes, mouth, chelicerae and five leg pairs.', how: ['Its front edge acts as a plough, pushing through mud.', 'It is moulted whole, splitting along the front edge.'], links: 'Hinge → opisthosoma.', role: 'A wide, low shield keeps the animal stable in surf and hides the soft underside.' },
    Shell_Opisthosoma: { label: 'Opisthosoma (abdomen)', what: 'The hinged rear shield, with movable spines along its edges and the book gills underneath.', how: ['A hinge lets it bend against the prosoma.', 'Muscles here move the gill flaps.'], links: 'Prosoma ↔ hinge ↔ opisthosoma → telson.', role: 'Protects the delicate book gills.' },
    Shell_MarginalSpines: { label: 'Marginal spines', what: 'Movable spines along the edges of the opisthosoma.', how: ['Muscles can raise them.'], links: 'Opisthosoma edges.', role: 'Defence, and help when the animal digs.' },
    Shell_Telson: { label: 'Telson (tail spike)', what: 'A long, movable spike at the end of the body. Not a weapon.', how: ['Muscles swing it in all directions.', 'Pressed into the sand, it levers the animal right side up.'], links: 'Opisthosoma → telson; the anus opens at its base.', role: 'Without the telson, an overturned horseshoe crab can die on the beach.' },
    Shell_LateralEyes: { label: 'Lateral compound eyes', what: 'Two large compound eyes on the sides of the shield, each with about 1,000 ommatidia, plus small median ocelli in front.', how: ['Each ommatidium has its own lens and receptor.', 'Nerve signals between neighbours sharpen edges (lateral inhibition).'], links: 'Optic nerves → brain.', role: 'They help males find mates on dim spawning beaches.' },
    Shell_LimulusLegs: { label: 'Chelicerae & walking legs', what: 'A pair of small chelicerae and five leg pairs, all on the prosoma. The last pair (pushers) ends in leaf-like blades.', how: ['Spiny leg bases (gnathobases) chew food as the legs move.', 'The pusher legs shove against mud for digging and walking.'], links: 'Prosoma underside → coxae (gnathobases) → claws.', role: 'Walking, digging and chewing all done by the same legs.' },
    Shell_Spinnerets: { label: 'Spinnerets', what: 'Finger-like appendages at the tip of the opisthosoma, covered in silk spigots.', how: ['Each spigot connects to one silk gland.', 'The legs pull out and combine strands.'], links: 'Silk glands → spigots.', role: 'Modified opisthosomal limbs that make all silk-based behaviour possible.' },
    Shell_Eyes: { label: 'Simple eyes (ocelli)', what: 'Usually 8 single-lens eyes on the carapace.', how: ['The main eyes form images; the secondary eyes detect motion and dim light.'], links: 'Optic nerves → brain.', role: 'Jumping spiders use their huge front eyes for sharp, depth-perceiving vision.' },
  },
  crustacea: {
    Shell_Carapace: { label: 'Carapace & abdominal plates', what: 'The calcified cuticle: a carapace over the cephalothorax and gill chambers, then the jointed plates (tergites) of the abdomen.', how: ['Calcium carbonate hardens the chitin.', 'Before moulting, calcium is taken back and stored.', 'After moulting, the soft new shell expands and is recalcified.'], links: 'Covers the gills at the sides; abdomen ends in the telson + uropods (tail fan).', role: 'Strong armour, at the cost of moulting periods when the animal is vulnerable.' },
    Shell_Sternum: { label: 'Sternal plates', what: 'Plates on the underside of the cephalothorax, between the leg bases.', how: ['They anchor the leg muscles.', 'The nerve cord runs just above them.'], links: 'Leg bases (coxae) on each side.', role: 'A rigid frame for the walking legs.' },
    Shell_Chelipeds: { label: 'Chelipeds (claws)', what: 'The first pair of walking legs, enlarged into pincers. Lobsters have a heavy crusher claw and a slimmer cutter claw.', how: ['A huge closer muscle in the claw base pulls the movable finger shut.', 'Teeth crush shells or slice flesh.'], links: 'Thorax → cheliped segments → fixed and movable fingers.', role: 'Feeding, defence and display.' },
    Shell_WalkingLegs: { label: 'Walking legs', what: 'Four more pairs of thoracic legs (decapod = 10 legs, counting the claws).', how: ['They walk the animal along the sea floor.', 'Gills attach at their bases.'], links: 'Thorax → coxa (+ gill) → dactyl.', role: 'Shows the "one limb, many jobs" crustacean pattern: walking and gill support.' },
    Shell_Antennae: { label: 'Antennae', what: 'Two pairs: short branched antennules and long antennae.', how: ['Antennules smell chemicals in the water and help with balance (statocyst).', 'Antennae feel ahead in the dark.'], links: 'Head; the green glands open at the antenna base.', role: 'Two antenna pairs is a key feature of Crustacea.' },
    Shell_Swimmerets: { label: 'Swimmerets (pleopods)', what: 'Paired biramous limbs under the abdomen.', how: ['They beat in a wave to swim and move water.', 'Females carry eggs on them.', 'The first pair is modified for mating in males.'], links: 'Abdominal segments → pleopods.', role: 'A clear example of two-branched (biramous) appendages.' },
    Shell_Eyes: { label: 'Stalked compound eyes', what: 'Compound eyes on movable stalks.', how: ['The stalks swivel for a wide view.', 'They hold hormone glands that help control moulting.'], links: 'Optic nerves → brain; the X-organ sinus gland is in the stalk.', role: 'Vision plus hormone control in one structure.' },
  },
  myriapoda: {
    Shell_Head: { label: 'Head', what: 'A flattened head capsule with one pair of antennae, mandibles and two pairs of maxillae.', how: ['The antennae probe the ground ahead.', 'The mouthparts handle prey held by the forcipules.'], links: 'Head → forcipular segment → trunk.', role: 'Mostly a sensing and feeding unit; many centipedes are blind or have few ocelli.' },
    Shell_Trunk: { label: 'Trunk segments', what: 'A long series of similar segments, each with plates on top (tergites) and below (sternites).', how: ['Flexible membranes between plates allow side-to-side bending.', 'Fast species have alternating long and short tergites to reduce body wobble.'], links: 'Each segment: legs, spiracles (most), ostia, ganglion.', role: 'Repeating segments let the animal slip through soil and leaf litter.' },
    Shell_Legs: { label: 'Walking legs', what: 'One pair per segment in centipedes (15 to 191 pairs, always an odd number of pairs).', how: ['Waves of leg movement run along the body.', 'The legs get longer toward the rear so they do not trip over each other.'], links: 'Segment sternites → legs; the last pair is long and sensory.', role: 'Speed and grip in tight spaces.' },
    Shell_Antennae: { label: 'Antennae', what: 'One pair of many-segmented sensory antennae.', how: ['They detect touch and chemicals.'], links: 'Head → brain.', role: 'The main sense for animals living in the dark.' },
    Shell_Collum: { label: 'Collum', what: 'The first trunk ring behind the head: a large, legless collar plate.', how: ['It shields the neck and the back of the head.'], links: 'Head → collum → diplosegments.', role: 'Protects the head when the millipede pushes through soil.' },
    Shell_Diplosegments: { label: 'Diplosegments', what: 'Rings made of two fused segments, so each ring carries two pairs of legs, two pairs of spiracles and two pairs of ostia.', how: ['Calcified rings telescope into each other.', 'Many species coil into a tight spiral when threatened.'], links: 'Each ring: 2 leg pairs, spiracles, ozopores, ganglia.', role: 'Strong, calcified rings act like a battering ram for pushing through leaf litter and soil.' },
    Shell_MillipedeLegs: { label: 'Legs (2 pairs per ring)', what: 'Short legs tucked under the body, two pairs on each diplosegment. Some millipedes have more than 1,000 legs.', how: ['Waves of leg movement run from tail to head.', 'Many legs push together, giving strong but slow pushing power.'], links: 'Sternites → legs; the spiracles open beside the leg bases.', role: 'Built for pushing power, not speed: the opposite of centipedes.' },
    Shell_Ozopores: { label: 'Ozopores', what: 'Small openings on the sides of the rings, the outlets of the defence glands.', how: ['Defensive chemicals ooze or spray out of them when the animal is disturbed.'], links: 'Defence glands → ozopores.', role: 'Chemical defence for a slow-moving animal.' },
    Shell_Forcipules: { label: 'Forcipules (venom claws)', what: 'The first trunk legs turned into curved venom claws that reach forward under the head.', how: ['They close like pincers on prey.', 'Venom is injected from glands inside.'], links: 'First trunk segment → claws; venom glands inside.', role: 'Unique to centipedes (Chilopoda); makes them effective predators.' },
    Shell_Mouthparts: { label: 'Mouthparts', what: 'Mandibles plus two pairs of maxillae.', how: ['They cut up and handle prey.'], links: 'Head → foregut.', role: 'Same basic set as insects, a sign of the shared mandibulate ancestry.' },
    Shell_Eyes: { label: 'Ocelli', what: 'Groups of simple eyes (absent in many centipedes).', how: ['They detect light and dark.'], links: 'Optic nerves → brain.', role: 'Help the animal avoid light, which means drier and more exposed places.' },
    Shell_Spiracles: { label: 'Spiracles', what: 'Breathing openings on the sides of most trunk segments.', how: ['Air enters the tracheae.', 'Most cannot close fully.'], links: 'Spiracles → tracheae.', role: 'Constant water loss ties myriapods to damp habitats.', system: 'respiration' },
  },
  trilobitomorpha: {
    Tril_Cephalon: { label: 'Cephalon (head shield)', what: 'A fused head shield carrying the eyes, glabella, and underneath, the hypostome and antennae.', how: ['Facial sutures split during moulting so the animal could pull free.', 'The pointed back corners extend into genal spines.'], links: 'Cephalon → thorax (articulated segments).', role: 'Protects the brain, stomach and eyes; shapes range from smooth and burrowing to spiny.' },
    Tril_CephalonRim: { label: 'Cephalic border', what: 'The raised rim around the cephalon.', how: ['Stiffened the shield.', 'The doublure (folded-under edge) supported the underside.'], links: 'Part of the cephalon.', role: 'Strengthened the head for ploughing through sediment.' },
    Tril_Glabella: { label: 'Glabella', what: 'The raised middle part of the cephalon, above the stomach.', how: ['Grooves on it mark muscle attachment points.', 'Its size reflected the stomach underneath.'], links: 'Continues back as the axial lobe.', role: 'Its shape is a main clue for trilobite classification and diet.' },
    Tril_AxialLobe: { label: 'Axial lobe', what: 'The raised central lobe running along the body, one of the three lobes that gave trilobites their name.', how: ['It housed the gut, heart and nerve cord.', 'Leg muscles attached under it.'], links: 'Glabella → axial lobe → pygidial axis.', role: 'The protected core of the body.' },
    Tril_PleuralLobes: { label: 'Thorax (pleural lobes)', what: 'The flat side lobes of the jointed thoracic segments, which covered the legs and gill branches.', how: ['Joints between segments let many species roll up (enroll) like a pill bug.'], links: 'Axial lobe ↔ pleurae on each side; legs underneath.', role: 'Rolling up protected the soft underside from predators.' },
    Tril_Pygidium: { label: 'Pygidium (tail shield)', what: 'A tail shield made of several fused segments.', how: ['It locked against the cephalon when the animal rolled up.'], links: 'Thorax → pygidium; the anus opens beneath.', role: 'Larger pygidia were a later evolutionary trend that made rolling up easier.' },
    Tril_PygidiumAxis: { label: 'Pygidial axis', what: 'The continuation of the axial lobe into the pygidium.', how: ['Ring furrows show the fused segments.'], links: 'Axial lobe → pygidial axis.', role: 'Counting the rings helps identify species.' },
    Tril_Eye: { label: 'Compound eye (calcite lenses)', what: 'Compound eyes whose lenses were single calcite crystals, the oldest well-preserved visual system known.', how: ['Each crystal was aligned so light passed along its optic axis without splitting into a double image.', 'Phacops-type eyes had large separate lenses with corrected focus.'], links: 'Eyes → optic lobes → brain.', role: 'Good vision for spotting predators and mates on the sea floor.' },
    Tril_GenalSpine: { label: 'Genal spine', what: 'A spine extending back from each corner of the cephalon.', how: ['It helped keep the animal stable on soft mud.', 'It made the trilobite harder to swallow.'], links: 'Free cheek → genal spine.', role: 'Defence and support on soft sediment.' },
    Tril_Antenna: { label: 'Antennae', what: 'A single pair of long, many-segmented antennae from under the cephalon (preserved in exceptional fossils).', how: ['Touch and smell sensing in front of the animal.'], links: 'Under the hypostome → brain.', role: 'One antenna pair, like insects and myriapods, but trilobites are a separate early branch.' },
    Tril_WalkingLegs: { label: 'Biramous legs', what: 'Two-branched legs under each segment: an inner walking branch (endopod) and an outer gill branch (exopod).', how: ['The endopods walked.', 'Spiny leg bases (gnathobases) passed food forward to the mouth.'], links: 'Coxa → endopod (walking) + exopod (gills).', role: 'Walking, feeding and breathing all on one limb.' },
  },
};

// ---------------------------------------------------------------- Blender models, batch 1 (beetle, butterfly, ant, spider, crab)
Object.assign(ORGANS.hexapoda, {
  Brain: {
    what: 'The insect brain: three fused ganglion pairs above the gut in the head, with large optic lobes beside them.',
    how: ['Optic lobes process the compound eyes.', 'Antennal lobes sort smells.', 'Mushroom bodies combine senses and store memories.'],
    links: 'Eyes and antennae → brain → connectives around the gut → ventral nerve cord.',
    role: 'Small but capable: it handles navigation, learning and complex behaviour.',
  },
  FlightMuscles: {
    what: 'Two sets of large muscles filling the thorax: dorsal-longitudinal and dorso-ventral bundles.',
    how: ['They do not pull on the wings directly in most insects.', 'They take turns squeezing the thorax lengthwise and top-to-bottom.', 'The springy thorax wall flips the wings up and down.'],
    links: 'Thoracic walls (tergum ↔ sternum); tracheae deliver oxygen straight into the fibres.',
    role: 'Among the most active muscles in the animal world, which is why flight needs tracheae, not blood, for oxygen.',
  },
  Crop: {
    what: 'A thin-walled, stretchy pouch off the foregut that stores nectar.',
    how: ['Nectar sucked up the proboscis is stored here first.', 'A valve lets small amounts pass on into the midgut for digestion.'],
    links: 'Proboscis → sucking pump → oesophagus → crop → midgut.',
    role: 'Lets a butterfly drink fast at a flower and digest later.',
  },
  CibarialPump: {
    what: 'A muscular sucking pump in the head at the base of the proboscis.',
    how: ['Dilator muscles attached to the head capsule pull its roof up.', 'The drop in pressure draws nectar up the proboscis.', 'Relaxing pushes it on to the oesophagus.'],
    links: 'Proboscis → sucking pump → oesophagus.',
    role: 'Turns a passive tube into a working drinking straw.',
  },
  SocialStomach: {
    what: 'The crop of an ant, often called its social stomach: a storage sac in the gaster that is not used for the ant\'s own digestion.',
    how: ['Liquid food collects here behind a valve (the proventriculus).', 'The ant can bring it back up and feed it to nestmates mouth-to-mouth (trophallaxis).', 'Only what passes the valve is digested by the ant itself.'],
    links: 'Mouth → oesophagus through the petiole → crop → proventriculus → midgut.',
    role: 'Turns each worker into a food carrier for the whole colony.',
  },
  VenomGland: {
    what: 'A gland and reservoir at the tip of the gaster. In carpenter ants it makes formic acid.',
    how: ['Paired gland tubes make the venom.', 'It is stored in a reservoir.', 'Carpenter ants have no sting: they spray the acid through a small opening (the acidopore).'],
    links: 'Gland tubes → reservoir → acidopore (or sting in other ants).',
    role: 'Defence and attack. The sting of bees and wasps is the same organ, a modified egg-laying tube.',
  },
});
Object.assign(ORGANS.chelicerata, {
  VenomGlands: {
    what: 'A pair of venom glands in the chelicerae, extending back into the prosoma in most spiders.',
    how: ['Muscles around the gland squeeze it.', 'Venom flows through a duct to an opening near the fang tip.', 'It paralyses prey and starts digesting it.'],
    links: 'Gland → duct through the chelicera → fang tip.',
    role: 'Lets a small predator quickly overpower large, struggling prey.',
  },
});
Object.assign(ORGANS.crustacea, {
  ThoracicGanglion: {
    what: 'In crabs the ventral nerve cord is fused into one large ganglion mass in the middle of the body.',
    how: ['Nerves radiate out to the mouthparts, claws and all eight walking legs.', 'Connectives run forward around the gut to the brain.'],
    links: 'Brain ↔ connectives ↔ thoracic ganglion → leg nerves.',
    role: 'A compact control centre matches the compact crab body plan and its sideways walk.',
  },
  Brain: {
    what: 'The crustacean brain (supra-oesophageal ganglion) at the front of the body, near the eyes.',
    how: ['It receives the optic nerves and antenna nerves.', 'Connectives join it to the ganglion below the gut.'],
    links: 'Eyes and antennae → brain → thoracic ganglion.',
    role: 'Processes vision, smell and touch to steer the animal.',
  },
});
Object.assign(REGIONS.hexapoda, {
  Shell_Proboscis: { label: 'Proboscis', what: 'The butterfly mouthparts: two long maxilla halves zipped together into a drinking tube.', how: ['Blood pressure uncoils it to reach into a flower.', 'An elastic strip inside coils it back like a watch spring.', 'The sucking pump in the head draws nectar up.'], links: 'Head → proboscis; labial palps shield the coil.', role: 'Shows how the basic insect mouthpart set can be reshaped for a liquid diet.' },
  Shell_Wings: { label: 'Scaled wings', what: 'Two pairs of membranous wings covered in tiny overlapping scales (Lepidoptera = "scale wing").', how: ['Each scale is a flattened hair; pigments and microscopic ridges make the colour.', 'Hollow veins stiffen the wing and carry hemolymph, nerves and tracheae.', 'Fore- and hindwings overlap and beat together.'], links: 'Mesothorax → forewings, metathorax → hindwings; veins run from the base.', role: 'The orange-and-black pattern warns birds that monarchs are toxic.' },
  Shell_Mesosoma: { label: 'Mesosoma (thorax)', what: 'The ant "thorax": the three thoracic segments fused with the first abdominal segment (propodeum).', how: ['It carries the six legs and, in queens and males, the wings.', 'It is packed with leg muscles.'], links: 'Head ↔ mesosoma ↔ petiole ↔ gaster.', role: 'Workers have no wings, so the space is used for strong neck and leg muscles for carrying loads.' },
  Shell_Petiole: { label: 'Petiole (waist)', what: 'The narrow waist of the ant: one or two small segments, often with a raised node or scale.', how: ['It acts as a flexible joint.', 'The gaster can swing forward under the body.'], links: 'Propodeum → petiole → gaster.', role: 'Lets the ant aim its sting or acid spray, and squeeze through narrow tunnels.' },
  Shell_Gaster: { label: 'Gaster', what: 'The rounded rear part of an ant behind the waist, holding the crop, gut, heart and venom gland.', how: ['Plates telescope apart when the crop is full.', 'The acidopore or sting is at its tip.'], links: 'Petiole → gaster → acidopore.', role: 'Storage space for food the ant shares with the colony.' },
  Shell_Acidopore: { label: 'Acidopore', what: 'A small nozzle at the gaster tip, ringed with hairs, in formicine ants such as carpenter ants.', how: ['Formic acid is sprayed through it.'], links: 'Venom reservoir → acidopore.', role: 'Replaces the sting in this ant group.' },
});
Object.assign(REGIONS.chelicerata, {
  Shell_Hair: { label: 'Sensory hairs (setae)', what: 'Hairs all over the legs and body. Many are sense organs.', how: ['Trichobothria are ultra-thin hairs that bend in the slightest air movement.', 'Others sense touch and taste.'], links: 'Each hair has a nerve cell at its base.', role: 'Spiders "hear" flying insects and feel web vibrations through their hairs.' },
});
Object.assign(REGIONS.crustacea, {
  Shell_Apron: { label: 'Abdomen (apron)', what: 'The crab abdomen, small and folded forward under the body against the sternum.', how: ['It is narrow in males.', 'In females it is wide and holds thousands of eggs on the swimmerets underneath.'], links: 'Rear of the cephalothorax → folded abdomen → anus near its tip.', role: 'Tucking the abdomen away is what turned a lobster-like ancestor into a crab (carcinisation).' },
  Shell_Mouthparts: { label: 'Maxillipeds (mouthparts)', what: 'Flat outer mouthparts that close like doors over the jaws.', how: ['They hold and tear food.', 'A paddle on the second maxilla pumps water through the gill chambers.'], links: 'Head → mandibles + maxillae + maxillipeds.', role: 'The same appendages feed the crab and keep its gills ventilated.' },
});

// ---------------------------------------------------------------- Blender models, batch 2 (bee, grasshopper, scorpion, shrimp)
Object.assign(ORGANS.hexapoda, {
  HoneyStomach: {
    what: 'The honeybee crop: a stretchy sac in the front of the abdomen that carries nectar back to the hive.',
    how: ['It can hold nearly the bee\'s own body weight in nectar.', 'A valve (proventriculus) keeps the load from flowing on into the midgut.', 'Enzymes added on the way start turning nectar into honey.'],
    links: 'Tongue → oesophagus through the thorax → honey stomach → proventriculus → midgut.',
    role: 'Lets one forager carry food for the whole colony, then pass it to house bees mouth-to-mouth.',
  },
  VenomSac: {
    what: 'The venom gland and storage sac at the base of the sting.',
    how: ['Long thin gland tubes make the venom.', 'It collects in the sac.', 'When the bee stings, muscles pump venom down the sting shaft.'],
    links: 'Venom glands → venom sac → sting.',
    role: 'Colony defence. The sting is a modified egg-laying tube, so only females sting.',
  },
  CropGizzard: {
    what: 'The foregut of a plant-eating insect: a large crop that stores chewed leaves, followed by a muscular gizzard (proventriculus).',
    how: ['Leaves cut by the mandibles are stored in the crop.', 'Digestion starts here with enzymes passed forward from the midgut.', 'Hard teeth inside the gizzard grind the food and act as a valve.'],
    links: 'Mouth → oesophagus → crop → gizzard → midgut.',
    role: 'Lets a grasshopper eat fast, then process tough plant material later.',
  },
  GastricCaeca: {
    what: 'Finger-like pouches at the front of the midgut.',
    how: ['They add surface area for making enzymes and absorbing nutrients.', 'Fluid circulates between them and the midgut.'],
    links: 'Gizzard → gastric caeca + midgut.',
    role: 'Extra digestive power for a diet of leaves, which are hard to digest.',
  },
  JumpingMuscles: {
    what: 'The huge extensor muscle that fills the hind femur, with fibres angled onto a central tendon like a feather.',
    how: ['It contracts slowly while a catch at the knee holds the leg bent.', 'Energy is stored in springy cuticle at the knee.', 'Releasing the catch flicks the tibia out in a fraction of a second.'],
    links: 'Femur wall → pennate fibres → tendon → tibia.',
    role: 'A catapult: stored energy lets a grasshopper jump about 20 times its body length.',
  },
});
Object.assign(ORGANS.chelicerata, {
  NerveCord: {
    what: 'A fused brain in the prosoma, then a ventral nerve cord with ganglia that runs on into the tail.',
    how: ['The brain takes in signals from the eyes, pectines and leg hairs.', 'Ganglia in the tail segments control the strike of the sting.'],
    links: 'Eyes, pectines and legs → brain → ventral cord → tail ganglia.',
    role: 'Scorpions keep more separate ganglia than spiders, an older arrangement.',
  },
  StingVenomGlands: {
    what: 'A pair of venom glands inside the bulb of the telson, opening near the tip of the sting.',
    how: ['Muscles around each gland squeeze venom out.', 'The tail swings forward over the body to drive the sting in.'],
    links: 'Venom glands → ducts → two pores near the sting tip.',
    role: 'Used to subdue prey and for defence. Most scorpion stings are like a bee sting; a few species are dangerous.',
  },
});
Object.assign(REGIONS.hexapoda, {
  Shell_Tongue: { label: 'Tongue (glossa)', what: 'The bee\'s hairy tongue, part of a chewing-and-lapping mouthpart set.', how: ['It flicks in and out to lap up nectar.', 'Mouthpart sheaths around it form a tube.'], links: 'Head → labium → glossa.', role: 'Bees keep chewing mandibles too, for shaping wax and handling pollen.' },
  Shell_Hair: { label: 'Branched hairs', what: 'Dense hairs on the bee body. Many are feathery, with side branches.', how: ['Pollen sticks to them, helped by static electricity.', 'The legs comb it off into the pollen baskets.'], links: 'Head, thorax and abdomen → combs on the legs.', role: 'This is what makes bees such good pollinators.' },
  Shell_Sting: { label: 'Sting', what: 'A sharp shaft made of a modified egg-laying tube (ovipositor).', how: ['Two barbed lancets slide back and forth to work it into the skin.', 'In honeybees the barbs catch in mammal skin, so the sting tears off.'], links: 'Venom sac → sting shaft.', role: 'Only female bees and wasps can sting.' },
  Shell_MembraneWings: { label: 'Membranous wings', what: 'Two pairs of clear wings with a simple pattern of veins.', how: ['Tiny hooks on the hindwing edge lock onto the forewing, so both pairs beat as one.', 'They beat about 230 times a second.'], links: 'Thorax → wing hinge; veins carry hemolymph, nerves and tracheae.', role: 'Hymenoptera means "membrane wing".' },
  Shell_PollenBaskets: { label: 'Pollen baskets (corbiculae)', what: 'A smooth, concave area on the hind tibia ringed with long curved hairs, carrying a ball of packed pollen.', how: ['The bee combs pollen from its body.', 'It moistens it with nectar and presses it into the basket.'], links: 'Body hairs → combs on the legs → basket on the hind tibia.', role: 'Lets a bee carry pollen home to feed the larvae.' },
  Shell_Pronotum: { label: 'Pronotum', what: 'The saddle-shaped shield on top of the first thoracic segment, draping down the sides.', how: ['It protects the neck and the front of the thorax.', 'Muscles for the head and front legs attach inside.'], links: 'Head ↔ pronotum ↔ meso- and metathorax.', role: 'Its shape helps tell grasshopper species apart.' },
  Shell_Tegmina: { label: 'Tegmina (leathery forewings)', what: 'Narrow, toughened forewings that fold roof-like over the back.', how: ['At rest they cover and protect the hindwings.', 'In flight they open but do little of the work.'], links: 'Mesothorax → tegmina; hindwings fold beneath them.', role: 'Protection and camouflage; some species rub them to sing.' },
  Shell_FoldedHindwings: { label: 'Hindwings (folded)', what: 'Broad membranous flight wings folded like a fan under the tegmina.', how: ['They spread out for flight.', 'Thoracic muscles beat them.'], links: 'Metathorax → hindwing.', role: 'Locusts use them to fly hundreds of kilometres in swarms.' },
  Shell_JumpingLegs: { label: 'Jumping hind legs', what: 'Hind legs with a huge femur and a long spiny tibia.', how: ['The femur holds the jumping muscle.', 'The tibia snaps out and launches the insect.', 'The spines grip and are used in defence.'], links: 'Metathorax → femur → tibia → tarsus.', role: 'Orthoptera are built for jumping; some also rub the femur on the wing to make sound.' },
  Shell_Tympanum: { label: 'Tympanum (ear)', what: 'A thin, drum-like membrane on each side of the first abdominal segment.', how: ['Sound makes it vibrate.', 'Sensory cells attached inside turn that into nerve signals.'], links: 'Tympanum → auditory organ → nerve cord.', role: 'Grasshoppers hear each other\'s songs with ears on their abdomen.' },
  Shell_Ovipositor: { label: 'Ovipositor', what: 'Short, hard valves at the tip of the female abdomen.', how: ['They dig a hole in the soil by opening and closing.', 'Eggs are laid deep in the ground in a protective pod.'], links: 'Last abdominal segments → valves.', role: 'Protects the eggs through dry seasons or winter.' },
});
Object.assign(REGIONS.chelicerata, {
  Shell_Carapace: { label: 'Prosoma (carapace)', what: 'The front shield of the scorpion, carrying the eyes, chelicerae, pedipalps and four leg pairs.', how: ['A pair of median eyes sits on top and 2–5 lateral eyes at each front corner.', 'The brain and sucking stomach lie beneath it.'], links: 'Prosoma → mesosoma → metasoma.', role: 'The control and feeding centre of the body.' },
  Shell_Mesosoma: { label: 'Mesosoma (pre-abdomen)', what: 'The broad front part of the abdomen: seven segments with plates on top and below.', how: ['It holds the book lungs, heart, digestive glands and reproductive organs.', 'Membranes between the plates let it swell after a meal.'], links: 'Prosoma → mesosoma → metasoma; book-lung slits on the underside.', role: 'Storage space: a scorpion can go months without eating.' },
  Shell_Metasoma: { label: 'Metasoma ("tail")', what: 'Five narrow ring segments that make up the "tail" — really the back part of the abdomen.', how: ['Muscles between the rings let it arch over the back.', 'The gut runs through it to the anus near the end.'], links: 'Mesosoma → 5 metasomal rings → telson.', role: 'Aims and drives the sting.' },
  Shell_Stinger: { label: 'Telson & sting (aculeus)', what: 'The last part of the body: a bulb holding the venom glands, ending in a curved sharp sting.', how: ['The tail swings forward to drive it in.', 'Venom comes out through two small pores near the tip.'], links: 'Metasoma → telson → aculeus.', role: 'Defence and subduing prey.' },
  Shell_Pedipalps: { label: 'Pedipalps (pincers)', what: 'The second pair of appendages, ending in large claws (chelae).', how: ['They seize and hold prey.', 'Fine hairs on them (trichobothria) sense air movement from nearby prey.'], links: 'Prosoma → pedipalp segments → chela.', role: 'In spiders the same appendages are small feelers.' },
  Shell_Chelicerae: { label: 'Chelicerae', what: 'Small pincer-like first appendages in front of the mouth.', how: ['They tear prey into pieces small enough to digest outside the body.'], links: 'Front of the prosoma → mouth.', role: 'Gave the subphylum its name.' },
  Shell_WalkingLegs: { label: 'Walking legs', what: 'Four pairs of jointed legs on the prosoma.', how: ['Sensitive hairs and slit organs on the legs pick up ground vibrations.'], links: 'Prosoma → coxae → claws.', role: 'Scorpions can locate prey from vibrations in the sand.' },
  Shell_Pectines: { label: 'Pectines (comb organs)', what: 'A pair of comb-shaped sense organs under the body, found only in scorpions.', how: ['Their teeth carry thousands of sensory pegs.', 'They sweep the ground and taste and feel its texture.'], links: 'Underside of the mesosoma → nerves → brain.', role: 'Help find mates and suitable ground for depositing sperm packets.' },
});
Object.assign(REGIONS.crustacea, {
  Shell_Rostrum: { label: 'Rostrum', what: 'A pointed, toothed spike that sticks forward from the front of the carapace.', how: ['It protects the eyes and the base of the antennae.', 'It may help steer and balance when swimming.'], links: 'Front of the carapace.', role: 'The number of teeth is used to identify shrimp species.' },
  Shell_Pleon: { label: 'Pleon (abdomen)', what: 'Six movable abdominal segments with side plates (pleura), filled with powerful muscles.', how: ['A sudden flex of these muscles drives the tail fan down.', 'The shrimp shoots backwards: the "caridoid escape".'], links: 'Carapace → 6 abdominal segments → tail fan.', role: 'This muscle is the part people eat.' },
  Shell_TailFan: { label: 'Tail fan (telson + uropods)', what: 'The telson in the middle and a pair of two-branched uropods on each side, spread like a fan.', how: ['It works like a paddle during the tail-flip escape.'], links: 'Last abdominal segment → telson + uropods; the anus opens on the telson.', role: 'Turns one flex of the abdomen into a fast backward dart.' },
});

// ---------------------------------------------------------------- Blender models, batch 3 (tick, mite, barnacle, woodlouse)
Object.assign(ORGANS.chelicerata, {
  SalivaryGlands: {
    what: 'Paired clusters of grape-like gland sacs on each side of the body, with ducts running forward to the mouthparts.',
    how: ['Ticks pump in saliva that stops blood clotting, numbs the bite and calms the host\'s immune reaction.', 'Some ticks also make a cement that glues the mouthparts into the skin.', 'While feeding, ticks pass extra water back out through the saliva.'],
    links: 'Gland sacs → salivary ducts → mouthparts.',
    role: 'Lets a tick feed for days without being noticed. It is also how ticks pass on diseases such as Lyme disease.',
  },
  Synganglion: {
    what: 'The whole central nervous system fused into one mass around the oesophagus.',
    how: ['Nerves run out from it to the mouthparts and all eight legs.', 'There is no separate nerve cord.'],
    links: 'Synganglion → nerves to the palps, chelicerae and legs.',
    role: 'The most compact nervous system in the Chelicerata, matching the fused, unsegmented body of ticks and mites.',
  },
  Tracheae: {
    what: 'Air tubes that branch from the breathing openings (stigmata) into the tissues.',
    how: ['Air enters through the stigmata on the sides of the body.', 'Tubes carry it directly to the organs, as in insects.'],
    links: 'Stigma (spiracular plate or peritreme) → tracheae → tissues.',
    role: 'Ticks, mites and some spiders evolved tracheae on their own: a good example of convergent evolution with insects.',
  },
  Ovary: {
    what: 'The ovary of a female Varroa mite, with a large developing egg.',
    how: ['The female lays eggs inside a capped bee brood cell.', 'Her young feed on the bee pupa and mate before the bee emerges.'],
    links: 'Ovary → oviduct → genital opening under the body.',
    role: 'This hidden breeding inside the hive is why Varroa is the most serious pest of honeybees.',
  },
});
Object.assign(ORGANS.crustacea, {
  Mantle: {
    what: 'A fleshy fold that lines the shell and encloses the body. Barnacles have no gills.',
    how: ['Oxygen diffuses in across the thin mantle and the cirri.', 'Beating the cirri keeps fresh water flowing through the mantle cavity.'],
    links: 'Lines the wall plates; encloses the body and the mantle cavity.',
    role: 'Also makes the shell plates. Barnacles have no heart either: blood is moved by body movements.',
  },
  DigestiveTract: {
    what: 'A U-shaped gut: mouth near the base of the cirri, a stomach with digestive pouches, and an intestine looping back up.',
    how: ['The cirri sweep plankton to the mouth.', 'Food is digested in the stomach and its caeca.', 'Waste leaves near the opening so the water carries it away.'],
    links: 'Mouth → oesophagus → stomach + caeca → intestine → anus.',
    role: 'A filter-feeder\'s gut: small food, taken in all the time.',
  },
  AdductorMuscle: {
    what: 'A muscle running across the opercular plates, plus depressor muscles pulling the lid down.',
    how: ['Contracting it snaps the lid shut.', 'Shut tight, the barnacle holds water inside at low tide.'],
    links: 'Scuta ↔ adductor; depressors → wall plates.',
    role: 'Lets barnacles survive hours out of water and hide from predators.',
  },
  CementGland: {
    what: 'Glands at the base that make one of the strongest natural glues known.',
    how: ['The larva glues itself head-first to a surface with cement from its antennae.', 'The adult keeps adding cement as the base grows.'],
    links: 'Cement glands → ducts → base plate.',
    role: 'Holds the barnacle in place for life, even on ships and whales. Engineers study it for underwater adhesives.',
  },
  Ovaries: {
    what: 'Egg-making tissue in the base and mantle. Most barnacles are hermaphrodites.',
    how: ['Eggs are brooded inside the mantle cavity.', 'They hatch as swimming nauplius larvae.'],
    links: 'Ovaries → oviducts → mantle cavity.',
    role: 'The swimming larvae are how a fixed animal spreads to new places.',
  },
  MaxillaryGlands: {
    what: 'Excretory glands opening at the base of the second maxillae (antennal glands in many other crustaceans).',
    how: ['They filter the blood and adjust its salts.', 'The waste fluid leaves through a pore near the mouth.'],
    links: 'Blood → gland sac → coiled tubule → pore at the maxilla.',
    role: 'Small crustaceans like barnacles and woodlice use maxillary glands; lobsters and crabs use antennal (green) glands.',
  },
  NerveGanglia: {
    what: 'A small brain and one fused ventral ganglion that sends nerves to the cirri.',
    how: ['It coordinates the rhythmic sweeping of the cirri.', 'Light-sensitive cells trigger the lid to close when a shadow passes.'],
    links: 'Ganglia → nerves to the cirri and adductor muscle.',
    role: 'A simple nervous system for a sessile (fixed) animal.',
  },
  TubularHeart: {
    what: 'In isopods the heart is a tube set far back, in the rear of the pereon and the pleon.',
    how: ['It sits close to the pleopods, where oxygen enters the blood.', 'Arteries carry blood forward to the head and legs.'],
    links: 'Pleopods (oxygen) → heart → arteries → body.',
    role: 'Placing the pump next to the breathing organs is efficient.',
  },
  Pseudotracheae: {
    what: 'White, air-filled tufts of branching tubes inside the first pleopods of land woodlice: "pleopodal lungs".',
    how: ['Air enters through a tiny pore.', 'Oxygen diffuses from the fine tubes into the blood.'],
    links: 'Pore on the pleopod → branching air tubes → blood in the pleopod.',
    role: 'Let woodlice breathe air. They still need damp places, which is why you find them under logs and stones.',
  },
});
Object.assign(REGIONS.chelicerata, {
  Shell_Idiosoma: { label: 'Idiosoma (body)', what: 'The main body of a tick: prosoma and opisthosoma fused into one sac with no visible segments.', how: ['A folded, stretchy cuticle lets a female expand up to 100 times her weight in a blood meal.'], links: 'Capitulum → idiosoma; legs underneath.', role: 'The fused body is a defining feature of ticks and mites (Acari).' },
  Shell_Scutum: { label: 'Scutum (shield)', what: 'A hard shield on the back. In females it covers only the front, so the rest of the body can swell.', how: ['Males have a scutum over the whole back, so they barely expand.'], links: 'Dorsal surface of the idiosoma.', role: '"Hard ticks" are named for it; patterns on it help identify species.' },
  Shell_Capitulum: { label: 'Capitulum (mouthparts)', what: 'The "head": a base carrying the palps, two cutting chelicerae and the hypostome.', how: ['The chelicerae slice the skin.', 'The hypostome, covered in backward-pointing barbs, anchors in the wound.', 'The palps sense the skin and fold aside.'], links: 'Basis capituli → palps + chelicerae + hypostome.', role: 'The barbs are why a tick is hard to pull out cleanly.' },
  Shell_AcariLegs: { label: 'Legs', what: 'Four pairs of legs on adults (larvae have only three), with claws and pads at the tips.', how: ['The first pair is held up and forward to sense the surroundings.', 'Claws and pads grip hair, skin or the bee\'s body.'], links: 'Coxae under the body → claws and pads.', role: 'Eight legs places ticks and mites with spiders and scorpions, not with insects.' },
  Shell_HallersOrgan: { label: 'Haller\'s organ', what: 'A sensory pit on the first legs, found only in ticks.', how: ['It detects carbon dioxide, heat and smells from a host.', 'Ticks wave their front legs ("questing") to sample the air.'], links: 'Tarsus of leg I → nerves → synganglion.', role: 'A tick "smells" with its legs.' },
  Shell_SpiracularPlates: { label: 'Spiracular plates', what: 'Breathing plates on each side, behind the fourth legs.', how: ['Air enters through a pore in each plate into the tracheae.'], links: 'Spiracular plate → tracheae.', role: 'Their shape helps tell tick species apart.' },
  Shell_DorsalShield: { label: 'Dorsal shield', what: 'The hard, flat oval shield of a Varroa mite, wider than it is long.', how: ['Its flat shape lets the mite wedge between the abdominal plates of a bee.'], links: 'Covers the whole back; setae along the edge.', role: 'Hides the mite from the bee\'s grooming.' },
  Shell_VentralShields: { label: 'Ventral shields', what: 'Hard plates covering the underside.', how: ['They protect the body and anchor the leg muscles.'], links: 'Underside of the body.', role: 'Together with the dorsal shield they make a tough, flat case.' },
  Shell_MarginalSetae: { label: 'Marginal setae', what: 'A fringe of stiff hairs around the edge of the shield.', how: ['They help the mite hold on among the bee\'s hairs.', 'Many are touch-sensitive.'], links: 'Edge of the dorsal shield.', role: 'Grip and sensing for life on a moving host.' },
  Shell_Gnathosoma: { label: 'Gnathosoma (mouthparts)', what: 'The mite mouthpart unit: palps and a pair of chelicerae, set under the front edge.', how: ['The chelicerae pierce the bee\'s cuticle.', 'The mite feeds on fat body tissue and blood.'], links: 'Front of the body → mouth.', role: 'Feeding wounds weaken bees and spread viruses.' },
  Shell_Peritremes: { label: 'Peritremes', what: 'Grooved tubes on each side leading from the breathing opening (stigma).', how: ['They channel air to the stigma.'], links: 'Peritreme → stigma → tracheae.', role: 'A breathing feature found in this group of mites.' },
});
Object.assign(REGIONS.crustacea, {
  Shell_WallPlates: { label: 'Wall plates', what: 'Six calcium carbonate plates forming a cone around the body.', how: ['The mantle adds new material at the base and edges as the barnacle grows.', 'Unlike other crustaceans, a barnacle does not shed its shell.'], links: 'Base plate → wall plates → operculum.', role: 'Armour against waves, predators and drying out at low tide.' },
  Shell_BasePlate: { label: 'Base plate', what: 'The flat plate cemented to the rock.', how: ['Cement glands keep adding glue as it widens.'], links: 'Rock ← cement ← base plate → wall plates.', role: 'The barnacle\'s head is actually glued here: it lives upside down.' },
  Shell_Operculum: { label: 'Operculum (lid)', what: 'Four movable plates (two scuta, two terga) that close the top opening.', how: ['They open to let the cirri out.', 'The adductor muscle snaps them shut.'], links: 'Wall plates → opercular plates.', role: 'Seals the barnacle in at low tide.' },
  Shell_Cirri: { label: 'Cirri (feeding legs)', what: 'Six pairs of curled, feathery thoracic legs.', how: ['They unroll out of the top and sweep the water like a net.', 'Bristles catch plankton and pass it to the mouth.'], links: 'Thorax → cirri; mouth at their base.', role: 'A barnacle is "a shrimp standing on its head, kicking food into its mouth".' },
  Shell_Head: { label: 'Head (cephalon)', what: 'The woodlouse head, fused with the first thoracic segment.', how: ['It carries the eyes, two pairs of antennae and the mouthparts.'], links: 'Head → 7 pereon segments.', role: 'Compact head with chewing mouthparts for eating dead plant material.' },
  Shell_SessileEyes: { label: 'Compound eyes', what: 'Small compound eyes sitting directly on the head, not on stalks.', how: ['They detect light and shade more than sharp images.'], links: 'Optic nerves → brain.', role: 'Woodlice move away from light, which keeps them in damp, dark places.' },
  Shell_Pereon: { label: 'Pereon (thorax)', what: 'Seven overlapping body segments, each with a pair of legs and flat side plates.', how: ['The plates slide over each other so the body can bend.', 'Pill bugs (a related group) can roll into a ball.'], links: 'Head → 7 pereonites → pleon.', role: 'Isopod means "equal legs": seven similar leg pairs.' },
  Shell_Pleotelson: { label: 'Pleon & telson', what: 'Five short abdominal segments and a triangular tail plate.', how: ['The pleopods underneath carry the breathing organs.'], links: 'Pereon → pleon → telson.', role: 'In isopods the abdomen is small and protects the breathing organs.' },
  Shell_Uropods: { label: 'Uropods', what: 'A pair of two-branched tail appendages.', how: ['They sense touch behind the animal.', 'Water can be drawn along grooves to the pleopods.'], links: 'Last pleon segment → uropods.', role: 'Help keep the breathing organs moist.' },
  Shell_Pereopods: { label: 'Walking legs (pereopods)', what: 'Seven pairs of similar walking legs.', how: ['They walk in waves along the body.'], links: 'Pereon segments → pereopods.', role: 'The same seven-pair plan as aquatic isopods, adapted to walking on land.' },
  Shell_Pleopods: { label: 'Pleopods', what: 'Flat plate-like limbs under the pleon, overlapping like tiles.', how: ['The outer plates protect the delicate inner gill plates.', 'The first pairs hold white air-filled lungs (pseudotracheae).'], links: 'Pleon → pleopods → pseudotracheae.', role: 'Breathing organs moved from gills in water to "lungs" on land.' },
});

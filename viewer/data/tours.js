// Guided tours: one short story per subphylum. Each step locks a part (organ or shell region key,
// as in data/anatomy-info.js), sets the X-ray level, and turns the camera toward that part.
// part: null = whole animal (camera goes back to the default view).
export const TOURS = {
  hexapoda: [
    { t: 'Three tagmata', part: null, xray: 1, text: 'An insect body is built from three units: head for sensing and feeding, thorax for moving, abdomen for organs. This beetle shows all three.' },
    { t: 'The thorax: flight engine', part: 'Shell_Thorax', xray: 1, text: 'Six legs and both wing pairs attach here. The thorax is packed with flight muscles that deform the box to beat the wings.' },
    { t: 'Air in through spiracles', part: 'Shell_Spiracles', xray: 1, text: 'Follow the air. It enters through these valved pores along the sides. Closing them between breaths saves water.' },
    { t: 'Straight to the cells', part: 'Tracheae', xray: 0.3, text: 'Inside, chitin-lined tubes branch into tracheoles that reach every cell. The blood plays no part in carrying oxygen.' },
    { t: 'Waste without water loss', part: 'MalpighianTubules', xray: 0.3, text: 'These tubules pull waste from the hemolymph and pass it to the hindgut, where water is reclaimed. What leaves is dry uric acid.' },
    { t: 'A blood pump on the back', part: 'Heart', xray: 0.3, text: 'The dorsal vessel pushes hemolymph forward into the head. Because tracheae carry the oxygen, a low-pressure open system is enough.' },
  ],
  chelicerata: [
    { t: 'Two tagmata, no antennae', part: null, xray: 1, text: 'A spider has a prosoma (cephalothorax) and an opisthosoma (abdomen), joined by a thin waist. Instead of antennae it has chelicerae.' },
    { t: 'Fangs = chelicerae', part: 'Shell_Cephalothorax', xray: 1, text: 'All eight legs, the pedipalps and the venom-injecting chelicerae sit on the prosoma, controlled by a fused brain inside.' },
    { t: 'Breathing with book lungs', part: 'BookLung', xray: 0.3, text: 'Stacked, blood-filled plates sit in an air chamber like pages in a book. Air enters through a slit under the abdomen.' },
    { t: 'Liquid diet', part: 'SuckingStomach', xray: 0.3, text: 'Spiders digest prey outside the body, then this muscular stomach sucks up the liquid.' },
    { t: 'Two kinds of kidney', part: 'CoxalGlands', xray: 0.3, text: 'Coxal glands open at the leg bases and balance salts. Malpighian tubules handle nitrogen waste as guanine.' },
    { t: 'The silk factory', part: 'SilkGlands', xray: 0.3, text: 'Several gland types make different silks, spun out through the spinnerets at the tip of the abdomen.' },
  ],
  crustacea: [
    { t: 'Armour of chalk', part: 'Shell_Carapace', xray: 1, text: 'A lobster\'s cuticle is chitin hardened with calcium carbonate. The carapace covers the cephalothorax and the gills.' },
    { t: 'Two pairs of antennae', part: 'Shell_Antennae', xray: 1, text: 'Crustaceans are the only arthropods with two antenna pairs: short antennules for smell and long antennae for touch.' },
    { t: 'Gills under the shield', part: 'Gills', xray: 0.3, text: 'Feathery gills on the leg bases sit inside a chamber under the carapace. A beating flap pulls water across them.' },
    { t: 'A mill in the stomach', part: 'Stomach', xray: 0.3, text: 'Calcified teeth inside the stomach grind the food, so the mouthparts only need to tear.' },
    { t: 'Green glands', part: 'GreenGlands', xray: 0.3, text: 'At the base of the antennae, these glands filter the hemolymph and balance salts. Most ammonia leaves through the gills.' },
    { t: 'Built for escape', part: 'NerveCord', xray: 0.3, text: 'Giant fibres in the ventral nerve cord fire the tail-flip, shooting the lobster backwards in a fraction of a second.' },
  ],
  myriapoda: [
    { t: 'Head + many segments', part: null, xray: 1, text: 'A centipede has a distinct head and a long trunk of repeated segments, each with one pair of legs.' },
    { t: 'Venom claws', part: 'Shell_Forcipules', xray: 1, text: 'The first trunk legs became forcipules: curved venom claws found only in centipedes.' },
    { t: 'Leaky breathing holes', part: 'Shell_Spiracles', xray: 1, text: 'Spiracles line the trunk. Most cannot close, so myriapods lose water and stay in damp places.' },
    { t: 'Air tubes in every segment', part: 'TracheaSystem', xray: 0.3, text: 'Behind each spiracle, tracheae branch into the tissues, just like in insects.' },
    { t: 'A heart the length of the body', part: 'Heart', xray: 0.3, text: 'The dorsal heart has openings in almost every segment, so blood reaches all the legs.' },
    { t: 'One ganglion per segment', part: 'NerveCord', xray: 0.3, text: 'Segmental ganglia coordinate the wave of leg movements that lets dozens of legs walk without tripping.' },
  ],
  trilobitomorpha: [
    { t: 'Three lobes, three parts', part: null, xray: 1, text: 'Trilobites are named for three lengthwise lobes. Crosswise they had a cephalon, a jointed thorax and a pygidium.' },
    { t: 'The head shield', part: 'Tril_Cephalon', xray: 1, text: 'The cephalon carried the eyes and antennae. Its sutures split open at each moult.' },
    { t: 'Crystal eyes', part: 'Tril_Eye', xray: 1, text: 'Trilobite lenses were single calcite crystals: among the oldest complex eyes known.' },
    { t: 'Rolling up', part: 'Tril_PleuralLobes', xray: 1, text: 'Jointed thoracic segments let many trilobites roll up like a pill bug, shielding the soft underside.' },
    { t: 'Gills on the legs', part: 'Gill_Branches', xray: 0.3, text: 'Each leg had two branches: one for walking and one carrying gill filaments. Walking and breathing went together.' },
    { t: 'Reading soft anatomy', part: 'Stomach', xray: 0.3, text: 'Organs rarely fossilise. The stomach under the glabella is inferred from muscle scars and rare gut traces.' },
  ],
};

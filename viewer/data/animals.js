// One entry per 3D animal (18), used by the Index, real-size card, life-cycle viewer, 3D compare and badges.
// key = subphylum or subphylum+variant (same as the #hash). Arabic text sits next to the English (…Ar).
// Sizes are typical adult body lengths (the butterfly uses wingspan, the mite and crab width): real animals vary.
// Life-cycle stage icons: egg, larva, pupa, nymph, adult, sac, back, nauplius, zoea, cyprid, manca, protaspis.

export const ANIMALS = [
  {
    key: 'hexapoda', name: 'Beetle', nameAr: 'الخنفساء', sci: 'Jewel scarab (Coleoptera)', sciAr: 'الجعل المتلألئ (غمديات الأجنحة)',
    mm: 25, sizeNote: 'body length', sizeNoteAr: 'طول الجسم',
    habitat: 'Almost everywhere on land and in fresh water.', habitatAr: 'في كل مكان تقريبًا على اليابسة وفي المياه العذبة.',
    diet: 'Plants, wood, dung, fungi or other insects, depending on the species.', dietAr: 'نباتات أو خشب أو روث أو فطريات أو حشرات أخرى حسب النوع.',
    fact: 'About one in every four known animal species is a beetle.', factAr: 'نحو واحد من كل أربعة أنواع حيوانية معروفة هو خنفساء.',
    life: { type: 'Complete metamorphosis', typeAr: 'تحول كامل', stages: [
      ['egg', 'Egg', 'بيضة', 'Laid in soil, wood or on a food plant.', 'تُوضع في التربة أو الخشب أو على نبات غذائي.'],
      ['larva', 'Larva (grub)', 'يرقة', 'Eats and grows, moulting several times.', 'تأكل وتنمو وتنسلخ عدة مرات.'],
      ['pupa', 'Pupa', 'عذراء', 'The body is rebuilt inside a still case.', 'يُعاد بناء الجسم داخل غلاف ساكن.'],
      ['adult', 'Adult', 'بالغة', 'Hardened elytra; mates and lays eggs.', 'غمدان متصلبان؛ تتزاوج وتضع البيض.'],
    ] },
  },
  {
    key: 'hexapoda+butterfly', name: 'Butterfly', nameAr: 'الفراشة', sci: 'Monarch (Lepidoptera)', sciAr: 'فراشة الملك (حرشفيات الأجنحة)',
    mm: 100, sizeNote: 'wingspan', sizeNoteAr: 'امتداد الجناحين',
    habitat: 'Meadows and gardens; monarchs migrate up to 4,000 km.', habitatAr: 'المروج والحدائق؛ تهاجر فراشة الملك حتى 4000 كم.',
    diet: 'Caterpillars eat milkweed leaves; adults sip nectar.', dietAr: 'تأكل اليرقات أوراق الصقلاب، وتمتص البالغات الرحيق.',
    fact: 'Milkweed toxins stored by the caterpillar make the adult poisonous to birds.', factAr: 'سموم الصقلاب التي تخزنها اليرقة تجعل البالغة سامة للطيور.',
    life: { type: 'Complete metamorphosis', typeAr: 'تحول كامل', stages: [
      ['egg', 'Egg', 'بيضة', 'One tiny egg under a milkweed leaf.', 'بيضة صغيرة تحت ورقة صقلاب.'],
      ['larva', 'Caterpillar', 'يرقة', 'Grows about 2,000 times heavier in two weeks.', 'يزداد وزنها نحو 2000 ضعف في أسبوعين.'],
      ['pupa', 'Chrysalis', 'شرنقة', 'Inside, the caterpillar becomes a butterfly.', 'في داخلها تتحول اليرقة إلى فراشة.'],
      ['adult', 'Adult', 'بالغة', 'Wings expand and harden in an hour.', 'تتمدد الأجنحة وتتصلب في ساعة.'],
    ] },
  },
  {
    key: 'hexapoda+ant', name: 'Ant', nameAr: 'النملة', sci: 'Carpenter ant (Hymenoptera)', sciAr: 'النملة النجارة (غشائيات الأجنحة)',
    mm: 10, sizeNote: 'worker length', sizeNoteAr: 'طول العاملة',
    habitat: 'Nests in dead wood; every continent except Antarctica.', habitatAr: 'تعشش في الخشب الميت؛ في كل القارات عدا القطبية الجنوبية.',
    diet: 'Honeydew from aphids, nectar and small insects.', dietAr: 'الندوة العسلية من المن والرحيق والحشرات الصغيرة.',
    fact: 'Carpenter ants do not eat wood: they only dig their nests in it.', factAr: 'النمل النجار لا يأكل الخشب، بل يحفر فيه أعشاشه فقط.',
    life: { type: 'Complete metamorphosis', typeAr: 'تحول كامل', stages: [
      ['egg', 'Egg', 'بيضة', 'Laid by the queen and licked clean by workers.', 'تضعها الملكة وتنظفها العاملات بلعقها.'],
      ['larva', 'Larva', 'يرقة', 'Legless; fed by workers mouth-to-mouth.', 'بلا أرجل؛ تطعمها العاملات من فم إلى فم.'],
      ['pupa', 'Pupa (cocoon)', 'عذراء (شرنقة)', 'Spins a silk cocoon and transforms.', 'تنسج شرنقة حريرية وتتحول.'],
      ['adult', 'Worker', 'عاملة', 'A sterile female that works for the colony.', 'أنثى عقيمة تعمل لأجل المستعمرة.'],
    ] },
  },
  {
    key: 'hexapoda+bee', name: 'Honeybee', nameAr: 'نحلة العسل', sci: 'Apis mellifera (Hymenoptera)', sciAr: 'نحل العسل الغربي (غشائيات الأجنحة)',
    mm: 13, sizeNote: 'worker length', sizeNoteAr: 'طول العاملة',
    habitat: 'Hives of up to 60,000 bees, wild or kept by beekeepers.', habitatAr: 'خلايا تضم حتى 60000 نحلة، برية أو عند النحالين.',
    diet: 'Nectar (turned into honey) and pollen.', dietAr: 'الرحيق (يتحول إلى عسل) وحبوب اللقاح.',
    fact: 'Bees tell nestmates where flowers are with a "waggle dance".', factAr: 'تخبر النحلات رفيقاتها بمكان الأزهار برقصة اهتزازية.',
    life: { type: 'Complete metamorphosis', typeAr: 'تحول كامل', stages: [
      ['egg', 'Egg', 'بيضة', 'One egg in each wax cell; hatches in 3 days.', 'بيضة في كل عين شمعية؛ تفقس في 3 أيام.'],
      ['larva', 'Larva', 'يرقة', 'Fed royal jelly, then pollen and honey.', 'تُطعم الغذاء الملكي ثم حبوب اللقاح والعسل.'],
      ['pupa', 'Pupa', 'عذراء', 'Workers cap the cell with wax.', 'تغطي العاملات العين بالشمع.'],
      ['adult', 'Adult', 'بالغة', 'A worker emerges after about 21 days.', 'تخرج العاملة بعد نحو 21 يومًا.'],
    ] },
  },
  {
    key: 'hexapoda+grasshopper', name: 'Grasshopper', nameAr: 'الجندب', sci: 'Short-horned grasshopper (Orthoptera)', sciAr: 'جندب قصير القرون (مستقيمات الأجنحة)',
    mm: 40, sizeNote: 'body length', sizeNoteAr: 'طول الجسم',
    habitat: 'Grasslands and fields in warm regions.', habitatAr: 'المراعي والحقول في المناطق الدافئة.',
    diet: 'Grasses and leaves.', dietAr: 'الأعشاب والأوراق.',
    fact: 'When crowded, some species change colour and behaviour and become swarming locusts.', factAr: 'عند الازدحام تغيّر بعض الأنواع لونها وسلوكها فتصبح جرادًا يطير في أسراب.',
    life: { type: 'Incomplete metamorphosis', typeAr: 'تحول ناقص', stages: [
      ['egg', 'Egg pod', 'جراب البيض', 'Eggs laid in the soil in a foamy pod.', 'يوضع البيض في التربة داخل جراب رغوي.'],
      ['nymph', 'Nymph', 'حورية', 'Looks like a small adult without wings; moults 5 times.', 'تشبه بالغًا صغيرًا بلا أجنحة؛ تنسلخ 5 مرات.'],
      ['adult', 'Adult', 'بالغ', 'Full wings after the last moult. No pupa stage.', 'أجنحة كاملة بعد آخر انسلاخ. لا توجد مرحلة عذراء.'],
    ] },
  },
  {
    key: 'chelicerata', name: 'Spider', nameAr: 'العنكبوت', sci: 'Wolf spider (Araneae)', sciAr: 'العنكبوت الذئب (العناكب)',
    mm: 20, sizeNote: 'body length', sizeNoteAr: 'طول الجسم',
    habitat: 'Grass, leaf litter and burrows; hunts without a web.', habitatAr: 'العشب وأوراق الشجر المتساقطة والجحور؛ يصطاد دون شبكة.',
    diet: 'Insects and other small invertebrates.', dietAr: 'الحشرات واللافقاريات الصغيرة الأخرى.',
    fact: 'Wolf spider mothers carry their spiderlings on their back.', factAr: 'تحمل أنثى العنكبوت الذئب صغارها على ظهرها.',
    life: { type: 'Direct development', typeAr: 'نمو مباشر', stages: [
      ['sac', 'Egg sac', 'كيس البيض', 'Eggs wrapped in silk and carried by the mother.', 'بيض ملفوف بالحرير تحمله الأم.'],
      ['back', 'Spiderlings', 'صغار العناكب', 'Ride on the mother\'s back for about a week.', 'تركب على ظهر الأم نحو أسبوع.'],
      ['adult', 'Adult', 'بالغ', 'Grows by moulting; no larva or pupa.', 'ينمو بالانسلاخ؛ بلا يرقة ولا عذراء.'],
    ] },
  },
  {
    key: 'chelicerata+scorpion', name: 'Scorpion', nameAr: 'العقرب', sci: 'Desert scorpion (Scorpiones)', sciAr: 'عقرب صحراوي (العقارب)',
    mm: 70, sizeNote: 'body length with tail', sizeNoteAr: 'الطول مع الذيل',
    habitat: 'Deserts and dry rocky ground; hides under stones by day.', habitatAr: 'الصحاري والأراضي الصخرية الجافة؛ يختبئ تحت الحجارة نهارًا.',
    diet: 'Insects, spiders and sometimes small lizards.', dietAr: 'الحشرات والعناكب وأحيانًا السحالي الصغيرة.',
    fact: 'Scorpions glow blue-green under ultraviolet light.', factAr: 'تتوهج العقارب بلون أزرق مخضر تحت الأشعة فوق البنفسجية.',
    life: { type: 'Live birth', typeAr: 'ولادة حية', stages: [
      ['back', 'Born alive', 'ولادة حية', 'Young are born live and climb onto the mother\'s back.', 'تولد الصغار حية وتصعد على ظهر الأم.'],
      ['nymph', 'Juvenile', 'يافع', 'Leaves the mother after the first moult; moults 5–7 times.', 'تترك الأم بعد أول انسلاخ؛ وتنسلخ 5–7 مرات.'],
      ['adult', 'Adult', 'بالغ', 'Can live several years.', 'قد يعيش عدة سنوات.'],
    ] },
  },
  {
    key: 'chelicerata+tick', name: 'Tick', nameAr: 'القُرادة', sci: 'Hard tick (Ixodida)', sciAr: 'القراد الصلب (القراديات)',
    mm: 4, sizeNote: 'unfed female', sizeNoteAr: 'أنثى قبل التغذي',
    habitat: 'Long grass and woodland, waiting on plant tips for a host.', habitatAr: 'العشب الطويل والغابات، تنتظر العائل على أطراف النباتات.',
    diet: 'Blood of mammals, birds and reptiles.', dietAr: 'دم الثدييات والطيور والزواحف.',
    fact: 'A female can swell to about 100 times her weight during one meal.', factAr: 'قد تنتفخ الأنثى نحو 100 ضعف وزنها في وجبة واحدة.',
    life: { type: 'Egg, larva, nymph, adult', typeAr: 'بيضة، يرقة، حورية، بالغ', stages: [
      ['egg', 'Eggs', 'البيض', 'Thousands laid at once, then the female dies.', 'آلاف تُوضع مرة واحدة ثم تموت الأنثى.'],
      ['larva', 'Larva (6 legs)', 'يرقة (6 أرجل)', 'Takes one blood meal, then moults.', 'تتغذى وجبة دم واحدة ثم تنسلخ.'],
      ['nymph', 'Nymph (8 legs)', 'حورية (8 أرجل)', 'Another blood meal, another moult.', 'وجبة دم أخرى وانسلاخ آخر.'],
      ['adult', 'Adult', 'بالغة', 'Feeds once more to lay eggs.', 'تتغذى مرة أخرى لتضع البيض.'],
    ] },
  },
  {
    key: 'chelicerata+mite', name: 'Varroa mite', nameAr: 'حلم الفاروا', sci: 'Varroa destructor (Acari)', sciAr: 'الفاروا المدمرة (الحلم)',
    mm: 1.6, sizeNote: 'body width', sizeNoteAr: 'عرض الجسم',
    habitat: 'Honeybee hives, on adult bees and inside brood cells.', habitatAr: 'خلايا نحل العسل، على النحل البالغ وداخل عيون الحضنة.',
    diet: 'Fat body tissue and blood of bees.', dietAr: 'النسيج الدهني ودم النحل.',
    fact: 'Varroa is the biggest single threat to honeybees worldwide.', factAr: 'الفاروا أكبر خطر منفرد يهدد نحل العسل في العالم.',
    life: { type: 'Inside a bee cell', typeAr: 'داخل عين النحل', stages: [
      ['egg', 'Egg', 'بيضة', 'Laid in a capped bee brood cell.', 'تُوضع في عين حضنة مغلقة.'],
      ['nymph', 'Protonymph', 'حورية أولى', 'Feeds on the bee pupa.', 'تتغذى على عذراء النحلة.'],
      ['nymph', 'Deutonymph', 'حورية ثانية', 'Moults once more inside the cell.', 'تنسلخ مرة أخرى داخل العين.'],
      ['adult', 'Adult', 'بالغة', 'Leaves the cell on the new bee.', 'تخرج من العين على النحلة الجديدة.'],
    ] },
  },
  {
    key: 'chelicerata+limulus', name: 'Horseshoe crab', nameAr: 'سرطان حدوة الحصان', sci: 'Limulus polyphemus (Xiphosura)', sciAr: 'ليمولس (ذيليات السيف)',
    mm: 500, sizeNote: 'length with tail', sizeNoteAr: 'الطول مع الذيل',
    habitat: 'Shallow coastal seas; spawns on sandy beaches.', habitatAr: 'البحار الساحلية الضحلة؛ يضع البيض على الشواطئ الرملية.',
    diet: 'Worms, clams and other bottom animals.', dietAr: 'الديدان والمحار وحيوانات القاع الأخرى.',
    fact: 'Its blue, copper-based blood is used to test medicines for bacteria.', factAr: 'يُستعمل دمه الأزرق المعتمد على النحاس لاختبار الأدوية من البكتيريا.',
    life: { type: 'Larva, then many moults', typeAr: 'يرقة ثم انسلاخات كثيرة', stages: [
      ['egg', 'Eggs', 'البيض', 'Buried in beach sand at high tide.', 'تُدفن في رمل الشاطئ عند المد.'],
      ['protaspis', '"Trilobite" larva', 'يرقة "ثلاثية الفصوص"', 'Swims; named for looking like a trilobite.', 'تسبح؛ سُميت لشبهها بثلاثيات الفصوص.'],
      ['adult', 'Adult', 'بالغ', 'Takes about 10 years and 16 moults.', 'يحتاج نحو 10 سنوات و16 انسلاخًا.'],
    ] },
  },
  {
    key: 'crustacea', name: 'Lobster', nameAr: 'الكركند', sci: 'American lobster (Decapoda)', sciAr: 'الكركند الأمريكي (عشاريات الأرجل)',
    mm: 300, sizeNote: 'body length', sizeNoteAr: 'طول الجسم',
    habitat: 'Rocky sea floors, hiding in crevices.', habitatAr: 'قيعان البحر الصخرية، يختبئ في الشقوق.',
    diet: 'Fish, molluscs, worms and sometimes plants.', dietAr: 'الأسماك والرخويات والديدان وأحيانًا النباتات.',
    fact: 'Lobsters keep growing their whole life and can live over 50 years.', factAr: 'يواصل الكركند النمو طوال حياته وقد يعيش أكثر من 50 عامًا.',
    life: { type: 'Larval stages', typeAr: 'مراحل يرقية', stages: [
      ['egg', 'Eggs', 'البيض', 'Carried under the female\'s tail for about a year.', 'تحملها الأنثى تحت ذيلها نحو سنة.'],
      ['zoea', 'Larva', 'يرقة', 'Three floating stages in the plankton.', 'ثلاث مراحل طافية مع العوالق.'],
      ['nymph', 'Postlarva', 'ما بعد اليرقة', 'Looks like a tiny lobster and sinks to the bottom.', 'تشبه كركندًا صغيرًا وتهبط إلى القاع.'],
      ['adult', 'Adult', 'بالغ', 'Moults to grow.', 'ينسلخ لينمو.'],
    ] },
  },
  {
    key: 'crustacea+crab', name: 'Shore crab', nameAr: 'سلطعون الشاطئ', sci: 'Carcinus maenas (Decapoda)', sciAr: 'كارسينوس (عشاريات الأرجل)',
    mm: 60, sizeNote: 'carapace width', sizeNoteAr: 'عرض الدرقة',
    habitat: 'Rocky shores, salt marshes and estuaries.', habitatAr: 'الشواطئ الصخرية والسبخات ومصبات الأنهار.',
    diet: 'Molluscs, worms and dead animals.', dietAr: 'الرخويات والديدان والحيوانات الميتة.',
    fact: 'Crabs walk sideways because their legs bend best that way.', factAr: 'يمشي السلطعون جانبيًا لأن أرجله تنثني بهذا الاتجاه أفضل.',
    life: { type: 'Larval stages', typeAr: 'مراحل يرقية', stages: [
      ['egg', 'Eggs', 'البيض', 'Carried under the female\'s folded abdomen.', 'تحملها الأنثى تحت بطنها المطوي.'],
      ['zoea', 'Zoea', 'زويا', 'Spiky floating larva; moults four times.', 'يرقة طافية شائكة؛ تنسلخ أربع مرات.'],
      ['nymph', 'Megalopa', 'ميغالوبا', 'Part crab, part shrimp; settles on the shore.', 'نصف سلطعون ونصف روبيان؛ تستقر على الشاطئ.'],
      ['adult', 'Adult', 'بالغ', 'Grows by moulting its shell.', 'ينمو بطرح صدفته.'],
    ] },
  },
  {
    key: 'crustacea+shrimp', name: 'Shrimp', nameAr: 'الروبيان', sci: 'Caridean shrimp (Decapoda)', sciAr: 'روبيان حقيقي (عشاريات الأرجل)',
    mm: 50, sizeNote: 'body length', sizeNoteAr: 'طول الجسم',
    habitat: 'Seas, estuaries and fresh water.', habitatAr: 'البحار ومصبات الأنهار والمياه العذبة.',
    diet: 'Algae, plankton and tiny bits of dead material.', dietAr: 'الطحالب والعوالق وفتات المواد الميتة.',
    fact: 'Some shrimp clean fish, picking parasites from their mouths.', factAr: 'بعض أنواع الروبيان تنظف الأسماك وتلتقط الطفيليات من أفواهها.',
    life: { type: 'Larval stages', typeAr: 'مراحل يرقية', stages: [
      ['egg', 'Eggs', 'البيض', 'Carried on the female\'s swimmerets.', 'تحملها الأنثى على عواماتها.'],
      ['nauplius', 'Larva', 'يرقة', 'Tiny floating larva in the plankton.', 'يرقة صغيرة طافية مع العوالق.'],
      ['zoea', 'Zoea', 'زويا', 'Gains more legs with each moult.', 'تكتسب أرجلًا أكثر مع كل انسلاخ.'],
      ['adult', 'Adult', 'بالغ', 'Reaches adult size in months.', 'يبلغ حجم البالغ في أشهر.'],
    ] },
  },
  {
    key: 'crustacea+barnacle', name: 'Barnacle', nameAr: 'البرنقيل', sci: 'Acorn barnacle (Cirripedia)', sciAr: 'البرنقيل البلوطي (هدبيات الأرجل)',
    mm: 12, sizeNote: 'shell width', sizeNoteAr: 'عرض الصدفة',
    habitat: 'Rocks, piers, ship hulls and even whales, between the tides.', habitatAr: 'الصخور والأرصفة وهياكل السفن وحتى الحيتان، في منطقة المد والجزر.',
    diet: 'Plankton filtered from the water.', dietAr: 'العوالق المرشّحة من الماء.',
    fact: 'Barnacles were thought to be molluscs until their larvae were studied in 1830.', factAr: 'كان يُظن أن البرنقيل من الرخويات حتى دُرست يرقاته عام 1830.',
    life: { type: 'Swimming larva, then fixed', typeAr: 'يرقة سابحة ثم ثابت', stages: [
      ['nauplius', 'Nauplius', 'ناوبليوس', 'Swims with the plankton and moults 6 times.', 'تسبح مع العوالق وتنسلخ 6 مرات.'],
      ['cyprid', 'Cyprid', 'سيبريد', 'Does not eat; searches for a place to settle.', 'لا تأكل؛ تبحث عن مكان تستقر فيه.'],
      ['adult', 'Adult', 'بالغ', 'Glues itself head-first and builds its shell.', 'تلصق نفسها برأسها وتبني صدفتها.'],
    ] },
  },
  {
    key: 'crustacea+woodlouse', name: 'Woodlouse', nameAr: 'قملة الخشب', sci: 'Common woodlouse (Isopoda)', sciAr: 'قملة الخشب الشائعة (متساويات الأرجل)',
    mm: 15, sizeNote: 'body length', sizeNoteAr: 'طول الجسم',
    habitat: 'Under logs, stones and leaf litter: anywhere dark and damp.', habitatAr: 'تحت الجذوع والحجارة وأوراق الشجر: أي مكان مظلم رطب.',
    diet: 'Dead leaves and rotting wood.', dietAr: 'الأوراق الميتة والخشب المتعفن.',
    fact: 'Woodlice drink through their tail end as well as their mouth.', factAr: 'تشرب قملة الخشب من مؤخرتها كما تشرب من فمها.',
    life: { type: 'Brood pouch', typeAr: 'جراب الحضانة', stages: [
      ['egg', 'Eggs in pouch', 'البيض في الجراب', 'Kept in a fluid-filled pouch under the mother.', 'تُحفظ في جراب مملوء بالسائل تحت الأم.'],
      ['manca', 'Manca', 'مانكا', 'Young hatch with only 6 leg pairs.', 'تفقس الصغار بستة أزواج من الأرجل فقط.'],
      ['adult', 'Adult', 'بالغ', 'The 7th leg pair appears after a moult.', 'يظهر الزوج السابع من الأرجل بعد انسلاخ.'],
    ] },
  },
  {
    key: 'myriapoda', name: 'Centipede', nameAr: 'أم أربع وأربعين', sci: 'Chilopoda', sciAr: 'الشفويات',
    mm: 60, sizeNote: 'body length', sizeNoteAr: 'طول الجسم',
    habitat: 'Soil, leaf litter and under stones.', habitatAr: 'التربة وأوراق الشجر المتساقطة وتحت الحجارة.',
    diet: 'Insects, spiders and worms, killed with venom claws.', dietAr: 'الحشرات والعناكب والديدان، تقتلها بمخالب سامة.',
    fact: 'Centipedes always have an odd number of leg pairs.', factAr: 'لأم أربع وأربعين دائمًا عدد فردي من أزواج الأرجل.',
    life: { type: 'Direct development', typeAr: 'نمو مباشر', stages: [
      ['egg', 'Eggs', 'البيض', 'Many mothers curl around the eggs to guard them.', 'تلتف كثير من الأمهات حول البيض لحمايته.'],
      ['nymph', 'Young', 'صغير', 'Some hatch with all legs, others add segments as they grow.', 'بعضها يفقس بكل الأرجل وبعضها يضيف حلقات مع النمو.'],
      ['adult', 'Adult', 'بالغ', 'Can live 5–6 years.', 'قد تعيش 5–6 سنوات.'],
    ] },
  },
  {
    key: 'myriapoda+millipede', name: 'Millipede', nameAr: 'الألفية', sci: 'Diplopoda', sciAr: 'مزدوجات الأرجل',
    mm: 40, sizeNote: 'body length', sizeNoteAr: 'طول الجسم',
    habitat: 'Damp soil, leaf litter and rotting logs.', habitatAr: 'التربة الرطبة وأوراق الشجر والجذوع المتعفنة.',
    diet: 'Dead leaves and decaying plants.', dietAr: 'الأوراق الميتة والنباتات المتحللة.',
    fact: 'One millipede species has 1,306 legs: the most of any animal.', factAr: 'لأحد أنواع الألفيات 1306 أرجل: أكثر من أي حيوان آخر.',
    life: { type: 'Adds segments as it grows', typeAr: 'تضيف حلقات مع النمو', stages: [
      ['egg', 'Eggs', 'البيض', 'Laid in a nest of soil.', 'تُوضع في عش من التربة.'],
      ['larva', 'First stage', 'المرحلة الأولى', 'Hatches with only 3 pairs of legs.', 'تفقس بثلاثة أزواج من الأرجل فقط.'],
      ['adult', 'Adult', 'بالغة', 'Adds new segments and legs at every moult.', 'تضيف حلقات وأرجلًا جديدة مع كل انسلاخ.'],
    ] },
  },
  {
    key: 'trilobitomorpha', name: 'Trilobite', nameAr: 'ثلاثي الفصوص', sci: 'Trilobita (extinct)', sciAr: 'ثلاثيات الفصوص (منقرضة)',
    mm: 30, sizeNote: 'typical length (1 mm to 70 cm)', sizeNoteAr: 'الطول المعتاد (1 ملم إلى 70 سم)',
    habitat: 'Ancient sea floors, 521–252 million years ago.', habitatAr: 'قيعان البحار القديمة قبل 521–252 مليون سنة.',
    diet: 'Mud particles, small animals or plankton, depending on the species.', dietAr: 'جزيئات الطين أو حيوانات صغيرة أو عوالق حسب النوع.',
    fact: 'More than 20,000 trilobite species are known from fossils.', factAr: 'عُرف أكثر من 20000 نوع من ثلاثيات الفصوص من الأحافير.',
    life: { type: 'Adds segments (from fossils)', typeAr: 'تضيف حلقات (من الأحافير)', stages: [
      ['protaspis', 'Protaspis', 'بروتاسبيس', 'A tiny round larva, about 1 mm.', 'يرقة صغيرة مستديرة نحو 1 ملم.'],
      ['nymph', 'Meraspis', 'ميراسبيس', 'Adds one thorax segment at each moult.', 'تضيف حلقة صدرية مع كل انسلاخ.'],
      ['adult', 'Holaspis (adult)', 'هولاسبيس (بالغ)', 'Full number of segments; keeps growing.', 'العدد الكامل من الحلقات؛ ويواصل النمو.'],
    ] },
  },
];

export const ANIMAL = Object.fromEntries(ANIMALS.map((a) => [a.key, a]));

// Explorer badges (localStorage). test(s) gets the saved progress object.
export const BADGES = [
  { id: 'first', icon: '🔍', name: 'First steps', nameAr: 'الخطوات الأولى', desc: 'Open 3 different animals', descAr: 'افتح 3 حيوانات مختلفة', test: (s) => s.seen.length >= 3 },
  { id: 'insects', icon: '🐞', name: 'Insect expert', nameAr: 'خبير الحشرات', desc: 'Open all 5 insects', descAr: 'افتح الحشرات الخمس', test: (s) => ['hexapoda', 'hexapoda+butterfly', 'hexapoda+ant', 'hexapoda+bee', 'hexapoda+grasshopper'].every((k) => s.seen.includes(k)) },
  { id: 'arachno', icon: '🕷️', name: 'Arachnologist', nameAr: 'عالم العنكبيات', desc: 'Open all 5 chelicerates', descAr: 'افتح الكلّابيات الخمس', test: (s) => ['chelicerata', 'chelicerata+scorpion', 'chelicerata+tick', 'chelicerata+mite', 'chelicerata+limulus'].every((k) => s.seen.includes(k)) },
  { id: 'crust', icon: '🦀', name: 'Crustacean crew', nameAr: 'فريق القشريات', desc: 'Open all 5 crustaceans', descAr: 'افتح القشريات الخمس', test: (s) => ['crustacea', 'crustacea+crab', 'crustacea+shrimp', 'crustacea+barnacle', 'crustacea+woodlouse'].every((k) => s.seen.includes(k)) },
  { id: 'all', icon: '🌍', name: 'Explorer', nameAr: 'المستكشف', desc: 'Open all 18 animals', descAr: 'افتح الحيوانات الـ18 كلها', test: (s) => s.seen.length >= 18 },
  { id: 'tour', icon: '🧭', name: 'Tour guide', nameAr: 'المرشد', desc: 'Finish 3 guided tours', descAr: 'أكمل 3 جولات إرشادية', test: (s) => s.tours.length >= 3 },
  { id: 'eye', icon: '🎯', name: 'Sharp eye', nameAr: 'العين الحادة', desc: 'Perfect score in Find the Organ', descAr: 'علامة كاملة في "اعثر على العضو"', test: (s) => s.perfect },
  { id: 'speed', icon: '⏱️', name: 'Speed hunter', nameAr: 'الصياد السريع', desc: 'Find 8 organs in a timed round', descAr: 'اعثر على 8 أعضاء في جولة موقوتة', test: (s) => s.timedBest >= 8 },
  { id: 'quiz', icon: '🧠', name: 'Quiz whiz', nameAr: 'نابغة الاختبار', desc: 'Score 80% or more in a quiz', descAr: 'احصل على 80٪ أو أكثر في الاختبار', test: (s) => s.quiz80 },
  { id: 'flow', icon: '🌬️', name: 'Inside story', nameAr: 'من الداخل', desc: 'Play 3 different flow animations', descAr: 'شغّل 3 رسوم متحركة مختلفة للتدفق', test: (s) => s.flows.length >= 3 },
  { id: 'life', icon: '🐛', name: 'Life cycles', nameAr: 'دورات الحياة', desc: 'Step through 5 life cycles', descAr: 'تصفّح 5 دورات حياة', test: (s) => s.lives.length >= 5 },
  { id: 'compare', icon: '⚖️', name: 'Side by side', nameAr: 'جنبًا إلى جنب', desc: 'Compare two animals in 3D', descAr: 'قارن حيوانين بالأبعاد الثلاثة', test: (s) => s.compared },
  { id: 'paper', icon: '🖨️', name: 'Worksheet maker', nameAr: 'صانع أوراق العمل', desc: 'Make a printable worksheet', descAr: 'أنشئ ورقة عمل للطباعة', test: (s) => s.printed },
];

// Text for the flow animations (system → what the pulse shows).
export const FLOWS = {
  respiration: { name: 'Air', nameAr: 'الهواء', text: 'Oxygen travels from the breathing openings to the tissues.', textAr: 'ينتقل الأكسجين من فتحات التنفس إلى الأنسجة.' },
  digestive: { name: 'Food', nameAr: 'الغذاء', text: 'Food moves from the mouth through the gut; waste leaves at the back.', textAr: 'يتحرك الغذاء من الفم عبر القناة الهضمية وتخرج الفضلات من الخلف.' },
  circulatory: { name: 'Blood', nameAr: 'الدم', text: 'The heart pushes blood (hemolymph) forward toward the head.', textAr: 'يدفع القلب الدم (اللمف الدموي) إلى الأمام نحو الرأس.' },
  excretion: { name: 'Waste', nameAr: 'الفضلات', text: 'Waste is filtered from the blood and carried out of the body.', textAr: 'تُرشَّح الفضلات من الدم وتُنقل إلى خارج الجسم.' },
  nervous: { name: 'Signals', nameAr: 'الإشارات', text: 'Nerve signals spread from the brain along the nerve cord.', textAr: 'تنتشر الإشارات العصبية من الدماغ على طول الحبل العصبي.' },
};

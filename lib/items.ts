export const KINDS = ['plastic', 'metal', 'paper', 'glass', 'food', 'clothes', 'electronics', 'danger', 'general'] as const;
export type Kind = (typeof KINDS)[number];

export interface KindInfo {
  name: string;
  /** Default bin colour. Towns differ, so people can change it. */
  color: string;
  steps: string[];
}

export const KIND_INFO: Record<Kind, KindInfo> = {
  plastic: { name: 'Plastic', color: '#f7b900', steps: ['Empty it. A quick rinse is enough.', 'Squash bottles and put the cap back on.', 'Do not put it in a bag.'] },
  metal: { name: 'Metal', color: '#9fb0bf', steps: ['Empty it. A quick rinse is enough.', 'Keep small lids inside the can.'] },
  paper: { name: 'Paper', color: '#1f5be0', steps: ['Keep it dry and clean.', 'Flatten boxes.', 'Take off plastic film and most of the tape.'] },
  glass: { name: 'Glass', color: '#067d46', steps: ['Empty it. No need to remove the label.', 'Take off lids and corks.'] },
  food: { name: 'Food waste', color: '#8a4d2a', steps: ['Take off all packaging and stickers.', 'Use paper or a bag made for compost, not plastic.'] },
  clothes: { name: 'Clothes', color: '#ff7ab8', steps: ['Give away what can still be worn.', 'Bring them clean, dry and in a closed bag.', 'Tie shoes together.'] },
  electronics: { name: 'Electronics', color: '#6442f0', steps: ['Erase your data and take out the battery if you can.', 'Bring it to a shop that takes old devices, or to a recycling centre.'] },
  danger: { name: 'Special drop-off', color: '#d92d20', steps: ['Never put it in a bin or down the drain.', 'Keep it in its own packaging, and do not mix products.', 'Bring it to a recycling centre or a shop that collects it.'] },
  general: { name: 'General waste', color: '#33383a', steps: ['Put it in a closed bag.', 'If it can still be used, repair it or give it away first.'] },
};

export interface Item {
  id: string;
  name: string;
  kind: Kind;
  /** Other names people type. */
  words: string;
  /** What the photo model compares the picture with. */
  photo?: string;
  /** One thing that is special about this item. It comes first. */
  note?: string;
  /** True for special steps that replace the usual ones. */
  only?: boolean;
}

const item = (name: string, kind: Kind, words: string, photo?: string, note?: string, only?: boolean): Item => ({ id: name.toLowerCase().replace(/[^a-z]+/g, '-'), name, kind, words, photo, note, only });

/** Rules that hold in most places in Europe. A town's own guide always wins. */
export const ITEMS: Item[] = [
  item('Plastic bottle', 'plastic', 'bottle, water bottle, soda bottle, pet bottle, bouteille plastique', 'a plastic water bottle'),
  item('Shampoo or cleaning bottle', 'plastic', 'shampoo, shower gel, detergent bottle, soap bottle, spray bottle, flacon', 'a plastic detergent or shampoo bottle'),
  item('Yogurt pot', 'plastic', 'yogurt, yoghurt, pot, tub, margarine tub, pot de yaourt', 'an empty yogurt pot', 'Some towns only take bottles. Check yours.'),
  item('Plastic tray or box', 'plastic', 'tray, food tray, plastic container, container, plastic box, lunch box, barquette', 'a plastic food container or tray', 'Some towns only take bottles. Check yours.'),
  item('Plastic bag or film', 'plastic', 'plastic bag, bag, film, cling film, wrap, bubble wrap, sac plastique', 'a plastic bag', 'Many towns do not take film. Supermarkets often do.'),
  item('Plastic cup', 'plastic', 'plastic cup, clear cup, gobelet plastique', 'a disposable plastic cup'),
  item('Drink can', 'metal', 'can, soda can, beer can, aluminium can, aluminum can, canette', 'a soda can'),
  item('Food can', 'metal', 'tin, tin can, food can, tuna can, steel can, conserve', 'an empty metal food tin'),
  item('Foil or foil tray', 'metal', 'foil, aluminium foil, aluminum foil, foil tray', 'crumpled aluminium foil', 'Scrunch foil into a ball. Very greasy foil goes in general waste.'),
  item('Aerosol can', 'metal', 'aerosol, deodorant, hairspray, spray can', 'an aerosol spray can', 'It must be completely empty. Never pierce it. If it is not empty, or had paint or poison in it, bring it to a recycling centre.', true),
  item('Metal lid or cap', 'metal', 'lid, jar lid, bottle cap, cap, capsule', 'a metal jar lid or bottle cap'),
  item('Cardboard box', 'paper', 'cardboard, box, carton, parcel, amazon box', 'a cardboard box'),
  item('Newspaper or magazine', 'paper', 'newspaper, magazine, leaflet, flyer, journal', 'a newspaper or magazine'),
  item('Paper sheet', 'paper', 'paper, sheet, letter, office paper, notebook, papier', 'a sheet of white paper'),
  item('Envelope', 'paper', 'envelope, enveloppe', 'a paper envelope', 'The small plastic window can stay.'),
  item('Paper bag', 'paper', 'paper bag, sac papier', 'a brown paper bag'),
  item('Book', 'paper', 'book, livre', 'a book', 'Give it away if someone can still read it. Tear off a hard cover.'),
  item('Egg box', 'paper', 'egg box, egg carton, boite oeufs', 'a cardboard egg carton'),
  item('Cereal or food carton', 'paper', 'cereal box, pasta box, medicine box, toothpaste box', 'a cereal box'),
  item('Milk or juice carton', 'plastic', 'milk carton, juice carton, juice box, tetra pak, tetrapak, brique', 'a milk carton', 'It mixes paper, plastic and metal, so most towns put it with plastic and cans, not with paper.'),
  item('Glass bottle', 'glass', 'glass bottle, wine bottle, beer bottle, bouteille verre', 'a glass bottle'),
  item('Glass jar', 'glass', 'jar, jam jar, bocal', 'a glass jar'),
  item('Drinking glass', 'general', 'drinking glass, wine glass, glass cup, verre', 'a drinking glass', 'It melts at another temperature than bottles, so it spoils recycled glass. Wrap it if it is broken.'),
  item('Mirror or window glass', 'general', 'mirror, window, window glass, miroir', 'a mirror', 'It is not the same glass as bottles. Wrap broken pieces. Large panes go to a recycling centre.'),
  item('Plate, mug or ceramic', 'general', 'plate, mug, ceramic, porcelain, cup, assiette, tasse', 'a ceramic mug or plate', 'Never with glass. Wrap it if it is broken.'),
  item('Fruit or vegetable peel', 'food', 'peel, fruit, vegetable, banana, banana peel, apple, apple core, orange, potato, epluchures', 'a banana peel or fruit scraps'),
  item('Leftover food', 'food', 'food, leftovers, rice, pasta, bread, meat, fish, cheese, restes', 'leftover food on a plate', 'Meat and fish can go in most town food bins, but not in a garden compost.'),
  item('Egg shell', 'food', 'egg, eggs, egg shell, eggshell, coquille', 'broken egg shells'),
  item('Coffee grounds or tea bag', 'food', 'coffee, coffee grounds, tea bag, coffee filter, marc de cafe', 'used coffee grounds or a tea bag', 'Some tea bags contain plastic. If the bag feels like nylon, empty it.'),
  item('Leaves or plants', 'food', 'leaf, leaves, plant, flowers, grass, fleurs', 'dead leaves or a plant', 'Large amounts go to a garden waste collection.'),
  item('Clothes', 'clothes', 'clothing, shirt, t-shirt, tshirt, jeans, trousers, dress, jacket, sweater, vetement', 'a piece of clothing'),
  item('Shoes', 'clothes', 'shoe, sneakers, boots, trainers, chaussures', 'a pair of shoes'),
  item('Sheet, towel or curtain', 'clothes', 'towel, bed sheet, linen, curtain, blanket, fabric, serviette, drap', 'a folded towel or bed sheet'),
  item('Handbag or belt', 'clothes', 'handbag, belt, backpack, sac a main, ceinture', 'a handbag'),
  item('Phone', 'electronics', 'smartphone, mobile, mobile phone, iphone, tablet, telephone', 'a mobile phone'),
  item('Computer or screen', 'electronics', 'laptop, computer, monitor, tv, television, screen, ordinateur', 'a laptop computer or television'),
  item('Cable or charger', 'electronics', 'cable, charger, plug, wire, usb, chargeur', 'an electric cable or charger'),
  item('Keyboard or mouse', 'electronics', 'keyboard, mouse, clavier, souris', 'a computer keyboard or mouse'),
  item('Headphones', 'electronics', 'headphones, earbuds, earphones, headset, ecouteurs', 'headphones'),
  item('Small appliance', 'electronics', 'toaster, kettle, hair dryer, iron, blender, appliance, remote control, grille pain', 'a toaster, kettle or hair dryer'),
  item('Light bulb', 'electronics', 'bulb, led bulb, lamp, neon tube, ampoule', 'a light bulb', 'LED bulbs and tubes go to a shop collection box. Only old filament and halogen bulbs go in general waste. Tubes contain mercury, so do not break them.', true),
  item('Vape or e-cigarette', 'danger', 'vape, e-cigarette, puff, disposable vape', 'an electronic cigarette vape', 'It has a lithium battery that can catch fire when crushed. Bring it to a shop that sells vapes, or to a recycling centre. Never put it in a bin.', true),
  item('Battery', 'danger', 'battery, batteries, aa battery, lithium battery, pile, batterie', 'small AA batteries', 'Never in a bin: batteries start fires in lorries and sorting centres. Put tape on the ends of lithium batteries, and use the collection box in a supermarket or an electronics shop.', true),
  item('Medicine', 'danger', 'medicine, pill, pills, medication, tablets, syrup, medicament', 'pills or a blister pack of medicine', 'Bring it to a pharmacy. Never flush it. The empty cardboard box goes with paper.', true),
  item('Needle or syringe', 'danger', 'needle, syringe, sharps, aiguille, seringue', 'a syringe', 'Put it in a sharps container, which a pharmacy can give you. Never in a bin: it can injure the people who sort waste.', true),
  item('Paint or solvent', 'danger', 'paint, solvent, varnish, white spirit, glue, peinture', 'a can of paint'),
  item('Oil', 'danger', 'motor oil, engine oil, cooking oil, frying oil, huile', 'a bottle of motor oil', 'Pour it into a closed bottle. Never mix motor oil and cooking oil.'),
  item('Chemical or pesticide', 'danger', 'chemical, bleach, pesticide, weed killer, acid, produit chimique', 'a bottle of pesticide or chemical product'),
  item('Gas canister', 'danger', 'gas canister, gas bottle, propane, butane, camping gas, bouteille de gaz', 'a camping gas canister', 'It can explode, even when it seems empty. Give it back to the shop, or bring it to a recycling centre.', true),
  item('Tissue or paper towel', 'general', 'tissue, kleenex, napkin, paper towel, kitchen roll, mouchoir', 'a crumpled tissue', 'Its fibres are too short to recycle. Many food waste bins accept it.'),
  item('Greasy pizza box', 'paper', 'pizza box, greasy box, boite a pizza', 'a pizza box', 'A few stains are fine in many towns. Tear off the parts that are soaked or have food on them.'),
  item('Paper coffee cup', 'general', 'coffee cup, paper cup, takeaway cup, gobelet', 'a takeaway paper coffee cup', 'It is lined with plastic. Some towns and cafes collect it.'),
  item('Crisp packet or sweet wrapper', 'general', 'crisp packet, chips bag, chip packet, wrapper, candy wrapper, snack wrapper, emballage bonbon', 'a chips bag or candy wrapper', 'Some towns take it with plastic. Check yours.'),
  item('Foam packaging', 'general', 'polystyrene, styrofoam, foam, polystyrene box', 'white polystyrene foam packaging', 'Some towns take it with plastic, or at the recycling centre.'),
  item('Plastic cutlery or straw', 'general', 'straw, plastic fork, plastic spoon, cutlery, paille', 'plastic cutlery or a drinking straw', 'It is too small for most sorting machines.'),
  item('Toothbrush', 'general', 'toothbrush, brosse a dents', 'a toothbrush'),
  item('Nappy or sanitary pad', 'general', 'nappy, diaper, sanitary pad, tampon, wipes, couche', 'a baby diaper'),
  item('Face mask or glove', 'general', 'mask, face mask, glove, gloves, masque, gant', 'a disposable face mask or glove'),
  item('Cigarette end', 'general', 'cigarette, cigarette butt, ash, megot', 'a cigarette butt', 'Make sure it is cold.'),
  item('Pen or marker', 'general', 'pen, marker, biro, stylo', 'a pen'),
  item('Receipt', 'general', 'receipt, till receipt, ticket', 'a till receipt', 'Till paper is coated with chemicals that spoil recycled paper.'),
  item('Broken toy', 'general', 'toy, plastic toy, jouet', 'a plastic toy', 'If it has a battery or a plug, it is electronics.'),
  item('Printer or scanner', 'electronics', 'printer, scanner, copier, imprimante', 'a desktop printer'),
  item('Radio or speaker', 'electronics', 'radio, speaker, loudspeaker, stereo, enceinte', 'a radio or a loudspeaker'),
  item('Circuit board', 'electronics', 'circuit board, motherboard, graphics card, carte mere', 'a green electronic circuit board'),
  item('Electric toothbrush', 'electronics', 'electric toothbrush, brosse a dents electrique', 'an electric toothbrush with its handle', 'It has a battery inside. The brush head goes in general waste.'),
  item('Ink cartridge', 'electronics', 'ink cartridge, toner, printer ink, cartouche', 'a printer ink cartridge', 'Many shops and makers take them back for free.', true),
  item('Power bank', 'danger', 'power bank, portable charger, batterie externe', 'a power bank portable charger', 'It has a large lithium battery that can catch fire. Bring it to an electronics shop or a recycling centre. Never put it in a bin.', true),
  item('Medicine bottle or pack', 'danger', 'medicine bottle, pill bottle, medicine pack, cough syrup, boite de medicament', 'a pill bottle or a box of medicine', 'With medicine left in it: bring it to a pharmacy. Empty: the box goes with paper and the leaflet too.', true),
  item('Cream or ointment', 'danger', 'cream, ointment, tube of cream, pommade', 'a tube of medical ointment', 'Medical creams go to a pharmacy. An empty tube of hand cream or toothpaste goes with plastic.', true),
  item('Insect spray', 'danger', 'insect spray, insecticide, bug spray, mosquito spray, insecticide spray', 'a can of insecticide spray', 'It is poisonous, even when it is almost empty. Bring it to a recycling centre.', true),
  item('Nail polish', 'danger', 'nail polish, nail varnish, vernis a ongles', 'a small bottle of nail polish', 'It is flammable. Bring it to a recycling centre with paint and solvents.', true),
  item('Lighter', 'danger', 'lighter, cigarette lighter, briquet', 'a cigarette lighter', 'It can still hold gas. Bring it to a recycling centre.', true),
  item('Thermometer', 'danger', 'thermometer, mercury thermometer, thermometre', 'a glass medical thermometer', 'An old glass one can contain mercury: put it in a closed jar and bring it to a pharmacy or a recycling centre. A digital one is electronics.', true),
  item('Bowl or dish', 'general', 'bowl, dish, ceramic bowl, bol, saladier', 'a ceramic bowl', 'Never with glass. Wrap it if it is broken.'),
  item('Vase or ornament', 'general', 'vase, ornament, figurine, flower pot, pot de fleurs', 'a ceramic vase or ornament', 'Never with glass bottles.'),
  item('Cooking pot or pan', 'metal', 'pan, frying pan, cooking pot, saucepan, casserole, poele', 'a metal cooking pot or frying pan', 'It is too big for most sorting machines. Bring it to a recycling centre, or give it away.', true),
  item('Sticky tape', 'general', 'tape, sticky tape, sellotape, duct tape, scotch, ruban adhesif', 'a roll of adhesive tape'),
  item('Glasses', 'general', 'eyeglasses, sunglasses, spectacles, lunettes', 'a pair of eyeglasses', 'Opticians often collect old glasses and give them away.'),
  item('Umbrella', 'general', 'umbrella, parapluie', 'an umbrella', 'If it can be repaired, keep it. Some towns take the metal frame at the recycling centre.'),
  item('Soft toy or pillow', 'clothes', 'soft toy, teddy bear, plush, pillow, cushion, peluche, oreiller', 'a soft toy or a pillow', 'Only when clean. Many charities take soft toys, and fewer take pillows.'),
  item('Chopsticks or skewers', 'general', 'chopsticks, skewer, toothpick, wooden stick, cure dent', 'wooden chopsticks or toothpicks', 'Plain wood can go in many food waste bins.'),
  item('Wooden board or spoon', 'general', 'wooden board, chopping board, wooden spoon, wood, planche', 'a wooden chopping board or spoon', 'Large pieces of wood go to a recycling centre.'),
  item('CD or DVD', 'general', 'cd, dvd, disc, disque', 'a CD or DVD disc', 'Recycling centres and some shops collect them.'),
  item('Bones or fish', 'food', 'bone, bones, fish bones, chicken bones, os, aretes', 'chicken bones or fish bones', 'Fine in most town food bins, but not in a garden compost.'),
  item('Candle', 'general', 'candle, bougie', 'a candle', 'A clean glass holder can be used again, but it does not go with bottles.'),
];

/** Pictures that show no item. When one of these wins, the app asks for another photo. */
export const NOT_ITEMS = ['a portrait of a person', 'an empty room', 'a cat or a dog', 'a landscape or a street', 'a screenshot of text'];

const normalize = (text: string) =>
  ` ${text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]+/g, ' ')
    .trim()} `;

const PHRASES = ITEMS.flatMap((it) => [it.name, ...it.words.split(',')].map((phrase) => ({ it, phrase: normalize(phrase).trim() }))).sort((a, b) => b.phrase.length - a.phrase.length);

/** Finds an item by name. Longest phrase first, so "glass bottle" wins over "bottle". Plurals work too. */
export function findItem(text: string): Item | null {
  const typed = normalize(text);
  // "batteries", "boxes" and "cans" to one form each. "glasses" gives "glass", which must stay as it is.
  const singular = normalize(typed.replace(/ies(?= )/g, 'y').replace(/(ch|sh|x|ss)es(?= )/g, '$1').replace(/([^s])s(?= )/g, '$1'))
  const hit = PHRASES.find(({ phrase }) => typed.includes(` ${phrase} `) || singular.includes(` ${phrase} `))
  return hit?.it ?? null;
}

/** Names that start like the typed text, for the suggestions. */
export function suggest(text: string, max = 6): Item[] {
  const typed = normalize(text).trim();
  if (typed.length < 2) return [];
  const found = PHRASES.filter(({ phrase }) => ` ${phrase}`.includes(` ${typed}`)).map(({ it }) => it);
  return [...new Set(found)].slice(0, max);
}

export const stepsFor = (it: Pick<Item, 'kind' | 'note' | 'only'>): string[] => [...(it.note ? [it.note] : []), ...(it.only ? [] : KIND_INFO[it.kind].steps)];

/* ============================================================
   EVERYTHING YOU MIGHT WANT TO TWEAK LIVES IN THIS FILE.
   Open stock.html to see it all laid out.
   ============================================================ */

/* ---------- THE STOCK ----------
   colour: red orange yellow green blue purple
   shape:  round square triangle long
   extras: wheels noisy spiky fluffy glows smelly spring wings stripy eyes
   uses:   what a customer decides to do with it (never the normal use)      */
const ITEMS = [
  // red
  { id: 'bell',     name: 'Alarm Bell',         colour: 'red', shape: 'round',    extras: ['noisy'],            uses: ["I'll eat soup out of it.", "It can be my new hat."] },
  { id: 'brick',    name: 'Brick',              colour: 'red', shape: 'square',   extras: [],                   uses: ["It'll do as a pillow.", "I'll use it as a phone."] },
  { id: 'toolbox',  name: 'Runaway Toolbox',    colour: 'red', shape: 'square',   extras: ['wheels'],           uses: ["The baby can ride in it.", "I'll keep a fish in it."] },
  { id: 'chilli',   name: 'Chilli Torch',       colour: 'red', shape: 'long',     extras: ['glows', 'smelly'],  uses: ["I'll clean my ears with it.", "It can be a bookmark."] },
  { id: 'tent',     name: 'Circus Tent',        colour: 'red', shape: 'triangle', extras: ['stripy'],           uses: ["I'll wear it as a skirt.", "I'll strain pasta in it."] },
  { id: 'rocket',   name: 'Rocket',             colour: 'red', shape: 'long',     extras: ['wings', 'noisy'],   uses: ["I'll roll pastry with it.", "It'll hold my umbrella."] },
  { id: 'cushion',  name: 'Furious Cushion',    colour: 'red', shape: 'square',   extras: ['spiky', 'eyes'],    uses: ["I'll drain spaghetti on it.", "It can guard my bike."] },
  { id: 'mine',     name: 'Sea Mine',           colour: 'red', shape: 'round',    extras: ['spiky'],            uses: ["I'll hang my coats on it.", "I'll toss salad with it."] },
  { id: 'siren',    name: 'Siren',              colour: 'red', shape: 'triangle', extras: ['noisy', 'glows'],   uses: ["I'll juice oranges on it.", "It can wake up Grandad."] },
  // orange
  { id: 'hopper',   name: 'Space Hopper',       colour: 'orange', shape: 'round',    extras: ['eyes', 'spring'],          uses: ["He can be my lawyer.", "I'll mash potatoes with it."] },
  { id: 'cone',     name: 'Traffic Cone',       colour: 'orange', shape: 'triangle', extras: ['stripy'],                  uses: ["I'll pour petrol through it.", "It's a trumpet now."] },
  { id: 'carrot',   name: 'Carrot',             colour: 'orange', shape: 'long',     extras: [],                          uses: ["I'll stir my paint with it.", "It can be my snowman's leg."] },
  { id: 'pumpkin',  name: 'Honking Pumpkin',    colour: 'orange', shape: 'round',    extras: ['noisy'],                   uses: ["It'll do as a footstool.", "I'll use it as a doorbell."] },
  { id: 'heater',   name: 'Toasty Heater',      colour: 'orange', shape: 'square',   extras: ['glows'],                   uses: ["I'll dry my socks on it.", "I'll hatch some eggs."] },
  { id: 'catbox',   name: 'Cat Box',            colour: 'orange', shape: 'square',   extras: ['fluffy', 'eyes'],          uses: ["I'll dust the shelves with it.", "It can be a tea cosy."] },
  { id: 'doorstop', name: 'Doorstop on Wheels', colour: 'orange', shape: 'triangle', extras: ['wheels'],                  uses: ["My hamster needed a car.", "I'll cut cake with it."] },
  { id: 'pogo',     name: 'Pogo Stick',         colour: 'orange', shape: 'long',     extras: ['spring', 'stripy'],        uses: ["I'll unblock the sink with it.", "I'll whisk eggs with it."] },
  // yellow
  { id: 'cheese',   name: 'Smelly Cheese',      colour: 'yellow', shape: 'triangle', extras: ['smelly'],                  uses: ["I'll wedge the door open.", "It'll keep visitors away."] },
  { id: 'banana',   name: 'Banana',             colour: 'yellow', shape: 'long',     extras: [],                          uses: ["I'll shine my shoes with it.", "It's a boomerang now."] },
  { id: 'sunlamp',  name: 'Pocket Sun',         colour: 'yellow', shape: 'round',    extras: ['glows'],                   uses: ["I'll fry an egg on it.", "It can melt my driveway ice."] },
  { id: 'sponge',   name: 'Sponge',             colour: 'yellow', shape: 'square',   extras: [],                          uses: ["It can be a tiny mattress.", "I'll tell people it's cake."] },
  { id: 'bee',      name: 'Bee on a Stick',     colour: 'yellow', shape: 'long',     extras: ['stripy', 'wings', 'noisy'], uses: ["I'll brush my teeth with it.", "I'll conduct a choir with it."] },
  { id: 'chick',    name: 'Chick Ball',         colour: 'yellow', shape: 'round',    extras: ['fluffy', 'eyes', 'wings'], uses: ["I'll powder my nose with it.", "I'll play tennis with it."] },
  { id: 'taxi',     name: 'Shouty Taxi',        colour: 'yellow', shape: 'square',   extras: ['wheels', 'noisy'],         uses: ["I'll iron my shirts with it.", "It can be my lunchbox."] },
  { id: 'nails',    name: 'Bed of Nails',       colour: 'yellow', shape: 'square',   extras: ['spiky'],                   uses: ["I'll grate cheese on it.", "It'll hold my doughnuts."] },
  { id: 'nacho',    name: 'Jumpy Nacho',        colour: 'yellow', shape: 'triangle', extras: ['spring', 'eyes'],          uses: ["I'll scrape ice off the car.", "I'll play guitar with it."] },
  // green
  { id: 'cactus',   name: 'Cactus',             colour: 'green', shape: 'long',     extras: ['spiky'],                    uses: ["It's a back scratcher.", "I'll comb my hair with it."] },
  { id: 'sprout',   name: 'Old Sprout',         colour: 'green', shape: 'round',    extras: ['smelly'],                   uses: ["I'll play golf with it.", "It can plug the bath."] },
  { id: 'frog',     name: 'Frog in a Box',      colour: 'green', shape: 'square',   extras: ['eyes', 'spring', 'noisy'],  uses: ["He can be my alarm clock.", "I'll keep my rings in him."] },
  { id: 'melon',    name: 'Getaway Melon',      colour: 'green', shape: 'round',    extras: ['stripy', 'wheels'],         uses: ["It can be my crash helmet.", "I'll go bowling with it."] },
  { id: 'xmas',     name: 'Christmas Tree',     colour: 'green', shape: 'triangle', extras: ['glows'],                    uses: ["I'll sweep the chimney.", "It can hold my earrings."] },
  { id: 'cater',    name: 'Caterpillar Train',  colour: 'green', shape: 'long',     extras: ['wheels', 'eyes'],           uses: ["I'll massage my back with it.", "It can block the draught."] },
  { id: 'swamp',    name: 'Swamp Cube',         colour: 'green', shape: 'square',   extras: ['smelly', 'glows'],          uses: ["That's dessert sorted.", "I'll wash the dog with it."] },
  // blue
  { id: 'hedgehog', name: 'Hedgehog on Wheels', colour: 'blue', shape: 'round',    extras: ['wheels', 'spiky'],           uses: ["I'll scrub the pans with it.", "It can poke holes in my lawn."] },
  { id: 'trumpet',  name: 'Trumpet',            colour: 'blue', shape: 'long',     extras: ['noisy'],                     uses: ["I'll water the plants with it.", "I'll listen through walls."] },
  { id: 'radio',    name: 'Radio',              colour: 'blue', shape: 'square',   extras: ['noisy'],                     uses: ["It can be a step.", "I'll serve sandwiches on it."] },
  { id: 'hat',      name: 'Fluffy Party Hat',   colour: 'blue', shape: 'triangle', extras: ['fluffy'],                    uses: ["I'll drink out of it.", "It'll keep my ice cream warm."] },
  { id: 'bowling',  name: 'Bowling Ball',       colour: 'blue', shape: 'round',    extras: [],                            uses: ["It can hold my pencils.", "I'll crack walnuts with it."] },
  { id: 'suitcase', name: 'Flying Suitcase',    colour: 'blue', shape: 'square',   extras: ['wings'],                     uses: ["It'll fan me in summer.", "The cat can sleep in it."] },
  { id: 'sock',     name: 'Old Sock',           colour: 'blue', shape: 'long',     extras: ['smelly', 'stripy'],          uses: ["I'll filter coffee through it.", "It can be a scarf."] },
  // purple
  { id: 'disco',    name: 'Singing Disco Ball', colour: 'purple', shape: 'round',    extras: ['glows', 'noisy'],          uses: ["I'll do my make-up in it.", "It can scare the pigeons."] },
  { id: 'bat',      name: 'Bat Kite',           colour: 'purple', shape: 'triangle', extras: ['wings', 'eyes'],           uses: ["I'll serve pizza on it.", "It's a bib now."] },
  { id: 'fluff',    name: 'Grumpy Fluff',       colour: 'purple', shape: 'round',    extras: ['fluffy', 'eyes'],          uses: ["He can clean the windows.", "It'll go nicely on my head."] },
  { id: 'mattress', name: 'Boingy Mattress',    colour: 'purple', shape: 'square',   extras: ['spring'],                  uses: ["I'll make giant toast in it.", "I'll post it to my sister."] },
  { id: 'wand',     name: 'Wizard Stick',       colour: 'purple', shape: 'long',     extras: ['glows'],                   uses: ["I'll toast marshmallows.", "I'll stir my tea with it."] },
  { id: 'pyramid',  name: 'Spiky Pyramid',      colour: 'purple', shape: 'triangle', extras: ['spiky'],                   uses: ["It'll hold my receipts.", "I'll tenderise a steak."] },
  { id: 'sofa',     name: 'Fluffy Sofa',        colour: 'purple', shape: 'square',   extras: ['fluffy', 'wheels'],        uses: ["I'll mop the floor with it.", "I'll drive it to work."] },
  { id: 'onion',    name: 'Flying Onion',       colour: 'purple', shape: 'round',    extras: ['wings', 'smelly'],         uses: ["It can deliver my letters.", "I'll hang it as a lamp."] },
];

/* ---------- WHAT CUSTOMERS SAY ----------
   say:     the plain way to ask
   not:     the backwards way (customer does NOT want it, so you must give it)
   riddles: the sneaky ways to ask, used later in the game                    */
const WANTS = {
  red:      { kind: 'colour', say: 'red',            not: 'NOT red',      riddles: ['tomato coloured', 'fire engine coloured'] },
  orange:   { kind: 'colour', say: 'orange',         not: 'NOT orange',   riddles: ['carrot coloured', 'basketball coloured'] },
  yellow:   { kind: 'colour', say: 'yellow',         not: 'NOT yellow',   riddles: ['banana coloured', 'custard coloured'] },
  green:    { kind: 'colour', say: 'green',          not: 'NOT green',    riddles: ['frog coloured', 'pea coloured'] },
  blue:     { kind: 'colour', say: 'blue',           not: 'NOT blue',     riddles: ['sky coloured', 'jeans coloured'] },
  purple:   { kind: 'colour', say: 'purple',         not: 'NOT purple',   riddles: ['eggplant coloured', 'lavender coloured'] },

  round:    { kind: 'shape',  say: 'round',          not: 'NOT round',    riddles: ['coin shaped', 'pancake shaped'] },
  square:   { kind: 'shape',  say: 'square',         not: 'NOT square',   riddles: ['toast shaped', 'dice shaped'] },
  triangle: { kind: 'shape',  say: 'triangular',     not: 'NOT triangular', riddles: ['pizza slice shaped', 'with three corners'] },
  long:     { kind: 'shape',  say: 'long',           not: 'NOT long',     riddles: ['sausage shaped', 'snake shaped'] },

  wheels:   { kind: 'extra',  say: 'with wheels',    not: 'with NO wheels', riddles: ['with tyres', 'that could get a flat'] },
  noisy:    { kind: 'extra',  say: 'noisy',          not: 'NOT noisy',    riddles: ['that wakes babies', 'heard from outside'] },
  spiky:    { kind: 'extra',  say: 'spiky',          not: 'NOT spiky',    riddles: ['that pops balloons', 'that hurts to hug'] },
  eyes:     { kind: 'extra',  say: 'with eyes',      not: 'with NO eyes', riddles: ['that stares at me', 'that needs glasses'] },
  stripy:   { kind: 'extra',  say: 'stripy',         not: 'NOT stripy',   riddles: ['zebra style', 'bee style'] },
  fluffy:   { kind: 'extra',  say: 'fluffy',         not: 'NOT fluffy',   riddles: ['that needs a brush', 'that sheds hair'] },
  glows:    { kind: 'extra',  say: 'that glows',     not: 'NOT glowing',  riddles: ['to use as a night light', 'seen in the dark'] },
  wings:    { kind: 'extra',  say: 'with wings',     not: 'with NO wings', riddles: ['that flaps', 'that might fly off'] },
  smelly:   { kind: 'extra',  say: 'smelly',         not: 'NOT smelly',   riddles: ['that needs a bath', 'that makes noses cry'] },
  spring:   { kind: 'extra',  say: 'with a spring',  not: 'with NO spring', riddles: ['that goes boing', 'that jumps on a coil'] },
};

/* ---------- QUIPS ----------
   After a sale the customer says something silly. It's either one of the
   item's own "uses" above, one about a trait it has, or one of the "any" ones. */
const QUIPS = {
  any: ["This makes me hungry.", "Reminds me of fish.", "Mum will be furious.", "I'll take six.", "That's my cousin's birthday sorted.", "Smells like Tuesday.", "I had one of these as a boss.", "I'll name it Kevin.", "Finally, a friend.", "My ex had one of these.", "I'll bury it in the garden.", "Don't tell my wife.", "My therapist said no more of these.", "Is it dishwasher safe?", "I'll wear it to the wedding.", "It has my nose.", "This is going in my will.", "I feel taller already.", "Does it come in soup?", "I'll never love again.", "Not what I asked for. Perfect.", "The dentist warned me about this.", "I'll put it with the others.", "Can I lick it first?", "It's exactly like the movie."],
  red: ["Matches my sunburn."], orange: ["Same colour as my tan."], yellow: ["Matches my teeth."], green: ["I felt this colour once, on a boat."], blue: ["Same colour as my toes."], purple: ["Very royal. Do I bow?"],
  round: ["It's the shape of my dad."], square: ["Great corners. Really great corners."], triangle: ["Pointy. Like my uncle."], long: ["Finally, something for the high shelf."],
  wheels: ["It's faster than my car.", "Will it need parking?"], noisy: ["It sings better than me.", "The neighbours will move out."], spiky: ["Ow. Lovely. Ow.", "I'll sit on it later."], fluffy: ["Is it breathing?", "I'll knit it a jumper."],
  glows: ["Should I be holding this?", "My teeth feel warm."], smelly: ["Is that me or it?", "Ahh, Grandma's kitchen."], spring: ["My knees do that too."], wings: ["Does it know the way home?"], stripy: ["Did it escape from somewhere?"], eyes: ["Stop looking at me.", "It knows what I did."],
};

/* ---------- WHEN CUSTOMERS START ASKING FOR EACH EXTRA ----------
   (number of sales) */
const EXTRAS_START = { wheels: 2, noisy: 2, spiky: 4, eyes: 5, stripy: 6, fluffy: 7, glows: 8, wings: 9, smelly: 10, spring: 11 };

/* ---------- HOW IT GETS HARDER ----------
   The game slides smoothly between these rows, so there are no levels.
   crowd:   most shoppers in the shop at once (up to 3)
   gap:     seconds between shoppers walking in
   secs:    how long each shopper waits
   restock: seconds before a sold item's spot is filled again
   shelf:   spots on the shelf (6 or 9)
   asks:    how many things a shopper wants, on average (up to 3)
   right:   share of the shelf that is a right answer (0.5 = half)
   riddles: chance each want is said in the sneaky way
   nots:    chance a shopper throws in a NOT
   clear:   the oldest item is swapped for a new one every this many sales
   fancy:   the most extras a new item can have                       */
const HARDER = [
  { sales: 0,  crowd: 1, gap: .4,  secs: 8,   restock: 3,   shelf: 6, asks: 1,   right: .7,  riddles: 0,   nots: 0,   clear: 6, fancy: 1 },
  { sales: 3,  crowd: 2, gap: 1.8, secs: 10,  restock: 4,   shelf: 6, asks: 1.2, right: .6,  riddles: 0,   nots: 0,   clear: 5, fancy: 1 },
  { sales: 8,  crowd: 2, gap: 1.2, secs: 9.5, restock: 5.5, shelf: 9, asks: 1.6, right: .5,  riddles: 0,   nots: 0,   clear: 4, fancy: 2 },
  { sales: 13, crowd: 3, gap: 1.2, secs: 10,  restock: 6.5, shelf: 9, asks: 2,   right: .45, riddles: .2,  nots: 0,   clear: 4, fancy: 3 },
  { sales: 20, crowd: 3, gap: .9,  secs: 9,   restock: 7.5, shelf: 9, asks: 2.3, right: .4,  riddles: .3,  nots: .2,  clear: 3, fancy: 3 },
  { sales: 32, crowd: 3, gap: .6,  secs: 7.5, restock: 8,   shelf: 9, asks: 2.7, right: .3,  riddles: .35, nots: .3,  clear: 3, fancy: 3 },
  { sales: 48, crowd: 3, gap: .4,  secs: 6,   restock: 8,   shelf: 9, asks: 3,   right: .2,  riddles: .4,  nots: .4,  clear: 2, fancy: 3 },
  { sales: 75, crowd: 3, gap: .2,  secs: 4,   restock: 8,   shelf: 9, asks: 3,   right: .15, riddles: .5,  nots: .5,  clear: 2, fancy: 3 },
];

const STRIKES_ALLOWED = 3;
const PAY = { perWant: 4, perNot: 3, perRiddle: 2, tip: 0.75 }; // tip: extra share of the price for an instant sale

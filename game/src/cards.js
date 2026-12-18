// Lanterns of the Ninth Tide — card pool, suits and the five Tide Wardens.
// Every card is an original festival spirit: a suit (its lantern colour), an
// ember cost, power/health, optional keywords and an on-play effect.

export const SUITS = {
  ember: { name: 'Ember', color: '#ff7a3c', deep: '#8a2f14', pale: '#ffe3c2' },
  tide:  { name: 'Tide',  color: '#2fb7c9', deep: '#0d4a63', pale: '#d2f4f7' },
  leaf:  { name: 'Leaf',  color: '#58c96b', deep: '#1d5c2e', pale: '#dcf6dd' },
  star:  { name: 'Star',  color: '#b78cff', deep: '#46256e', pale: '#ecdefc' },
  paper: { name: 'Paper', color: '#e8c96a', deep: '#7a5a16', pale: '#fbf0cd' },
};
export const SUIT_KEYS = ['ember', 'tide', 'leaf', 'star'];

const C = (id, name, suit, cost, power, health, kw, fx, text, motif) =>
  ({ id, name, suit, cost, power, health, kw: kw || [], fx: fx || null, text, motif });

export const CARDS = [
  // Ember — fast and hot
  C('cinder-imp', 'Cinder Imp', 'ember', 1, 2, 1, ['rush'], null, 'Rush', 'imp'),
  C('lantern-sprite', 'Lantern Sprite', 'ember', 1, 1, 2, [], 'draw', 'On play: draw a card', 'sprite'),
  C('ember-hound', 'Ember Hound', 'ember', 2, 3, 2, [], null, '', 'hound'),
  C('kiln-golem', 'Kiln Golem', 'ember', 4, 4, 5, ['guard'], null, 'Guard', 'golem'),
  C('phoenix-moth', 'Phoenix Moth', 'ember', 5, 5, 4, ['rush'], null, 'Rush', 'moth'),
  C('sunforge-dragon', 'Sunforge Dragon', 'ember', 8, 8, 7, [], 'dmgHero2', 'On play: 2 damage to the enemy hero', 'dragon'),
  // Tide — patient and deep
  C('puddle-eel', 'Puddle Eel', 'tide', 1, 1, 3, [], null, '', 'eel'),
  C('tidecaller', 'Tidecaller', 'tide', 2, 2, 3, [], 'heal3', 'On play: heal your hero 3', 'caller'),
  C('mist-serpent', 'Mist Serpent', 'tide', 3, 3, 4, [], 'freeze', 'On play: freeze an enemy spirit', 'serpent'),
  C('lanternfish', 'Abyss Lanternfish', 'tide', 5, 5, 6, [], null, '', 'fish'),
  C('leviathan', 'Ninth Tide Leviathan', 'tide', 8, 7, 9, ['guard'], null, 'Guard', 'leviathan'),
  // Leaf — rooted and stubborn
  C('moss-cub', 'Moss Cub', 'leaf', 1, 2, 2, [], null, '', 'cub'),
  C('bramble-stag', 'Bramble Stag', 'leaf', 3, 3, 5, ['guard'], null, 'Guard', 'stag'),
  C('thorn-witch', 'Thorn Witch', 'leaf', 4, 4, 4, ['venom'], null, 'Venom', 'witch'),
  C('elder-banyan', 'Elder Banyan', 'leaf', 7, 6, 10, ['guard'], 'heal3', 'Guard · On play: heal your hero 3', 'banyan'),
  // Star — bright and strange
  C('comet-moth', 'Comet Moth', 'star', 2, 3, 1, ['rush', 'shield'], null, 'Rush · Shield', 'comet'),
  C('cartographer', 'Star Cartographer', 'star', 3, 2, 4, [], 'draw', 'On play: draw a card', 'cartographer'),
  C('moon-fox', 'Moon Fox', 'star', 4, 5, 3, ['shield'], null, 'Shield', 'fox'),
  C('astral-kraken', 'Astral Kraken', 'star', 7, 7, 7, [], 'splash1', 'On play: 1 damage to all enemy spirits', 'kraken'),
  // Paper — festival folk
  C('paper-crane', 'Paper Crane', 'paper', 1, 1, 1, [], 'draw', 'On play: draw a card', 'crane'),
  C('dock-rat', 'Dock Rat', 'paper', 2, 2, 2, [], null, '', 'rat'),
  C('festival-drummer', 'Festival Drummer', 'paper', 3, 2, 5, [], 'buffAll', 'On play: your other spirits get +1 power', 'drummer'),
  C('brass-tortoise', 'Brass Tortoise', 'paper', 4, 2, 8, ['guard', 'shield'], null, 'Guard · Shield', 'tortoise'),
  C('wandering-bard', 'Wandering Bard', 'paper', 5, 4, 6, [], 'drawHeal', 'On play: draw a card, heal your hero 2', 'bard'),
  C('grand-lantern', 'The Grand Lantern', 'paper', 6, 6, 6, ['guard'], 'buffAll', 'Guard · On play: your other spirits get +1 power', 'grand'),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export const KEYWORD_HELP = {
  rush: 'Rush — attacks the turn it is played.',
  guard: 'Guard — enemies in its lane must fight it first.',
  shield: 'Shield — ignores the first damage it takes.',
  venom: 'Venom — destroys any spirit it damages.',
};

// The player's starting deck: a festival mix that teaches every suit.
export const STARTER_DECK = [
  'cinder-imp', 'lantern-sprite', 'moss-cub', 'puddle-eel', 'paper-crane',
  'ember-hound', 'tidecaller', 'comet-moth', 'dock-rat',
  'mist-serpent', 'bramble-stag', 'cartographer', 'festival-drummer',
  'kiln-golem', 'thorn-witch', 'moon-fox', 'brass-tortoise',
  'phoenix-moth', 'lanternfish', 'wandering-bard',
];

// Reward pool offered after each warden falls (3 shown, 1 kept).
export const REWARD_POOL = [
  'sunforge-dragon', 'leviathan', 'elder-banyan', 'astral-kraken', 'grand-lantern',
  'phoenix-moth', 'lanternfish', 'moon-fox', 'thorn-witch', 'kiln-golem',
  'wandering-bard', 'brass-tortoise', 'mist-serpent', 'cartographer',
];

export const WARDENS = [
  {
    name: 'Pippa of the Shallows', title: 'First Warden · Tide', suit: 'tide', hp: 18, startEmber: 1,
    quote: 'Mind the puddles, little lantern-keeper.',
    deck: ['puddle-eel', 'puddle-eel', 'moss-cub', 'paper-crane', 'tidecaller', 'dock-rat',
      'ember-hound', 'mist-serpent', 'bramble-stag', 'cartographer', 'tidecaller', 'lanternfish',
      'dock-rat', 'mist-serpent', 'brass-tortoise', 'wandering-bard'],
  },
  {
    name: 'Bram the Kiln-Keeper', title: 'Second Warden · Ember', suit: 'ember', hp: 20, startEmber: 1,
    quote: 'Everything burns brighter on my watch.',
    deck: ['cinder-imp', 'cinder-imp', 'lantern-sprite', 'ember-hound', 'ember-hound', 'comet-moth',
      'festival-drummer', 'kiln-golem', 'kiln-golem', 'thorn-witch', 'phoenix-moth', 'dock-rat',
      'mist-serpent', 'moon-fox', 'phoenix-moth', 'grand-lantern'],
  },
  {
    name: 'Sister Wren of the Grove', title: 'Third Warden · Leaf', suit: 'leaf', hp: 22, startEmber: 2,
    quote: 'The grove remembers every lantern you lit.',
    deck: ['moss-cub', 'moss-cub', 'puddle-eel', 'paper-crane', 'bramble-stag', 'bramble-stag',
      'tidecaller', 'thorn-witch', 'thorn-witch', 'cartographer', 'brass-tortoise', 'elder-banyan',
      'wandering-bard', 'mist-serpent', 'lanternfish', 'elder-banyan'],
  },
  {
    name: 'The Star Cartographer', title: 'Fourth Warden · Star', suit: 'star', hp: 24, startEmber: 2,
    quote: 'I have already charted the night you lose.',
    deck: ['comet-moth', 'comet-moth', 'lantern-sprite', 'cartographer', 'cartographer', 'moon-fox',
      'moon-fox', 'mist-serpent', 'festival-drummer', 'astral-kraken', 'phoenix-moth', 'thorn-witch',
      'brass-tortoise', 'wandering-bard', 'astral-kraken', 'grand-lantern'],
  },
  {
    name: 'Mother of the Ninth Tide', title: 'Final Warden · All lanterns', suit: 'paper', hp: 28, startEmber: 2,
    quote: 'Nine tides took the shore. The tenth takes you.',
    deck: ['cinder-imp', 'puddle-eel', 'moss-cub', 'comet-moth', 'ember-hound', 'tidecaller',
      'mist-serpent', 'bramble-stag', 'cartographer', 'kiln-golem', 'thorn-witch', 'moon-fox',
      'phoenix-moth', 'lanternfish', 'leviathan', 'sunforge-dragon', 'elder-banyan', 'astral-kraken'],
  },
];

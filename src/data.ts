// PROTOTYPE - NOT FOR PRODUCTION. Zombies, bosses, combos, buffs, difficulty, the shop and achievements.
// Two different towers hitting one zombie can set off a combo.
const COMBOS: Record<string, [string, string]> = {};
([['fire', 'frost', 'Steam Burst', 'boom'], ['storm', 'tide', 'Short Circuit', 'stun'], ['fire', 'gale', 'Firestorm', 'boom'], ['earth', 'frost', 'Shatter', 'crit'], ['light', 'void', 'Eclipse', 'crit'],
  ['fire', 'venom', 'Toxic Blast', 'boom'], ['earth', 'tide', 'Mudtrap', 'stun'], ['storm', 'gale', 'Tempest', 'boom'], ['frost', 'tide', 'Flash Freeze', 'stun'], ['fire', 'earth', 'Meltdown', 'crit'], ['plasma', 'storm', 'Overload', 'boom'],
  ['chrono', 'void', 'Time Rift', 'stun'], ['prism', 'light', 'Prismatic', 'crit'], ['venom', 'frost', 'Brittle Rot', 'crit'], ['dice', 'light', 'Lucky Break', 'crit'], ['thorn', 'fire', 'Brush Fire', 'boom'], ['thorn', 'venom', 'Nettle Sting', 'crit'],
  ['blade', 'storm', 'Conductor', 'boom'], ['blade', 'frost', 'Clean Cut', 'crit'], ['hawk', 'light', 'Silver Bullet', 'crit'], ['hawk', 'chrono', 'Bullet Time', 'crit'], ['cards', 'dice', 'Full House', 'crit'], ['cards', 'fire', 'Hot Hand', 'boom'], ['mint', 'dice', 'Side Bet', 'crit'],
  ['mint', 'earth', 'Gold Vein', 'boom'], ['forge', 'tide', 'Quench', 'stun'], ['grave', 'light', 'Exorcism', 'crit'], ['grave', 'void', 'Underworld', 'stun'], ['sky', 'gale', 'Tailwind', 'boom'], ['sky', 'storm', 'Air Raid', 'boom'], ['swarm', 'venom', 'Angry Bees', 'boom'],
  ['plasma', 'tide', 'Flash Boil', 'boom'], ['prism', 'frost', 'Ice Mirror', 'crit'], ['chrono', 'earth', 'Rockfall', 'stun'], ['magnet', 'fire', 'Smelter', 'boom'], ['magnet', 'storm', 'Supercharge', 'stun'], ['bubble', 'storm', 'Static Pop', 'boom'], ['bubble', 'frost', 'Snow Globe', 'stun'],
  ['train', 'thorn', 'Derailed', 'stun'], ['train', 'earth', 'Cave-in', 'boom'], ['knight', 'light', 'Crusade', 'crit'], ['knight', 'fire', 'Flaming Sword', 'crit'], ['puppet', 'grave', 'Last Dance', 'stun'], ['mimic', 'cards', 'Bluff', 'crit'], ['bandit', 'dice', 'Double Down', 'crit']] as string[][]).forEach(([a, b, n, f]) => { COMBOS[a + b] = [n, f]; COMBOS[b + a] = [n, f]; });
const WILD = ['fire', 'frost', 'storm', 'tide', 'gale', 'earth', 'venom', 'light', 'void'];

interface ZombieDef { name: string; hp: number; speed: number; gold: number; from: number; w: number; size: number; lives: number; armor?: number; shield?: number; ghost?: boolean; fly?: boolean; note: string; }
const ZOMBIES: Record<string, ZombieDef> = {
  walker: { name: 'Shambler', hp: 1, speed: 1.5, gold: 5, from: 1, w: 1, size: 1, lives: 1, note: 'Slow and simple.' },
  crawler: { name: 'Crawler', hp: .45, speed: 2, gold: 3, from: 2, w: .5, size: .7, lives: 1, note: 'Comes in big packs.' },
  runner: { name: 'Sprinter', hp: .8, speed: 2.9, gold: 6, from: 4, w: 1.2, size: .9, lives: 1, note: 'Very fast.' },
  brute: { name: 'Tin Brute', hp: 3.2, speed: 1.15, gold: 13, from: 6, w: 3, size: 1.35, lives: 3, armor: .12, note: 'A giant. Its armor blunts small hits.' },
  flyer: { name: 'Hover Ghoul', hp: 1, speed: 2, gold: 7, from: 8, w: 1.4, size: .9, lives: 1, fly: true, note: 'Boulders, goo and thorns miss it.' },
  shield: { name: 'Riot Corpse', hp: 1.6, speed: 1.4, gold: 11, from: 11, w: 2.4, size: 1.1, lives: 2, shield: 1.4, note: 'An energy shield covers its health.' },
  ghost: { name: 'Glitch', hp: 1.2, speed: 1.7, gold: 11, from: 14, w: 2, size: 1, lives: 2, ghost: true, note: 'Only Prism, Light, Void and towers at level 20 or higher can see it.' },
  splitter: { name: 'Stitched', hp: 2.2, speed: 1.4, gold: 9, from: 17, w: 2.6, size: 1.2, lives: 2, note: 'Breaks into three Crawlers.' },
  bloater: { name: 'Bloater', hp: 2.6, speed: 1.25, gold: 13, from: 20, w: 2.8, size: 1.25, lives: 2, note: 'Bursts when it dies and switches off towers right beside it.' },
  medic: { name: 'Nano Medic', hp: 2, speed: 1.4, gold: 14, from: 23, w: 3, size: 1.05, lives: 2, note: 'Heals the zombies around it.' },
  jammer: { name: 'Jammer', hp: 2, speed: 1.4, gold: 14, from: 26, w: 3, size: 1.05, lives: 2, note: 'Switches off nearby towers for a moment.' },
  digger: { name: 'Digger', hp: 2.2, speed: 1.6, gold: 15, from: 29, w: 3, size: 1, lives: 2, note: 'Tunnels underground, where nothing can hit it.' },
  juggernaut: { name: 'Juggernaut', hp: 11, speed: 1.05, gold: 40, from: 32, w: 10, size: 1.7, lives: 8, armor: .2, note: 'A giant. A walking wall.' },
  necro: { name: 'Gravecaller', hp: 4, speed: 1.2, gold: 26, from: 38, w: 6, size: 1.2, lives: 4, note: 'Keeps raising more Shamblers.' },
  titan: { name: 'Behemoth', hp: 30, speed: 1, gold: 100, from: 56, w: 28, size: 2, lives: 16, armor: .25, note: 'A giant the size of a small boss.' },
  gold: { name: 'Jackpot Zombie', hp: 2.5, speed: 2.4, gold: 80, from: 12, w: 14, size: 1, lives: 1, note: 'Rare. Pays a fortune.' },
};
// Bosses take turns: lots of health, or lots of speed. Each has three skulls; breaking one sets off a trick.
const BOSSES = ['Grave Titan', 'Neon Reaper', 'Iron Mortician', 'Overdrive', 'The Landlord', 'Flatline', 'Plague Engine', 'Lightspeed Larry', 'Dead Dealer', 'The House'];
const SKULLS = ['calls its pack', 'raises a shield', 'shuts down nearby towers', 'whips the horde into a run'];
const RANKS: [string, number, number, string][] = [['Curse', 34, -.06, '#ff4d5e'], ['Common', 27, .03, '#b8c0cc'], ['Uncommon', 19, .06, '#5ee06a'], ['Rare', 11.5, .1, '#4aa8ff'], ['Legendary', 6, .16, '#ffb02e'], ['Mythic', 2.2, .28, '#ff4fd8'], ['Divine', .3, .6, '#fff3b0']];
// [stat, label, sign shown for a good roll]
const BUFFS: [string, string, number][] = [['dmg', 'weapon damage', 1], ['rate', 'attack speed', 1], ['gold', 'money gained', 1], ['espeed', 'zombie speed', -1], ['range', 'tower range', .5], ['crit', 'crit chance', .5], ['cost', 'level prices', -1]];

interface Diff { id: string; name: string; lives: number; price: number; hp: number; speed: number; plat: number; color: string; text: string; }
const DIFFS: Diff[] = [
  { id: 'easy', name: 'Easy', lives: 200, price: .88, hp: .85, speed: .95, plat: .7, color: '#4fd08a', text: '200 lives, cheaper towers, weaker zombies' },
  { id: 'medium', name: 'Medium', lives: 150, price: 1, hp: 1, speed: 1, plat: 1, color: '#4aa8ff', text: '150 lives, the normal game' },
  { id: 'hard', name: 'Hard', lives: 100, price: 1.08, hp: 1.2, speed: 1.08, plat: 1.5, color: '#ff9a3d', text: '100 lives, tougher and faster zombies' },
  { id: 'impossible', name: 'Impossible', lives: 1, price: 1.15, hp: 1.35, speed: 1.15, plat: 2.5, color: '#ff4d6a', text: '1 life. Let nothing through' }];
interface Mode { id: string; name: string; plat: number; text: string; }
const GAMEMODES: Mode[] = [
  { id: 'standard', name: 'Standard', plat: 1, text: 'The normal rules.' },
  { id: 'reverse', name: 'Reverse', plat: 1.1, text: 'Zombies walk the road the other way.' },
  { id: 'half', name: 'Half cash', plat: 1.6, text: 'You earn half as much money.' },
  { id: 'bosses', name: 'Boss rush', plat: 1.5, text: 'A boss comes every 5 rounds.' },
  { id: 'sandbox', name: 'Sandbox', plat: 0, text: 'Endless money and lives for trying things out. No platinum.' }];

// ---- the platinum shop
interface Power { id: string; name: string; icon: string; price: number; text: string; aim?: 'road' | 'field' | 'tower'; wave?: boolean; }
const POWERS: Power[] = [
  { id: 'strike', name: 'Orbital strike', icon: 'target', price: 45, wave: true, text: 'Takes 60% off the health of every zombie on the map. Bosses lose 8%.' },
  { id: 'freeze', name: 'Time stop', icon: 'clock', price: 25, wave: true, text: 'Stops every zombie for 8 seconds. Bosses stop for 3.' },
  { id: 'over', name: 'Overdrive', icon: 'bolt', price: 20, wave: true, text: 'All your towers attack twice as fast for 15 seconds.' },
  { id: 'shock', name: 'Shockwave', icon: 'wind', price: 25, wave: true, text: 'Throws every zombie except bosses far back up the road.' },
  { id: 'roller', name: 'Road roller', icon: 'roller', price: 45, wave: true, text: 'A steamroller drives up the whole road and flattens everything but bosses.' },
  { id: 'rush', name: 'Gold rush', icon: 'coin', price: 20, wave: true, text: 'Zombies pay double for 30 seconds.' },
  { id: 'crate', name: 'Cash crate', icon: 'crate', price: 15, text: 'Money right now. The later the round, the more there is inside.' },
  { id: 'medkit', name: 'Medkit', icon: 'heart', price: 25, text: 'Adds 25 lives.' },
  { id: 'ticket', name: 'Level ticket', icon: 'up', price: 30, aim: 'tower', text: 'Click a tower to give it 3 free levels, up to its next evolution.' },
  { id: 'spikes', name: 'Spike strip', icon: 'spikes', price: 12, aim: 'road', text: 'Lay it on the road. Spikes the first 30 zombies to cross it.' },
  { id: 'glue', name: 'Glue slick', icon: 'drop', price: 10, aim: 'road', text: 'Lay it on the road. Slows zombies by 60% for a minute.' },
  { id: 'napalm', name: 'Napalm', icon: 'flame', price: 20, aim: 'road', text: 'Sets a stretch of road on fire for 15 seconds.' },
  { id: 'wall', name: 'Barricade', icon: 'wall', price: 15, aim: 'road', text: 'Blocks the road until zombies break it down.' },
  { id: 'mine', name: 'Boss mine', icon: 'mine', price: 25, aim: 'road', text: 'Waits on the road for a boss or a giant, then blows a huge hole in it.' },
  { id: 'totem', name: 'Power totem', icon: 'totem', price: 25, aim: 'field', text: 'Towers near it attack 35% faster for 5 rounds.' },
  { id: 'sentry', name: 'Sentry crate', icon: 'turret', price: 18, aim: 'field', text: 'A sentry gun that fights for 5 rounds.' },
  { id: 'lantern', name: 'Ghost lantern', icon: 'lamp', price: 25, text: 'All your towers can see ghosts for the rest of the game.' },
  { id: 'clover', name: 'Lucky clover', icon: 'clover', price: 20, text: 'Your next 3 slot spins cannot be a Curse.' },
  { id: 'loaded', name: 'Loaded wheel', icon: 'wheel', price: 30, text: 'Your next Money Wheel spin is 20% more likely to win.' },
  { id: 'insure', name: 'Safety net', icon: 'shield', price: 20, text: 'The next 3 level gambles you lose cost no levels.' },
  { id: 'box10', name: 'Tower crate', icon: 'gift', price: 60, aim: 'field', text: 'A random tower that starts at level 10 with one evolution.' },
  { id: 'box20', name: 'Epic crate', icon: 'gift', price: 130, aim: 'field', text: 'A random tower that starts at level 20 with two evolutions.' },
  { id: 'box30', name: 'Legend crate', icon: 'gift', price: 260, aim: 'field', text: 'A random tower that starts at level 30 with all three evolutions.' }];
const PW: Record<string, Power> = {}; POWERS.forEach(p => PW[p.id] = p);
interface Perk { id: string; name: string; icon: string; max: number; price: number; text: (n: number) => string; }
const PERKS: Perk[] = [
  { id: 'cash', name: 'Head start', icon: 'cash', max: 5, price: 40, text: n => `Start every game with $${60 * n} more.` },
  { id: 'lives', name: 'Thick walls', icon: 'heart', max: 5, price: 40, text: n => `Start every game with ${10 * n} more lives.` },
  { id: 'cost', name: 'Bulk buyer', icon: 'tag', max: 5, price: 50, text: n => `Towers cost ${2 * n}% less.` },
  { id: 'sell', name: 'Fair trade', icon: 'sell', max: 5, price: 30, text: n => `Selling gives back ${70 + 4 * n}% of what you spent.` },
  { id: 'level', name: 'Trained crew', icon: 'up', max: 3, price: 80, text: n => `New towers start at level ${1 + n}.` },
  { id: 'odds', name: 'Steady hand', icon: 'dice', max: 5, price: 60, text: n => `Level gambles are ${n}% more likely to win.` },
  { id: 'curse', name: 'Charmed life', icon: 'clover', max: 5, price: 50, text: n => `Slot machine Curses are ${10 * n}% rarer.` },
  { id: 'spin', name: 'On the house', icon: 'slot', max: 3, price: 60, text: n => `Start every game with ${n} free slot spin${n > 1 ? 's' : ''}.` },
  { id: 'range', name: 'Eagle eyes', icon: 'eye', max: 3, price: 70, text: n => `All towers reach ${2 * n}% farther.` },
  { id: 'boss', name: 'Boss hunter', icon: 'skull', max: 5, price: 60, text: n => `Towers do ${4 * n}% more damage to bosses.` },
  { id: 'plat', name: 'Coin collector', icon: 'plat', max: 5, price: 60, text: n => `Earn ${8 * n}% more platinum.` }];
const perkPrice = (p: Perk, n: number) => Math.round(p.price * (1 + .6 * n));
const HERO_PRICE: Record<string, number> = { ace: 0, lady: 120, bruno: 120, volt: 150, zara: 150, rocco: 150, duke: 180, olive: 180 };
interface Feat { id: string; name: string; text: string; stat: string; goal: number; plat: number; }
const FEATS: Feat[] = [
  { id: 'k1', name: 'First blood', text: 'Destroy 100 zombies', stat: 'kills', goal: 100, plat: 10 }, { id: 'k2', name: 'Exterminator', text: 'Destroy 5,000 zombies', stat: 'kills', goal: 5000, plat: 50 }, { id: 'k3', name: 'One man army', text: 'Destroy 50,000 zombies', stat: 'kills', goal: 50000, plat: 150 },
  { id: 'r1', name: 'Warming up', text: 'Clear round 10', stat: 'best', goal: 10, plat: 10 }, { id: 'r2', name: 'Halfway house', text: 'Clear round 50', stat: 'best', goal: 50, plat: 60 }, { id: 'r3', name: 'Beat the house', text: 'Win a game', stat: 'wins', goal: 1, plat: 200 },
  { id: 'e1', name: 'Evolved', text: 'Evolve towers 10 times', stat: 'evos', goal: 10, plat: 20 }, { id: 'e2', name: 'Final form', text: 'Reach a third evolution', stat: 'evo3', goal: 1, plat: 40 }, { id: 'e3', name: 'Trinity', text: 'Fuse an Ultimate tower', stat: 'ults', goal: 1, plat: 150 },
  { id: 'g1', name: 'Feeling lucky', text: 'Win 10 level gambles', stat: 'gwins', goal: 10, plat: 20 }, { id: 'g2', name: 'Five at once', text: 'Win a +5 level gamble', stat: 'g5', goal: 1, plat: 50 }, { id: 'g3', name: 'Long shot', text: 'Win a x10 spin of the Money Wheel', stat: 'w10', goal: 1, plat: 60 },
  { id: 'g4', name: 'Touched by fate', text: 'Spin a Divine buff', stat: 'divine', goal: 1, plat: 100 }, { id: 'g5', name: 'Cursed', text: 'Spin 10 Curses', stat: 'curses', goal: 10, plat: 20 }, { id: 'g6', name: 'Sure bet', text: 'Win 10 round bets', stat: 'betw', goal: 10, plat: 40 },
  { id: 'b1', name: 'Boss slayer', text: 'Destroy 10 bosses', stat: 'bosses', goal: 10, plat: 40 }, { id: 'f1', name: 'Airtight', text: 'Clear 10 rounds in a row without a leak', stat: 'clean', goal: 10, plat: 30 }, { id: 'c1', name: 'Combo artist', text: 'Set off 200 combos', stat: 'combos', goal: 200, plat: 40 },
  { id: 't1', name: 'Collector', text: 'Build all 31 towers', stat: 'built', goal: 31, plat: 60 }, { id: 'm1', name: 'World tour', text: 'Clear round 10 on 10 maps', stat: 'toured', goal: 10, plat: 80 }, { id: 'd1', name: 'Regular', text: 'Finish 3 daily challenges', stat: 'dailies', goal: 3, plat: 60 }, { id: 's1', name: 'Big spender', text: 'Use 20 power-ups', stat: 'used', goal: 20, plat: 30 }];

// PROTOTYPE - NOT FOR PRODUCTION. Towers and what every evolution does.
type Atk = 'bolt' | 'lob' | 'chain' | 'pulse' | 'beam' | 'rail' | 'hole' | 'cone' | 'boomer' | 'fan' | 'mine' | 'snipe' | 'card' | 'sky' | 'bite' | 'reel' | 'pull' | 'charm' | 'train' | 'none';
// Everything a tower or an evolution can do, as plain numbers that add up.
const TRAITS = ['splash', 'dot', 'slow', 'stun', 'chain', 'multi', 'crit', 'gold', 'push', 'det', // basics
  'hop', 'frag', 'pool', 'boom', 'mark', 'strip', 'exec', 'big', 'rewind', 'fear', 'ice', 'shat', 'spread', 'jack', // on a hit or a kill
  'ramp', 'chg', 'dbl', 'load', 'wild', // how it fires
  'tor', 'surge', 'roll', 'met', 'cloud', 'wall', 'nova', 'grab', 'orb', 'spin', // extra attacks
  'sent', 'dron', 'air', 'rise', 'bone', // helpers it makes
  'adm', 'asp', 'arg', 'adet', 'aluck', 'acost', 'cash', 'int', 'life', 'ab', // support
  'feed', 'luck', 'bub', 'pull', 'kn', 'charm', 'cars', 'teach'] as const; // one tower's own trick
type Trait = typeof TRAITS[number];
type Stats = { atk: Atk; dmg: number; rate: number; range: number } & Record<Trait, number>;
const ZERO = Object.fromEntries(TRAITS.map(k => [k, 0])) as Record<Trait, number>;
interface Evo { name: string; mods: [string, number][]; atk: Atk | ''; c: string; look: [string, number][]; desc: string; }
interface TowerDef { id: string; name: string; color: string; cost: number; atk: Atk; blurb: string; how: string; good: string; weak: string; base: Partial<Stats>; tree: Evo[]; hero?: boolean; title?: string; }
const SHORT: Record<string, string> = { s: 'splash', b: 'dot', w: 'slow', t: 'stun', c: 'chain', m: 'multi', x: 'crit', o: 'gold', p: 'push', v: 'det' };
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);
const numbered = (w: string): [string, number] => { const q = w.match(/^([a-z]+)(-?[\d.]*)$/)!; return [q[1], q[2] === '' ? 1 : parseFloat(q[2])]; };
/** One line per evolution: name | what it changes | color and looks | explanation. Order: A B, AA AB BA BB, AAA AAB ABA ABB BAA BAB BBA BBB. */
function evos(src: string): Evo[] {
  return src.trim().split('\n').map(l => { const [name, mods, look, desc] = l.split('|').map(s => s.trim()), L = words(look); let atk: Atk | '' = ''; const out: [string, number][] = [];
    for (const m of words(mods)) if (m[0] === '@') atk = m.slice(1) as Atk; else { const [k, n] = numbered(m); out.push([SHORT[k] || k, n]); } // d r g multiply damage, speed, range
    return { name, mods: out, atk, c: L[0], look: L.slice(1).map(numbered), desc }; });
}
const T = (id: string, name: string, color: string, cost: number, atk: Atk, text: string, base: Partial<Stats>, tree: string): TowerDef => { const [blurb, how, good, weak] = text.trim().split('\n').map(s => s.trim()); cost = Math.round(cost * TUNE.towerPrice / 10) * 10; return { id, name, color, cost, atk, blurb, how, good, weak, base, tree: evos(tree) }; };
const TOWERS: TowerDef[] = [
  T('fire', 'Fire', '#ff7a2a', 200, 'bolt', `
    Throws fireballs that burst and set zombies alight.
    Each fireball explodes where it lands and hits everything close by. Whatever survives keeps burning for 3 seconds.
    Crowds and tight packs
    One big zombie on its own`, { dmg: 14, rate: .65, range: 4.4, splash: .9, dot: .5 }, `
Dragon Maw|@cone r5.5 d.34 b.3|#ff5a1a|A dragon head replaces the fireballs. It breathes a steady cone of fire over everything in front of it.
Magma Lobber|@lob d1.3 s.4 pool3|#ff8a1f|Lobs magma in a high arc. Every blob leaves a pool of lava on the road for 3 seconds.
Twin Drake|m1 g1.15|#ff3d1a wings heads1|Grows wings and a second head that breathes fire at a different target.
Phoenix Nest|dron1|#ffb020 fwings flames|Hatches a phoenix that flies off to dive-bomb zombies far from the tower.
Volcano|met2|#ff4a10 rocks3 stacks|Erupts every 4 seconds and drops 2 burning rocks on zombies nearby.
Lava Flow|pool3 w.25|#ff9a3a tanks flames|Lava pools last twice as long, and zombies get stuck wading through them.
Three-Headed Drake|m1 boom1|#ff2a2a heads2 crown flames|Three heads and three jets of fire. Zombies that die burning explode.
White Dragon|strip1 big1|#bfe8ff fwings halo|White-hot breath melts armor and shields, and hurts bosses and giants twice as much.
Firebird Flock|dron2|#ff6a2a minis3 crown|Two more phoenixes hatch. All three hunt at once, and each goes after a different zombie.
Eternal Phoenix|life1 ab1|#ffd24a sun halo|Gives back 1 life every round. Ability: Inferno sets every zombie on the map on fire.
Meteor Caller|met3 t.3|#ff3a5a rocks4 sun|Five burning rocks every 4 seconds instead of 2, and about 1 hit in 3 stuns.
Krakatoa|nova1 d1.3|#ff2010 spikes flames crown|The whole mountain blows every 6 seconds and burns everything in range.
Magma Golem|roll1|#ff7a2a hands horns|Rolls balls of magma back up the road, flattening whatever they hit.
Tar Pits|w.2 mark.4|#c8641f skulls stacks|The pools turn to burning tar. Zombies in it crawl, and every tower hurts them 40% more.`),
  T('blade', 'Blade', '#b8c6ff', 220, 'boomer', `
    Throws a spinning glaive that flies out and comes back.
    The glaive cuts through every zombie in its way, then cuts them again on the way home.
    Long straight lines of zombies
    Armor, and single fast runners`, { dmg: 14, rate: .6, range: 4.3 }, `
Whirling Blades|orb2|#9fb0ff blades2|Two more blades circle the tower and cut anything that comes close.
Ricochet|@bolt hop3 d1.5|#8affd8|The glaive no longer comes back. It bounces from zombie to zombie, hitting 4 in all.
Buzzsaw|orb2 strip1|#ff8a5a blades4 gears2|Four saws circle the tower and grind off armor and shields.
Triple Glaive|m2 d1.2|#c8a0ff swords3 fwings|Throws three glaives at once in a wide fan. All three cut on the way out and on the way back.
Pinball|hop4 r1.3|#ffd24a orbs4 lamps|Each glaive bounces between 8 zombies instead of 4, and it throws 30% more often.
Star Thrower|m2|#ff6aa8 shards3 cape|Throws three stars at a time, each at a different zombie.
Lawnmower|orb4 d1.5|#ff5a3a blades6 stacks|Eight saws circle it, twice as many as before. Nothing walks past this tower in one piece.
Blade Dancer|x.35 fear.1 d1.4|#ffffff cape halo|Lands far more critical hits, and scared zombies turn and run.
Storm of Steel|m2 r1.2|#e0d0ff swords4 gyro|Five glaives in every throw, so the whole road in front of it fills with blades.
Ghost Blade|v exec.15|#7affea eyes3 bwings|Sees ghosts, and finishes off anything under 15% health.
Perpetual Motion|hop6 ramp1|#ffb02e gyro gears3|Bounces 14 times, and throws faster and faster the longer it fights.
Explosive Edge|s.9 boom.6|#ff4a2a spikes flames|Every bounce explodes, and so do the zombies it kills.
Shadow Clan|dron2|#8a6aff minis3 bwings|Two shadow ninjas leave the tower and hunt on their own.
Assassin|big1.5 x.3 d1.4|#ff2050 swords2 horns|Does 150% more damage to bosses and giants, with far more critical hits.`),
  T('dice', 'Dice', '#ff4fd8', 250, 'bolt', `
    Rolls a die for every shot and hits for what it rolls.
    A 1 does almost nothing. A 6 hits for almost four times as much as usual. Over time it beats a normal tower, if your luck holds.
    Anything, on a good day
    Staying predictable`, { dmg: 34, rate: .6, range: 4.6, crit: .1 }, `
Double Dice|m1 dbl1|#ff4fd8 dice1|Rolls two dice at once. Roll a double and both of them explode.
Golden Die|o.35 jack.05 d1.4|#ffd24a coins3|Kills pay 35% more, and now and then one hits the jackpot for five times the money.
Craps Table|m1 hop1|#ff3db0 dice2 lamps|Throws three dice, and each one bounces into a second zombie.
Loaded Dice|load1 x.15|#c44fff gyro|The dice are weighted, so it never rolls a 1 or a 2 again. One roll in four is a critical hit.
High Roller|chg4 s.6|#ffb020 crown cards3|Every fifth roll is a giant die that hits 4 times as hard.
Penny Slots|cash1 d1.5|#ffe07a lamps coins4|Pays you cash at the end of every round, and the dice hit much harder too.
Dice Storm|orb4|#ff2fa0 dice4 funnel|Four huge dice circle the tower and smash whatever comes close.
Snake Eyes|exec.18 x.2|#7dff5a heads2 eyes3|Any zombie left under 18% health is finished off on the spot.
Sixes Wild|load1|#e04fff halo dice3|The luckiest dice ever made. Every single roll is a five or a six.
Devil's Dice|fear.2|#ff2040 horns bwings flames|Zombies it hits may turn and run back the way they came.
All In|chg5 s.6|#ffcf3a coins5 sun|The fifth roll now hits 9 times as hard, with a massive blast.
Whale Hunter|big1.5|#4ad8ff crown waves|Dice hit bosses and giants for two and a half times the damage.
Royal Payday|cash2 int.03 d1.4|#ffe14a pillars crown|Pays three times as much, plus 3% interest on the money you hold.
Lucky Seven|jack.1 ab5 d1.6|#ff5a5a halo lamps|Jackpots come three times as often. Ability: Jackpot drops a pile of cash.`),
  T('frost', 'Frost', '#7fe3ff', 260, 'bolt', `
    Fires shards of ice that slow zombies down.
    Chilled zombies walk a third slower for a moment, so every other tower gets more time to shoot them.
    Fast zombies, and helping other towers
    Killing things by itself`, { dmg: 14, rate: .6, range: 4.4, slow: .35, splash: .5 }, `
Blizzard|@pulse d.65 r1.1|#a8f0ff snow|Stops shooting. Everything around it is chilled at the same time, all the time.
Ice Lance|@rail d2.1|#5ac8ff swords1|Hurls a lance of ice straight through the whole line of zombies.
Ice Wall|wall3|#8fd8ff pillars crystals|Raises a wall of ice across the road every 11 seconds. Zombies wait until it breaks or melts.
Deep Freeze|ice.13|#d0f8ff gyro shards3|Every gust has about a 1 in 8 chance to freeze each zombie it touches solid.
Shatterpoint|shat1 d1.4|#4aa8ff spikes swords3|Lances do double damage to anything slowed, stunned or frozen.
Hailstorm|met3|#9fd0ff cloud|A cloud drops 3 giant hailstones on zombies every 4 seconds.
Glacier|wall3 nova1|#6fb8ff spires crystals|The wall stands far longer, and a freezing shockwave goes out every 6 seconds.
Frost Giant|grab2|#7fe3ff hands horns|Giant fists of ice grab 2 zombies at a time and squeeze.
Absolute Zero|ice.12 ab2|#ffffff halo sun|Freezes twice as often. Ability: Deep Freeze stops every zombie on the map for 4 seconds.
Ice Age|g1.35 mark.3|#5fe0d8 crown pillars|Covers far more ground, and every tower hurts chilled zombies 30% more.
Diamond Lance|exec.2 x.25 d1.5|#e8f8ff swords4 halo|Zombies under a fifth of their health shatter instantly.
Icebreaker|strip1 big1 d1.5|#3f8cff horns cannon|Smashes armor and shields, and hurts bosses and giants twice as much.
Avalanche|roll1 met1|#c8e8ff rocks4 spires|A giant snowball rolls back up the road every 4 seconds, and a fourth hailstone joins the rest.
Crystal Rain|frag4|#b8a0ff shards6 cloud|Each lance bursts into 4 splinters of ice that fly into zombies close by.`),
  T('gale', 'Gale', '#8dffc8', 280, 'pulse', `
    Blasts of wind hit everything around it and blow zombies back.
    Each blast pushes every zombie in range a little way back up the road. One zombie can only be pushed so far in total.
    Holding a crowd in front of your other towers
    Bosses, which cannot be pushed`, { dmg: 8, rate: .5, range: 3.4, push: .45 }, `
Twister|tor1|#8dffc8 funnel|Lets loose a tornado that spins back along the road and carries zombies away with it.
Razor Wind|@boomer d1.6 g1.25 r1.2|#6affe0 blades2|Throws blades of wind that cut through everyone, then fly back for a second pass.
Twin Twisters|tor1 d1.2|#5effb0 funnel minis2|Sends two tornadoes back along the road at once, so many more zombies get carried away.
Storm Eye|nova1 p.3|#4af0d0 bigeye gyro|A shockwave throws back everything in range every 6 seconds.
Sonic Boom|t.25 s.8|#b8ffe8 dish horns|Each blade lands with a bang that hurts everyone close by, and 1 hit in 4 stuns.
Wind Dancer|orb3 d1.4|#7dffd8 blades3 cape|Three more blades circle the tower and slice anything close.
Hurricane|tor1 ab3|#3dffb0 cloud gyro|Three tornadoes at a time. Ability: Hurricane blows every zombie on the map back.
Thunder Twister|cloud1|#ffe14a cloud bolts|A storm cloud follows the toughest zombie and strikes it over and over.
Air Prison|grab3|#c8fff0 hands orbs3|Lifts 3 zombies at a time off the road and holds them in the air.
Doldrums|w.3 asp.15|#8ad8d0 flags halo|The air goes dead and zombies crawl, while nearby towers attack 15% faster.
Mach One|m1 r1.4|#ffffff prop fwings|Throws two blades at a time instead of one, and throws them 40% more often.
Guillotine|exec.18 x.2|#ff5a8a swords3 arch|Any zombie left under 18% health loses its head. One hit in five is critical.
Blade Storm|orb4 d1.7|#3dffd0 blades6 crown|Seven blades circle the tower in place of three, and they cut much deeper.
Thousand Cuts|frag4 d1.4|#a0ffd8 fwings shards4|Every hit throws off 4 smaller blades that fly into other zombies nearby.`),
  T('thorn', 'Thorn', '#3ddc6a', 300, 'mine', `
    Grows sharp thorns on the road for zombies to step on.
    Thorns stay on the road until zombies use them up, even between rounds. A patch spikes 4 zombies before it is gone.
    Covering the last stretch of road, and getting ready before a boss
    Flyers, which float right over`, { dmg: 26, rate: .42, range: 4.4 }, `
Seed Pods|s1.2 d1.2|#ffb03d rocks2|Thorns become pods that explode, hitting everything nearby.
Strangle Vines|grab1 w.3 d1.4|#2fbf6a vines|Vines shoot out of the ground and hold a zombie still.
Minefield|m1 r1.3|#ff7a3d spikes rocks3|Plants two pods at a time and keeps far more of them on the road.
Firethorn|pool2.5 b.6|#ff5a2a flames vines|Pods burst into flames that keep burning on the road.
Overgrowth|pool3 w.2|#5aff6a shrooms vines|Each patch of thorns spreads into brambles that slow and scratch.
Man-Eater|exec.12 grab1 d1.5|#ff4f7a heads1 vines|A giant flytrap that swallows any zombie under 12% health.
Cluster Pods|frag5|#ffd24a minis3 spikes|Every pod that goes off throws out 5 little seeds, and each seed explodes as well.
Atomic Pumpkin|chg6 s1|#ff8a1f stacks skulls|Every fifth pod is a pumpkin bomb with 6 times the damage.
Wildfire|spread2 boom.8|#ff3d1a flames horns|Fire jumps from zombie to zombie, and the dead explode.
Dragonfruit|dron1 b.6|#ff4fd8 fwings heads1|Hatches a little dragon that flies out and burns zombies.
Jungle Wall|wall5|#1fa050 tree pillars|A hedge grows across the road and blocks it every 11 seconds.
Poison Ivy|b1.5 spread3|#a0ff3c vines shrooms|Scratches poison zombies, and the poison jumps to 3 more when they die.
Carnivore|grab2 jack.1 d1.6|#ff2f5a heads2 horns|Grabs 3 zombies at a time, and spits out a jackpot one kill in ten.
Mother Nature|life1 asp.15 d1.6|#8dff8a tree halo|Gives back 1 life every round, and nearby towers attack 15% faster.`),
  T('mimic', 'Mimic', '#e0913f', 310, 'bite', `
    A hungry treasure chest that eats zombies.
    It bites whatever walks past. Every zombie it finishes off sharpens its teeth for good, until it bites three times as hard.
    Tight bends and long games
    Very short reach`, { dmg: 34, rate: .8, range: 2.8, feed: .004 }, `
Treasure Chest|o.4 feed.002|#ffd24a coins3|Zombies it eats pay 40% more, and each one sharpens its teeth half again as much.
Gnasher|m1 d1.25|#ff5a6a spikes|Grows a second row of jaws, so it bites two zombies at once.
Jewel Box|x.2 jack.05|#7fe3ff shards3 crown|1 bite in 5 hits far harder, and now and then a zombie drops a jackpot.
Toy Box|dron2|#ff8ad8 minis2 flags|Two wind-up toys fly out and chase zombies far from the chest.
Great Maw|exec.14 d1.3|#ff3d4e horns|Swallows any zombie whole once its health drops below 14%.
Long Tongue|g1.5 m1|#ff7ab0 tents2|A sticky tongue reaches half again as far and catches one more zombie.
Dragon Hoard|d1.6 o.4 feed.003|#ffb02e wings coins4|Sleeps on a pile of gold. Its kills pay even more and sharpen it much faster.
Royal Vault|cash2 int.02|#ffe27a pillars coins4|Pays you every round, plus 2% interest on the money you have saved.
Toy Army|dron2 d1.3|#5ad8ff minis4|Two more toys join in, and all four of them hit harder.
Jack-in-the-Box|s.9 t.25 fear.2|#c77dff dice2 hands|Springs open with a bang that hits a whole group. Some are stunned and some run away.
World Eater|exec.1 feed.004 big.6|#a03dff hole horns|Swallows zombies below 24% health, sharpens twice as fast and bites chunks out of bosses.
Vampire Chest|b.8 life1|#ff2a4a bwings skulls|Its bites keep bleeding for 3 seconds, and 1 life comes back every round.
Hydra|m3 d1.2|#5adc6a heads3|Grows three more heads, so it bites six zombies at once.
Frog King|rewind.35 g1.15|#8de04a eyes2 crown|Its tongue reaches farther, and 1 time in 3 it flings a zombie back up the road.`),
  T('bubble', 'Bubble', '#8ad4ff', 320, 'bolt', `
    Traps zombies in bubbles, then pops them.
    A zombie in a bubble floats for a moment and cannot walk. When the bubble pops, it hurts everything close by. Giants and bosses are too heavy to lift.
    Fast zombies
    Giants and bosses`, { dmg: 16, rate: .5, range: 4.6, splash: .7, bub: 1.4 }, `
Soap Works|m1|#ffb0e0 orbs4|Blows two bubbles at a time, each at a different zombie.
Pressure Pop|s.4 d1.6|#ff8a5a shards3|Thicker bubbles that burst with a much bigger bang.
Bubble Bath|pool1.5 w.3|#7fe8ff waves|Every bubble leaves suds on the road that hurt and slow whatever wades through.
Deep Breath|bub.8 g1.15|#b0a0ff shell|Bubbles fly farther and last for 2.2 seconds, long enough to lift even giants.
Acid Suds|b.7 strip1|#9dff3c tanks|The soap eats through armor and shields, and keeps burning for 3 seconds.
Chain Pop|frag3|#ffe14a orbs5|Every bubble that lands throws 3 small bubbles at zombies nearby.
Plughole|surge1 w.2|#3f8cff funnel waves|Every 5 seconds somebody pulls the plug, and a wave washes zombies back up the road.
Slippery Slope|p.8 w.2|#d8f4ff snow crystals|The road gets so soapy that zombies slide backward with every hit.
Sky Lift|bub1 rewind.25|#e0d0ff fwings halo|Bubbles last 3.2 seconds, and 1 in 4 drifts back and drops its zombie farther up the road.
Fishbowl|mark.35 bub.4|#5affea bigeye|Zombies hit by a bubble take 35% more damage from every tower for 3 seconds.
Toxic Foam|spread2 b.6|#7aff5a cloud|Zombies that die burning pass the burn on to 2 more.
Soap Bomb|boom1 s.3|#ff6a4a stacks|Bigger bubbles, and zombies that die explode in a spray of suds.
Carbonated|frag4 r1.25|#ff9ad8 coils3|Shaken up. Every bubble bursts into 7 small ones, and it blows them faster.
Popstar|nova1 t.25 d1.3|#ffd24a crown gyro|Every 6 seconds it pops everything in range at once, and 1 hit in 4 stuns.`),
  T('earth', 'Earth', '#d6a25a', 330, 'lob', `
    Throws boulders that crush whatever is under them.
    Slow to throw, but each boulder hits everything where it lands and can stun. Boulders cannot hit flyers.
    Slow, armored zombies and big groups
    Flyers and fast zombies`, { dmg: 34, rate: .32, range: 5, splash: 1.3, stun: .15 }, `
Quakemaker|nova1 t.1|#e0a050 spikes|Slams the ground every 6 seconds and stuns everything in range, flyers included.
Boulder Roller|roll1|#c98a4a rocks2|Besides throwing, it bowls a boulder back up the road every 4 seconds and flattens whoever it meets.
Stone Wall|wall4|#b0a08a arch pillars|Raises a stone wall across the road. Zombies have to break through it.
Fissure|pool4 w.25|#ff8a3a crystals flames|Boulders crack the ground open, leaving hot pits that slow and burn.
Landslide|roll1 frag3|#a07a4a rocks4|Rolls two boulders at a time, and thrown ones break into rubble.
Catapult|g1.6 big1|#b8863a cannon flags|Throws much farther, and hurts bosses and giants twice as much.
Fortress|wall3 adm.15|#d8c8a8 spires flags|The wall lasts far longer, and nearby towers hit 15% harder.
Earth Titan|grab2 d1.3|#7fbf5a hands crown|Stone fists burst out of the road and hold 2 zombies.
Earthsplitter|nova1 ab9|#ff5a2a spikes crystals|Slams twice as hard. Ability: Quake stuns every zombie on the map.
Quicksand|mark.35 w.2|#e8c878 funnel skulls|Zombies sink in the pits, and every tower hurts them 35% more.
Rockslide|roll2|#9aa0b0 rocks6 spires|Four boulders roll up the road at a time instead of two, one right behind the other.
Molten Core|b.8 boom1|#ff6a1f flames horns|Red-hot boulders that burn, and zombies they kill explode.
Trebuchet|met2|#d0a060 cannon pillars|Also drops 2 boulders out of the sky on zombies nearby.
Mountain King|chg5 t.3|#ffd24a crown hands|Every fifth boulder is the size of a house and hits 5 times as hard. Nearly half of all hits stun.`),
  T('bandit', 'Bandit', '#ff5a8a', 350, 'reel', `
    A slot machine that spins for its damage.
    Every attack spins three reels. Two alike hit twice as hard. Three alike win a prize: cherries explode, bells stun, bars pay money, stars throw lightning and sevens hit everything.
    Players who feel lucky
    Losing streaks`, { dmg: 24, rate: .55, range: 5, luck: .06 }, `
Golden Arm|luck.06 o.25|#ffd24a coins3 lamps|Three alike come up far more often, and its kills pay 25% more.
Double Barrel|m1 r1.1|#ff7a4a barrels2|Two barrels under the reels shoot two zombies with every spin.
Lucky Streak|luck.1 x.1|#ffe98a crown sun|Nearly 1 spin in 4 wins a prize, and 1 hit in 10 does far more damage.
Paycheck|cash1 jack.05|#7dffb0 coins4 pillars|Pays out every round, and now and then a zombie drops a jackpot.
Cherry Bomber|s.9|#ff3d4e orbs3|Shoots cherries that blow up and hit everything close by.
Lightning Reels|hop2 t.1|#ffe14a bolts coils2|Shots jump to 2 more zombies, and 1 in 10 stuns.
Mega Jackpot|luck.12 jack.08 d1.3|#ffb52e sun crown|More than 1 spin in 3 wins a prize, and zombies drop jackpots more often.
Rigged Reels|chg6 x.2|#b04dff dice3 gears2|Every fifth spin is fixed and hits six times as hard.
Loyalty Card|aluck.06 cash2|#4affb0 halo coins5|Gambles on towers nearby win 6% more often, and it pays out much more every round.
Cold Cash|o.5 ice.12 d1.4|#9fe8ff hands crystals|Its kills pay half again as much, and 1 hit in 8 freezes a zombie solid.
Fruit Salad|frag3 s.3|#8de04a shrooms orbs4|Every cherry splits into 3 more pieces of fruit that explode too.
Hot Streak|pool1.5 b.5|#ff6a1f flames|The machine overheats. Its shots burn zombies and leave fire on the road.
Storm Reels|cloud1 hop2 t.1|#6ab8ff cloud bolts|A storm cloud hunts zombies on its own, and shots jump to 4 zombies.
Triple Reels|m2 r1.3|#ff4fd8 spires barrels3|Two more barrels and a faster lever. It shoots four zombies with every spin.`),
  T('hawk', 'Hawk', '#d98c5f', 380, 'snipe', `
    A sniper that can hit any zombie on the whole map.
    It never misses and never runs out of range, so it can stand anywhere. Set its target to Strong for bosses.
    Tough zombies, and any spot far from the road
    Crowds, since it hits one zombie at a time`, { dmg: 42, rate: .4, range: 5 }, `
Headhunter|big1 x.2 d1.6|#ff5a4a cape|Hurts bosses and giants twice as much, and lands more critical hits.
Quick Scope|r1.3 m1|#ffd07a antenna barrels1|Carries two rifles, so it shoots two zombies at a time. It also fires 30% faster.
Armor Piercing|strip1 d1.7|#c8d0e0 cannon|Every bullet knocks off armor and shields and reveals ghosts.
Crippling Shot|t.6 w.4 d1.2|#7ab8ff coils1 flags|Shoots for the legs. Most hits stop a zombie in its tracks, and it limps for a while after.
Trick Shot|hop2|#8affd8 gyro|Every bullet bounces off its target and into 2 more zombies close by.
Supply Drop|cash1 d1.2|#8ad85a coins3 flags|A crate of cash lands at the end of every round, and its bullets hit harder too.
Elephant Gun|big2 chg3 d1.6|#ff2a2a cannon horns|Hurts bosses 4 times as much, and every fifth bullet does triple damage.
Full Metal|@rail g2.2 d1.5 m1|#ffffff barrels2 halo|Bullets go clean through everyone standing in the line of fire.
Hunter's Mark|mark.5|#ff4fd8 bigeye eyes3|Whatever it shoots takes 50% more damage from every tower.
Trapper|grab2 wall3|#c88a4a chains vines|Snares hold 2 zombies at a time, and a barricade blocks the road.
Bouncing Lead|hop3 x.2|#5affc8 orbs6 gyro|Each bullet bounces through 6 zombies in a row, and 1 hit in 5 is critical.
Gatling Rifle|r1.4 ramp.8|#ff8a3a barrels4 gears2|Swaps the rifle for a gatling gun. It fires far faster, and faster still the longer it shoots.
Air Support|air1|#6aa8ff prop dish|Calls in a plane that circles and shoots from above while the rifle keeps firing.
Falconer|dron2|#ffd24a minis2 fwings|Two trained falcons fly out and hunt zombies anywhere on the map.`),
  T('magnet', 'Magnet', '#ff5a4a', 390, 'pull', `
    Drags zombies back the way they came.
    Every pulse hurts all zombies in reach. The ones that already got past are pulled back toward the tower. It rips armor off too.
    Keeping zombies near your other towers
    Bosses, which it cannot move`, { dmg: 14, rate: .4, range: 4.4, pull: 1.6, strip: 1 }, `
Strong Pull|pull1 w.25|#ff8a6a gyro|Pulls zombies back much farther, and slows every one it touches.
Electromagnet|t.25 d1.5|#ffe14a coils2|Runs on lightning. It hits half again as hard, and 1 zombie in 4 is stunned.
Gravity Well|grab1 g1.15|#a06bff hole|Reaches farther, and picks a zombie up into the air every 3 seconds.
Repulsor|p.6 r1.3|#5ad8ff shield|Pulses faster, and shoves zombies back even before they get past.
Tesla Magnet|cloud1 d1.3|#8ab8ff bolts|Builds up a storm cloud that hunts zombies and zaps them.
Scrap Magnet|orb3|#b8bcc8 gears3|Three heavy gears fly around it and hit any zombie that comes close.
Black Hole Engine|grab2 big.5 d1.5|#6a1fff orbs4 hole|Lifts three zombies at a time, and hurts bosses and giants half again as much.
Time Anchor|rewind.25 w.25|#5affd8 gears3 gyro|1 zombie in 4 gets yanked far back up the road, and all of them slow down more.
Slingshot|p1 d1.8|#ff9a3d cannon|Every pulse flings zombies backward and hits almost twice as hard.
Force Field|wall2 adm.15|#4ac8ff shield pillars|Raises a barrier across the road, and towers nearby hit 15% harder.
Thunder Magnet|met2 cloud1|#fff06a cloud bolts|A second cloud joins in, and lightning strikes 2 zombies every 4 seconds.
Polar Flip|nova1 t.15|#ff4fd8 sun coils4|Every 6 seconds the poles flip, and a blast hits everything in reach.
Saw Storm|orb3 d1.4|#ff6a7a blades4|Six saw blades fly around it and cut up anything close.
Junk Golem|roll2 d1.4|#c8a06a rocks5 hands|Squeezes scrap into 2 huge balls and rolls them up the road.`),
  T('storm', 'Storm', '#ffe14a', 400, 'chain', `
    Lightning that jumps from one zombie to the next.
    A bolt hits one zombie, then leaps to 3 more close by. It cannot miss.
    Groups walking close together
    Zombies that are spread out`, { dmg: 21, rate: .55, range: 4.4, chain: 3 }, `
Thundercloud|cloud1|#ffe14a cloud|A storm cloud follows the toughest zombie in reach and strikes it again and again.
Tesla Field|@pulse d1.1|#8fe0ff coils3|No more single bolts. Every shock hits every zombie in range at the same time.
Supercell|cloud2|#c8b8ff cloud bolts|Three storm clouds instead of one, each hanging over a different tough zombie.
Skybreaker|met2|#fff08a spires bolts|Calls 2 huge bolts down from the sky every 4 seconds.
Overcharge|ramp1.2|#ff9a3a gyro gears2|Speeds up the longer it fires. In a long fight it shocks more than twice as fast.
Power Cut|strip1 t.15|#5ad8ff dish antenna|Each shock knocks out armor, shields and ghost powers, and 1 in 7 stuns.
Storm Front|cloud2 w.3|#8aa0ff cloud crown coils3|Five clouds, and the rain slows everything they strike.
Thunder God|ab10 big1|#ffffff hands crown halo|Hurts bosses and giants twice as much. Ability: Barrage rains lightning on the whole map.
Hammer Fall|chg6 t.3|#ffcf3a hands spikes|Every fifth bolt is a hammer blow with 6 times the damage.
Lightning Rod|asp.25|#ffe98a antenna pillars|Feeds power to nearby towers, so they attack 25% faster.
Dynamo|ramp1 r1.2|#ffb02e gears3 stacks|Keeps on speeding up until it shocks at more than three times its normal speed.
Plasma Dome|spin2|#ff5ad0 gyro shield|Two arcs of lightning sweep round it like the hands of a clock.
Dead Zone|w.3 mark.3|#4a7dff shield skulls|Zombies near it slow to a crawl, and every tower hurts them 30% more.
Rail Cannon|@snipe d9 r.35 hop5|#ffffff cannon barrels2|All of that power goes into one shot. It reaches anywhere on the map and leaps on to 5 more zombies.`),
  T('tide', 'Tide', '#3f8cff', 420, 'rail', `
    A blast of water that hits everything in a line.
    The water goes through every zombie in its way, pushes them back and slows them a little.
    Straight stretches of road
    Bends, where zombies are not lined up`, { dmg: 24, rate: .45, range: 4.8, push: .2, slow: .15 }, `
Tidal Wave|surge1|#3f8cff waves|Every 5 seconds a wave rolls up the road and sweeps zombies back.
Water Cannon|@beam d.5 r7|#4ad8ff barrels1|A jet of water that never stops. It locks on to one zombie, hurts it non-stop and shoves it back.
Tsunami|surge1 t.2|#2a6aff waves pillars|Two waves roll up the road back to back, hard enough to knock some zombies out.
Whirlpool|pool4 w.2|#3fd0ff funnel orbs3|Every blast leaves a whirlpool on the road for 4 seconds that drags at zombies and hurts them.
Pressure Washer|m1 strip1 d1.2|#8fe0ff barrels2 tanks|Two jets at once, strong enough to blast the armor and shields off whatever they hit.
Geyser|met2|#5ae0e0 stacks crystals|Besides the jet, geysers burst out of the ground under 2 zombies every 4 seconds.
Great Flood|surge1 ab3|#5a8cff waves cloud|Three waves. Ability: Hurricane washes every zombie on the map back.
Leviathan|grab2|#2ad0a0 tents4 horns|Tentacles reach out of the water, grab 2 zombies at a time and crush them.
Maelstrom|mark.3 d1.3|#7a5aff funnel gyro|Every tower does 30% more damage to zombies caught in a whirlpool.
Iceberg|ice.15 shat1|#bfeaff crystals spires|Water so cold it freezes, and frozen zombies take double damage.
Hydro Array|m2 d1.3|#3fa8ff barrels4 dish|Four jets of water at once, each one locked on to a different zombie.
Deep Pressure|ramp1.5 big1 d1.4|#2f5aff shell tanks|The jet builds pressure the longer it runs, and hurts bosses twice as much.
Old Faithful|met2 cash1|#ffe07a stacks coins4|Four geysers, and they bring up sunken coins every round.
Hot Spring|life1 asp.2|#ff9ac8 lamps shrooms|Gives back 1 life every round, and nearby towers attack 20% faster.`),
  T('cards', 'Cards', '#ff4d5a', 450, 'card', `
    Deals itself a poker hand and throws it at zombies.
    Better hands throw more cards and hit harder. A pair is common. A royal flush almost never comes, and wipes out a crowd when it does.
    Mixed crowds
    When you need steady damage`, { dmg: 44, rate: .5, range: 4.7 }, `
Card Shark|load1|#ff4d5a cards3|Draws two hands every time and throws the better one, so bad hands are rare.
Wild Cards|wild1|#b04dff orbs3|Every card is a random element, so it sets off combos all the time.
Stacked Deck|load2 d1.5|#ffd24a crown cards4|Draws four hands and throws the best of them, so strong hands come up far more often.
Blackjack|chg5|#3dffa0 lamps dice2|Every fifth hand is a blackjack that hits 5 times as hard.
Exploding Suits|s.9 boom.5|#ff7a2a flames cards3|Every card explodes when it hits, and so does any zombie a card kills.
Tarot|fear.1 mark.25 d1.7|#8a6aff bigeye eyes3|Cursed cards. Zombies may run away, and every tower hurts them 25% more.
Royal Court|orb4 x.25 d1.5|#ffe07a throne crown|Four giant aces circle the tower, and critical hits come often.
House Edge|cash2 d1.4|#5aff8a pillars coins5|Takes a cut: pays you cash at the end of every round.
Double Down|m3|#4affd8 cards5 gyro|Three extra cards in every hand, however good or bad the hand is.
Dead Man's Hand|exec.2|#c8c8d8 skulls bwings|Finishes off any zombie under a fifth of its health.
Joker|jack.12 frag3|#ff4fd8 dice3 horns|Cards burst into 3 more, and one kill in eight pays the jackpot.
Fire Juggler|pool2.5 b.8|#ff5a1a flames orbs4|Cards catch fire. They burn whoever they hit and leave flames on the road.
The Tower|met3|#ffe14a spires bolts|Besides the cards, lightning comes down on 3 zombies every 4 seconds.
Death|rise.3 d1.6|#6fe3b4 skulls cape|Almost 1 in 3 zombies that die nearby get back up and fight on your side.`),
  T('venom', 'Venom', '#9dff3c', 460, 'lob', `
    Throws toxic goo that keeps hurting zombies long after it lands.
    The splash itself is weak. The poison does most of the work over the next 3 seconds. Goo cannot hit flyers.
    Zombies with lots of health
    Flyers, and zombies about to reach the vault`, { dmg: 16, rate: .45, range: 4.6, splash: 1.1, dot: 2.2 }, `
Plague|spread2|#b6ff3c skulls|The poison is catching. When a poisoned zombie dies, it jumps to 2 more.
Acid Lake|pool4 strip1|#d8ff3a tanks|Goo leaves a lake of acid that eats armor and shields.
Pandemic|spread2 boom.6 d1.3|#8dff3c stacks skulls|Poison jumps to 4 zombies instead of 2, and the bodies burst when they drop.
Fly Nest|dron2|#c8d83a minis3 vines|Two giant flies hatch and chase zombies around the map.
Corrosion|mark.35|#ffe03a gears2 tanks|Every tower does 35% more damage to zombies standing in acid.
Swamp Thing|grab1 w.2|#4ac85a vines hands|Every 3 seconds a muddy hand reaches up, drags a zombie down and holds it there.
Black Death|spread3 b1.5|#7a9a3a skulls cape horns|Poison jumps to 7 zombies when one dies, and each dose hurts far more.
Necrosis|rise.25|#7de0b0 tents3 skulls|One in four zombies that die nearby get back up and fight on your side.
Locust Cloud|dron3|#e0b83a minis5 cloud|Five giant flies instead of two, all chasing different zombies.
Swamp Hydra|m2|#6aff3c heads3 crown|Grows three heads, and each one spits at a different zombie.
Meltdown|exec.12 big1|#f0ff5a sun stacks|Dissolves zombies under 12% health, and hurts bosses twice as much.
Toxic Volcano|met2 nova1|#a0ff2a rocks3 flames|Erupts with poison: 2 blobs fall from the sky, and a burst hits all around.
Bog Monster|grab2 d1.2|#3a9a4a hands horns shrooms|Three muddy hands at a time, so a whole group gets stuck in front of your other towers.
Sinkhole|@hole s.4|#6a8a3a tents4 hole|Goo opens sinkholes that swallow everything on top of them.`),
  T('knight', 'Knight', '#b8c8e6', 480, 'none', `
    Sends knights to hold zombies on the road.
    Two knights stand on the road by the tower. Each one holds a zombie still and hits it. After 7 seconds of holding, a knight has to rest for a moment.
    Giving your other towers time
    Giants and flyers, which nobody can hold`, { dmg: 18, rate: .9, range: 3.6, kn: 2 }, `
Shield Wall|kn1|#8fb0ff shield|A third knight joins, so three zombies can be held at once.
Champions|d1.6 x.1|#ffd24a crown|Stronger knights, and 1 hit in 10 does far more damage.
Phalanx|kn1 p.6|#6ad0ff flags|A fourth knight, and long spears that push zombies back with every hit.
Paladins|adm.1 life1|#fff0b0 halo|Towers nearby hit 10% harder, and 1 life comes back every round.
Dragon Riders|dron1|#ff6a4a wings|One knight trains a dragon that hunts zombies from the air.
Berserkers|r1.5 x.25|#ff4d5e swords2|Throw their shields away. They hit half again as fast, and land big hits often.
Iron Legion|kn2|#c8ccd8 flags spires|Two more knights, so six of them stand on the road together.
Castle|wall2 kn1|#a8a0b8 arch pillars|A fifth knight, and a stone wall that blocks the road every few seconds.
Holy Order|exec.12 big.4 d1.3|#fff6c8 sun fwings|Finishes off zombies below 12% health, and hits bosses and giants 40% harder.
Round Table|adm.2 arg.1|#e0b060 throne|Towers nearby hit 30% harder in all, and reach 10% farther.
Dragon Lord|dron1 b.5 d1.4|#ff3d2a heads2|A second dragon, and every hit burns for 3 seconds.
Griffin Knights|air1|#9fe0ff fwings|A griffin circles the tower and shoots at zombies from above.
Black Knights|d1.6 t.2|#ff2a4a horns cape|Huge axes hit far harder, and 1 blow in 5 stuns.
Sword Dancers|orb4 r1.2|#ff8ad8 blades4|Four swords spin around the tower, and the knights swing even faster.`),
  T('forge', 'Forge', '#ff9a4d', 520, 'none', `
    Builds sentry guns that shoot for themselves.
    The forge itself does not attack. Its two sentries stand beside it and shoot anything that comes close. Levels make the sentries stronger.
    Covering two sides of a bend
    Long range`, { dmg: 34, rate: .8, range: 4, sent: 2 }, `
Sentry Works|sent2|#ffb04d gears2|Builds two more sentries, which makes four guns standing around the forge.
Battle Mech|dron1 d1.4|#8ab8ff antenna|Builds a walking battle mech that patrols the road near the forge.
Flame Sentries|b.8 s.7|#ff5a1a flames tanks|All four sentries fire burning shells that explode and set zombies alight.
Cryo Sentries|w.35 ice.06 d1.3|#7fe3ff crystals tanks|Sentries fire ice that slows, and sometimes freezes.
Mech Squad|dron2 d1.2|#5ad8ff barrels2 antenna|Builds two more mechs, so three of them patrol the road together.
Heavy Mech|d1.9 s.8|#ff6a5a cannon racks|Rebuilds the mech twice as strong, with a cannon whose shells explode.
Iron Fortress|wall4 sent1|#c8c8d8 arch spires|Adds a fifth sentry and a steel gate that blocks the road.
Rocket Sentries|met3|#ff3d5a racks stacks|On top of their guns, the sentries launch rockets at 3 zombies every 4 seconds.
Shock Sentries|t.25 hop2|#ffe14a coils3 bolts|Bullets jump from the first zombie to 2 more, and 1 in 4 stuns.
Armory|adm.2 d1.4|#ffd24a swords4 flags|Hands out weapons, so every tower near the forge hits 20% harder.
Steel Legion|dron2 r1.2|#4a9aff flags barrels4|Five mechs on patrol, and every one of them shoots faster.
Repair Bay|asp.2 life1 d1.3|#6affb0 gears3 lamps|Nearby towers attack 20% faster, and 1 life comes back every round.
Colossus|d1.5 big1.5|#ff2a4a hands cannon|A giant mech that crushes bosses for 150% more damage.
Self-Destruct|nova1 ab9|#ff7a1f skulls stacks|A blast hits everything in range every 6 seconds. Ability: Quake stuns every zombie on the map.`),
  T('puppet', 'Puppet', '#c77dff', 540, 'charm', `
    Turns weak zombies against the others.
    A hit that beats a zombie, or nearly beats it, puts strings on it. The puppet walks back up the road and fights for you until its strings wear out.
    Crowds of small zombies
    Giants and bosses`, { dmg: 26, rate: .5, range: 4.8, charm: 2 }, `
Big Strings|charm1.5 g1.1|#e0a6ff hands|Thicker strings work on much healthier zombies, and the puppets last longer.
Razor Strings|d1.5 m1|#ff5a8a chains|Sharp wires cut two zombies at a time and hit half again as hard.
Puppet Master|charm2 d1.15|#b04dff crown hands|Strings work on tough zombies too, and its puppets hit harder.
Ringleader|m1|#ffb02e flags|Throws strings at two zombies at once, so you get twice the puppets.
Bleeding Strings|b.7 spread1|#ff2a4a spikes|Cuts keep hurting for 3 seconds, and spread to 1 more when a zombie dies.
Stage Fright|fear.35|#7a5aff eyes3|1 zombie in 3 gets scared and runs back the other way.
Grand Theater|charm3 d1.4|#ffd24a throne arch|The biggest show in town. Nearly any zombie can be turned into a puppet.
Possession|mark.25 rise.3 bone1|#6fe3b4 skulls|Zombies that die nearby may rise as skeletons, and its hits add 25% damage for 3 seconds.
Three-Ring Circus|m2 r1.2|#ff8a4a dice2 flags|Four strings at a time, and it throws them faster.
Marionette Army|dron2|#8ad8ff minis3|Two flying dolls cut loose and hunt zombies by themselves.
Cut Strings|exec.15 d1.3|#ff3d6e blades3|Any zombie below 15% health drops on the spot.
Cat's Cradle|w.4 t.2|#9affd8 chains gyro|A web of string slows zombies by 40%, and 1 hit in 5 stuns.
Phantom Show|fear.2 d1.5|#4a1f8a bwings horns|More than half the zombies run away, and every hit is half again as hard.
Voodoo Doll|hop2 b.5|#8dff3c skulls|Needles jump to 2 more zombies, and the pain lasts for 3 seconds.`),
  T('plasma', 'Plasma', '#ff3d6e', 560, 'bolt', `
    A gatling gun that never lets up.
    Small bullets, but a steady stream of them at one zombie after another.
    Fast zombies, shields, and cleaning up
    Armor, which blunts small bullets`, { dmg: 28, rate: 2.5, range: 4.4 }, `
Spin-Up|ramp1|#ff3d6e gears1|Spins faster the longer it fires, up to double speed.
Scattergun|@fan r.36 d1.2|#ff5a3d barrels2|Swaps bullets for a wide blast of 5 slugs that punch straight through.
Twin Miniguns|m1|#ff2a5a barrels2 racks|Bolts on a second gun, so it fires at two zombies at the same time.
Incendiary|b.6 pool1.5|#ff7a1f tanks flames|Bullets set zombies on fire and leave small flames burning on the road.
Flak Cannon|frag2|#ffb03d cannon spikes|Every slug that hits bursts into shrapnel and hurts zombies standing close.
Rocket Pods|met2 d1.2|#ff4a4a racks antenna|On top of the shotgun, it launches 2 rockets every 4 seconds.
Bullet Storm|m2 hop1|#ff1f8a barrels4 gyro|Fires at four zombies at a time, and every bullet bounces into one more.
Drone Carrier|dron2|#ff5aa0 minis3 dish|Launches 2 gun drones that chase zombies while the miniguns keep firing.
Thermite|strip1 b.6|#ffd23a stacks flames|Burns twice as hot, straight through armor and shields.
Meltdown Core|chg6 s.8|#ff3a1f sun gears2|Every fifth shot is a blob of raw plasma that explodes.
Shrapnel Storm|frag2 boom.8 d1.3|#ffcf8a spikes rocks4|Twice as much shrapnel, and every zombie it kills blows up as well.
Executioner|exec.15 x.3 d1.4|#ff0040 horns swords2|Finishes off any zombie left under 15% health. Almost 1 hit in 3 is critical.
Barrage Walker|met3 ab10|#ff6a3a racks hands|Five rockets at a time. Ability: Barrage rains rockets on the whole map.
Gunship|air1|#ff3df0 prop minis2|A gunship takes off and circles the area, shooting any zombie it flies over.`),
  T('mint', 'Mint', '#ffc933', 600, 'none', `
    Prints money at the end of every round.
    It does not attack. Build it early and it pays for itself over time. Levels and evolutions make it pay more.
    Getting rich for the late game
    Fighting`, { dmg: 28, rate: .7, range: 4.4, cash: 2 }, `
Vault|int.03 cash1|#ffc933 pillars|Pays more, plus 3% interest on the money you hold each round, up to a limit.
Coin Cannon|@bolt o.3 cash.5|#ffb02e cannon|Starts shooting coins at zombies. Its kills pay 30% more.
Central Bank|int.02 cash2|#ffe07a spires pillars|Pays even more each round, and the interest on your savings goes up to 5%.
Lucky Charm|aluck.06|#5aff9a halo coins3|Level gambles on nearby towers are 6% more likely to win.
Golden Touch|jack.08 ice.1 d1.5|#fff08a hands coins4|Can turn zombies to solid gold for a moment, and its kills may hit the jackpot.
Money Shot|s.8 m1|#ff8a3d barrels2 coins3|Fires two bags of coins at a time, and both explode when they land.
Wall Street|cash4|#8affc0 spires antenna|Pays almost twice as much again at the end of every round.
Federal Reserve|int.03 life1|#c8d8ff arch pillars|Interest on your savings goes up to 8%, and you get 1 life back every round.
Rabbit's Foot|aluck.05 adm.12|#ff9ad8 minis3 halo|Gambles nearby win even more often, and nearby towers hit 12% harder.
Discount Store|acost.15|#ffd24a flags lamps|Levels and evolutions cost 15% less for nearby towers.
King Midas|ice.12 x.25 d1.6|#ffe14a crown throne|Turns zombies to gold far more often, and lands critical hits.
Bounty Board|big1.5 o.6 d1.6|#ff5a5a swords2 skulls|Does 150% more damage to bosses and giants, and kills pay 90% more.
Coin Tornado|tor1 cash1|#ffd24a funnel coins6|Every 5 seconds a whirlwind of coins spins back along the road and carries zombies with it.
Jackpot Cannon|chg7 ab5|#ff4fd8 cannon dice2|Every fifth shot hits 7 times as hard. Ability: Jackpot drops a pile of cash.`),
  T('train', 'Train', '#e0a03a', 620, 'train', `
    Runs a steam train up the road.
    Every 7 seconds a train leaves the station and drives up the road toward the gate. It hits every zombie it meets.
    Long straight roads full of zombies
    The wait between trains`, { dmg: 50, rate: .14, range: 5, cars: 2, push: .6 }, `
Long Train|cars2|#4fc08a stacks|Two more carriages, and each of them hits every zombie again.
Bullet Train|r1.4 d1.15|#8ad8ff antenna|A sleek new engine leaves almost half again as often.
Coal Fire|pool1.5 b.5|#ff6a1f flames|Drops hot coals on the road, and zombies it hits keep burning.
Gold Express|o.4 jack.06|#ffd24a coins4|Kills pay 40% more, and now and then one drops a jackpot.
Maglev|t.25 strip1|#b0e0ff coils3|Floats on magnets that tear off armor, and 1 hit in 4 stuns.
Night Express|r1.35 p.4|#7a6aff prop|Leaves even more often, and shoves zombies farther back.
Hell Train|cars2 boom.7|#ff3a1a skulls flames|Two more carriages of fire, and zombies that die explode.
War Train|sent2 d1.3|#8a9a6a cannon racks|Two sentry guns guard the station, and the train hits harder.
Money Train|cash2 o.3|#7dffb0 coins5|Delivers money every round, and its kills pay even more.
Circus Train|wild1 cars1 x.15|#ff5ad0 dice3|Every train is a different element, which sets off combos with your other towers.
Lightning Line|cloud2 d1.3|#ffe14a bolts|Two storm clouds follow the line and hunt zombies by themselves.
Frost Line|ice.2 shat.5|#9fe8ff crystals snow|1 zombie in 5 freezes, and chilled zombies take half again as much damage.
Snow Plow|p1 w.35|#e8f6ff shield snow|A huge plow throws zombies far back and leaves them slow.
Rocket Train|r1.2 d1.5 x.3|#ff5a3a racks flames|Rockets on the back. It leaves more often, and 1 hit in 3 does far more damage.`),
  T('grave', 'Grave', '#6fe3b4', 650, 'bolt', `
    Spits ghost skulls, and raises the dead to fight for you.
    When a zombie dies near it, there is a 1 in 4 chance that its bones get up, walk back along the road and fight.
    Big crowds, which become your army
    Quiet rounds with few zombies`, { dmg: 84, rate: .55, range: 4.6, rise: .25 }, `
Bone Army|rise.2|#d8e8d0 skulls|Nearly half of all zombies that die close by get up again to fight for you.
Soul Harvest|exec.12|#b06bff cape|Takes the soul of any zombie left under 12% health, so it drops on the spot.
Skeleton Knights|bone1|#c8d8ff swords2 skulls|Your skeletons wear armor. They hit twice as hard and last twice as long.
Poltergeist|dron2|#8affd8 minis3 orbs3|Two ghosts float out of the grave and chase zombies around the map.
Reaper|x.2 exec.08|#ff4a6a cape horns|Its scythe takes zombies under 20% health, with more critical hits.
Vampire|life1 b.5|#ff2050 bwings cape|Drinks blood: zombies bleed, and 1 life comes back every round.
Undead Legion|rise.3 bone1|#e8f0c8 flags crown|Three in four rise again, and they are stronger still.
Bone Dragon|dron1 m1|#f0f0e0 heads1 wings|A dragon made of bone flies out to hunt, and the grave spits two skulls at a time.
Haunted House|fear.12 d1.4|#7a5aff arch lamps|About 1 hit in 8 scares a zombie so badly that it turns around and runs.
Banshee|nova1 t.2|#8fe0ff fwings halo|Every 6 seconds a scream hurts everything in range and stuns most of it.
Death Itself|big1 exec.08|#2fffb0 swords2 bwings|Takes zombies under 28% health, and hurts bosses twice as much.
Soul Bomb|boom1.3|#c04dff orbs4 skulls|Every zombie it kills explodes and hurts everyone standing around it.
Blood Lord|life2 grab1|#ff0030 throne crown|3 lives back every round, and it holds a zombie still to feed on.
Lich King|wall4 ice.12|#7fc8ff crown spires|Raises a wall of bone across the road, and its skulls can freeze.`),
  T('beacon', 'Beacon', '#58d6ff', 700, 'none', `
    Makes every tower near it attack faster.
    It does not attack. Towers inside its ring get 15% more attack speed. Build your strongest towers around it.
    The middle of a big group of towers
    Standing alone`, { dmg: 30, rate: .5, range: 4.4, asp: .15 }, `
War Drum|adm.15|#ff8a4a flags|Towers inside its ring also hit 15% harder, on top of attacking faster.
Lighthouse|arg.12 adet1 spin1|#fff3b0 lamps|Nearby towers see ghosts and reach 12% farther, and a hot beam of light sweeps around it.
Battle Standard|adm.15|#ff5a5a flags swords2|The drums get louder. Towers inside its ring now hit 30% harder.
Encore|asp.15|#ff4fd8 orbs4 lamps|Towers inside its ring now attack 30% faster, up from 15%.
Searchlight|spin1 mark.25|#ffe14a dish lamps|Two beams, and every tower hurts zombies caught in the light 25% more.
Radar|g1.3 arg.1 d1.3|#5affb0 dish antenna|Covers a much bigger area, and nearby towers reach 22% farther.
Warlord|adm.2 nova1|#ff2a2a crown horns|Nearby towers hit 50% harder, and a war cry hits everything in range.
Golden Banner|aluck.05 cash2|#ffd24a coins4 crown|Nearby level gambles win more often, and it pays cash every round.
Standing Ovation|asp.2 ab4|#ff9ae8 halo gyro|Nearby towers attack 50% faster. Ability: Overdrive doubles every tower's speed for 8 seconds.
Healing Light|life2|#8aff9a fwings halo|Gives you back 2 lives at the end of every round you clear.
Laser Lighthouse|spin2 d2.5|#ff4a3a cannon gyro|Four sweeping beams in place of two, and now they really burn.
Fog Horn|fear.1 nova1|#8ab8ff horns waves|Every 6 seconds a blast of sound hits all around, and zombies may run away.
Spy Satellite|g1.5 asp.1|#c8d8ff dish minis2|Covers half the map, and nearby towers attack 25% faster.
Air Control|air2 d1.5|#6aa8ff antenna prop|Two planes take off and circle overhead, shooting whatever walks below.`),
  T('swarm', 'Swarm', '#ffb02e', 700, 'bolt', `
    Fires pairs of homing rockets from a long way off.
    Rockets chase their target and explode. It reaches farther than almost any other tower.
    Long range cover
    Zombies right next to it, since rockets take time to fly`, { dmg: 20, rate: .6, range: 6.5, splash: .6, multi: 1 }, `
Fighter Drones|dron2|#ffb02e minis2|Launches 2 drones that chase zombies around the map.
Cluster Rockets|frag3|#ff8a2e racks|Each rocket bursts into 3 little ones that hit zombies close by.
Drone Wing|dron2|#ffcf3a prop minis3|Launches two more drones, so four of them chase zombies at once.
Queen Bee|dron1 mark.25|#ffe14a crown fwings|The queen joins in. After her sting, every tower hurts that zombie 25% more.
Carpet Bomb|s.6 pool2|#ff5a2e racks flames|Blasts are twice as wide and leave the road burning for 2 seconds.
Missile Silo|@sky g1.6 r.8 d1.7 s.6|#c8d0e0 stacks racks|Missiles drop straight out of the sky, and reach most of the map.
Hive Mind|dron3|#ffa01f minis5 dish|Seven drones fly as one swarm and spread out over different zombies.
Ace Squadron|air2|#4ad8ff flags prop|Two planes join the drones and fly circles over the road, guns blazing.
Royal Guard|orb4 asp.1|#ffd98a swords4 crown|Four guards circle the hive, and nearby towers attack 10% faster.
Honey Trap|pool3 w.35 d1.3|#ffc83a tanks shield|Rockets leave puddles of honey that slow zombies right down.
Fireworks|frag4 jack.08|#ff4fd8 orbs6 bolts|Rockets burst into 7, and kills may hit the jackpot.
Stun Rockets|t.35|#ffe14a coils3 racks|Every zombie caught in a blast has about a 1 in 3 chance of being stunned.
Nuke|chg6 s1.2|#9dff3c skulls sun|Every fifth missile is a nuke, with 6 times the damage over a huge area.
Orbital Cannon|met3 ab10|#ffffff dish gyro|3 extra missiles every 4 seconds. Ability: Barrage rains missiles on the whole map.`),
  T('school', 'School', '#8ac46a', 740, 'none', `
    Teaches your other towers for free.
    After every round, the lowest-level tower in reach goes up a level at no cost. The school itself does not attack.
    Cheap towers packed close together
    Towers that are waiting to evolve`, { dmg: 30, rate: .8, range: 4.2, teach: 1 }, `
Academy|teach1|#5ab0ff flags|Teaches two levels after every round instead of one.
Boot Camp|adm.15|#ff8a5a swords2|Trains fighters. Towers nearby also hit 15% harder.
University|teach1 g1.2|#ffd24a pillars|Teaches three levels a round, to towers farther away.
Library|acost.12|#c89a6a lamps|Towers nearby pay 12% less for levels and evolutions.
War College|adm.12 asp.1|#ff5a5a cannon flags|Towers nearby hit 27% harder in all, and attack 10% faster.
Science Club|arg.12 adet1|#5affd8 dish|Towers nearby reach 12% farther, and can see ghosts.
Ivy League|teach2|#4fc06a vines tree|Teaches five levels after every round. Nothing learns faster.
Scholarship|cash2 int.02|#7dffb0 coins4|Students pay it back. Earns money every round, plus 2% interest on what you have saved.
Grand Library|acost.13 g1.2|#b08aff spires lamps|Levels and evolutions nearby cost 25% less, and it reaches farther.
School of Luck|aluck.08|#ff6ad0 dice3 halo|Gambles on towers nearby win 8% more often, whatever their level.
Drill Sergeant|asp.2 adm.1|#ff3d3d flags racks|Towers nearby attack 30% faster in all, and hit even harder.
Magic School|met2|#c77dff shards4 moon|Students practice outside. 2 spells fall on zombies every 4 seconds.
Robotics Lab|dron2|#8ab8ff gears3 antenna|The students build two flying robots that hunt zombies.
Observatory|arg.15 met1|#ffe98a bigeye dish|Towers nearby reach 27% farther in all, and a falling star hits a zombie every 4 seconds.`),
  T('chrono', 'Chrono', '#5ad1c8', 780, 'pulse', `
    Slows time for every zombie around it.
    Each pulse hurts everything in range a little and slows it by almost half.
    Standing next to your hardest hitters
    Doing damage on its own`, { dmg: 11, rate: .55, range: 4, slow: .42 }, `
Rewind|rewind.08|#5ad1c8 gyro|Each pulse may throw a zombie back in time, a long way down the road.
Time Bubble|pool4 w.1|#7affea orbs3|Each pulse leaves a bubble on the road where time runs slow for 4 seconds.
Deja Vu|rewind.08 r1.2|#3dffd8 gyro eyes2|Twice the chance to throw a zombie back in time, and it pulses 20% more often.
Fast Forward|asp.2|#ffd98a gears3|Time runs faster for your towers. Everything nearby attacks 20% faster.
Stasis|ice.12|#a8fff4 shield crystals|Every pulse has about a 1 in 8 chance to lock each zombie in place.
Old Age|b.8 mark.2|#b8863a skulls vines|Zombies rot as the years race by, and every tower hurts them 20% more.
Groundhog Day|rewind.08 ab3|#2affc0 moon gyro|Even more rewinds. Ability: Hurricane throws every zombie on the map back.
Paradox|nova1 r1.3|#b04dff hole orbs4|An echo of every zombie's pain: a big shockwave every 6 seconds.
Overtime|asp.2 arg.12|#ffb347 gears4 crown|Nearby towers attack 40% faster and reach 12% farther.
Time is Money|cash3 int.02|#ffd24a coins5 pillars|Pays cash at the end of every round, plus 2% interest on the money you hold.
Time Stop|ab2 ice.1|#ffffff halo shield|Locks zombies more often. Ability: Deep Freeze stops every zombie on the map for 4 seconds.
Prison of Hours|grab3|#8affff chains pillars|Every 3 seconds it lifts 3 zombies out of time and holds them still.
Dust to Dust|exec.15|#c8b088 skulls cape|Any zombie left under 15% health crumbles to dust on the spot.
Doomsday Clock|chg8|#ff3a3a spires bolts|Every fifth tick strikes midnight for 8 times the damage.`),
  T('sky', 'Sky', '#6aa8ff', 850, 'none', `
    Sends up a plane that circles and shoots whatever it flies over.
    The plane flies round the edge of the tower's ring, and can shoot zombies well outside it.
    Covering a huge area, flyers included
    Focusing on one zombie`, { dmg: 56, rate: 1.7, range: 5.6, air: 1 }, `
Bomber|s1 d1.3 r.8|#ff8a5a racks|The plane drops bombs instead of firing bullets, so every hit hurts a whole group.
Helicopter|air-1 dron1 d1.5|#8affb0 prop|Trades the plane for a helicopter that hovers over zombies and follows them.
Carpet Bomber|pool2 s.4|#ff5a2a flames racks|Bigger bombs, and each one leaves the road burning behind it.
Air Wing|air1|#4ad8ff flags antenna|Puts a second plane in the air, flying on the other side of the ring.
Door Gunners|m1 r1.3|#ffd24a barrels2 tanks|Gunners lean out of both doors, so the helicopter shoots two zombies at a time, and faster.
Tractor Beam|grab2 d1.3|#5affea dish orbs3|Besides the helicopter, a beam lifts 2 zombies off the road every 3 seconds and holds them.
Stealth Nuke|chg7 s1.2|#c8ff5a skulls bwings|Every fifth bomb is a nuke, with 7 times the damage over a huge area.
Napalm Run|b1.2 w.3|#ff3a1a flames stacks|The fire sticks to zombies, so they keep burning and can only limp along.
Squadron|air2|#3f8cff minis3 prop|Four planes in the air at once, spread out evenly around the ring.
Paratroopers|sent3|#8ad85a flags lamps|Drops 3 sentry guns on the ground around the airfield to guard it.
Apache|met2 ramp.8|#ff5a5a racks barrels4|Adds 2 rockets every 4 seconds, and its guns speed up the longer they fire.
Twin Rotors|dron1 d1.2|#ffe07a prop gears2|Sends up a second helicopter, so two of them follow zombies around.
Sky Fortress|air2 dron1|#ffffff fwings spires|Two planes and two helicopters, all in the air at the same time.
Flying Saucer|rewind.06 grab1 d1.3|#9dff3c gyro eyes4|Beams up 3 zombies at a time, and may drop them far back down the road.`),
  T('prism', 'Prism', '#c77dff', 900, 'beam', `
    A laser that never stops.
    The beam locks on to a zombie and burns it without a break. It can see ghosts.
    Bosses, ghosts, and anything tough
    Big crowds, until it learns to split`, { dmg: 18, rate: 5, range: 5, det: 1 }, `
Splitter|m1|#c77dff shards3|The laser splits in two and burns two zombies at the same time.
Sweeper|spin2|#ff7ad0 gyro|Two more lasers sweep around the tower like the hands of a clock.
Refraction|hop2|#7ac8ff shards4 crystals|The beam bends off the zombie it hits and into 2 more standing close by.
Burning Glass|ramp1.5|#ffb03d sun|The beam gets hotter the longer it burns, up to two and a half times as strong.
Disco Ball|spin2|#ff4fd8 orbs5 lamps|Four lasers sweep around it instead of two, so zombies get hit twice as often.
Cold Light|w.3 ice.02|#7fe3ff crystals snow|The lasers chill zombies so they walk slower, and now and then freeze one solid.
Kaleidoscope|m2 hop1|#ff9aff shards6 gyro|Four beams at once, and each one bends into 3 more zombies.
Rainbow Road|wild1 x.2|#ffe14a arch orbs6|Every beam is a random element, which sets off combos non-stop.
Death Ray|big1.5 strip1|#ff2a2a cannon horns|Cuts through armor and shields, and does 150% more damage to bosses.
Sun Lens|pool1.5 b.8|#ffd24a sun flames|So hot that it melts the road. Zombies burn in the pools it leaves behind.
Laser Grid|spin3|#ff3a5a pillars gyro|Seven sweeping lasers, with hardly a gap left to walk through.
Hypnosis|fear.03|#b04dff bigeye eyes4|Each touch of the laser may dazzle a zombie, and it wanders back the way it came.
Aurora|asp.15 arg.15|#5affc8 fwings halo|Nearby towers attack 15% faster and reach 15% farther.
Hall of Mirrors|wall4|#d8e8ff arch shield|Every 11 seconds a wall of mirrors goes up across the road and holds zombies back.`),
  T('light', 'Light', '#fff3b0', 1200, 'rail', `
    Hurls holy lances through the whole line of zombies.
    Each lance hits everything in front of it very hard. It can see ghosts.
    Lines of tough zombies, and ghosts
    Nothing in particular. It is just expensive`, { dmg: 100, rate: .48, range: 6, det: 1 }, `
Judgement|@sky d1.1 s1|#fff3b0 sun|Pillars of light drop from the sky onto a whole group at once.
Guardian|orb3|#ffe07a swords3|Three golden spears circle the tower and run through anything close.
Smite|met2|#fff08a bolts halo|Besides its own pillars, two more strike zombies nearby every 4 seconds.
Sacred Ground|pool3 mark.2|#ffffff pillars lamps|Where the light lands the ground stays holy. It burns, and every tower hurts zombies on it 20% more.
Choir|asp.15 adm.1 d1.2|#ffd0f0 minis2 flags|Sings to the towers around it. They attack 15% faster and hit 10% harder.
Paladin|big1.5|#8ab8ff shield swords2|Hits bosses and giants for two and a half times the usual damage.
Archangel|met2 ab8|#ffffff fwings crown|Four extra pillars. Ability: Holy Light heals 10 lives and burns every zombie.
Supernova|nova1 boom1|#ff9a3a sun gyro|A blast hits everything in range every 6 seconds, and zombies it kills explode.
Sanctuary|life2 w.25|#b0ffd0 arch halo|Gives back 2 lives every round, and holy ground slows zombies.
Excommunicate|strip1 exec.15|#ff5a5a horns chains|Strips armor and shields, and banishes zombies under 15% health.
Seraph|m1 arg.12|#ffe0ff fwings minis3|Throws two lances at a time, and nearby towers reach 12% farther.
Holy Grail|cash3 life1|#ffd24a coins4 crown|Pays cash and gives you back 1 life at the end of every round.
Crusader|orb3 chg4|#ff6a6a swords6 flags|Six spears, and every fifth lance hits 4 times as hard.
Spear of Destiny|@snipe d2.4 x.3 hop4|#ffffff cannon halo|The lance flies to any zombie on the map, then leaps through 4 more.`),
  T('void', 'Void', '#8a3dff', 1600, 'hole', `
    Opens black holes that drag zombies in and crush them.
    Everything close to the hole is pulled back and hurt until it collapses. It can see ghosts.
    Huge crowds
    Your wallet`, { dmg: 80, rate: .27, range: 5.4, splash: 1.9, det: 1 }, `
Singularity|s.7 w.25|#b04dff hole|Black holes are much bigger and harder to walk out of.
Nightmare|fear.15|#ff3d8a eyes3|Zombies that get too close are terrified and run the other way.
Event Horizon|mark.35|#7a2aff gyro hole|Every tower does 35% more damage to zombies in a black hole.
Twin Rifts|m1|#4a6aff orbs4 hole|Opens two black holes at a time, so it can hold two groups at once.
Elder Horror|grab2|#ff2a5a tents5|Every 3 seconds tentacles reach out of the dark and hold 2 zombies still.
Devourer|exec.1 o.3|#c03dff horns heads1|Swallows anything under 10% health, for 30% more money.
Big Bang|s.5 ab6|#ffffff sun gyro|Even bigger holes. Ability: Black Hole opens a giant one over the toughest zombie.
Spaghettify|strip1 big1|#ff8a3d funnel spikes|Tears off armor and shields, and hurts bosses twice as much.
Rift Storm|m1 r1.3|#3dd8ff crystals bolts|Three black holes at a time, and it opens them 30% more often.
Wormhole|rewind.2|#5affc8 gyro moon|What falls in may come out again far back down the road.
Thing Below|grab2 ab7|#ff0040 tents6 skulls|Holds 4 at a time. Ability: Terror makes every zombie on the map run away.
Eye of the Abyss|spin2|#ff4fd8 bigeye eyes4|A great eye opens. Two dark beams sweep around it and burn what they touch.
Soul Eater|life1 rise.25|#6fe3b4 skulls bwings|1 life back every round, and zombies it kills may rise to fight for you.
Oblivion|exec.12 d1.4|#1fffff hole chains|Swallows any zombie left under 22% health, more than double what it could before.`),
];
// Heroes: one per player. They level up by themselves every round and evolve on their own at 10, 20 and 30.
const H = (id: string, name: string, title: string, color: string, cost: number, atk: Atk, text: string, base: Partial<Stats>, three: string): TowerDef => { const t = T(id, name, color, cost, atk, text, base, three), [a, b, c] = t.tree; t.tree = [a, a, b, b, b, b, c, c, c, c, c, c, c, c]; t.hero = true; t.title = title; return t; };
const HEROES: TowerDef[] = [
  H('ace', 'Ace', 'the Dealer', '#4dffb8', 550, 'card', `
    Throws poker hands, and makes your level gambles luckier.
    Level gambles on towers inside Ace's ring are 4% more likely to win.
    Gamblers
    Bosses, early on`, { dmg: 36, rate: .55, range: 5, aluck: .04 }, `
Card Counter|load1 aluck.03|#b04dff cards4 cape|Draws two hands and throws the better one. Nearby gambles win more often.
High Stakes|chg4 m1 d1.3|#ff4d6a dice3 gyro|Every fifth hand hits 4 times as hard, with an extra card.
The House|load2 d1.6|#ffd24a crown throne coins6|Draws four hands and throws the best one of them.`),
  H('lady', 'Lady Luck', 'the Charmer', '#ff8ad8', 600, 'bolt', `
    Her kills pay more, and she brings in cash every round.
    Zombies she finishes off pay 50% more. She also pays you at the end of every round.
    Building up money
    Crowds`, { dmg: 55, rate: .6, range: 4.8, gold: .5, cash: 1 }, `
Kiss of Fortune|jack.1 hop1|#ff5ab0 fwings|Kisses bounce to a second zombie, and one kill in ten hits the jackpot.
Heartbreaker|fear.15 mark.25 d1.5|#ff2a7a horns minis3|Zombies she hits may run away, and every tower hurts them 25% more.
Fortune Herself|cash3 d1.8|#ffd24a sun crown coins6|Pays you four times as much at the end of every round.`),
  H('bruno', 'Bruno', 'the Bouncer', '#ff9a3d', 650, 'pulse', `
    Stands by the road and throws zombies out.
    Slams the ground, hurting everything around him and knocking it back.
    Guarding one spot
    Long range`, { dmg: 9, rate: .55, range: 3.2, push: .6, stun: .1 }, `
House Rules|nova1|#4d8dff hands|A bigger slam stuns everything in range every 6 seconds.
Heavy Hands|grab2 d1.3|#ff3d3d horns spikes chains|Grabs 2 zombies at a time and holds them by the collar.
Get Out|big1 d1.5|#b04dff flames crown shield|Hits 50% harder, and hurts bosses and giants twice as much.`),
  H('volt', 'Volt', 'the Engineer', '#5ab8ff', 700, 'chain', `
    Shocks zombies, and keeps a sentry gun running.
    Lightning jumps between 3 zombies, and the sentry covers the other side.
    All-round defense
    Nothing special`, { dmg: 30, rate: .6, range: 4.4, chain: 2, sent: 1 }, `
Wired Up|sent1 asp.1|#3dffd0 antenna coils3|A second sentry, and nearby towers attack 10% faster.
Overclock|ramp.8 c2|#ffe14a prop tanks|Attacks faster the longer the fight goes on, and lightning jumps farther.
Grid Master|sent2 d1.5|#c77dff gyro cannon bolts shield|Keeps four sentries running, and hits 50% harder.`),
  H('zara', 'Zara', 'the Fortune Teller', '#b07aff', 650, 'sky', `
    Sees where zombies will be, and calls down starlight on them.
    Each star hits everything where it lands. Zara can see ghosts.
    Ghosts and tight packs
    Very fast zombies`, { dmg: 42, rate: .5, range: 5, splash: 1, det: 1 }, `
Third Eye|mark.2 g1.15|#ff4fd8 eyes3 moon|Every tower does 20% more damage to zombies Zara hits, and Zara sees farther.
Star Reader|m1 fear.1|#4d8dff crystals orbs4|Calls down two stars at a time, and some zombies run away in fear.
The Oracle|m1 s.5 d1.5|#5affea bigeye gyro halo|Three much bigger stars at a time, each hitting 50% harder.`),
  H('rocco', 'Rocco', 'the Demolition Expert', '#ff6a3d', 650, 'lob', `
    Throws bundles of dynamite down the road.
    Slow, but every bundle blows up a big circle of zombies. Dynamite cannot hit flyers.
    Slow crowds and armor
    Flyers`, { dmg: 40, rate: .4, range: 5, splash: 1.5, stun: .1 }, `
Cluster Bombs|frag3|#ffb020 barrels2 lamps|Every explosion throws out three smaller ones.
Shell Shock|t.25 d1.4|#4dc8ff tanks stacks|Hits 40% harder, and about one zombie in three is stunned.
Big Boss Boom|d1.6 big1 boom1|#ff2a2a cannon flames horns crown|Hurts bosses twice as much, and zombies Rocco kills explode.`),
  H('duke', 'Duke', 'the Gunslinger', '#d9a066', 700, 'snipe', `
    Never misses, and can shoot anything on the map.
    One bullet at a time from a long revolver, with a good chance of a critical hit.
    Bosses and runaways
    Big crowds`, { dmg: 46, rate: .42, range: 6, crit: .15 }, `
Quick Draw|m1|#e0b060 cape barrels2|Draws a second revolver and shoots two zombies at once.
Bounty Hunter|o.4 x.15|#d9705a swords2 coins5|Lands more critical hits, and his kills pay 40% more.
Legend of the West|hop2 d1.5|#f0d080 sun crown throne|Hits 50% harder, and every bullet bounces to two more zombies.`),
  H('olive', 'Olive', 'the Bartender', '#9fc46a', 650, 'lob', `
    Her drinks slow zombies down and speed your towers up.
    Every glass splashes a group and slows it. Towers inside her ring attack 8% faster. She cannot hit flyers.
    Packed groups, and a base full of towers
    Flyers`, { dmg: 26, rate: .5, range: 4.6, splash: 1.2, slow: .35, asp: .08 }, `
Spilled Drinks|pool1|#8ac0c8 tanks|Every glass leaves a puddle that keeps hurting zombies.
House Special|asp.1 g1.15|#d98ab0 lamps orbs3|Nearby towers attack even faster, and she throws farther.
Top Shelf|m1 d1.5 t.12|#e8c878 crown pillars minis3|Throws two drinks at a time that hit 50% harder and can stun.`),
];
const TD: Record<string, TowerDef> = {}; [...TOWERS, ...HEROES].forEach(t => TD[t.id] = t);
const EVO_LV = [10, 20, 30];
/** Index into a tower's 14-evolution tree for the choices made so far plus one more. */
function nodeIndex(evo: number[], pick: number): number { const p = [...evo, pick]; let i = 0; p.forEach(b => i = i * 2 + b); return (1 << p.length) - 2 + i; }
/** The evolutions a tower has taken, oldest first. */
function evoList(k: string, evo: number[]): Evo[] { return evo.map((c, i) => TD[k].tree[nodeIndex(evo.slice(0, i), c)]); }
const towerName = (k: string, evo: number[]) => TD[k].hero ? TD[k].name : evo.length ? TD[k].tree[nodeIndex(evo.slice(0, -1), evo[evo.length - 1])].name : TD[k].name + ' Tower';
/** The stats of a tower kind with these evolutions, before levels, buffs and neighbors. */
const rawCache: Record<string, Stats> = {};
function rawStats(k: string, evo: number[]): Stats {
  const key = k + evo.join(''); if (rawCache[key]) return rawCache[key]; const D = TD[k], s: Stats = { ...ZERO, dmg: 1, rate: 1, range: 4, ...D.base, atk: D.atk };
  for (const e of evoList(k, evo)) { if (e.atk) s.atk = e.atk; for (const [m, n] of e.mods) { if (m === 'd') s.dmg *= n; else if (m === 'r') s.rate *= n; else if (m === 'g') s.range *= n; else (s as any)[m] += n; } }
  return rawCache[key] = s;
}
interface Ability { name: string; cd: number; text: string; icon: string; do?: Record<string, number>; }
const ABILITIES: Ability[] = [{ name: '', cd: 0, text: '', icon: '' },
  { name: 'Inferno', cd: 50, text: 'Sets every zombie on the map on fire.', icon: 'flame' }, { name: 'Deep Freeze', cd: 55, text: 'Stops every zombie for 4 seconds.', icon: 'snow' }, { name: 'Hurricane', cd: 55, text: 'Throws every zombie back up the road.', icon: 'wind' },
  { name: 'Overdrive', cd: 60, text: 'Doubles the speed of all your towers for 8 seconds.', icon: 'bolt' }, { name: 'Jackpot', cd: 75, text: 'Drops a pile of cash.', icon: 'coin' }, { name: 'Black Hole', cd: 50, text: 'Opens a giant black hole over the toughest zombie.', icon: 'hole' },
  { name: 'Terror', cd: 60, text: 'Every zombie turns and runs for 3 seconds.', icon: 'skull' }, { name: 'Holy Light', cd: 70, text: 'Heals 10 lives and burns every zombie.', icon: 'sun' }, { name: 'Quake', cd: 55, text: 'Hurts and stuns every zombie on the map.', icon: 'quake' }, { name: 'Barrage', cd: 55, text: 'Rains fire on the whole map for 3 seconds.', icon: 'rocket' },
  // hero abilities: each hero gets a new one at level 10, 20 and 30. The numbers in do are what they do.
  { name: 'Card Storm', cd: 40, text: 'Cards rain on every zombie on the map.', icon: 'sword', do: { dmg: 6 } }, { name: 'All In', cd: 60, text: 'All your towers attack twice as fast for 8 seconds.', icon: 'bolt', do: { over: 8 } }, { name: 'Royal Payday', cd: 75, text: 'Drops a huge pile of cash.', icon: 'coin', do: { cash: 1.6 } },
  { name: 'Charm', cd: 50, text: 'Every zombie except bosses turns around for 3 seconds.', icon: 'swap', do: { fear: 3 } }, { name: 'Second Chance', cd: 75, text: 'Gives you back 8 lives.', icon: 'heart', do: { lives: 8 } }, { name: 'Golden Hour', cd: 70, text: 'Zombies pay double for 20 seconds.', icon: 'coin', do: { rush: 20 } },
  { name: 'Ground Slam', cd: 45, text: 'Hurts and stuns every zombie on the map.', icon: 'quake', do: { dmg: 5, stun: 2 } }, { name: 'Throw Out', cd: 55, text: 'Hurts every zombie and throws it back up the road.', icon: 'wind', do: { dmg: 5, push: 9 } }, { name: 'Last Call', cd: 60, text: 'Finishes off every zombie under 35% health. Bosses lose 5%.', icon: 'skull', do: { exec: .35 } },
  { name: 'Power Cut', cd: 45, text: 'Stuns every zombie and tears off armor and shields.', icon: 'lamp', do: { stun: 3, strip: 1 } }, { name: 'Overdrive', cd: 60, text: 'All your towers attack twice as fast for 10 seconds.', icon: 'bolt', do: { over: 10 } }, { name: 'Thunderstorm', cd: 50, text: 'Lightning strikes every zombie on the map very hard.', icon: 'sun', do: { dmg: 14 } },
  { name: 'Slow Hands', cd: 45, text: 'Every zombie walks 60% slower for 8 seconds.', icon: 'clock', do: { slow: 8 } }, { name: 'Bad Omen', cd: 55, text: 'Every zombie takes 50% more damage for 8 seconds.', icon: 'eye', do: { vul: 8 } }, { name: 'Twist of Fate', cd: 70, text: 'Sends every zombie except bosses far back down the road.', icon: 'hole', do: { back: 14, dmg: 4 } },
  { name: 'Carpet Bomb', cd: 45, text: 'Bombs the whole map for 3 seconds.', icon: 'rocket', do: { barr: 1 } }, { name: 'Dynamite Stick', cd: 50, text: 'Takes 40% off the toughest zombie. Bosses lose 8%.', icon: 'mine', do: { big: .4 } }, { name: 'The Big One', cd: 70, text: 'One blast hits every zombie very hard and stuns them.', icon: 'quake', do: { dmg: 14, stun: 2.5 } },
  { name: 'Warning Shot', cd: 45, text: 'Hurts every zombie, and all but bosses run away for 2 seconds.', icon: 'target', do: { fear: 2, dmg: 4 } }, { name: 'Dead or Alive', cd: 65, text: 'For 10 seconds zombies take 50% more damage and pay double.', icon: 'cash', do: { vul: 10, rush: 10 } }, { name: 'High Noon', cd: 60, text: 'Shoots every zombie hard, and takes 35% off the toughest one. Bosses lose 8%.', icon: 'sun', do: { dmg: 9, big: .35 } },
  { name: 'Round of Drinks', cd: 45, text: 'Splashes every zombie and slows it by 60% for 7 seconds.', icon: 'snow', do: { slow: 7, dmg: 3 } }, { name: 'Happy Hour', cd: 60, text: 'All your towers attack twice as fast for 9 seconds.', icon: 'clock', do: { over: 9 } }, { name: 'On the Rocks', cd: 60, text: 'Stuns every zombie for 4 seconds. They take 50% more damage while it lasts.', icon: 'snow', do: { stun: 4, vul: 4 } }];
const HERO_AB: Record<string, number[]> = { ace: [11, 12, 13], lady: [14, 15, 16], bruno: [17, 18, 19], volt: [20, 21, 22], zara: [23, 24, 25], rocco: [26, 27, 28], duke: [29, 30, 31], olive: [32, 33, 34] };
// What each tower is for.
const CLASSES: { id: string; name: string; one: string; icon: string; text: string; ids: string[] }[] = [
  { id: 'attack', name: 'Attackers', one: 'Attacker', icon: 'sword', text: 'hit hard, a few zombies at a time', ids: ['blade', 'dice', 'mimic', 'bandit', 'hawk', 'cards', 'plasma', 'prism', 'light'] },
  { id: 'blast', name: 'Blasters', one: 'Blaster', icon: 'flame', text: 'hurt whole crowds at once', ids: ['fire', 'earth', 'storm', 'venom', 'train', 'swarm', 'void'] },
  { id: 'control', name: 'Control', one: 'Control', icon: 'snow', text: 'slow, push and block zombies', ids: ['frost', 'gale', 'thorn', 'bubble', 'magnet', 'tide'] },
  { id: 'summon', name: 'Summoners', one: 'Summoner', icon: 'turret', text: 'make helpers that fight for you', ids: ['knight', 'forge', 'puppet', 'grave', 'sky'] },
  { id: 'support', name: 'Support', one: 'Support', icon: 'heart', text: 'help your other towers and your wallet', ids: ['mint', 'beacon', 'school', 'chrono'] }];
const classOf = (k: string) => CLASSES.find(c => c.ids.includes(k));

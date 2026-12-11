"use strict";
// PROTOTYPE - NOT FOR PRODUCTION. Every tuning number lives here.
const TUNE = {
    sharp: 1280, // the battle is drawn at least this many pixels tall, then shrunk to fit
    towerPrice: 1.35, // multiplies what every tower and hero costs, and so its levels and evolutions
    startCash: 650, roadCash: 200, rounds: 100, bossEvery: 10, maxLevel: 35,
    mapX: 25, mapZ: 18, // half the width and depth of a map
    gateX: 22.1, gateZ: 16.1, // where zombies come out, and where they get to
    viewX: 24.6, viewZ: 17.2, viewFov: 0.4, // what the camera keeps on screen
    viewTilt: [2.15, 1.95, 1.75, 1.55, 1.35], // how steeply it may look down. It picks whichever makes the map biggest
    mapScale: 0.9, // map units for each unit drawn in maps.ts
    hpBase: 17, hpGrowth: 1.052, hpEarly: 0.09, freeGrowth: 1.06, bossTank: 31, bossFast: 12, zombieSpeed: 1.2,
    bountyTier: 0.9, clearBase: 80, clearStep: 20,
    levelDmg: 0.11, levelCost: 0.16, levelGrowth: 1.075,
    evoCost: [3, 8, 20], evoDmg: [1, 1.8, 3.4, 6.5], mintPay: 14,
    leakTier: 0.45, // how much more each tier of zombie costs when it gets through
    sell: 0.7, tries: 3, tryLives: 0.25, ultCost: 25000, ultPower: 3, pushMax: 16,
    shotSpeed: 9,
    gambleCost: 0.15, gambleTop: 0.8, gambleDrop: 0.017, gambleMin: 0.2, gambleTime: 3,
    gambleSteps: [1, 2, 3, 5], gambleOdds: [1, 0.66, 0.47, 0.28], gambleMult: [1, 1.6, 2.2, 3],
    slotBase: 90, slotRound: 10, slotSpin: 12,
    wheelEdge: 0.94, wheelTime: 3.4,
    betFlawless: 1.4, betFast: 1.9, betWall: 2.6, betCap: 60, betCapStep: 45,
    reaction: 1.3, coopShare: 0.65,
    platRound: 2, platBoss: 12, platWin: 250, powerLimit: 3,
    interestCap: 1500,
};
// Everything a tower or an evolution can do, as plain numbers that add up.
const TRAITS = ['splash', 'dot', 'slow', 'stun', 'chain', 'multi', 'crit', 'gold', 'push', 'det', // basics
    'hop', 'frag', 'pool', 'boom', 'mark', 'strip', 'exec', 'big', 'rewind', 'fear', 'ice', 'shat', 'spread', 'jack', // on a hit or a kill
    'ramp', 'chg', 'dbl', 'load', 'wild', // how it fires
    'tor', 'surge', 'roll', 'met', 'cloud', 'wall', 'nova', 'grab', 'orb', 'spin', // extra attacks
    'sent', 'dron', 'air', 'rise', 'bone', // helpers it makes
    'adm', 'asp', 'arg', 'adet', 'aluck', 'acost', 'cash', 'int', 'life', 'ab', // support
    'feed', 'luck', 'bub', 'pull', 'kn', 'charm', 'cars', 'teach']; // one tower's own trick
const ZERO = Object.fromEntries(TRAITS.map(k => [k, 0]));
const SHORT = { s: 'splash', b: 'dot', w: 'slow', t: 'stun', c: 'chain', m: 'multi', x: 'crit', o: 'gold', p: 'push', v: 'det' };
const words = (s) => s.trim().split(/\s+/).filter(Boolean);
const numbered = (w) => { const q = w.match(/^([a-z]+)(-?[\d.]*)$/); return [q[1], q[2] === '' ? 1 : parseFloat(q[2])]; };
/** One line per evolution: name | what it changes | color and looks | explanation. Order: A B, AA AB BA BB, AAA AAB ABA ABB BAA BAB BBA BBB. */
function evos(src) {
    return src.trim().split('\n').map(l => {
        const [name, mods, look, desc] = l.split('|').map(s => s.trim()), L = words(look);
        let atk = '';
        const out = [];
        for (const m of words(mods))
            if (m[0] === '@')
                atk = m.slice(1);
            else {
                const [k, n] = numbered(m);
                out.push([SHORT[k] || k, n]);
            } // d r g multiply damage, speed, range
        return { name, mods: out, atk, c: L[0], look: L.slice(1).map(numbered), desc };
    });
}
const T = (id, name, color, cost, atk, text, base, tree) => { const [blurb, how, good, weak] = text.trim().split('\n').map(s => s.trim()); cost = Math.round(cost * TUNE.towerPrice / 10) * 10; return { id, name, color, cost, atk, blurb, how, good, weak, base, tree: evos(tree) }; };
const TOWERS = [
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
const H = (id, name, title, color, cost, atk, text, base, three) => { const t = T(id, name, color, cost, atk, text, base, three), [a, b, c] = t.tree; t.tree = [a, a, b, b, b, b, c, c, c, c, c, c, c, c]; t.hero = true; t.title = title; return t; };
const HEROES = [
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
const TD = {};
[...TOWERS, ...HEROES].forEach(t => TD[t.id] = t);
const EVO_LV = [10, 20, 30];
/** Index into a tower's 14-evolution tree for the choices made so far plus one more. */
function nodeIndex(evo, pick) { const p = [...evo, pick]; let i = 0; p.forEach(b => i = i * 2 + b); return (1 << p.length) - 2 + i; }
/** The evolutions a tower has taken, oldest first. */
function evoList(k, evo) { return evo.map((c, i) => TD[k].tree[nodeIndex(evo.slice(0, i), c)]); }
const towerName = (k, evo) => TD[k].hero ? TD[k].name : evo.length ? TD[k].tree[nodeIndex(evo.slice(0, -1), evo[evo.length - 1])].name : TD[k].name + ' Tower';
/** The stats of a tower kind with these evolutions, before levels, buffs and neighbors. */
const rawCache = {};
function rawStats(k, evo) {
    const key = k + evo.join('');
    if (rawCache[key])
        return rawCache[key];
    const D = TD[k], s = { ...ZERO, dmg: 1, rate: 1, range: 4, ...D.base, atk: D.atk };
    for (const e of evoList(k, evo)) {
        if (e.atk)
            s.atk = e.atk;
        for (const [m, n] of e.mods) {
            if (m === 'd')
                s.dmg *= n;
            else if (m === 'r')
                s.rate *= n;
            else if (m === 'g')
                s.range *= n;
            else
                s[m] += n;
        }
    }
    return rawCache[key] = s;
}
const ABILITIES = [{ name: '', cd: 0, text: '', icon: '' },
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
const HERO_AB = { ace: [11, 12, 13], lady: [14, 15, 16], bruno: [17, 18, 19], volt: [20, 21, 22], zara: [23, 24, 25], rocco: [26, 27, 28], duke: [29, 30, 31], olive: [32, 33, 34] };
// What each tower is for.
const CLASSES = [
    { id: 'attack', name: 'Attackers', one: 'Attacker', icon: 'sword', text: 'hit hard, a few zombies at a time', ids: ['blade', 'dice', 'mimic', 'bandit', 'hawk', 'cards', 'plasma', 'prism', 'light'] },
    { id: 'blast', name: 'Blasters', one: 'Blaster', icon: 'flame', text: 'hurt whole crowds at once', ids: ['fire', 'earth', 'storm', 'venom', 'train', 'swarm', 'void'] },
    { id: 'control', name: 'Control', one: 'Control', icon: 'snow', text: 'slow, push and block zombies', ids: ['frost', 'gale', 'thorn', 'bubble', 'magnet', 'tide'] },
    { id: 'summon', name: 'Summoners', one: 'Summoner', icon: 'turret', text: 'make helpers that fight for you', ids: ['knight', 'forge', 'puppet', 'grave', 'sky'] },
    { id: 'support', name: 'Support', one: 'Support', icon: 'heart', text: 'help your other towers and your wallet', ids: ['mint', 'beacon', 'school', 'chrono'] }
];
const classOf = (k) => CLASSES.find(c => c.ids.includes(k));
// PROTOTYPE - NOT FOR PRODUCTION. Zombies, bosses, combos, buffs, difficulty, the shop and achievements.
// Two different towers hitting one zombie can set off a combo.
const COMBOS = {};
[['fire', 'frost', 'Steam Burst', 'boom'], ['storm', 'tide', 'Short Circuit', 'stun'], ['fire', 'gale', 'Firestorm', 'boom'], ['earth', 'frost', 'Shatter', 'crit'], ['light', 'void', 'Eclipse', 'crit'],
    ['fire', 'venom', 'Toxic Blast', 'boom'], ['earth', 'tide', 'Mudtrap', 'stun'], ['storm', 'gale', 'Tempest', 'boom'], ['frost', 'tide', 'Flash Freeze', 'stun'], ['fire', 'earth', 'Meltdown', 'crit'], ['plasma', 'storm', 'Overload', 'boom'],
    ['chrono', 'void', 'Time Rift', 'stun'], ['prism', 'light', 'Prismatic', 'crit'], ['venom', 'frost', 'Brittle Rot', 'crit'], ['dice', 'light', 'Lucky Break', 'crit'], ['thorn', 'fire', 'Brush Fire', 'boom'], ['thorn', 'venom', 'Nettle Sting', 'crit'],
    ['blade', 'storm', 'Conductor', 'boom'], ['blade', 'frost', 'Clean Cut', 'crit'], ['hawk', 'light', 'Silver Bullet', 'crit'], ['hawk', 'chrono', 'Bullet Time', 'crit'], ['cards', 'dice', 'Full House', 'crit'], ['cards', 'fire', 'Hot Hand', 'boom'], ['mint', 'dice', 'Side Bet', 'crit'],
    ['mint', 'earth', 'Gold Vein', 'boom'], ['forge', 'tide', 'Quench', 'stun'], ['grave', 'light', 'Exorcism', 'crit'], ['grave', 'void', 'Underworld', 'stun'], ['sky', 'gale', 'Tailwind', 'boom'], ['sky', 'storm', 'Air Raid', 'boom'], ['swarm', 'venom', 'Angry Bees', 'boom'],
    ['plasma', 'tide', 'Flash Boil', 'boom'], ['prism', 'frost', 'Ice Mirror', 'crit'], ['chrono', 'earth', 'Rockfall', 'stun'], ['magnet', 'fire', 'Smelter', 'boom'], ['magnet', 'storm', 'Supercharge', 'stun'], ['bubble', 'storm', 'Static Pop', 'boom'], ['bubble', 'frost', 'Snow Globe', 'stun'],
    ['train', 'thorn', 'Derailed', 'stun'], ['train', 'earth', 'Cave-in', 'boom'], ['knight', 'light', 'Crusade', 'crit'], ['knight', 'fire', 'Flaming Sword', 'crit'], ['puppet', 'grave', 'Last Dance', 'stun'], ['mimic', 'cards', 'Bluff', 'crit'], ['bandit', 'dice', 'Double Down', 'crit']].forEach(([a, b, n, f]) => { COMBOS[a + b] = [n, f]; COMBOS[b + a] = [n, f]; });
const WILD = ['fire', 'frost', 'storm', 'tide', 'gale', 'earth', 'venom', 'light', 'void'];
const ZOMBIES = {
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
const RANKS = [['Curse', 34, -.06, '#ff4d5e'], ['Common', 27, .03, '#b8c0cc'], ['Uncommon', 19, .06, '#5ee06a'], ['Rare', 11.5, .1, '#4aa8ff'], ['Legendary', 6, .16, '#ffb02e'], ['Mythic', 2.2, .28, '#ff4fd8'], ['Divine', .3, .6, '#fff3b0']];
// [stat, label, sign shown for a good roll]
const BUFFS = [['dmg', 'weapon damage', 1], ['rate', 'attack speed', 1], ['gold', 'money gained', 1], ['espeed', 'zombie speed', -1], ['range', 'tower range', .5], ['crit', 'crit chance', .5], ['cost', 'level prices', -1]];
const DIFFS = [
    { id: 'easy', name: 'Easy', lives: 200, price: .88, hp: .85, speed: .95, plat: .7, color: '#4fd08a', text: '200 lives, cheaper towers, weaker zombies' },
    { id: 'medium', name: 'Medium', lives: 150, price: 1, hp: 1, speed: 1, plat: 1, color: '#4aa8ff', text: '150 lives, the normal game' },
    { id: 'hard', name: 'Hard', lives: 100, price: 1.08, hp: 1.2, speed: 1.08, plat: 1.5, color: '#ff9a3d', text: '100 lives, tougher and faster zombies' },
    { id: 'impossible', name: 'Impossible', lives: 1, price: 1.15, hp: 1.35, speed: 1.15, plat: 2.5, color: '#ff4d6a', text: '1 life. Let nothing through' }
];
const GAMEMODES = [
    { id: 'standard', name: 'Standard', plat: 1, text: 'The normal rules.' },
    { id: 'reverse', name: 'Reverse', plat: 1.1, text: 'Zombies walk the road the other way.' },
    { id: 'half', name: 'Half cash', plat: 1.6, text: 'You earn half as much money.' },
    { id: 'bosses', name: 'Boss rush', plat: 1.5, text: 'A boss comes every 5 rounds.' },
    { id: 'sandbox', name: 'Sandbox', plat: 0, text: 'Endless money and lives for trying things out. No platinum.' }
];
const POWERS = [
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
    { id: 'box30', name: 'Legend crate', icon: 'gift', price: 260, aim: 'field', text: 'A random tower that starts at level 30 with all three evolutions.' }
];
const PW = {};
POWERS.forEach(p => PW[p.id] = p);
const PERKS = [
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
    { id: 'plat', name: 'Coin collector', icon: 'plat', max: 5, price: 60, text: n => `Earn ${8 * n}% more platinum.` }
];
const perkPrice = (p, n) => Math.round(p.price * (1 + .6 * n));
const HERO_PRICE = { ace: 0, lady: 120, bruno: 120, volt: 150, zara: 150, rocco: 150, duke: 180, olive: 180 };
const FEATS = [
    { id: 'k1', name: 'First blood', text: 'Destroy 100 zombies', stat: 'kills', goal: 100, plat: 10 }, { id: 'k2', name: 'Exterminator', text: 'Destroy 5,000 zombies', stat: 'kills', goal: 5000, plat: 50 }, { id: 'k3', name: 'One man army', text: 'Destroy 50,000 zombies', stat: 'kills', goal: 50000, plat: 150 },
    { id: 'r1', name: 'Warming up', text: 'Clear round 10', stat: 'best', goal: 10, plat: 10 }, { id: 'r2', name: 'Halfway house', text: 'Clear round 50', stat: 'best', goal: 50, plat: 60 }, { id: 'r3', name: 'Beat the house', text: 'Win a game', stat: 'wins', goal: 1, plat: 200 },
    { id: 'e1', name: 'Evolved', text: 'Evolve towers 10 times', stat: 'evos', goal: 10, plat: 20 }, { id: 'e2', name: 'Final form', text: 'Reach a third evolution', stat: 'evo3', goal: 1, plat: 40 }, { id: 'e3', name: 'Trinity', text: 'Fuse an Ultimate tower', stat: 'ults', goal: 1, plat: 150 },
    { id: 'g1', name: 'Feeling lucky', text: 'Win 10 level gambles', stat: 'gwins', goal: 10, plat: 20 }, { id: 'g2', name: 'Five at once', text: 'Win a +5 level gamble', stat: 'g5', goal: 1, plat: 50 }, { id: 'g3', name: 'Long shot', text: 'Win a x10 spin of the Money Wheel', stat: 'w10', goal: 1, plat: 60 },
    { id: 'g4', name: 'Touched by fate', text: 'Spin a Divine buff', stat: 'divine', goal: 1, plat: 100 }, { id: 'g5', name: 'Cursed', text: 'Spin 10 Curses', stat: 'curses', goal: 10, plat: 20 }, { id: 'g6', name: 'Sure bet', text: 'Win 10 round bets', stat: 'betw', goal: 10, plat: 40 },
    { id: 'b1', name: 'Boss slayer', text: 'Destroy 10 bosses', stat: 'bosses', goal: 10, plat: 40 }, { id: 'f1', name: 'Airtight', text: 'Clear 10 rounds in a row without a leak', stat: 'clean', goal: 10, plat: 30 }, { id: 'c1', name: 'Combo artist', text: 'Set off 200 combos', stat: 'combos', goal: 200, plat: 40 },
    { id: 't1', name: 'Collector', text: 'Build all 31 towers', stat: 'built', goal: 31, plat: 60 }, { id: 'm1', name: 'World tour', text: 'Clear round 10 on 10 maps', stat: 'toured', goal: 10, plat: 80 }, { id: 'd1', name: 'Regular', text: 'Finish 3 daily challenges', stat: 'dailies', goal: 3, plat: 60 }, { id: 's1', name: 'Big spender', text: 'Use 20 power-ups', stat: 'used', goal: 20, plat: 30 }
];
const TIERS = [['Beginner', 1, '#4fd08a'], ['Intermediate', 1.2, '#4aa8ff'], ['Advanced', 1.5, '#ff9a3d'], ['Expert', 2, '#ff4d6a']];
const th = (base, alt, road, edge, glow, sun, amb, lamp, pattern, props) => ({ base, alt, road, edge, glow, sun, amb, lamp, pattern, props: props.split(' ') });
const flipZ = (p) => p.map(([x, z]) => [x, -z]);
const twinA = [[-33, -12], [-22, -12], [-22, -4], [-14, -4], [-14, -14], [-6, -14], [-6, -4], [2, -4], [2, -14], [10, -14], [10, -4], [18, -4], [18, -12], [33, -12]];
const MAPS = [
    // ---- beginner
    { id: 'plaza', name: 'Neon Plaza', tier: 0, rule: 'No tricks. A good first map.', mech: '', plaza: [[0, 0, 5]], paths: [[[[-33, -5], [-22, -5], [-22, 14], [-15, 14], [-15, -14], [-8, -14], [-8, 14], [8, 14], [8, -14], [15, -14], [15, 14], [22, 14], [22, -5], [33, -5]]]], theme: th('#5b8a46', '#6b9a50', '#d2b078', '#8a6238', '#ffd25a', [1.25, 1.05, .75], [.34, .38, .5], '#ffdf80', 'grass', 'lamp tree gem gem building') },
    { id: 'speed', name: 'Speedway', tier: 0, rule: 'A race car tears round the track every 16 seconds and flattens zombies.', mech: 'race', paths: [[[[-33, 14], [18, 14], [24, 8.5], [24, -8.5], [18, -14], [-18, -14], [-24, -8.5], [-24, 2], [-18, 7.5], [12, 7.5], [17, 4], [17, -4], [12, -7.5], [-12, -7.5], [-17, -4.5], [-17, -1], [-13, 1.5], [8, 1.5], [8, -1.5], [6, -2]]]], theme: th('#5c6672', '#667180', '#3f444f', '#f2f2f2', '#ff3d4e', [1.15, 1.1, 1.05], [.4, .42, .5], '#fff0c0', 'tile', 'lamp pylon flag building') },
    { id: 'ice', name: 'Frostbyte Field', tier: 0, rule: 'Black ice. Zombies slide faster, but slows and stuns last twice as long.', mech: 'ice', paths: [[[[-33, -14], [23, -14], [23, -7], [-23, -7], [-23, 0], [23, 0], [23, 7], [-23, 7], [-23, 14], [33, 14]]]], theme: th('#86aec8', '#9cc2d8', '#5f90b8', '#e4f2fa', '#5ff2ff', [.85, 1, 1.25], [.36, .44, .62], '#8fe9ff', 'ice', 'lamp crystal tree crystal building') },
    { id: 'farm', name: 'Harvest Hollow', tier: 0, rule: 'Pumpkins ripen every round. Click them for cash.', mech: 'farm', paths: [[[[-15, -24], [-15, -10], [-23, -10], [-23, 14], [-16, 14], [-16, -3], [-8.5, -3], [-8.5, 14], [-1, 14], [-1, -13], [7, -13], [7, 14], [15, 14], [15, -13], [22.5, -13], [22.5, 7], [33, 7]]]], theme: th('#8a9a48', '#9caa55', '#b98a54', '#6e4a26', '#ffa52e', [1.3, 1, .65], [.4, .36, .4], '#ffb85a', 'grass', 'lamp pumpkin hay pumpkin tree building') },
    { id: 'clock', name: 'Clockwork Core', tier: 0, rule: 'The clock speeds up and slows down, and so do the zombies.', mech: 'clock', plaza: [[0, 0, 2.6]], paths: [[[[-33, -14], [23, -14], [23, 14], [-23, 14], [-23, -7], [16, -7], [16, 7], [-16, 7], [-16, 0], [0, 0]]]], theme: th('#6e563c', '#7d6346', '#b08a56', '#e0aa55', '#ffb347', [1.2, .9, .6], [.36, .32, .4], '#ffb347', 'metal', 'lamp gear gear building') },
    { id: 'swamp', name: 'Toxic Swamp', tier: 0, rule: 'Zombies heal slowly in the sludge. Burn and poison hurt 50% more.', mech: 'swamp', paths: [[[[-33, 13], [-16, 13], [-16, 4], [-23, 4], [-23, -13], [-9, -13], [-9, 12], [-2, 12], [-2, -13], [5.5, -13], [5.5, 13], [13, 13], [13, -13], [20.5, -13], [20.5, 4], [33, 4]]]], theme: th('#4e6b3c', '#5c7a44', '#8d8a52', '#5f6a2c', '#8dff3c', [.95, 1.05, .7], [.3, .4, .34], '#b6ff5a', 'swamp', 'lamp mushroom tree mushroom building') },
    // ---- intermediate
    { id: 'magma', name: 'Magma Foundry', tier: 1, rule: 'Vents erupt every 12 seconds and scorch zombies on the road.', mech: 'magma', paths: [[[[-33, -4], [-23, -4], [-23, 14], [-16.5, 14], [-16.5, -14], [-10, -14], [-10, 14], [-3.5, 14], [-3.5, -14], [3.5, -14], [3.5, 14], [10, 14], [10, -14], [16.5, -14], [16.5, 14], [23, 14], [23, -4], [33, -4]]]], theme: th('#54342c', '#663f33', '#8a5a48', '#ff7a3a', '#ff6a1f', [1.2, .7, .5], [.42, .28, .3], '#ff7a2a', 'rock', 'lamp rock crystal pylon building') },
    { id: 'storm', name: 'Storm Rooftops', tier: 1, rule: 'Lightning strikes a tower now and then and doubles its speed.', mech: 'storm', paths: [[[[-16, -24], [-16, -10], [-23, -10], [-23, 14], [-16, 14], [-16, -2], [-9, -2], [-9, 14], [-2, 14], [-2, -13], [22, -13], [22, -6.5], [5, -6.5], [5, 0], [22, 0], [22, 7], [5, 7], [5, 14], [33, 14]]]], theme: th('#4a5268', '#555e76', '#7684ae', '#ffe27a', '#ffe14a', [.75, .8, 1.15], [.34, .36, .55], '#ffe14a', 'tile', 'lamp pylon building building') },
    { id: 'casino', name: 'Casino Strip', tier: 1, rule: 'A free slot spin every 5 rounds.', mech: 'casino', paths: [[[[-33, -14], [-21, -14], [-21, 14], [21, 14], [21, -14], [-14, -14], [-14, 7], [14, 7], [14, -7], [-7, -7], [-7, 0], [4, 0]]]], plaza: [[4, 0, 2.4]], theme: th('#51466a', '#5b4f75', '#a04a5c', '#e0c070', '#ff3df0', [1.1, .85, .95], [.42, .28, .46], '#ff6df5', 'tile', 'lamp pylon gem building') },
    { id: 'rift', name: 'Void Rift', tier: 1, rule: 'Zombies step through a portal halfway and come out across the map.', mech: 'rift', paths: [[[[-33, -13], [-6, -13], [-6, -6.5], [-22, -6.5], [-22, 0], [-6, 0], [-6, 6.5], [-22, 6.5], [-22, 13], [-6, 13]], [[6, -13], [22, -13], [22, -6.5], [6, -6.5], [6, 0], [22, 0], [22, 6.5], [6, 6.5], [6, 13], [33, 13]]]], theme: th('#48445e', '#524d6a', '#7a7294', '#b8a6d8', '#b04dff', [.9, .7, 1.25], [.36, .26, .52], '#c77dff', 'tile', 'lamp crystal pylon building') },
    { id: 'gears', name: 'Gearworks', tier: 1, rule: 'Three giant gears turn after every round and carry your towers with them.', mech: 'gears', discs: [[-16, 0, 5], [0, 0, 5], [16, 0, 5]], paths: [[[[-33, 13], [-24, 13], [-24, -14], [-19, -14], [-19, -8], [-13, -8], [-13, -14], [-8, -14], [-8, 14], [-3, 14], [-3, 8], [3, 8], [3, 14], [8, 14], [8, -14], [13, -14], [13, -8], [19, -8], [19, -14], [24, -14], [24, 13], [33, 13]]]], theme: th('#6a727c', '#757e89', '#a08a68', '#d8a85a', '#ffb02e', [1.1, 1, .85], [.4, .4, .46], '#ffcf7a', 'metal', 'lamp gear pylon building') },
    { id: 'belts', name: 'Conveyor', tier: 1, rule: 'The road is a belt. Some stretches run fast and some run slow, and they keep swapping.', mech: 'belts', paths: [[[[-33, -14], [-5, -14], [-5, -7], [-23, -7], [-23, 0], [-5, 0], [-5, 7], [-23, 7], [-23, 14], [23, 14], [23, 7], [3, 7], [3, 0], [23, 0], [23, -7], [3, -7], [3, -14], [33, -14]]]], theme: th('#5c6478', '#687086', '#474c5c', '#f0c850', '#3df0a0', [1.05, 1.05, 1.1], [.38, .4, .48], '#eaf6ff', 'metal', 'lamp pylon gear building') },
    { id: 'docks', name: 'Tidal Docks', tier: 1, rule: 'Every 22 seconds the tide rolls in and washes zombies near the front back up the road.', mech: 'tide', paths: [[[[-33, -10], [-22, -10], [-22, 13], [-15, 13], [-15, -13], [-7.5, -13], [-7.5, 13], [0, 13], [0, -13], [7.5, -13], [7.5, 13], [15, 13], [15, -13], [22.5, -13], [22.5, 8], [33, 8]]]], theme: th('#bfa573', '#cab183', '#8d6c46', '#5f4529', '#3fd8ff', [1.1, 1.05, 1], [.36, .44, .54], '#ffe0a0', 'sand', 'lamp crate buoy crate building') },
    { id: 'grotto', name: 'Glowcap Grotto', tier: 1, rule: 'Towers reach 25% less in the dark. Click a mushroom to light it for 4 rounds.', mech: 'grotto', paths: [[[[-33, 4], [-22.5, 4], [-22.5, -13], [-14, -13], [-14, 14], [-6, 14], [-6, -6], [2, -6], [2, 14], [9.5, 14], [9.5, -13], [23, -13], [23, -6], [16.5, -6], [16.5, 14], [33, 14]]]], theme: th('#33495a', '#3c5567', '#6a648a', '#6fe0c0', '#3dffc8', [.4, .55, .75], [.24, .3, .42], '#7affd8', 'rock', 'lamp mushroom crystal rock building') },
    // ---- advanced
    { id: 'twin', name: 'Twin Gates', tier: 2, rule: 'Two roads at once.', mech: '', hp: .82, paths: [[twinA], [flipZ(twinA)]], theme: th('#4a5a6e', '#54657a', '#8a9cb4', '#f2b6dc', '#ff4fd8', [1, .95, 1.05], [.36, .36, .5], '#ff9df0', 'metal', 'lamp gear crystal building') },
    { id: 'blackout', name: 'Blackout City', tier: 2, rule: 'Too dark to aim. Towers reach 15% less, unless they stand near a lamp.', mech: 'dark', paths: [[[[-33, -2], [-22, -2], [-22, -13], [-6, -13], [-6, -6.5], [-15, -6.5], [-15, 14], [-8, 14], [-8, 1], [0, 1], [0, 14], [7, 14], [7, -13], [22, -13], [22, -6], [14, -6], [14, 12], [33, 12]]]], theme: th('#2c3346', '#343c52', '#4a5470', '#6fd8ea', '#3df0ff', [.35, .42, .65], [.2, .23, .36], '#ffe9a0', 'tile', 'lamp building pylon lamp') },
    { id: 'lunar', name: 'Lunar Station', tier: 2, rule: 'Low gravity. Anything that knocks zombies back throws them twice as far.', mech: 'lunar', paths: [[[[-33, -13], [-11, -13], [-7, -9.5], [-7, -6], [-10, -3], [-20, -3], [-23.5, 0], [-23.5, 10.5], [-20, 14], [-15, 14], [-12, 11], [-12, 6.5], [-9, 4], [-3, 4], [0, 7], [0, 11], [3, 14], [10, 14], [13, 11], [13, 2], [10, -1], [4, -1], [1, -4], [1, -10.5], [4, -13.5], [10, -13.5], [16, -7.5], [20, -7.5], [23, -4], [23, 6], [33, 6]]]], theme: th('#737788', '#7f8394', '#a2a6b6', '#5a5e6c', '#7ab8ff', [1.2, 1.2, 1.3], [.26, .28, .38], '#cfe4ff', 'rock', 'lamp rock dome crystal pylon') },
    { id: 'grave', name: 'Graveyard Shift', tier: 2, rule: 'One zombie in six gets up again as a Crawler.', mech: 'grave', paths: [[[[-33, -14], [-22, -14], [-22, -5], [-14.5, -5], [-14.5, -14], [-7, -14], [-7, -5], [0.5, -5], [0.5, -14], [8, -14], [8, 2], [-23, 2], [-23, 14], [-16, 14], [-16, 8], [-9, 8], [-9, 14], [15.5, 14], [15.5, -13], [22.5, -13], [22.5, 6], [33, 6]]]], theme: th('#4c6658', '#577264', '#8a8a80', '#55555a', '#6fe3b4', [.75, .9, .95], [.28, .34, .42], '#a0ffd0', 'grass', 'lamp tomb deadtree tomb building') },
    // ---- expert
    { id: 'cross', name: 'Crossfire', tier: 3, rule: 'Four gates, four roads, one vault in the middle.', mech: '', hp: .5, plaza: [[0, 0, 2.6]], paths: [[[[-33, 2], [-23, 2], [-23, 14], [-9, 14], [-9, 6], [-16, 6], [-16, 0], [-1.6, 0]]], [[[33, -2], [23, -2], [23, -14], [9, -14], [9, -6], [16, -6], [16, 0], [1.6, 0]]], [[[0, -24], [0, -15], [-22, -15], [-22, -6], [-14, -6], [-14, -10], [-7, -10], [-7, -6], [0, -6], [0, -1.6]]], [[[0, 24], [0, 15], [22, 15], [22, 6], [14, 6], [14, 10], [7, 10], [7, 6], [0, 6], [0, 1.6]]]], theme: th('#b08c58', '#bb9965', '#8a6238', '#5c3c20', '#ff5a3d', [1.3, 1, .7], [.4, .34, .36], '#ffc07a', 'sand', 'lamp rock pylon building') },
    { id: 'house', name: 'The House', tier: 3, rule: 'A short road, and the House makes up a new rule every round.', mech: 'house', paths: [[[[-33, -10], [12, -10], [12, 0], [-12, 0], [-12, 10], [33, 10]]]], theme: th('#2f6b55', '#377560', '#9c3f4c', '#e0c070', '#ffd24a', [1.15, 1, .8], [.34, .36, .38], '#ffe08a', 'tile', 'lamp chip pylon gem building') },
];
/** Roads are drawn running off the map. Cut each one just behind its gate, so zombies come straight out of it. */
function cutRoad(piece) { const X = TUNE.gateX + 1, Z = TUNE.gateZ + 1, cut = (e, q) => { const t = Math.max(Math.abs(e[0]) > X ? (Math.abs(e[0]) - X) / Math.abs(e[0] - q[0]) : 0, Math.abs(e[1]) > Z ? (Math.abs(e[1]) - Z) / Math.abs(e[1] - q[1]) : 0); return [e[0] + (q[0] - e[0]) * t, e[1] + (q[1] - e[1]) * t]; }; const n = piece.length; return [cut(piece[0], piece[1]), ...piece.slice(1, n - 1), cut(piece[n - 1], piece[n - 2])]; }
for (const m of MAPS) {
    const k = TUNE.mapScale;
    m.paths = m.paths.map(road => road.map(piece => cutRoad(piece.map(([x, z]) => [x * k, z * k * 1.15]))));
    if (m.plaza)
        m.plaza = m.plaza.map(q => q.map(n => n * k));
    if (m.discs)
        m.discs = m.discs.map(q => q.map(n => n * k));
}
// What The House can spring on you: name, then multipliers for zombie speed, money, tower speed and range.
const HOUSE = [['Nothing. This time', 1, 1, 1, 1], ['Zombies are in a hurry', 1.3, 1, 1, 1], ['Zombies take their time', .8, 1, 1, 1], ['Happy hour: double money', 1, 2, 1, 1], ['Taxes: half money', 1, .5, 1, 1], ['Towers are wide awake', 1, 1, 1.25, 1], ['Towers are sleepy', 1, 1, .8, 1], ['Clear skies: towers see farther', 1, 1, 1, 1.2], ['Fog: towers see less', 1, 1, 1, .85]];
class Road {
    constructor(pieces) {
        this.segs = [];
        this.total = 0;
        this.lines = [];
        for (const p of pieces) {
            let q = p;
            for (let it = 0; it < 3; it++) { // round the corners
                const o = [q[0]];
                for (let i = 0; i < q.length - 1; i++) {
                    const [a, b] = [q[i], q[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(.3, 1 / L);
                    if (i > 0)
                        o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
                    if (i < q.length - 2)
                        o.push([b[0] - (b[0] - a[0]) * k, b[1] - (b[1] - a[1]) * k]);
                }
                o.push(q[q.length - 1]);
                q = o;
            }
            this.lines.push(q);
            for (let i = 0; i < q.length - 1; i++) {
                const dx = q[i + 1][0] - q[i][0], dz = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dz);
                if (l < 1e-6)
                    continue;
                this.segs.push({ x: q[i][0], z: q[i][1], l, dx: dx / l, dz: dz / l, s: this.total });
                this.total += l;
            }
        }
    }
    at(d) { let lo = 0, hi = this.segs.length - 1; while (lo < hi) {
        const m = (lo + hi + 1) >> 1;
        if (this.segs[m].s <= d)
            lo = m;
        else
            hi = m - 1;
    } const g = this.segs[lo], k = Math.min(Math.max(0, d - g.s), g.l); return { x: g.x + g.dx * k, z: g.z + g.dz * k, a: Math.atan2(g.dx, g.dz) }; }
    /** The closest spot on the road: how far along it is, and how far away. */
    near(x, z) { let b = 99, d = 0; for (const g of this.segs) {
        const k = Math.max(0, Math.min(g.l, (x - g.x) * g.dx + (z - g.z) * g.dz)), q = Math.hypot(x - g.x - g.dx * k, z - g.z - g.dz * k);
        if (q < b) {
            b = q;
            d = g.s + k;
        }
    } return { d, q: b }; }
    dist(x, z) { return this.near(x, z).q; }
    /** The first and last point of the road inside a circle. */
    span(x, z, r) { let a = -1, b = -1; for (let d = 3; d < this.total - 1; d += .5) {
        const p = this.at(d);
        if (Math.hypot(p.x - x, p.z - z) <= r) {
            if (a < 0)
                a = d;
            b = d;
        }
    } return a < 0 ? null : [a, b]; }
}
/** How far along a road its gate stands (way 1), or the house at its end (way -1). */
function outIn(R, way) { const o = R.at(way > 0 ? .1 : R.total - .1), off = (q) => Math.abs(q.x) > TUNE.gateX || Math.abs(q.z) > TUNE.gateZ; let d = way > 0 ? .1 : R.total - .1; if (!off(o))
    return way > 0 ? d : R.total - .3; for (let i = 0; i < 80 && off(R.at(d)); i++)
    d += way * .2; return d; }
const AIMS = ['First', 'Last', 'Strong', 'Close'];
const BET_NAMES = ['Flawless', 'Speed run', 'Hold the line'];
const BET_TIPS = ['Lose no lives', 'Clear the round in time', 'No zombie passes halfway'];
const HANDS = [['High card', 1, .9], ['Pair', 2, 1], ['Two pair', 4, 1], ['Three of a kind', 3, 1.8], ['Straight', 5, 1.8], ['Flush', 5, 2.2], ['Full house', 5, 3], ['Four of a kind', 4, 6], ['Straight flush', 5, 10], ['Royal flush', 5, 25]];
function lampSpots(roads) { const out = []; for (let x = -23; x <= 23; x += 4.6)
    for (let z = -14; z <= 14; z += 4.6) {
        const d = Math.min(...roads.map(r => r.dist(x, z)));
        if (d > 1.5 && d < 3.2 && out.every(q => Math.hypot(q[0] - x, q[1] - z) > 6))
            out.push([x, z]);
    } return out; }
/** Deal five cards and say which of HANDS they make. */
function dealHand(rng) {
    const seen = new Set();
    while (seen.size < 5)
        seen.add(Math.floor(rng() * 52));
    const cs = [...seen], r = cs.map(c => c % 13).sort((a, b) => a - b), flush = cs.every(c => Math.floor(c / 13) === Math.floor(cs[0] / 13)), n = {};
    r.forEach(q => n[q] = (n[q] || 0) + 1);
    const m = Object.values(n).sort((a, b) => b - a), ace = r.join() === '0,9,10,11,12', run = m[0] === 1 && (r[4] - r[0] === 4 || ace);
    return run && flush ? (ace ? 9 : 8) : m[0] === 4 ? 7 : m[0] === 3 && m[1] === 2 ? 6 : flush ? 5 : run ? 4 : m[0] === 3 ? 3 : m[1] === 2 ? 2 : m[0] === 2 ? 1 : 0;
}
const NOST = { ...ZERO, atk: 'none', dmg: 0, rate: 1, range: 1 };
class World {
    constructor(mapId, nPlayers = 1, seed = 1, opt = {}) {
        this.time = 0;
        this.round = 0;
        this.phase = 'prep';
        this.freeplay = false;
        this.towers = [];
        this.enemies = [];
        this.shots = [];
        this.holes = [];
        this.zones = [];
        this.movers = [];
        this.units = [];
        this.items = [];
        this.queue = [];
        this.waveT = 0;
        this.par = 0;
        this.leaked = 0;
        this.buffs = [];
        this.bets = [];
        this.pend = [];
        this.ev = [];
        this.ids = 1;
        this.auto = false;
        this.autoT = 0;
        this.vent = 12;
        this.bolt = 9;
        this.kills = 0;
        this.mechT = 10;
        this.turn = 0;
        this.rule = 0;
        this.over = 0;
        this.rush = 0;
        this.rage = 0;
        this.lantern = false;
        this.mark = '';
        this.barr = { t: 0, cd: 0, pw: 0, tw: 0, k: 'fire' };
        this.sc = new WeakMap();
        this.aur = null;
        this.ris = null;
        this.tmap = new Map();
        this.spans = new Map();
        this.scT = 0;
        this.opt = { diff: 'medium', mode: 'standard', perks: [], allowed: null, daily: false, ...opt };
        this.diff = DIFFS.find(d => d.id === this.opt.diff) || DIFFS[1];
        this.mode = GAMEMODES.find(d => d.id === this.opt.mode) || GAMEMODES[0];
        this.map = MAPS.find(m => m.id === mapId) || MAPS[0];
        const rev = this.mode.id === 'reverse';
        this.roads = this.map.paths.map(p => new Road(rev ? p.map(s => s.slice().reverse()).reverse() : p));
        this.seed = seed;
        this.tries = this.diff.lives === 1 ? 0 : TUNE.tries;
        this.ends = this.roads.flatMap(r => [1, -1].map(q => { const g = r.at(outIn(r, q)); return [g.x, g.z]; }));
        this.lamps = lampSpots(this.roads);
        if (this.map.mech !== 'dark' && this.map.mech !== 'grotto')
            this.lamps = this.lamps.filter((_, i) => i % 3 === 0); // only the dark maps need them all
        const each = (f) => Array.from({ length: nPlayers }, (_, i) => f(i)), sand = this.mode.id === 'sandbox';
        this.players = each(i => ({ cash: sand ? 1e8 : Math.round((TUNE.startCash + TUNE.roadCash * (this.map.paths.length - 1) + 60 * this.perk(i, 'cash')) * (nPlayers > 1 ? .75 : 1)), name: 'P' + (i + 1) }));
        this.spins = each(() => 0);
        this.free = each(i => this.perk(i, 'spin'));
        this.clover = each(() => 0);
        this.loaded = each(() => 0);
        this.insure = each(() => 0);
        this.used = each(() => ({}));
        this.lives = sand ? 9999 : this.diff.lives === 1 ? 1 : this.diff.lives + 10 * Math.max(0, ...each(i => this.perk(i, 'lives')));
        if (this.map.mech === 'grotto')
            this.lamps.forEach(([x, z], i) => this.items.push({ id: this.ids++, kind: 'shroom', x, z, n: i % 4 === 0 ? 4 : 0 }));
    }
    rng() { this.seed = (this.seed + 0x6D2B79F5) | 0; let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed); t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    perk(p, id) { const q = this.opt.perks[p]; return q && q[id] || 0; }
    buff(s) { let n = 0; for (const b of this.buffs)
        if (b.stat === s)
            n += b.amt; return n; }
    platMult() { return this.diff.plat * this.mode.plat * TIERS[this.map.tier][1]; }
    tw(id) { return this.tmap.get(id) || this.towers.find(t => t.id === id); }
    color(pt) { const L = evoList(pt.k, pt.evo); return L.length ? L[L.length - 1].c : TD[pt.k].color; }
    // ---- prices
    cost(k, p = 0) { return Math.round(TD[k].cost * this.diff.price * (1 - .02 * this.perk(p, 'cost')) / 5) * 5; }
    baseCost(t) { return Math.max(...t.parts.map(p => TD[p.k].cost)); }
    /** Built since the last round and not changed by luck: it can still be taken back for everything it cost. */
    fresh(t) { return this.phase === 'prep' && t.born === this.round && !t.parts.some((_, i) => this.base(t, i).acost > 0); }
    refund(t) { return Math.round(t.spent * (this.fresh(t) ? 1 : TUNE.sell + .04 * this.perk(t.p, 'sell'))); }
    cheaper(t) { return 1 - Math.min(.4, this.near(t, 'acost')); }
    levelCost(t) { return Math.max(5, Math.round(this.baseCost(t) * TUNE.levelCost * Math.pow(TUNE.levelGrowth, t.lvl - 1) * this.diff.price * Math.max(.4, 1 + this.buff('cost')) * this.cheaper(t))); }
    gambleCost(t, n = 1) { return Math.max(3, Math.round(this.levelCost(t) * TUNE.gambleCost * TUNE.gambleMult[Math.max(0, TUNE.gambleSteps.indexOf(n))])); }
    gambleOdds(t, n = 1) { return Math.min(.95, (Math.max(TUNE.gambleMin, TUNE.gambleTop - TUNE.gambleDrop * t.lvl) + .01 * this.perk(t.p, 'odds') + this.near(t, 'aluck')) * TUNE.gambleOdds[Math.max(0, TUNE.gambleSteps.indexOf(n))]); }
    gambleDrop(lvl) { return lvl <= 10 ? 1 : lvl <= 20 ? 2 : 3; }
    evoCost(t) { return Math.round(this.baseCost(t) * TUNE.evoCost[t.parts[0].evo.length] * this.diff.price * this.cheaper(t)); }
    /** The abilities a tower can use right now. Heroes keep every one they have learned. */
    abils(t) { if (this.hero(t))
        return (HERO_AB[t.parts[0].k] || []).slice(0, t.parts[0].evo.length); return [...new Set(t.parts.map((_, i) => this.stats(t, i).ab).filter(n => n > 0))]; }
    /** Seconds until an ability is ready. */
    wait(t, n) { return Math.max(0, (t.cds && t.cds[n]) || 0); }
    hero(t) { return !!TD[t.parts[0].k].hero; }
    gate(t) { const n = t.parts[0].evo.length; return !t.ult && !this.hero(t) && n < 3 && t.lvl >= EVO_LV[n]; }
    slotCost(p) { return this.free[p] > 0 ? 0 : TUNE.slotBase + this.round * TUNE.slotRound + this.spins[p] * TUNE.slotSpin; }
    betCap() { return TUNE.betCap + TUNE.betCapStep * (this.round + 1); }
    betMult(b) { return [TUNE.betFlawless, TUNE.betFast, TUNE.betWall][b]; }
    wheelOdds(p, m) { return Math.min(.95, TUNE.wheelEdge / m + (this.loaded[p] > 0 ? .2 : 0)); }
    ultReady(p) { return this.towers.filter(t => t.p === p && !t.ult && !this.hero(t) && t.lvl >= TUNE.maxLevel); }
    mintPay(t, i) { const pt = t.parts[i], s = this.stats(t, i); return Math.round(TUNE.mintPay * s.cash * (1 + .12 * (t.lvl - 1)) * [1, 1.5, 2.2, 3.2][pt.evo.length]); }
    // ---- what a tower can do right now
    dirty() { this.sc = new WeakMap(); this.aur = null; this.ris = null; this.spans.clear(); this.tmap = new Map(this.towers.map(t => [t.id, t])); }
    slot(pt) { let c = this.sc.get(pt); if (!c)
        this.sc.set(pt, c = [null, null]); return c; }
    /** Stats from level and evolutions only. */
    base(t, i) {
        const pt = t.parts[i], c = this.slot(pt);
        if (c[0])
            return c[0];
        const s = { ...rawStats(pt.k, pt.evo) }, up = 1 + .01 * (t.lvl - 1);
        s.dmg *= (1 + TUNE.levelDmg * (t.lvl - 1)) * TUNE.evoDmg[pt.evo.length] * (t.ult ? TUNE.ultPower : 1);
        s.range *= (1 + .006 * (t.lvl - 1)) * (t.ult ? 1.3 : 1) * (1 + .02 * this.perk(t.p, 'range'));
        s.adm *= up;
        s.asp *= up;
        if (t.lvl >= 20)
            s.det = 1;
        if (s.feed)
            s.dmg *= 1 + Math.min(2, s.feed * t.kills);
        return c[0] = s;
    }
    auras() { if (!this.aur) {
        this.aur = [];
        for (const t of this.towers)
            t.parts.forEach((_, i) => { const s = this.base(t, i); if (s.adm || s.asp || s.arg || s.adet || s.aluck || s.acost)
                this.aur.push({ x: t.x, z: t.z, id: t.id, s }); });
        for (const z of this.zones)
            if (z.kind === 'totem')
                this.aur.push({ x: z.x, z: z.z, id: -1, s: { ...NOST, range: z.r, asp: .35 } });
    } return this.aur; }
    /** How much of a support trait a tower gets from its neighbors. */
    near(t, k) { let n = 0; for (const a of this.auras())
        if (a.id !== t.id && Math.hypot(a.x - t.x, a.z - t.z) <= a.s.range + .3)
            n += a.s[k]; return n; }
    /** Stats after buffs, neighbors and the map. */
    stats(t, i) {
        const c = this.slot(t.parts[i]);
        if (c[1])
            return c[1];
        const s = { ...this.base(t, i) }, h = HOUSE[this.map.mech === 'house' ? this.rule : 0];
        s.dmg *= Math.max(.3, 1 + this.buff('dmg')) * (1 + Math.min(1, this.near(t, 'adm')));
        s.rate *= Math.max(.3, 1 + this.buff('rate')) * (1 + Math.min(1, this.near(t, 'asp'))) * h[3];
        s.range *= Math.max(.5, 1 + this.buff('range')) * (1 + Math.min(.5, this.near(t, 'arg'))) * h[4];
        if (this.map.mech === 'dark' && !this.lamps.some(l => Math.hypot(l[0] - t.x, l[1] - t.z) < 3.2))
            s.range *= .85;
        if (this.map.mech === 'grotto' && !this.items.some(l => l.n > 0 && Math.hypot(l.x - t.x, l.z - t.z) < 5))
            s.range *= .75;
        s.crit += this.buff('crit');
        s.slow = Math.min(.75, s.slow);
        if (this.lantern || this.near(t, 'adet') > 0)
            s.det = 1;
        return c[1] = s;
    }
    canPlace(x, z) { return Math.abs(x) < TUNE.mapX - .6 && Math.abs(z) < TUNE.mapZ - .6 && this.roads.every(r => r.dist(x, z) > 1.5) && this.ends.every(([a, b]) => Math.hypot(a - x, b - z) > 2.4) && this.towers.every(t => Math.hypot(t.x - x, t.z - z) > 1.5) && (this.map.discs || []).every(([a, b, r]) => { const q = Math.hypot(x - a, z - b); return q < r - .6 || q > r + 1; }); }
    /** The stretch of road a tower can reach, on the lane with the most zombies. */
    reach(t, r) {
        const key = t.id + ':' + r.toFixed(1);
        let L = this.spans.get(key);
        if (!L) {
            L = [];
            this.roads.forEach((q, lane) => { const s = q.span(t.x, t.z, r); if (s)
                L.push({ lane, a: s[0], b: s[1] }); });
            this.spans.set(key, L);
        }
        if (L.length < 2)
            return L[0] || null;
        const n = L.map(q => this.enemies.filter(e => e.lane === q.lane && e.d > q.a - 4 && e.d < q.b).length);
        return L[n.indexOf(Math.max(...n))];
    }
    // ---- what players do
    addTower(k, x, z, p, lvl, evo, spent) { const t = { id: this.ids++, parts: [{ k, evo, cd: 0, n: 0, heat: 0, tm: {} }], x, z, lvl, aim: 0, mode: 0, p, spent, jam: 0, boost: 0, fire: 0, kills: 0, dealt: 0, ult: false, ab: 0, lock: 0 }; this.towers.push(t); this.dirty(); this.ev.push(['build', x, z, TD[k].color, p, k]); return t; }
    loseEvos(t) { let lost = ''; const ev = t.parts[0].evo; while (ev.length && t.lvl < EVO_LV[ev.length - 1]) {
        const pk = ev.pop();
        lost = TD[t.parts[0].k].tree[nodeIndex(ev, pk)].name;
    } return lost; }
    cap(t) { const n = t.parts[0].evo.length; return n < 3 && !this.hero(t) ? EVO_LV[n] : TUNE.maxLevel; }
    apply(c) {
        const pl = this.players[c.p];
        if (!pl)
            return null;
        if (c.t === 'free' && this.phase === 'won') {
            this.freeplay = true;
            this.phase = 'prep';
            return null;
        }
        if (this.phase === 'over' || this.phase === 'won')
            return null;
        const t = c.id ? this.towers.find(q => q.id === c.id) : undefined, mine = t && t.p === c.p, pay = (n) => { if (pl.cash < n)
            return false; pl.cash -= n; return true; }, poor = 'Not enough money';
        switch (c.t) {
            case 'build': {
                const D = TD[c.k];
                if (!D || this.opt.allowed && !D.hero && !this.opt.allowed.includes(c.k))
                    return null;
                if (D.hero && this.towers.some(q => q.p === c.p && this.hero(q)))
                    return 'You already have a hero';
                if (!this.canPlace(c.x, c.z))
                    return 'Towers go beside the road';
                const n = this.cost(c.k, c.p);
                if (!pay(n))
                    return poor;
                this.addTower(c.k, c.x, c.z, c.p, D.hero ? 1 + Math.floor(this.round / 3) : 1 + this.perk(c.p, 'level'), [], n).born = this.round;
                return null;
            }
            case 'level': {
                if (!mine || this.hero(t) || t.lock > 0)
                    return null;
                if (this.gate(t))
                    return 'Pick an evolution first';
                let did = 0;
                for (let i = 0; i < (c.n || 1) && t.lvl < this.cap(t); i++) {
                    const n = this.levelCost(t);
                    if (!pay(n))
                        break;
                    t.lvl++;
                    t.spent += n;
                    did++;
                }
                if (!did)
                    return t.lvl >= TUNE.maxLevel ? null : poor;
                this.dirty();
                this.ev.push(['lvl', t.x, t.z, `+${did} level${did > 1 ? 's' : ''}`, '#7dffb0']);
                return null;
            }
            case 'evo': {
                if (!mine || !this.gate(t) || t.lock > 0 || (c.n !== 0 && c.n !== 1))
                    return null;
                const n = this.evoCost(t);
                if (!pay(n))
                    return poor;
                const pt = t.parts[0];
                pt.evo.push(c.n);
                pt.tm = {};
                t.spent += n;
                this.dirty();
                this.syncUnits();
                this.ev.push(['evo', t.x, t.z, this.color(pt), towerName(pt.k, pt.evo), c.p, pt.evo.length]);
                return null;
            }
            case 'gamble': {
                if (!mine || t.ult || this.hero(t) || t.lock > 0 || t.lvl >= TUNE.maxLevel)
                    return null;
                if (this.gate(t))
                    return 'Pick an evolution first';
                const n = TUNE.gambleSteps.includes(c.n) ? c.n : 1, cost = this.gambleCost(t, n);
                if (!pay(cost))
                    return poor;
                t.born = -1;
                const ch = this.gambleOdds(t, n), r = this.rng(), win = r < ch;
                t.lock = TUNE.gambleTime + .2;
                this.pend.push({ t: TUNE.gambleTime, p: c.p, cash: 0, id: t.id, n, win });
                this.ev.push(['gspin', t.id, c.p, r, ch, n, win]);
                return null;
            }
            case 'sell': {
                if (!mine || t.lock > 0)
                    return null;
                const n = this.refund(t);
                pl.cash += n;
                this.towers = this.towers.filter(q => q !== t);
                this.dirty();
                this.syncUnits();
                this.ev.push(['txt', t.x, t.z, '+$' + n, '#ffd24a']);
                return null;
            }
            case 'mode':
                if (mine && c.m >= 0 && c.m < 4)
                    t.mode = c.m;
                return null;
            case 'ability': {
                if (!mine)
                    return null;
                const L = this.abils(t), n = c.n ?? L[0];
                if (!L.includes(n) || this.wait(t, n) > 0)
                    return null;
                if (this.phase !== 'wave')
                    return 'Wait for a round to start';
                this.ability(t, n);
                return null;
            }
            case 'power': return this.usePower(c);
            case 'click': {
                const it = this.items.find(q => q.id === c.id2);
                if (!it)
                    return null;
                if (it.kind === 'pumpkin') {
                    const n = Math.round((15 + 4 * this.round) * this.goldMult());
                    pl.cash += n;
                    this.items = this.items.filter(q => q !== it);
                    this.ev.push(['jack', it.x, it.z, n]);
                }
                else if (it.kind === 'shroom' && it.n < 4) {
                    const n = 40;
                    if (!pay(n))
                        return poor;
                    it.n = 4;
                    this.dirty();
                    this.ev.push(['lvl', it.x, it.z, 'Lit', '#7affd8']);
                }
                return null;
            }
            case 'ult': {
                const L = (c.ids || []).map(i => this.towers.find(q => q.id === i));
                if (L.length !== 3 || new Set(c.ids).size !== 3 || L.some(q => !q || q.p !== c.p || q.ult || q.lock > 0 || this.hero(q) || q.lvl < TUNE.maxLevel))
                    return 'Needs three level 35 towers';
                if (!pay(TUNE.ultCost))
                    return poor;
                const [a] = L;
                this.towers = this.towers.filter(q => !L.includes(q));
                this.towers.push({ ...a, id: this.ids++, parts: L.map(q => ({ ...q.parts[0], cd: 0, tm: {} })), ult: true, born: -1, kills: L.reduce((s, q) => s + q.kills, 0), dealt: L.reduce((s, q) => s + q.dealt, 0), spent: L.reduce((s, q) => s + q.spent, 0) + TUNE.ultCost });
                this.dirty();
                this.syncUnits();
                this.ev.push(['ult', a.x, a.z, c.p]);
                return null;
            }
            case 'slot': {
                const n = this.slotCost(c.p);
                if (!pay(n))
                    return poor;
                if (this.free[c.p] > 0)
                    this.free[c.p]--;
                else
                    this.spins[c.p]++;
                const W = RANKS.map((q, i) => i ? q[1] : this.clover[c.p] > 0 ? 0 : q[1] * (1 - .1 * this.perk(c.p, 'curse')));
                if (this.clover[c.p] > 0)
                    this.clover[c.p]--;
                let r = this.rng() * W.reduce((a, b) => a + b, 0), i = 0;
                while (i < 6 && r >= W[i]) {
                    r -= W[i];
                    i++;
                }
                const b = BUFFS[Math.floor(this.rng() * BUFFS.length)], amt = RANKS[i][2] * b[2];
                this.buffs.push({ stat: b[0], amt, rank: i });
                this.dirty();
                this.ev.push(['slot', c.p, i, b[0], amt]);
                return null;
            }
            case 'wheel': {
                const st = Math.floor(c.stake), m = c.mult;
                if (!(st >= 1) || ![1.5, 2, 3, 5, 10].includes(m))
                    return null;
                if (this.pend.some(q => q.p === c.p && !q.id))
                    return 'Still spinning';
                if (!pay(st))
                    return poor;
                const ch = this.wheelOdds(c.p, m), r = this.rng(), win = r < ch;
                if (this.loaded[c.p] > 0)
                    this.loaded[c.p]--;
                this.pend.push({ t: TUNE.wheelTime, p: c.p, cash: win ? Math.round(st * m) : 0 });
                this.ev.push(['wheel', c.p, r, m, win, st, ch]);
                return null;
            }
            case 'bet': {
                if (this.phase !== 'prep')
                    return 'Bets close when the round starts';
                const old = this.bets.find(b => b.p === c.p), st = Math.min(Math.floor(c.stake), this.betCap()), have = pl.cash + (old ? old.stake : 0);
                if (st > have)
                    return poor;
                pl.cash = have;
                this.bets = this.bets.filter(b => b.p !== c.p);
                if (st > 0) {
                    pl.cash -= st;
                    this.bets.push({ type: c.b, stake: st, p: c.p, ok: true });
                }
                return null;
            }
            case 'send': {
                const o = this.players[1 - c.p], n = Math.min(Math.floor(c.n), pl.cash);
                if (o && n > 0) {
                    pl.cash -= n;
                    o.cash += n;
                    this.ev.push(['toast', `${pl.name} sent $${n}`]);
                }
                return null;
            }
            case 'start':
                if (this.phase === 'prep')
                    this.startWave();
                return null;
            case 'auto':
                this.auto = !this.auto;
                return null;
        }
        return null;
    }
    // ---- rounds
    makeWave(r) {
        let s = (r * 7919 + 13) >>> 0;
        const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
        const out = [], tier = Math.min(10, Math.ceil(r / 10)), every = this.mode.id === 'bosses' ? 5 : TUNE.bossEvery, boss = r % every === 0;
        const kinds = Object.keys(ZOMBIES).filter(k => k !== 'gold' && ZOMBIES[k].from <= r), fresh = kinds.find(k => ZOMBIES[k].from === r && r > 1);
        const groups = fresh ? 2 : 1 + Math.min(4, Math.floor(r / 7)), budget = (9 + r * 1.15) * (boss ? .5 : 1) * (r % 5 === 4 ? 1.15 : r % 5 === 1 ? .85 : 1);
        let t = .5;
        for (let g = 0; g < groups; g++) {
            const k = fresh && g === groups - 1 ? fresh : g === 0 ? (r < 4 ? 'walker' : kinds[Math.floor(rnd() * Math.min(kinds.length, 4))]) : kinds[Math.floor(rnd() * kinds.length)];
            const n = Math.max(1, Math.round(budget / groups / ZOMBIES[k].w)), gap = Math.max(.22, .85 - r * .007) * Math.sqrt(ZOMBIES[k].w);
            for (let i = 0; i < n; i++)
                out.push({ k, tier, t: t + i * gap });
            t += n * gap * .75 + 1;
        }
        if (r >= 12 && rnd() < .3)
            out.push({ k: 'gold', tier, t: 3 });
        if (boss)
            out.push({ k: 'walker', tier, t: 3, boss: BOSSES[Math.min(9, Math.ceil(r / 10) - 1)], fast: Math.round(r / every) % 2 === 0 });
        return out.sort((a, b) => a.t - b.t);
    }
    startWave() {
        this.mark = this.mode.id === 'sandbox' ? '' : JSON.stringify(this.save());
        this.round++;
        this.queue = this.makeWave(this.round);
        this.waveT = 0;
        this.leaked = 0;
        this.phase = 'wave';
        const L = this.queue[this.queue.length - 1].t, long = Math.max(...this.roads.map(r => r.total));
        this.par = Math.round(L + long / (1.5 * TUNE.zombieSpeed) * .5);
        if (this.queue.some(q => q.boss && !q.fast))
            this.par += 20;
        this.ev.push(['wave', this.round, this.queue.find(q => q.boss)?.boss || '']);
        const mech = this.map.mech;
        if (mech === 'farm')
            for (let i = 0; i < 3 && this.items.length < 8; i++)
                for (let q = 0; q < 30; q++) {
                    const x = (this.rng() - .5) * 46, z = (this.rng() - .5) * 31;
                    if (this.canPlace(x, z)) {
                        this.items.push({ id: this.ids++, kind: 'pumpkin', x, z, n: 0 });
                        break;
                    }
                }
        if (mech === 'grotto')
            this.items.forEach(q => q.n = Math.max(0, q.n - 1));
        if (mech === 'house') {
            this.rule = Math.floor(this.rng() * HOUSE.length);
            this.ev.push(['rule', HOUSE[this.rule][0]]);
            this.dirty();
        }
        for (const t of this.towers)
            if (this.hero(t) && t.lvl < TUNE.maxLevel) {
                t.lvl++;
                const ev = t.parts[0].evo;
                if (ev.length < 3 && t.lvl >= EVO_LV[ev.length]) {
                    ev.push(0);
                    t.parts[0].tm = {};
                    this.ev.push(['evo', t.x, t.z, TD[t.parts[0].k].color, evoList(t.parts[0].k, ev).pop().name, t.p, 0]);
                    const A = ABILITIES[HERO_AB[t.parts[0].k][ev.length - 1]];
                    this.ev.push(['toast', `${TD[t.parts[0].k].name} evolved and learned ${A.name}`]);
                }
            }
        this.dirty();
    }
    pay(n, p) { this.players.forEach((q, i) => { if (p === undefined)
        q.cash += n * (this.players.length > 1 ? TUNE.coopShare : 1);
    else if (p === i)
        q.cash += n; }); }
    endWave() {
        const bonus = Math.round((TUNE.clearBase + TUNE.clearStep * Math.min(this.round, 100)) * this.goldMult());
        this.pay(bonus);
        this.towers.forEach(t => t.parts.forEach((_, i) => { const s = this.stats(t, i), pl = this.players[t.p]; let n = s.cash ? this.mintPay(t, i) * this.goldMult() : 0; if (s.int)
            n += Math.min(TUNE.interestCap, pl.cash * s.int); if (n >= 1) {
            pl.cash += n;
            this.ev.push(['jack', t.x, t.z, Math.round(n)]);
        } if (s.life && this.diff.lives > 1) {
            this.lives += s.life;
            this.ev.push(['txt', t.x, t.z, `+${s.life} ${s.life > 1 ? 'lives' : 'life'}`, '#ff8a9a']);
        } }));
        // schools give out free levels, always to whichever tower in reach has the fewest
        for (const t of this.towers)
            t.parts.forEach((_, i) => { const s = this.stats(t, i); for (let q = 0; q < s.teach; q++) {
                const o = this.towers.filter(n => n !== t && !n.ult && !this.hero(n) && n.lock <= 0 && n.lvl < this.cap(n) && Math.hypot(n.x - t.x, n.z - t.z) <= s.range + .3).sort((a, b) => a.lvl - b.lvl)[0];
                if (!o)
                    break;
                o.lvl++;
                this.ev.push(['lvl', o.x, o.z, '+1 level', '#9fe07a']);
            } });
        if (this.map.mech === 'casino' && this.round % 5 === 0) {
            this.free = this.free.map(n => n + 1);
            this.ev.push(['toast', 'You won a free slot spin']);
        }
        for (const b of this.bets) {
            const n = Math.round(b.stake * this.betMult(b.type));
            if (b.ok)
                this.players[b.p].cash += n;
            this.ev.push(['bet', b.p, b.ok, BET_NAMES[b.type], b.ok ? n : b.stake]);
        }
        this.bets = [];
        this.zones = this.zones.filter(z => z.kind === 'spikes' || --z.keep > 0);
        this.units.forEach(u => u.tgt = 0);
        if (this.map.discs)
            this.turn = 2;
        const boss = this.round % TUNE.bossEvery === 0, m = this.platMult();
        let plat = (TUNE.platRound + Math.floor(Math.min(99, this.round) / 25) + (boss ? TUNE.platBoss + this.round / 5 : 0)) * m;
        const won = this.round === TUNE.rounds && !this.freeplay;
        if (won)
            plat += TUNE.platWin * m;
        this.phase = won ? 'won' : 'prep';
        this.ev.push(['clear', this.round, bonus, Math.ceil(plat), this.leaked]);
        if (won) {
            this.ev.push(['won']);
            return;
        }
        if (this.auto) {
            this.autoT = 1.2;
        }
    }
    goldMult() { return Math.max(.3, 1 + this.buff('gold')) * (this.rush > 0 ? 2 : 1) * (this.mode.id === 'half' ? .5 : 1) * HOUSE[this.map.mech === 'house' ? this.rule : 0][2]; }
    hpAt(r) { return TUNE.hpBase * Math.pow(TUNE.hpGrowth, Math.min(r, 100) - 1) * (1 + TUNE.hpEarly * (Math.min(r, 100) - 1)) * Math.pow(TUNE.freeGrowth, Math.max(0, r - 100)) * this.diff.hp * (this.map.hp || 1); }
    spawn(k, tier, o = {}) {
        const Z = ZOMBIES[k], bossN = this.round / 10;
        let hp = this.hpAt(this.round) * Z.hp * (this.players.length > 1 ? 1.25 : 1);
        if (o.boss)
            hp = this.hpAt(this.round) * (o.fast ? TUNE.bossFast : TUNE.bossTank) * (.5 + .1 * bossN) * (this.players.length > 1 ? 1.25 : 1);
        const G = this.roads.length, open = Math.min(G, 1 + Math.floor(this.round / 8)), lane = o.lane ?? (o.boss ? this.round : this.round + this.ids % open) % G, sh = Z.shield && !o.boss ? hp * Z.shield : 0;
        const e = { id: this.ids++, k, tier, lane, d: o.d ?? 0, hp, max: hp, x: -99, z: 0, yaw: 0, slow: 0, slowT: 0, stunT: 0, stunImm: 0, dot: 0, dotT: 0, dotTw: 0, mark: '', markT: 0, rxT: 0, vul: 0, vulT: 0, strip: false, fearT: 0, fearImm: 0, under: 0, lift: 0, iceT: 0, orbT: 0, spinT: 0, skulls: o.boss ? 3 : 0, shield: sh, smax: sh, held: 0, heldImm: 0, bub: 0, boss: o.boss || '', fast: !!o.fast, cd: 3, size: o.boss ? (o.fast ? 1.9 : 2.5) + bossN * .06 : Z.size, pushed: 0, hurt: 0,
            gold: o.boss ? 120 + 60 * bossN * bossN : Z.gold * (1 + TUNE.bountyTier * (tier - 1)), lives: o.boss ? 30 + 5 * bossN : Z.lives * (1 + TUNE.leakTier * (tier - 1)), speed: o.boss ? (o.fast ? 2.5 : 1.15) : Z.speed };
        const p = this.roads[lane].at(e.d);
        e.x = p.x;
        e.z = p.z;
        e.yaw = p.a;
        this.enemies.push(e);
        return e;
    }
    /** Which gates the next round comes out of. More of them open as the game goes on. */
    gates(r) { const G = this.roads.length, open = Math.min(G, 1 + Math.floor(r / 8)); return Array.from({ length: open }, (_, i) => (r + i) % G); }
    clockRate() { return 1 + .55 * Math.sin(this.time * .55); }
    /** How fast the belt runs at this spot on the road. */
    belt(d) { return (Math.floor(d / 12) + Math.floor(this.time / 9)) % 2 ? 1.5 : .6; }
    // ---- damage
    ok(e) { return e.hp > 0 && e.d > .5 && e.under <= 0; }
    sees(e, s) { return s.det > 0 || e.boss !== '' || e.strip || !ZOMBIES[e.k].ghost; }
    giant(e) { return e.boss !== '' || ZOMBIES[e.k].size >= 1.3; }
    push(e, n) { const lim = TUNE.pushMax * (this.map.mech === 'lunar' ? 2 : 1); if (e.boss || e.pushed >= lim)
        return; n = Math.min(n * (this.map.mech === 'lunar' ? 2 : 1), lim - e.pushed); e.d = Math.max(.6, e.d - n); e.pushed += n; }
    around(x, z, r) { return this.enemies.filter(e => this.ok(e) && Math.hypot(e.x - x, e.z - z) <= r + e.size * .2); }
    hit(e, dmg, st, k, tw, part = false) {
        if (e.hp <= 0 || e.under > 0)
            return;
        const Z = ZOMBIES[e.k];
        let crit = false;
        if (e.boss && tw)
            dmg *= 1 + .04 * this.perk(tw.p, 'boss');
        if (st.big && this.giant(e))
            dmg *= 1 + st.big;
        if (st.shat && (e.slowT > 0 || e.stunT > 0))
            dmg *= 1 + st.shat;
        if (!part && st.crit > 0 && this.rng() < st.crit) {
            dmg *= 2.5;
            crit = true;
        }
        if (st.strip) {
            if (!e.strip) {
                e.strip = true;
                if (e.shield > 0)
                    this.ev.push(['txt', e.x, e.z, 'Armor off', '#cfe0ff']);
            }
            e.shield = 0;
        }
        if (Z.armor && !e.boss && !e.strip)
            dmg = Math.max(dmg * .4, dmg - this.hpAt(this.round) * Z.armor);
        e.hurt = .12;
        const im = this.map.mech === 'ice' ? 2 : 1;
        if (st.mark) {
            e.vul = Math.max(e.vulT > 0 ? e.vul : 0, st.mark);
            e.vulT = 3;
        }
        if (st.slow > 0) {
            e.slow = Math.max(e.slowT > 0 ? e.slow : 0, st.slow * (e.boss ? .4 : 1));
            e.slowT = 1.6 * im;
        }
        if (!part) {
            const held = e.stunImm <= 0;
            if (st.ice > 0 && held && this.rng() < st.ice) {
                e.stunT = (e.boss ? .3 : 1.6) * im;
                e.iceT = e.stunT;
                e.stunImm = e.stunT + 1.8;
            }
            else if (st.stun > 0 && held && this.rng() < Math.min(.6, st.stun)) {
                e.stunT = (e.boss ? .25 : .8) * im;
                e.stunImm = e.stunT + 1.6;
            }
            if (st.push > 0)
                this.push(e, st.push);
            if (st.bub > 0 && held && !e.boss && (st.bub > 2 || !this.giant(e)) && e.bub <= 0) {
                e.bub = e.lift = st.bub;
                e.stunT = Math.max(e.stunT, st.bub);
                e.stunImm = Math.max(e.stunImm, st.bub + 1.5);
                e.bubD = dmg;
                e.bubS = st;
                e.bubK = k;
                e.bubTw = tw ? tw.id : 0;
            }
            if (st.rewind > 0 && !e.boss && e.pushed < TUNE.pushMax && this.rng() < st.rewind) {
                this.ev.push(['blink', e.x, e.z, k]);
                this.push(e, 5);
            }
            if (st.fear > 0 && !e.boss && e.fearImm <= 0 && this.rng() < st.fear) {
                e.fearT = 1.5;
                e.fearImm = 5;
            }
            if (st.dot > 0) {
                e.dot = Math.max(e.dotT > 0 ? e.dot : 0, dmg * st.dot * .5);
                e.dotT = 3;
                if (tw)
                    e.dotTw = tw.id;
            }
            if (e.markT > 0 && e.mark !== k && e.rxT <= 0) {
                const c = COMBOS[e.mark + k];
                if (c) {
                    e.rxT = 1.5;
                    e.markT = 0;
                    this.ev.push(['combo', e.x, e.z, c[0]]);
                    if (c[1] === 'boom') {
                        for (const o of this.around(e.x, e.z, 1.6))
                            if (o !== e)
                                this.hurt(o, dmg * TUNE.reaction, tw, st);
                        dmg *= 1 + TUNE.reaction;
                    }
                    else if (c[1] === 'crit')
                        dmg *= 1 + TUNE.reaction * 1.5;
                    else {
                        dmg *= 1.5;
                        if (e.stunImm <= 0) {
                            e.stunT = e.boss ? .3 : 1.1;
                            e.stunImm = 2.5;
                        }
                    }
                }
            }
            e.mark = k;
            e.markT = 2.5;
        }
        if (crit)
            this.ev.push(['txt', e.x, e.z, 'CRIT', '#ffef6a']);
        this.hurt(e, dmg, tw, st);
        if (st.exec && !e.boss && e.hp > 0 && e.hp < e.max * st.exec) {
            this.ev.push(['exec', e.x, e.z, k]);
            this.hurt(e, e.hp + e.shield + 1, tw, st);
        }
    }
    hurt(e, dmg, tw, st) {
        if (e.hp <= 0)
            return;
        if (e.vulT > 0)
            dmg *= 1 + e.vul;
        if (tw)
            tw.dealt += Math.min(dmg, e.hp + e.shield);
        if (e.shield > 0) {
            const n = Math.min(e.shield, dmg);
            e.shield -= n;
            dmg -= n;
        }
        e.hp -= dmg;
        if (e.hp <= 0)
            this.die(e, tw, st);
        else if (e.boss)
            while (e.skulls > 0 && e.hp < e.max * e.skulls * .25) {
                e.skulls--;
                this.skull(e);
            }
    }
    die(e, tw, st) {
        this.kills++;
        if (tw)
            tw.kills++;
        let g = e.gold * this.goldMult() * (1 + (st ? st.gold : 0));
        if (st && st.jack && g > 0 && this.rng() < st.jack) {
            g *= 5;
            this.ev.push(['jack', e.x, e.z, Math.round(g)]);
        }
        this.pay(g);
        this.ev.push(['die', e.x, e.z, e.k, e.tier, Math.round(g), e.boss]);
        if (e.k === 'splitter')
            for (let i = 0; i < 3; i++)
                this.spawn('crawler', e.tier, { d: Math.max(0, e.d - i * .5), lane: e.lane });
        else if (e.k === 'bloater') {
            this.ev.push(['boom', e.x, e.z, '#b6ff5a', 2.2]);
            for (const t of this.towers)
                if (Math.hypot(t.x - e.x, t.z - e.z) < 2.6)
                    t.jam = 1.6;
        }
        else if (this.map.mech === 'grave' && e.k !== 'crawler' && !e.boss && this.rng() < .16) {
            const c = this.spawn('crawler', e.tier, { d: e.d, lane: e.lane });
            c.gold = 0;
        }
        if (st && st.boom) {
            this.ev.push(['boom', e.x, e.z, '#ff8a3a', 1.6]);
            for (const o of this.around(e.x, e.z, 1.7))
                if (o !== e)
                    this.hurt(o, Math.max(st.dmg, st.dmg * st.rate) * st.boom, tw);
        }
        if (st && st.spread && e.dotT > 0) {
            let n = st.spread;
            for (const o of this.around(e.x, e.z, 3.2))
                if (o !== e && n-- > 0) {
                    o.dot = Math.max(o.dotT > 0 ? o.dot : 0, e.dot);
                    o.dotT = 3;
                    o.dotTw = e.dotTw;
                    this.ev.push(['zap', e.x, .7, e.z, o.x, .7, o.z, '#9dff3c']);
                }
        }
        if (!this.ris) {
            this.ris = [];
            for (const t of this.towers)
                t.parts.forEach((pt, i) => { const s = this.stats(t, i); if (s.rise)
                    this.ris.push({ t, s, k: pt.k }); });
        }
        for (const q of this.ris)
            if (Math.hypot(q.t.x - e.x, q.t.z - e.z) <= q.s.range * 1.2 && this.rng() < q.s.rise && this.movers.filter(m => m.kind === 'bones').length < 16) {
                this.move('bones', e.lane, e.d, -1.3, 22, .8, q.s.dmg * (1 + q.s.bone) * 1.2, q.s, q.k, q.t, 4 + q.s.bone * 4);
                break;
            }
    }
    skull(e) { const n = (e.id + e.skulls) % 4; this.ev.push(['skull', e.x, e.z, `${e.boss} ${SKULLS[n]}`]); if (n === 0)
        for (let i = 0; i < 6; i++)
            this.spawn(this.round > 30 ? 'runner' : 'crawler', e.tier, { d: Math.max(.6, e.d - 1 - i * .5), lane: e.lane });
    else if (n === 1) {
        e.shield = e.smax = e.max * .1;
    }
    else if (n === 2) {
        for (const t of this.towers)
            if (Math.hypot(t.x - e.x, t.z - e.z) < 5)
                t.jam = 2.2;
        this.ev.push(['ring', e.x, e.z, 5, '#ff4d6a']);
    }
    else
        this.rage = 4; }
    targets(t, s, n, r, ground = false) {
        const L = this.enemies.filter(e => this.ok(e) && Math.hypot(e.x - t.x, e.z - t.z) <= r + e.size * .2 && this.sees(e, s) && !(ground && !e.boss && ZOMBIES[e.k].fly));
        if (L.length < 2)
            return L;
        const left = (e) => this.roads[e.lane].total - e.d;
        return L.sort([(a, b) => left(a) - left(b), (a, b) => left(b) - left(a), (a, b) => b.hp - a.hp, (a, b) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z)][t.mode]).slice(0, n);
    }
    // ---- things towers make
    shoot(o) {
        if (this.shots.length > 260)
            return;
        const far = Math.hypot(o.tx - o.sx, o.tz - o.sz), kind = o.kind || 0;
        this.shots.push({ x: o.sx, y: o.sy ?? 1.7, z: o.sz, tgt: 0, t: 0, T: kind === 1 ? .55 + far * .05 : kind === 2 ? .55 : far / TUNE.shotSpeed + .04, sy: 1.7, kind, hop: 0, seen: [], big: false, sub: false, a: 0, R: 0, hits: {}, c: '', el: o.k, ...o });
    }
    move(kind, lane, d, v, t, r, dmg, st, k, tw, n = 0) { const p = this.roads[lane].at(d); this.movers.push({ id: this.ids++, kind, lane, d, v, t, r, dmg, st, k, tw: tw ? tw.id : 0, n, cd: 0, hits: [], x: p.x, z: p.z, yaw: p.a }); }
    zone(kind, x, z, r, t, dmg, st, k, tw, o = {}) { if (this.zones.length > 120)
        this.zones.splice(this.zones.findIndex(q => q.kind === 'pool'), 1); const q = { id: this.ids++, kind, x, z, r, t, T: t, dmg, st, k, tw, cd: 0, n: 1, lane: 0, d: 0, hits: [], keep: 0, ...o }; this.zones.push(q); return q; }
    pool(x, z, st, k, tw) { const pt = tw && tw.parts.find(q => q.k === k); if (pt) {
        if ((pt.tm.pool || 0) > this.time)
            return;
        pt.tm.pool = this.time + .6;
    } this.zone('pool', x, z, 1 + Math.min(1, st.splash * .35), st.pool, Math.max(st.dmg, st.dmg * st.rate) * .45, st, k, tw ? tw.id : 0); }
    meteor(x, z, st, k, tw, dmg, wait = 0, c = '') { this.shoot({ kind: 2, st: { ...st, splash: 1.2 + st.splash * .4, frag: 0, hop: 0 }, k, tw, dmg, sx: x + 2.5, sz: z - 4, sy: 10, tx: x, tz: z, t: -wait, sub: true, big: true, c }); }
    /** Keep the sentries, drones, planes and clouds each tower should have. */
    syncUnits() {
        const want = new Map();
        for (const t of this.towers)
            t.parts.forEach((pt, i) => {
                const s = this.base(t, i);
                for (const [kind, n] of [['sent', s.sent], ['dron', s.dron], ['air', s.air], ['cloud', s.cloud], ['knight', s.kn]])
                    for (let q = 0; q < n; q++)
                        want.set(`${t.id}:${i}:${kind}:${q}`, () => {
                            let x = t.x, z = t.z;
                            if (kind === 'sent')
                                for (let j = 0; j < 24; j++) {
                                    const a = q * 6.283 / n + .6 + j * .55, r = 1.45 + (j > 11 ? .5 : 0);
                                    x = t.x + Math.cos(a) * r;
                                    z = t.z + Math.sin(a) * r;
                                    if (this.roads.every(R => R.dist(x, z) > 1.25) && this.towers.every(o => o === t || Math.hypot(o.x - x, o.z - z) > 1) && this.units.every(u => u.kind !== 'sent' || Math.hypot(u.x - x, u.z - z) > .6))
                                        break;
                                }
                            return { id: this.ids++, key: `${t.id}:${i}:${kind}:${q}`, kind, k: pt.k, tw: t.id, i, q, x, y: kind === 'sent' || kind === 'knight' ? 0 : 2, z, yaw: 0, cd: q * .2, tgt: 0, a: kind === 'knight' ? 7 : q * 6.283 / Math.max(1, n), fire: 0, evo: pt.evo.length };
                        });
            });
        this.units = this.units.filter(u => u.kind === 'turret' ? this.zones.some(z => z.id === u.tw) : want.has(u.key));
        const have = new Set(this.units.map(u => u.key));
        want.forEach((f, k) => { if (!have.has(k))
            this.units.push(f()); });
    }
    runUnits(dt) {
        const two = this.over > 0 ? 2 : 1;
        for (const u of this.units) {
            u.fire -= dt;
            u.cd -= dt * two;
            const turret = u.kind === 'turret', t = turret ? undefined : this.tw(u.tw);
            if (!turret && !t)
                continue;
            const s = t ? this.stats(t, u.i) : { ...NOST, dmg: this.hpAt(this.round) * .5, rate: 1, range: 4 }, pw = s.dmg * Math.max(.35, s.rate), fighter = s.atk === 'none', jam = t && t.jam > 0;
            const bolt = (e, dmg, y) => { u.fire = .12; this.shoot({ st: s.pool || s.frag ? { ...s, pool: 0, frag: 0 } : s, k: u.k, tw: t ? t.id : 0, dmg, sx: u.x, sz: u.z, sy: y, tx: e.x, tz: e.z, tgt: e.id, hop: fighter ? s.hop : 0, sub: !fighter, el: u.k }); this.ev.push(['shot', u.k]); };
            if (u.kind === 'sent' || turret) {
                const L = this.targets({ x: u.x, z: u.z, mode: t ? t.mode : 0 }, s, 1, turret ? 4 : fighter ? s.range * .95 : 3.6);
                if (L[0]) {
                    u.yaw = Math.atan2(L[0].x - u.x, L[0].z - u.z);
                    if (u.cd <= 0 && !jam) {
                        const r = fighter ? s.rate : 1;
                        u.cd = 1 / r;
                        bolt(L[0], fighter || turret ? s.dmg : pw * .5, .8);
                    }
                }
            }
            else if (u.kind === 'dron') {
                const ground = u.k === 'forge', hov = ground ? 0 : 1.7, leash = Math.max(6, s.atk === 'snipe' ? 30 : s.range * 2);
                let e = this.enemies.find(q => q.id === u.tgt && this.ok(q) && Math.hypot(q.x - t.x, q.z - t.z) < leash + 1);
                if (!e) {
                    const L = this.targets({ x: t.x, z: t.z, mode: t.mode }, s, 8, leash);
                    e = L[u.q % Math.max(1, L.length)];
                    u.tgt = e ? e.id : 0;
                }
                u.a += dt * 1.3;
                const gx = e ? e.x + Math.cos(u.a * 1.2) * 1.2 : t.x + Math.cos(u.a) * 1.5, gz = e ? e.z + Math.sin(u.a * 1.2) * 1.2 : t.z + Math.sin(u.a) * 1.5, dx = gx - u.x, dz = gz - u.z, far = Math.hypot(dx, dz), v = Math.min(far, (ground ? 3.2 : 6) * dt);
                if (far > .02) {
                    u.x += dx / far * v;
                    u.z += dz / far * v;
                }
                u.y += (hov + Math.sin(this.time * 3 + u.q) * .15 - u.y) * Math.min(1, dt * 4);
                if (e) {
                    u.yaw = Math.atan2(e.x - u.x, e.z - u.z);
                    if (u.cd <= 0 && far < 2.4 && !jam) {
                        u.cd = fighter ? this.warm(t, u.i, s) : .9;
                        for (let q = 0; q <= (fighter ? s.multi : 0); q++) {
                            const o = q ? this.targets({ x: u.x, z: u.z, mode: 3 }, s, q + 1, 3)[q] : e;
                            if (o)
                                bolt(o, fighter ? s.dmg : pw * .5, u.y + .2);
                        }
                    }
                }
                else if (far > .1)
                    u.yaw = Math.atan2(dx, dz);
            }
            else if (u.kind === 'air') {
                const rx = Math.max(4, s.atk === 'snipe' ? 8 : s.range), rz = rx * .72;
                u.a += dt * 3.4 / rx;
                u.x = t.x + Math.cos(u.a) * rx;
                u.z = t.z + Math.sin(u.a) * rz;
                u.y = 4;
                u.yaw = Math.atan2(-Math.sin(u.a) * rx, Math.cos(u.a) * rz);
                if (u.cd <= 0 && !jam) {
                    const L = this.targets({ x: u.x, z: u.z, mode: 3 }, s, 1, 3.4);
                    if (L[0]) {
                        const sky = u.k === 'sky';
                        u.cd = sky ? this.warm(t, u.i, s) : .8;
                        const pt = t.parts[u.i];
                        pt.n++;
                        const big = s.chg > 0 && pt.n % 5 === 0, dmg = (sky ? s.dmg : pw * .7) * (big ? s.chg : 1);
                        if (s.splash > 0)
                            this.shoot({ kind: 1, T: .55, st: big ? { ...s, splash: s.splash + .6 } : s, k: u.k, tw: t.id, dmg, sx: u.x, sz: u.z, sy: 4, tx: L[0].x, tz: L[0].z, big, el: u.k });
                        else
                            bolt(L[0], dmg, 3.8);
                    }
                }
            }
            else if (u.kind === 'knight')
                this.guard(u, t, s, dt);
            else if (u.kind === 'cloud') {
                const L = this.targets({ x: t.x, z: t.z, mode: 2 }, s, 1 + u.q, s.range * 1.5), e = L[Math.min(u.q, L.length - 1)], gx = e ? e.x : t.x + Math.cos(u.a + this.time * .4) * 1.8, gz = e ? e.z : t.z + Math.sin(u.a + this.time * .4) * 1.8, dx = gx - u.x, dz = gz - u.z, far = Math.hypot(dx, dz), v = Math.min(far, 4.2 * dt);
                if (far > .02) {
                    u.x += dx / far * v;
                    u.z += dz / far * v;
                }
                u.y = 3.2;
                if (e && u.cd <= 0 && far < .8 && !jam) {
                    u.cd = 1.1;
                    u.fire = .2;
                    this.ev.push(['zap', u.x, 3, u.z, e.x, .5, e.z, '#ffe98a']);
                    for (const o of this.around(e.x, e.z, 1))
                        this.hit(o, pw * 1.2, s, 'storm', t);
                }
            }
        }
    }
    /** A knight: holds one zombie on the road and hits it. u.a is the strength it has left; below zero it is resting. */
    guard(u, t, s, dt) {
        const r = this.reach(t, s.range);
        if (!r)
            return;
        const n = Math.max(1, s.kn), gap = Math.min(1.25, (r.b - r.a) / n), home = this.roads[r.lane].at(Math.max(r.a + .3, Math.min(r.b - .3, (r.a + r.b) / 2 + (u.q - (n - 1) / 2) * gap)));
        if (u.a < 0) {
            u.a += dt;
            u.y = -3;
            u.x = t.x;
            u.z = t.z;
            if (u.a >= 0) {
                u.a = 7;
                u.y = 0;
            }
            return;
        }
        u.y = 0;
        const can = (q) => !this.giant(q) && !ZOMBIES[q.k].fly && q.heldImm <= 0;
        let e = this.enemies.find(q => q.id === u.tgt && this.ok(q) && Math.hypot(q.x - home.x, q.z - home.z) < 2.6);
        if (!e) {
            const L = this.enemies.filter(q => this.ok(q) && this.sees(q, s) && Math.hypot(q.x - home.x, q.z - home.z) < 1.9);
            e = L.find(q => can(q) && q.held <= 0) || L[0];
            u.tgt = e ? e.id : 0;
        }
        const gx = e ? e.x + Math.sin(e.yaw) * .75 : home.x, gz = e ? e.z + Math.cos(e.yaw) * .75 : home.z, dx = gx - u.x, dz = gz - u.z, far = Math.hypot(dx, dz), v = Math.min(far, 4.5 * dt);
        if (far > .02) {
            u.x += dx / far * v;
            u.z += dz / far * v;
        }
        if (!e) {
            u.yaw = far > .1 ? Math.atan2(dx, dz) : home.a + Math.PI;
            u.a = Math.min(7, u.a + dt);
            return;
        }
        u.yaw = Math.atan2(e.x - u.x, e.z - u.z);
        if (far > .9)
            return;
        if (can(e)) {
            e.held = .15;
            u.a -= dt;
        }
        if (u.cd <= 0 && !(t.jam > 0)) {
            u.cd = 1 / s.rate;
            u.fire = .2;
            this.hit(e, s.dmg, s, u.k, t);
            this.ev.push(['pop', e.x, .8, e.z, '#eef2ff']);
        }
        if (u.a <= 0) {
            e.heldImm = 1.5;
            e.held = 0;
            u.tgt = 0;
            u.a = -4.5;
        }
    }
    popBubble(e) { const st = e.bubS, r = 1 + st.splash * .4, tw = this.tw(e.bubTw || 0); e.bub = 0; e.lift = 0; this.ev.push(['burst', e.x, e.z, r]); for (const o of this.around(e.x, e.z, r))
        this.hit(o, e.bubD, st, e.bubK, tw, true); }
    /** Seconds to a helper's next shot. Towers that warm up make their helpers warm up too. */
    warm(t, i, s) { const pt = t.parts[i]; if (s.ramp)
        pt.heat = Math.min(1, pt.heat + .06); return 1 / (s.rate * (1 + s.ramp * pt.heat)); }
    // ---- towers
    run(t, i, dt) {
        var _a;
        const pt = t.parts[i], D = TD[pt.k], s = this.stats(t, i), two = this.over > 0 || t.boost > 0 ? 2 : 1, pw = s.dmg * Math.max(.35, s.rate), c = this.color(pt), y = t.ult ? 3 : 1.7 + pt.evo.length * .3, tm = pt.tm;
        const any = (k) => this.enemies.some(e => this.ok(e) && Math.hypot(e.x - t.x, e.z - t.z) < s.range * k), rd = (key, first = 1.5) => { const v = Math.max(0, (tm[key] ?? first) - dt * two); tm[key] = v; return v <= 0; };
        // extra attacks on their own timers
        if (s.met && rd('met') && any(1.5)) {
            tm.met = 4;
            const L = this.enemies.filter(e => this.ok(e) && this.sees(e, s) && Math.hypot(e.x - t.x, e.z - t.z) < s.range * 1.5);
            for (let q = 0; q < s.met && L.length; q++) {
                const e = L[Math.floor(this.rng() * L.length)], p = this.roads[e.lane].at(e.d + (e.stunT > 0 ? 0 : e.speed * .5));
                this.meteor(p.x, p.z, s, pt.k, t.id, pw * 2, q * .18, c);
            }
        }
        if (s.nova && rd('nova', 2) && any(1)) {
            tm.nova = 6;
            this.ev.push(['nova', t.x, t.z, s.range, c]);
            t.fire = .3;
            const st = { ...s, stun: Math.max(.6, s.stun), frag: 0 };
            for (const e of this.around(t.x, t.z, s.range))
                this.hit(e, pw * 2.8 * s.nova, st, pt.k, t);
        }
        if (s.grab && rd('grab') && any(1)) {
            tm.grab = 3.2;
            for (const e of this.targets(t, s, s.grab, s.range)) {
                if (!e.boss) {
                    e.stunT = Math.max(e.stunT, 1.5);
                    e.stunImm = Math.max(e.stunImm, 2.4);
                    e.lift = 1.4;
                }
                this.ev.push(['grab', e.x, e.z, pt.k, c]);
                this.hit(e, pw * 2.2, s, pt.k, t, true);
            }
        }
        for (const [key, n, sec, first] of [['tor', s.tor, 5, 1.5], ['surge', s.surge, 5, 2], ['roll', s.roll, 4, 1]])
            if (n && rd(key, first) && any(1.3)) {
                const r = this.reach(t, s.range * 1.15);
                if (!r)
                    continue;
                tm[key] = sec;
                for (let q = 0; q < n; q++) {
                    const d = Math.max(r.a + 1, r.b - q * 2.4);
                    if (key === 'tor')
                        this.move('tor', r.lane, d, -2.6, 5.5, 1.4, pw * .28, s, pt.k, t);
                    else if (key === 'surge')
                        this.move('wave', r.lane, d + 2, -6, 2.2, 1.5, pw * 2.2, s, pt.k, t);
                    else
                        this.move('rock', r.lane, d, -4.5, 3.6, 1, pw * 2.6, s, pt.k, t);
                }
                this.ev.push([key === 'surge' ? 'splash' : 'whoosh', t.x, t.z]);
            }
        if (s.wall && rd('wall') && any(1.1) && !this.zones.some(z => z.kind === 'wall' && z.tw === t.id)) {
            const r = this.reach(t, s.range);
            if (r) {
                tm.wall = 11;
                let lead = 0;
                for (const e of this.enemies)
                    if (e.lane === r.lane && e.d > r.a - 3 && e.d < r.b)
                        lead = Math.max(lead, e.d);
                const d = Math.min(r.b, Math.max((r.a + r.b) / 2, lead + 1.4)), p = this.roads[r.lane].at(d);
                this.zone('wall', p.x, p.z, 1.2, 2 + s.wall * 1.2, 0, s, pt.k, t.id, { lane: r.lane, d, n: 3 + s.wall * 2.5, cd: p.a });
                this.ev.push(['boom', p.x, p.z, c, 1.2]);
            }
        }
        if (s.orb) {
            const n = s.orb, r = 1.75 + n * .06;
            for (const e of this.enemies)
                if (this.ok(e) && e.orbT <= 0 && this.sees(e, s))
                    for (let q = 0; q < n; q++) {
                        const a = this.time * 2.2 + q * 6.283 / n;
                        if (Math.hypot(e.x - t.x - Math.cos(a) * r, e.z - t.z - Math.sin(a) * r) < .75 + e.size * .15) {
                            e.orbT = .4;
                            this.hit(e, pw * .8, s, pt.k, t);
                            this.ev.push(['pop', e.x, .8, e.z, c]);
                            break;
                        }
                    }
        }
        if (s.spin) {
            const n = s.spin, len = s.atk === 'snipe' ? 6 : s.range * 1.1;
            for (const e of this.enemies)
                if (this.ok(e) && e.spinT <= 0 && this.sees(e, s)) {
                    const dx = e.x - t.x, dz = e.z - t.z;
                    if (Math.hypot(dx, dz) < len + .3)
                        for (let q = 0; q < n; q++) {
                            const a = this.time * .9 + q * 6.283 / n, u = dx * Math.cos(a) + dz * Math.sin(a), v = Math.abs(dx * Math.sin(a) - dz * Math.cos(a));
                            if (u > 0 && v < .5 + e.size * .1) {
                                e.spinT = .35;
                                this.hit(e, pw * .45, s, pt.k, t);
                                this.ev.push(['pop', e.x, .8, e.z, c]);
                                break;
                            }
                        }
                }
        }
        // the main attack
        if (s.atk === 'none') {
            if (s.ramp)
                pt.heat = Math.max(0, pt.heat - dt * .04);
            return;
        }
        pt.cd -= dt * two * (1 + s.ramp * pt.heat);
        if (pt.cd > 0) {
            if (s.ramp)
                pt.heat = Math.max(0, pt.heat - dt * .02);
            return;
        }
        if (s.atk === 'mine') {
            const r = this.reach(t, s.range);
            if (!r || this.zones.filter(z => z.kind === 'spikes' && z.tw === t.id).length >= 6 + s.multi * 5) {
                pt.cd = .4;
                return;
            }
            pt.cd = 1 / s.rate;
            pt.n++;
            t.fire = .15;
            const big = s.chg > 0 && pt.n % 5 === 0;
            for (let q = 0; q <= s.multi; q++) {
                const d = r.a + this.rng() * (r.b - r.a), p = this.roads[r.lane].at(d), o = (this.rng() - .5) * 1.1;
                this.zone('spikes', p.x + Math.cos(p.a) * o, p.z - Math.sin(p.a) * o, .75, 999, s.dmg * (big ? s.chg : 1), s, pt.k, t.id, { n: 4, T: 999, cd: big ? 1 : 0 });
            }
            return;
        }
        const ts = this.targets(t, s, s.atk === 'pulse' || s.atk === 'pull' ? 999 : 1 + s.multi, s.atk === 'snipe' ? 99 : s.range, s.atk === 'lob');
        if (!ts.length) {
            pt.cd = .08;
            pt.heat = Math.max(0, pt.heat - .08);
            return;
        }
        pt.heat = Math.min(1, pt.heat + Math.min(.12, .16 / s.rate));
        pt.cd = 1 / s.rate;
        pt.n++;
        const a = ts[0];
        t.aim = Math.atan2(a.x - t.x, a.z - t.z);
        t.fire = .15;
        const big = s.chg > 0 && pt.n % 5 === 0;
        let dmg = s.dmg * (big ? s.chg : 1), st = big ? { ...s, splash: s.splash + .6 } : s, boomy = big, el = pt.k;
        if (s.wild)
            el = WILD[Math.floor(this.rng() * WILD.length)];
        if (big)
            this.ev.push(['txt', t.x, t.z, 'x' + s.chg, c]);
        if (pt.k === 'dice') {
            const roll = () => Math.max(s.load >= 2 ? 5 : s.load ? 3 : 1, 1 + Math.floor(this.rng() * 6)), r = roll();
            dmg *= [0, .2, .6, .9, 1.2, 1.7, 3.6][r];
            if (s.dbl && r === roll()) {
                dmg *= 2;
                st = { ...st, splash: st.splash + 1.1 };
                boomy = true;
                this.ev.push(['txt', t.x, t.z, 'Doubles', '#ff4fd8']);
            }
            else if (r === 6)
                this.ev.push(['txt', t.x, t.z, '6', '#ff4fd8']);
        }
        const at = (e, q, d, o = {}) => this.shoot({ st, k: pt.k, tw: t.id, dmg: d, sx: t.x, sz: t.z, sy: y, tx: e.x, tz: e.z, tgt: e.id, t: -q * .08, hop: st.hop, big: boomy, el, ...o });
        switch (s.atk) {
            case 'bolt':
                for (let q = 0; q <= s.multi; q++)
                    at(ts[q % ts.length], q, dmg);
                this.ev.push(['shot', pt.k]);
                break;
            case 'lob':
                for (let q = 0; q <= s.multi; q++) {
                    const e = ts[q % ts.length], T = .55 + Math.hypot(e.x - t.x, e.z - t.z) * .05, p = this.roads[e.lane].at(e.d + (e.stunT > 0 ? 0 : e.speed * TUNE.zombieSpeed * T * (1 - (e.slowT > 0 ? e.slow : 0))));
                    at(e, q, dmg, { kind: 1, tx: p.x, tz: p.z });
                }
                this.ev.push(['shot', pt.k]);
                break;
            case 'card': {
                let best = 0;
                for (let q = 0; q <= s.load; q++)
                    best = Math.max(best, dealHand(() => this.rng()));
                const H = HANDS[best], L = this.targets(t, s, 5, s.range);
                if (best >= 4)
                    this.ev.push(['txt', t.x, t.z, H[0], '#ffd24a']);
                for (let q = 0; q < H[1] + s.multi; q++)
                    at(L[q % L.length], q, dmg * H[2], { big: best >= 6, el: s.wild ? WILD[Math.floor(this.rng() * WILD.length)] : el });
                this.ev.push(['shot', pt.k]);
                break;
            }
            case 'boomer':
                for (let q = 0; q <= s.multi; q++) {
                    const A = t.aim + (q - s.multi / 2) * .5;
                    this.shoot({ kind: 3, st, k: pt.k, tw: t.id, dmg, sx: t.x, sz: t.z, sy: 1, tx: t.x, tz: t.z, a: A, R: s.range * 1.15, T: s.range * 2.4 / TUNE.shotSpeed + .3, big: boomy, el });
                }
                this.ev.push(['shot', pt.k]);
                break;
            case 'chain':
                for (let w = 0; w <= s.multi && w < ts.length; w++) {
                    let cur = ts[w], px = t.x, pz = t.z, py = y;
                    const done = new Set();
                    for (let n = 0; n <= s.chain && cur; n++) {
                        done.add(cur);
                        this.ev.push(['zap', px, py, pz, cur.x, .7, cur.z, c]);
                        px = cur.x;
                        pz = cur.z;
                        py = .7;
                        const e = cur;
                        this.hit(e, dmg * Math.pow(.88, n), st, el, t);
                        cur = undefined;
                        let b = 2.9;
                        for (const o of this.enemies) {
                            const q = Math.hypot(o.x - e.x, o.z - e.z);
                            if (q < b && this.ok(o) && !done.has(o) && this.sees(o, s)) {
                                b = q;
                                cur = o;
                            }
                        }
                    }
                }
                break;
            case 'pulse':
                this.ev.push(['ring', t.x, t.z, s.range, c]);
                for (const e of ts)
                    this.hit(e, dmg, st, el, t);
                if (s.pool)
                    this.pool(a.x, a.z, s, pt.k, t);
                break;
            case 'beam':
                for (const e of ts) {
                    this.ev.push(['beam', t.x, y + .4, t.z, e.x, .7, e.z, c, t.id]);
                    this.hit(e, dmg, st, el, t);
                    this.bounce(e, s.hop, dmg, st, el, t, c, 'beam');
                    if (s.pool)
                        this.pool(e.x, e.z, s, pt.k, t);
                }
                break;
            case 'snipe':
                for (const e of ts) {
                    this.ev.push(['rail', t.x, y, t.z, e.x, .7, e.z, c, .09]);
                    this.hit(e, dmg, st, el, t);
                    this.bounce(e, s.hop, dmg, st, el, t, c, 'zap');
                }
                break;
            case 'rail': {
                const L = s.range * 1.25;
                for (let q = 0; q <= s.multi; q++) {
                    const b = ts[q % ts.length], A = Math.atan2(b.x - t.x, b.z - t.z) + (q >= ts.length ? (q % 2 ? .3 : -.3) * q : 0), dx = Math.sin(A), dz = Math.cos(A), w = pt.k === 'tide' ? .95 : .75;
                    this.ev.push([pt.k === 'tide' ? 'wavehit' : 'rail', t.x, y, t.z, t.x + dx * L, .6, t.z + dz * L, c, boomy ? .5 : .2]);
                    let one = true;
                    for (const e of this.enemies.slice()) {
                        const u = (e.x - t.x) * dx + (e.z - t.z) * dz, v = Math.abs((e.x - t.x) * dz - (e.z - t.z) * dx);
                        if (u > 0 && u < L && v < w && this.ok(e) && this.sees(e, s)) {
                            this.hit(e, dmg, st, el, t);
                            if (one && s.frag) {
                                one = false;
                                this.burst(e.x, e.z, s.frag, dmg, st, pt.k, t);
                            }
                        }
                    }
                    if (s.pool)
                        this.pool(b.x, b.z, s, pt.k, t);
                }
                break;
            }
            case 'cone':
                for (let q = 0; q <= s.multi; q++) {
                    const b = ts[q % ts.length], A = Math.atan2(b.x - t.x, b.z - t.z) + (q >= ts.length ? .8 * (q % 2 ? 1 : -1) : 0);
                    this.ev.push(['cone', t.x, t.z, A, s.range, c]);
                    for (const e of this.around(t.x, t.z, s.range)) {
                        let g = Math.atan2(e.x - t.x, e.z - t.z) - A;
                        g = Math.atan2(Math.sin(g), Math.cos(g));
                        if (Math.abs(g) < .5 && this.sees(e, s))
                            this.hit(e, dmg, st, el, t);
                    }
                }
                break;
            case 'fan': {
                const n = 5 + s.multi;
                for (let q = 0; q < n; q++) {
                    const A = t.aim + (q - (n - 1) / 2) * .15, dx = Math.sin(A), dz = Math.cos(A), L = s.range * 1.1;
                    this.ev.push(['ray', t.x, y, t.z, t.x + dx * L, .6, t.z + dz * L, c]);
                    let left = 3;
                    for (const e of this.enemies.slice()) {
                        const u = (e.x - t.x) * dx + (e.z - t.z) * dz, v = Math.abs((e.x - t.x) * dz - (e.z - t.z) * dx);
                        if (left > 0 && u > 0 && u < L && v < .5 && this.ok(e) && this.sees(e, s)) {
                            left--;
                            this.hit(e, dmg, st, el, t);
                            if (s.frag && q % 2 === 0 && left === 2)
                                this.burst(e.x, e.z, s.frag, dmg, st, pt.k, t);
                        }
                    }
                }
                this.ev.push(['shot', pt.k]);
                break;
            }
            case 'sky':
                for (let q = 0; q <= s.multi; q++) {
                    const e = ts[q % ts.length], r = Math.max(1, st.splash);
                    this.ev.push(['sky', e.x, e.z, c, r]);
                    for (const o of this.around(e.x, e.z, r))
                        if (this.sees(o, s))
                            this.hit(o, dmg, st, el, t);
                    if (s.pool)
                        this.pool(e.x, e.z, s, pt.k, t);
                    if (s.frag)
                        this.burst(e.x, e.z, s.frag, dmg, st, pt.k, t);
                }
                break;
            case 'bite':
                for (let q = 0; q <= s.multi && q < ts.length; q++) {
                    const e = ts[q];
                    this.ev.push(['bite', e.x, e.z, e.size, c]);
                    this.hit(e, dmg, st, el, t);
                    if (st.splash > 0) {
                        this.ev.push(['boom', e.x, e.z, c, st.splash]);
                        for (const o of this.around(e.x, e.z, st.splash))
                            if (o !== e)
                                this.hit(o, dmg * .6, st, el, t);
                    }
                }
                break;
            case 'pull': {
                const to = {};
                this.ev.push(['suck', t.x, t.z, s.range, c]);
                for (const e of ts) {
                    const d = to[_a = e.lane] ?? (to[_a] = this.roads[e.lane].near(t.x, t.z).d);
                    if (e.d > d + .2)
                        this.push(e, Math.min(e.d - d, s.pull));
                    this.hit(e, dmg, st, el, t);
                }
                break;
            }
            case 'charm':
                for (let q = 0; q <= s.multi && q < ts.length; q++) {
                    const e = ts[q], { lane, d } = e;
                    this.ev.push(['ray', t.x, y, t.z, e.x, .8, e.z, '#e0a6ff']);
                    this.hit(e, dmg, st, el, t);
                    if (this.giant(e) || e.hp > 0 && e.hp + e.shield > dmg * s.charm)
                        continue;
                    if (e.hp > 0)
                        this.hurt(e, (e.hp + e.shield + 1) * 2, t, st);
                    if (this.movers.filter(m => m.kind === 'puppet').length < 14)
                        this.move('puppet', lane, d, -1.5, 16, .9, dmg * .8, st, pt.k, t, 2 + Math.round(s.charm));
                }
                this.ev.push(['shot', pt.k]);
                break;
            case 'train': {
                const r = this.reach(t, s.range);
                if (!r)
                    break;
                const n = 1 + s.cars, d0 = Math.min(r.b, this.roads[r.lane].total - 1 - n * 1.25), end = Math.max(.7, r.a - 2);
                for (let q = 0; q < n; q++)
                    this.move('train', r.lane, d0 + q * 1.25, -5, (d0 + q * 1.25 - end) / 5, 1, dmg * (q ? .6 : 1), st, el, t, q);
                this.ev.push(['toot', t.x, t.z]);
                break;
            }
            case 'reel': { // three reels: a pair hits harder, three alike win a prize
                const spin = () => Math.floor(this.rng() * 5), A = spin(), lucky = this.rng() < s.luck, b = lucky ? A : spin(), d = lucky ? A : spin(), pair = A === b || b === d || A === d;
                if (!(A === b && b === d)) {
                    for (let q = 0; q <= s.multi; q++)
                        at(ts[q % ts.length], q, dmg * (pair ? 2.2 : 1), { big: pair || boomy });
                    this.ev.push(['shot', pt.k]);
                    break;
                }
                const all = this.targets(t, s, 99, s.range);
                this.ev.push(['txt', t.x, t.z, ['Cherries', 'Bells', 'Bars', 'Stars', 'Sevens'][A], '#ffd24a']);
                if (A === 0) {
                    this.ev.push(['boom', a.x, a.z, '#ff4a5a', 2]);
                    for (const e of this.around(a.x, a.z, 2))
                        this.hit(e, dmg * 3, st, el, t);
                }
                else if (A === 1) {
                    this.ev.push(['ring', t.x, t.z, s.range, '#ffe07a']);
                    for (const e of all) {
                        if (e.stunImm <= 0) {
                            e.stunT = e.boss ? .4 : 1.5;
                            e.stunImm = e.stunT + 1.6;
                        }
                        this.hit(e, dmg, st, el, t);
                    }
                }
                else if (A === 2) {
                    const g = Math.round((12 + 2.5 * this.round) * this.goldMult());
                    this.players[t.p].cash += g;
                    this.ev.push(['jack', t.x, t.z, g]);
                    this.hit(a, dmg * 3, st, el, t);
                }
                else if (A === 3) {
                    this.ev.push(['zap', t.x, y, t.z, a.x, .7, a.z, '#ffe14a']);
                    this.hit(a, dmg * 3, st, el, t);
                    this.bounce(a, 6, dmg * 2.5, st, el, t, '#ffe14a', 'zap');
                }
                else {
                    this.ev.push(['nova', t.x, t.z, s.range, '#ff4a6a']);
                    for (const e of all)
                        this.hit(e, dmg * 4, st, el, t);
                }
                break;
            }
            case 'hole':
                for (let q = 0; q <= s.multi; q++) {
                    const e = ts[q % ts.length];
                    this.holes.push({ x: e.x + (q ? this.rng() - .5 : 0), z: e.z + (q ? this.rng() - .5 : 0), t: 1.6, st, tw: t.id, r: Math.max(1.3, s.splash), dmg, k: pt.k });
                }
                this.ev.push(['shot', 'void']);
                break;
        }
    }
    /** Jump from one zombie to the next, n times. */
    bounce(e, n, dmg, st, k, t, c, how) { const done = new Set([e]); let cur = e; for (let i = 0; i < n; i++) {
        const o = this.around(cur.x, cur.z, 3.4).filter(q => !done.has(q) && this.sees(q, st)).sort((a, b) => Math.hypot(a.x - cur.x, a.z - cur.z) - Math.hypot(b.x - cur.x, b.z - cur.z))[0];
        if (!o)
            return;
        done.add(o);
        this.ev.push(how === 'beam' ? ['beam', cur.x, .7, cur.z, o.x, .7, o.z, c, 0] : ['zap', cur.x, .7, cur.z, o.x, .7, o.z, c]);
        dmg *= .85;
        this.hit(o, dmg, st, k, t);
        cur = o;
    } }
    /** Throw n small pieces out of a hit. */
    burst(x, z, n, dmg, st, k, t) { const L = this.around(x, z, 3.2), sub = st.sub || (st.sub = { ...st, frag: 0, hop: 0, pool: 0, splash: st.splash ? .5 : 0, sub: undefined }); for (let q = 0; q < n; q++) {
        const e = L[q % Math.max(1, L.length)], a = q * 6.283 / n + x;
        this.shoot({ st: sub, k, tw: t ? t.id : 0, dmg: dmg * .35, sx: x, sz: z, sy: .8, tx: e && q < L.length ? e.x : x + Math.cos(a) * 1.5, tz: e && q < L.length ? e.z : z + Math.sin(a) * 1.5, tgt: e && q < L.length ? e.id : 0, sub: true, kind: 1, T: .35 });
    } }
    land(s) {
        const tw = this.tw(s.tw), st = s.st, e = this.enemies.find(q => q.id === s.tgt);
        let on = e && this.ok(e) && Math.hypot(e.x - s.tx, e.z - s.tz) < 1.2 ? e : undefined;
        if (st.splash > 0) {
            this.ev.push(['boom', s.tx, s.tz, s.c || TD[s.k]?.color || '#ffffff', st.splash]);
            for (const o of this.around(s.tx, s.tz, st.splash))
                if (!(s.kind === 1 && !o.boss && ZOMBIES[o.k].fly && !s.sub && TD[s.k]?.atk === 'lob'))
                    this.hit(o, s.dmg, st, s.el, tw);
        }
        else if (on) {
            this.hit(on, s.dmg, st, s.el, tw);
            this.ev.push(['pop', on.x, .8, on.z, TD[s.k]?.color || '#ffffff']);
        }
        if (st.frag && !s.sub)
            this.burst(s.tx, s.tz, st.frag, s.dmg, st, s.k, tw);
        if (st.pool && !s.sub && tw)
            this.pool(s.tx, s.tz, st, s.k, tw);
        if (s.hop > 0 && e) {
            const seen = [...s.seen, e.id], o = this.around(s.tx, s.tz, 3.4).filter(q => !seen.includes(q.id) && this.sees(q, st)).sort((a, b) => Math.hypot(a.x - s.tx, a.z - s.tz) - Math.hypot(b.x - s.tx, b.z - s.tz))[0];
            if (o)
                this.shoot({ st, k: s.k, tw: s.tw, dmg: s.dmg * .85, sx: s.tx, sz: s.tz, sy: .8, tx: o.x, tz: o.z, tgt: o.id, hop: s.hop - 1, seen, sub: true, el: s.el });
        }
    }
    // ---- abilities and power-ups
    ability(t, n) {
        const i = Math.max(0, t.parts.findIndex((_, q) => this.stats(t, q).ab === n)), pt = t.parts[i], s = this.stats(t, i), A = ABILITIES[n], pw = s.dmg * Math.max(.35, s.rate), c = this.color(pt);
        t.cds = { ...t.cds, [n]: A.cd };
        const all = this.enemies.filter(e => this.ok(e));
        this.ev.push(['ability', t.x, t.z, n, c]);
        if (A.do) {
            this.heroic(A.do, t, all, pw, s, c);
            return;
        }
        if (n === 1)
            for (const e of all) {
                this.hit(e, pw * 5, { ...s, dot: Math.max(1.2, s.dot) }, pt.k, t);
            }
        else if (n === 2)
            this.freezeAll(4);
        else if (n === 3)
            for (const e of all)
                this.push(e, 9);
        else if (n === 4)
            this.over = Math.max(this.over, 8);
        else if (n === 5) {
            const g = Math.round((200 + 45 * this.round) * this.goldMult());
            this.players[t.p].cash += g;
            this.ev.push(['jack', t.x, t.z, g]);
        }
        else if (n === 6) {
            const e = all.sort((a, b) => b.hp - a.hp)[0];
            if (e)
                this.holes.push({ x: e.x, z: e.z, t: 3.5, st: s, tw: t.id, r: 4, dmg: s.dmg * 5, k: pt.k });
        }
        else if (n === 7)
            for (const e of all) {
                if (!e.boss) {
                    e.fearT = 3;
                    e.fearImm = 6;
                }
            }
        else if (n === 8) {
            if (this.diff.lives > 1)
                this.lives += 10;
            for (const e of all)
                this.hit(e, pw * 5, s, pt.k, t);
        }
        else if (n === 9) {
            for (const e of all) {
                e.stunT = e.boss ? .8 : 2.5;
                e.stunImm = e.stunT + 1;
                this.hit(e, pw * 3.5, s, pt.k, t, true);
            }
        }
        else if (n === 10)
            this.barr = { t: 3, cd: 0, pw: pw * 1.8, tw: t.id, k: pt.k };
    }
    heroic(q, t, all, pw, s, c) {
        const k = t.parts[0].k;
        if (q.over)
            this.over = Math.max(this.over, q.over);
        if (q.rush)
            this.rush = Math.max(this.rush, q.rush);
        if (q.lives && this.diff.lives > 1) {
            this.lives += q.lives;
            this.ev.push(['txt', t.x, t.z, `+${q.lives} lives`, '#7dffb0']);
        }
        if (q.cash) {
            const g = Math.round((200 + 45 * this.round) * q.cash * this.goldMult());
            this.players[t.p].cash += g;
            this.ev.push(['jack', t.x, t.z, g]);
        }
        if (q.barr)
            this.barr = { t: 3, cd: 0, pw: pw * 2.4, tw: t.id, k };
        if (q.big) {
            const e = all.slice().sort((a, b) => b.hp - a.hp)[0];
            if (e) {
                this.ev.push(['sky', e.x, e.z, c, 1.6]);
                this.hurt(e, (e.boss ? .08 : q.big) * e.max, t);
            }
        }
        for (const e of all) {
            if (q.strip) {
                e.strip = true;
                e.shield = 0;
            }
            if (q.vul) {
                e.vul = Math.max(e.vulT > 0 ? e.vul : 0, .5);
                e.vulT = q.vul;
            }
            if (q.slow) {
                e.slow = Math.max(e.slowT > 0 ? e.slow : 0, e.boss ? .25 : .6);
                e.slowT = q.slow;
            }
            if (q.fear && !e.boss) {
                e.fearT = q.fear;
                e.fearImm = q.fear + 3;
            }
            if (q.stun) {
                e.stunT = e.boss ? q.stun * .3 : q.stun;
                e.stunImm = e.stunT + 1;
            }
            if (q.push)
                this.push(e, q.push);
            if (q.back && !e.boss)
                e.d = Math.max(.6, e.d - q.back);
            if (q.exec) {
                if (e.boss)
                    this.hurt(e, e.max * .05, t);
                else if (e.hp < e.max * q.exec)
                    this.hurt(e, e.hp + e.shield + 1, t);
            }
            if (q.dmg)
                this.hit(e, pw * q.dmg, s, k, t, true);
        }
    }
    freezeAll(sec) { for (const e of this.enemies) {
        e.stunT = Math.max(e.stunT, e.boss ? sec * .38 : sec);
        e.iceT = e.stunT;
        e.stunImm = e.stunT + 1;
    } }
    usePower(c) {
        const P = PW[c.k], p = c.p, x = +c.x, z = +c.z;
        if (!P)
            return null;
        if ((this.used[p][c.k] || 0) >= TUNE.powerLimit)
            return `Only ${TUNE.powerLimit} of each per game`;
        if (P.wave && this.phase !== 'wave')
            return 'Wait for a round to start';
        const all = this.enemies.filter(e => e.hp > 0);
        let lane = 0, d = 0, rx = x, rz = z, ra = 0;
        if (P.aim === 'road') {
            let b = 9;
            this.roads.forEach((R, i) => { const q = R.near(x, z); if (q.q < b) {
                b = q.q;
                lane = i;
                d = q.d;
            } });
            if (b > 1.7)
                return 'Click on the road';
            const q = this.roads[lane].at(d);
            rx = q.x;
            rz = q.z;
            ra = q.a;
        }
        if (P.aim === 'field' && !this.canPlace(x, z))
            return 'Click beside the road';
        const tw = P.aim === 'tower' ? this.towers.filter(t => t.p === p && Math.hypot(t.x - x, t.z - z) < 1.3).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] : undefined;
        if (P.aim === 'tower' && !tw)
            return 'Click one of your towers';
        const fire = { ...NOST, dot: 0 };
        switch (P.id) {
            case 'strike':
                for (const e of all)
                    this.hurt(e, (e.boss ? .08 : .6) * e.max, undefined);
                break;
            case 'freeze':
                this.freezeAll(8);
                break;
            case 'over':
                this.over = 15;
                break;
            case 'shock':
                for (const e of all)
                    this.push(e, 14);
                break;
            case 'rush':
                this.rush = 30;
                break;
            case 'medkit':
                if (this.diff.lives === 1)
                    return 'You only get one life on Impossible';
                this.lives += 25;
                break;
            case 'roller':
                this.roads.forEach((R, i) => this.move('roller', i, R.total - 2, -7, R.total / 7, 1.6, 0, NOST, 'forge', undefined));
                break;
            case 'crate': {
                const n = 250 + 60 * this.round;
                this.players[p].cash += n;
                this.ev.push(['toast', `Cash crate: +$${n}`]);
                break;
            }
            case 'ticket': {
                if (this.hero(tw) || tw.ult || tw.lock > 0)
                    return 'That tower cannot use a ticket';
                const n = Math.min(3, this.cap(tw) - tw.lvl);
                if (n < 1)
                    return 'That tower needs an evolution first';
                tw.lvl += n;
                this.dirty();
                this.ev.push(['lvl', tw.x, tw.z, `+${n} levels`, '#7dffb0']);
                break;
            }
            case 'spikes':
                for (let q = 0; q < 3; q++) {
                    const r = this.roads[lane].at(Math.max(1, d - 1 + q));
                    this.zone('spikes', r.x, r.z, .9, 999, this.hpAt(Math.max(1, this.round)) * .9, NOST, 'power', 0, { n: 10, T: 999 });
                }
                break;
            case 'glue':
                this.zone('glue', rx, rz, 1.9, 60, 0, { ...NOST, slow: .6 }, 'power', 0, { keep: 3 });
                break;
            case 'napalm':
                for (let q = -2; q <= 2; q++) {
                    const r = this.roads[lane].at(Math.max(1, d + q * 1.6));
                    this.zone('pool', r.x, r.z, 1.4, 15, this.hpAt(Math.max(1, this.round)) * .55, fire, 'fire', 0, { keep: 2 });
                }
                break;
            case 'wall':
                this.zone('wall', rx, rz, 1.2, 40, 0, NOST, 'power', 0, { lane, d, n: 30, cd: ra, keep: 3 });
                break;
            case 'mine':
                this.zone('bomb', rx, rz, 1.1, 999, 0, NOST, 'power', 0, { keep: 99 });
                break;
            case 'totem':
                this.zone('totem', x, z, 4.5, 9999, 0, NOST, 'power', 0, { keep: 5 });
                this.dirty();
                break;
            case 'sentry': {
                const q = this.zone('post', x, z, 1, 9999, 0, NOST, 'power', 0, { keep: 5 });
                this.units.push({ id: this.ids++, key: 'p' + q.id, kind: 'turret', k: 'forge', tw: q.id, i: 0, q: 0, x, y: 0, z, yaw: 0, cd: 0, tgt: 0, a: 0, fire: 0, evo: 1 });
                break;
            }
            case 'lantern':
                this.lantern = true;
                this.dirty();
                break;
            case 'clover':
                this.clover[p] += 3;
                break;
            case 'loaded':
                this.loaded[p]++;
                break;
            case 'insure':
                this.insure[p] += 3;
                break;
            case 'box10':
            case 'box20':
            case 'box30': {
                const n = +P.id.slice(3) / 10, pool = this.opt.allowed || TOWERS.map(t => t.id), k = pool[Math.floor(this.rng() * pool.length)], evo = Array.from({ length: n }, () => this.rng() < .5 ? 0 : 1), t = this.addTower(k, x, z, p, n * 10, evo, TD[k].cost);
                this.syncUnits();
                this.ev.push(['evo', x, z, this.color(t.parts[0]), towerName(k, evo), p, 0]);
                break;
            }
        }
        this.used[p][c.k] = (this.used[p][c.k] || 0) + 1;
        this.ev.push(['power', p, c.k, rx, rz]);
        return null;
    }
    // ---- one step
    settle(q) {
        if (!q.id) {
            this.players[q.p].cash += q.cash;
            return;
        }
        const t = this.towers.find(o => o.id === q.id);
        if (!t)
            return;
        t.lock = 0;
        let lost = '', n = 0;
        if (q.win) {
            n = Math.min(q.n, this.cap(t) - t.lvl);
            t.lvl += n;
        }
        else if (this.insure[q.p] > 0) {
            this.insure[q.p]--;
            lost = 'safe';
        }
        else {
            const was = t.lvl;
            t.lvl = Math.max(1, t.lvl - this.gambleDrop(t.lvl));
            n = was - t.lvl;
            const e = this.loseEvos(t);
            if (e)
                lost = e;
        }
        this.dirty();
        this.syncUnits();
        this.ev.push(['gres', t.x, t.z, q.win, lost, q.p, n, q.n, t.id]);
    }
    tick(dt, rdt = dt) {
        this.time += dt;
        if ((this.scT -= dt) <= 0) {
            this.scT = .3;
            this.dirty();
            this.syncUnits();
        }
        if (this.pend.length) {
            for (const q of this.pend) {
                q.t -= rdt;
                if (q.t <= 0)
                    this.settle(q);
            }
            this.pend = this.pend.filter(q => q.t > 0);
        }
        if (this.turn > 0) {
            const n = Math.min(dt, this.turn);
            this.turn -= n;
            for (const [x, z, r] of this.map.discs || []) {
                const a = n * Math.PI / 3, co = Math.cos(a), si = Math.sin(a);
                for (const o of [...this.towers, ...this.units.filter(u => u.kind === 'sent')]) {
                    const dx = o.x - x, dz = o.z - z;
                    if (Math.hypot(dx, dz) < r) {
                        o.x = x + dx * co - dz * si;
                        o.z = z + dx * si + dz * co;
                    }
                }
            }
        }
        for (const t of this.towers)
            t.lock = Math.max(0, t.lock - rdt);
        if (this.phase !== 'wave') {
            this.shots = [];
            this.holes = [];
            this.movers = [];
            for (const t of this.towers)
                t.fire = Math.max(0, t.fire - dt);
            this.runUnits(dt);
            if (this.phase === 'prep' && this.auto && this.round > 0 && (this.autoT -= rdt) <= 0)
                this.startWave();
            return;
        }
        this.waveT += dt;
        while (this.queue.length && this.queue[0].t <= this.waveT) {
            const q = this.queue.shift();
            this.spawn(q.k, q.tier, q);
            if (q.boss)
                this.ev.push(['boss', q.boss]);
        }
        this.over -= dt;
        this.rush -= dt;
        this.rage -= dt;
        if (this.barr.t > 0) {
            this.barr.t -= dt;
            if ((this.barr.cd -= dt) <= 0) {
                this.barr.cd = .12;
                const L = this.enemies.filter(e => this.ok(e)), e = L[Math.floor(this.rng() * L.length)];
                if (e)
                    this.meteor(e.x, e.z, NOST, this.barr.k, this.barr.tw, this.barr.pw);
            }
        }
        this.mech(dt);
        if (!this.walk(dt))
            return;
        this.bets.forEach(b => { if (b.type === 1 && this.waveT > this.par)
            b.ok = false; });
        for (const t of this.towers) {
            t.fire -= dt;
            t.boost -= dt;
            if (t.cds)
                for (const k in t.cds)
                    t.cds[k] -= dt;
            if (t.jam > 0) {
                t.jam -= dt;
                continue;
            }
            for (let i = 0; i < t.parts.length; i++)
                this.run(t, i, dt);
        }
        this.runUnits(dt);
        this.fly(dt);
        this.runZones(dt);
        this.runMovers(dt);
        for (const h of this.holes) {
            h.t -= dt;
            const tw = this.tw(h.tw);
            for (const e of this.around(h.x, h.z, h.r)) {
                if (!e.boss && e.pushed < TUNE.pushMax) {
                    const n = e.speed * TUNE.zombieSpeed * dt * .85;
                    e.d = Math.max(.6, e.d - n);
                    e.pushed += n;
                }
                this.hit(e, h.dmg * dt / 1.6, h.st, h.k, tw, true);
                if (!e.mark)
                    e.mark = h.k;
                if (h.t <= 0)
                    this.hit(e, h.dmg * .3, h.st, h.k, tw);
            }
            if (h.t <= 0)
                this.ev.push(['boom', h.x, h.z, '#8a3dff', h.r]);
        }
        this.holes = this.holes.filter(h => h.t > 0);
        this.enemies = this.enemies.filter(e => e.hp > 0);
        if (!this.queue.length && !this.enemies.length)
            this.endWave();
    }
    mech(dt) {
        const m = this.map.mech;
        if (m === 'magma') {
            this.vent -= dt;
            if (this.vent <= 0) {
                this.vent = 12;
                const p = this.roads[0].at(this.rng() * this.roads[0].total * .8 + 4);
                this.ev.push(['boom', p.x, p.z, '#ff6a1f', 3]);
                for (const e of this.around(p.x, p.z, 3))
                    this.hurt(e, (e.boss ? .05 : .35) * e.max, undefined);
            }
        }
        if (m === 'storm') {
            this.bolt -= dt;
            if (this.bolt <= 0 && this.towers.length) {
                this.bolt = 9;
                const t = this.towers[Math.floor(this.rng() * this.towers.length)];
                t.boost = 5;
                this.ev.push(['zap', t.x, 14, t.z, t.x, 1, t.z, '#ffe14a']);
                this.ev.push(['txt', t.x, t.z, 'Overcharged', '#ffe14a']);
            }
        }
        if (m === 'race' && (this.mechT -= dt) <= 0) {
            this.mechT = 16;
            this.move('car', 0, 1, 15, this.roads[0].total / 15, 1.1, 0, NOST, 'power', undefined);
            this.ev.push(['whoosh', 0, 0]);
        }
        if (m === 'tide' && (this.mechT -= dt) <= 0) {
            this.mechT = 22;
            this.ev.push(['tide']);
            for (const e of this.enemies)
                if (e.z > 2 && this.ok(e)) {
                    this.push(e, 4);
                    e.slow = Math.max(e.slow, .4);
                    e.slowT = 2;
                }
        }
    }
    /** Move every zombie. False when the game has just been lost. */
    walk(dt) {
        const mech = this.map.mech, sp = TUNE.zombieSpeed * this.diff.speed * Math.max(.5, 1 + this.buff('espeed')) * (mech === 'clock' ? this.clockRate() : mech === 'ice' ? 1.2 : mech === 'house' ? HOUSE[this.rule][1] : 1) * (this.rage > 0 ? 1.4 : 1), walls = this.zones.filter(z => z.kind === 'wall');
        for (const e of this.enemies) {
            e.hurt -= dt;
            e.markT -= dt;
            e.rxT -= dt;
            e.slowT -= dt;
            e.stunT -= dt;
            e.stunImm -= dt;
            e.vulT -= dt;
            e.fearT -= dt;
            e.fearImm -= dt;
            e.under -= dt;
            e.lift -= dt;
            e.iceT -= dt;
            e.orbT -= dt;
            e.spinT -= dt;
            e.held -= dt;
            e.heldImm -= dt;
            const R = this.roads[e.lane];
            if (e.dotT > 0) {
                e.dotT -= dt;
                this.hurt(e, e.dot * dt * (mech === 'swamp' ? 1.5 : 1), this.tw(e.dotTw));
            }
            if (e.bub > 0 && (e.bub -= dt) <= 0)
                this.popBubble(e);
            if (e.hp <= 0)
                continue;
            if (mech === 'swamp' && !e.boss)
                e.hp = Math.min(e.max, e.hp + e.max * .015 * dt);
            if (e.stunT <= 0 && e.held <= 0) {
                const v = e.speed * sp * (e.slowT > 0 ? 1 - e.slow : 1) * (mech === 'belts' ? this.belt(e.d) : 1) * (e.fearT > 0 ? -.8 : 1);
                let nd = Math.max(.6 * +(e.fearT > 0), e.d + v * dt);
                if (v > 0 && !(ZOMBIES[e.k].fly && !e.boss))
                    for (const w of walls)
                        if (w.lane === e.lane && e.d <= w.d - .3 && nd > w.d - .4) {
                            nd = Math.max(e.d, w.d - .4);
                            w.n -= dt * (e.boss ? 8 : Math.max(.6, e.size));
                        }
                e.d = nd;
            }
            const p = R.at(e.d);
            e.x = p.x;
            e.z = p.z;
            e.yaw = p.a + (e.fearT > 0 ? Math.PI : 0);
            if (e.d > R.total * .5)
                this.bets.forEach(b => { if (b.type === 2)
                    b.ok = false; });
            if (e.d >= R.total) {
                e.hp = -1;
                e.d = -9;
                const n = this.mode.id === 'sandbox' ? 0 : Math.round(e.lives);
                this.lives -= n;
                this.leaked += n;
                this.bets.forEach(b => { if (b.type === 0)
                    b.ok = false; });
                this.ev.push(['leak', n, p.x, p.z]);
                if (this.lives <= 0) {
                    this.lives = 0;
                    this.phase = 'over';
                    this.ev.push(['over']);
                    return false;
                }
                continue;
            }
            e.cd -= dt;
            if (e.cd <= 0) {
                if (e.boss) {
                    e.cd = e.fast ? 2.4 : 3.4;
                    for (let i = 0; i < 2; i++)
                        this.spawn('crawler', Math.max(1, e.tier), { d: Math.max(.6, e.d - 1 - i * .6), lane: e.lane });
                }
                else if (e.k === 'medic') {
                    e.cd = 2;
                    for (const o of this.around(e.x, e.z, 2.5))
                        if (o !== e && !o.boss)
                            o.hp = Math.min(o.max, o.hp + o.max * .12);
                    this.ev.push(['ring', e.x, e.z, 2.5, '#5effa0']);
                }
                else if (e.k === 'jammer') {
                    e.cd = 5;
                    const t = this.towers.filter(q => Math.hypot(q.x - e.x, q.z - e.z) < 4)[0];
                    if (t) {
                        t.jam = 1.6;
                        this.ev.push(['zap', e.x, 1.2, e.z, t.x, 1.5, t.z, '#ff3b4e']);
                    }
                }
                else if (e.k === 'digger') {
                    e.cd = 5.5;
                    if (e.d > 4 && e.bub <= 0) {
                        e.under = 2.2;
                        this.ev.push(['pop', e.x, .2, e.z, '#8a6a4a']);
                    }
                }
                else if (e.k === 'necro') {
                    e.cd = 4.5;
                    if (this.enemies.length < 160)
                        for (let i = 0; i < 2; i++) {
                            const c = this.spawn('walker', e.tier, { d: Math.max(.6, e.d - 1 - i * .5), lane: e.lane });
                            c.gold = 1;
                            c.hp = c.max *= .6;
                        }
                    this.ev.push(['ring', e.x, e.z, 1.6, '#b06bff']);
                }
            }
        }
        return true;
    }
    fly(dt) {
        for (const s of this.shots) {
            s.t += dt;
            if (s.t < 0)
                continue;
            const k = s.T > 0 ? s.t / s.T : 1;
            if (s.kind === 3) {
                if (k >= 1) {
                    s.T = -1;
                    continue;
                }
                const u = Math.sin(k * Math.PI) * s.R, v = Math.sin(k * Math.PI * 2) * s.R * .28, dx = Math.sin(s.a), dz = Math.cos(s.a);
                s.x = s.sx + dx * u + dz * v;
                s.z = s.sz + dz * u - dx * v;
                s.y = 1;
                const tw = this.tw(s.tw);
                for (const e of this.enemies)
                    if (this.ok(e) && Math.hypot(e.x - s.x, e.z - s.z) < .7 + e.size * .2 && (s.hits[e.id] ?? -9) < s.t - .5 && this.sees(e, s.st)) {
                        s.hits[e.id] = s.t;
                        const st = s.st;
                        this.hit(e, s.dmg, st, s.el, tw);
                        this.ev.push(['pop', e.x, .8, e.z, TD[s.k].color]);
                        if (st.splash > 0) {
                            this.ev.push(['boom', e.x, e.z, TD[s.k].color, st.splash]);
                            for (const o of this.around(e.x, e.z, st.splash))
                                if (o !== e)
                                    this.hit(o, s.dmg * .6, st, s.el, tw);
                        }
                        if (st.frag && (tw && (tw.parts[0].tm.fr || 0) < this.time)) {
                            if (tw)
                                tw.parts[0].tm.fr = this.time + .25;
                            this.burst(e.x, e.z, st.frag, s.dmg, st, s.k, tw);
                        }
                    }
                continue;
            }
            const q = Math.min(1, k);
            if (s.kind === 0) {
                const e = this.enemies.find(o => o.id === s.tgt);
                if (e && e.hp > 0) {
                    s.tx = e.x;
                    s.tz = e.z;
                }
            }
            s.x = s.sx + (s.tx - s.sx) * q;
            s.z = s.sz + (s.tz - s.sz) * q;
            s.y = s.kind === 1 ? s.sy * (1 - q) + Math.sin(q * Math.PI) * (s.sub ? 1 : 2.8) : s.sy + (.6 - s.sy) * q;
            if (k >= 1) {
                s.T = -1;
                this.land(s);
            }
        }
        this.shots = this.shots.filter(s => s.T > 0 || s.t < 0);
    }
    runZones(dt) {
        for (const z of this.zones) {
            if (z.T < 900)
                z.t -= dt;
            const tw = z.tw ? this.tw(z.tw) : undefined;
            if (z.kind === 'pool' || z.kind === 'glue') {
                z.cd -= dt;
                if (z.cd <= 0) {
                    z.cd = .25;
                    for (const e of this.around(z.x, z.z, z.r))
                        this.hit(e, z.dmg * .25, z.st, z.k, tw, true);
                }
            }
            else if (z.kind === 'spikes') {
                for (const e of this.enemies)
                    if (z.n > 0 && this.ok(e) && !(ZOMBIES[e.k].fly && !e.boss) && !z.hits.includes(e.id) && Math.hypot(e.x - z.x, e.z - z.z) < z.r + e.size * .15) {
                        z.hits.push(e.id);
                        z.n--;
                        const st = z.st;
                        if (st.splash > 0) {
                            z.n -= 1;
                            this.ev.push(['boom', z.x, z.z, z.cd ? '#ff8a1f' : '#ffb03d', st.splash]);
                            for (const o of this.around(z.x, z.z, st.splash))
                                this.hit(o, z.dmg * 1.5, st, z.k, tw);
                            if (st.frag)
                                this.burst(z.x, z.z, st.frag, z.dmg, st, z.k, tw);
                            if (st.pool)
                                this.pool(z.x, z.z, st, z.k, tw);
                        }
                        else {
                            this.hit(e, z.dmg, st, z.k, tw);
                            this.ev.push(['pop', e.x, .3, e.z, '#3ddc6a']);
                            if (st.pool)
                                this.pool(z.x, z.z, st, z.k, tw);
                        }
                    }
                if (z.n <= 0)
                    z.t = -1;
            }
            else if (z.kind === 'bomb') {
                if (this.around(z.x, z.z, z.r).some(e => this.giant(e))) {
                    z.t = -1;
                    z.T = 1;
                    this.ev.push(['boom', z.x, z.z, '#ff5a3a', 4]);
                    this.ev.push(['shake', .4]);
                    for (const o of this.around(z.x, z.z, 3.5))
                        this.hurt(o, o.boss ? o.max * .2 : o.max * 2, undefined);
                }
            }
            else if (z.kind === 'wall' && z.n <= 0) {
                z.t = -1;
                this.ev.push(['boom', z.x, z.z, '#a89880', 1]);
            }
        }
        this.zones = this.zones.filter(z => z.t > 0);
    }
    runMovers(dt) {
        for (const m of this.movers) {
            const R = this.roads[m.lane], tw = m.tw ? this.tw(m.tw) : undefined;
            m.t -= dt;
            m.cd -= dt;
            const was = m.d;
            m.d += m.v * dt;
            if (m.d < .5 || m.d > R.total) {
                m.t = -1;
                continue;
            }
            const p = R.at(m.d);
            m.x = p.x;
            m.z = p.z;
            m.yaw = p.a + (m.v < 0 ? Math.PI : 0);
            if (m.kind === 'tor') {
                const hurt = m.cd <= 0;
                if (hurt)
                    m.cd = .3;
                for (const e of this.around(m.x, m.z, m.r)) {
                    if (!e.boss && e.pushed < TUNE.pushMax * (this.map.mech === 'lunar' ? 2 : 1)) {
                        const n = -m.v * dt + e.speed * TUNE.zombieSpeed * dt;
                        e.d = Math.max(.6, e.d - n);
                        e.pushed += n * .6;
                        e.lift = .25;
                    }
                    if (hurt)
                        this.hit(e, m.dmg, m.st, m.k, tw, true);
                }
            }
            else if (m.kind === 'bones' || m.kind === 'puppet') {
                const e = this.around(m.x, m.z, m.r)[0];
                if (e) {
                    m.d = was;
                    if (!e.boss)
                        e.stunT = Math.max(e.stunT, .25);
                    if (m.cd <= 0) {
                        m.cd = .5;
                        m.n -= e.boss ? 2 : 1;
                        this.hit(e, m.dmg, m.st, m.k, tw, true);
                        this.ev.push(['pop', e.x, .8, e.z, '#d8ffe8']);
                        if (m.n <= 0)
                            m.t = -1;
                    }
                }
            }
            else
                for (const e of this.around(m.x, m.z, m.r))
                    if (!m.hits.includes(e.id)) {
                        m.hits.push(e.id);
                        if (m.kind === 'train') {
                            this.hit(e, m.dmg, m.st, m.k, tw);
                            this.ev.push(['pop', e.x, .7, e.z, '#ffd9a0']);
                            if (m.st.pool && !m.n)
                                this.pool(m.x, m.z, m.st, m.k, tw);
                        }
                        else if (m.kind === 'wave') {
                            this.push(e, 2.4);
                            this.hit(e, m.dmg, m.st, m.k, tw);
                        }
                        else if (m.kind === 'rock') {
                            this.push(e, .5);
                            this.hit(e, m.dmg, m.st, m.k, tw);
                            this.ev.push(['pop', e.x, .6, e.z, '#b08a5a']);
                        }
                        else if (m.kind === 'car')
                            this.hurt(e, (e.boss ? .015 : .3) * e.max, undefined);
                        else if (m.kind === 'roller')
                            this.hurt(e, e.boss ? e.max * .08 : e.max + e.shield + 1, undefined);
                    }
        }
        this.movers = this.movers.filter(m => m.t > 0);
    }
    // ---- saving
    save() { const o = { map: this.map.id, v: 2 }; for (const k of SAVED)
        o[k] = this[k]; o.zones = this.zones.filter(z => z.kind === 'spikes' || z.kind === 'totem').map(z => ({ ...z, hits: [] })); return o; }
    static load(o) { const w = new World(o.map, o.players.length, o.seed, o.opt); for (const k of SAVED)
        if (o[k] !== undefined)
            w[k] = o[k]; w.zones = o.zones || []; if ((o.v || 1) < 2) { /* the roads moved in version 2: old towers are paid back in full */
        for (const t of w.towers)
            w.players[t.p].cash += t.spent;
        w.towers = [];
        w.zones = [];
        w.items = [];
        if (w.map.mech === 'grotto')
            w.items = new World(o.map, 1, o.seed, o.opt).items;
    } w.units = []; w.dirty(); w.syncUnits(); return w; }
}
const SAVED = ['opt', 'seed', 'time', 'round', 'lives', 'players', 'towers', 'buffs', 'spins', 'free', 'ids', 'kills', 'lantern', 'clover', 'loaded', 'insure', 'used', 'items', 'freeplay', 'pend', 'bets', 'tries'];
const hexCache = {};
function rgb(h) { if (typeof h !== 'string')
    return h; return hexCache[h] || (hexCache[h] = [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2))); }
function mixc(a, b, k) { const x = rgb(a), y = rgb(b); return [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k]; }
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm3 = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function mul4(a, b) { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
        for (let k = 0; k < 4; k++)
            o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; }
function lookAt(e, t) { const f = norm3(sub3(t, e)), r = norm3(cross3(f, Math.abs(f[1]) > .999 ? [0, 0, -1] : [0, 1, 0])), u = cross3(r, f); return [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot3(r, e), -dot3(u, e), dot3(f, e), 1]; }
function persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; }
function ortho(s, n, f) { return [1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]; }
function shapeVerts(s) {
    const out = [];
    const tri = (a, b, c) => { let n = norm3(cross3(sub3(b, a), sub3(c, a))); const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3]; if (dot3(n, m) < 0) {
        n = [-n[0], -n[1], -n[2]];
        [b, c] = [c, b];
    } for (const p of [a, b, c])
        out.push(...p, ...n); };
    const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
    const h = .5;
    if (s === 'box') {
        quad([-h, h, -h], [h, h, -h], [h, h, h], [-h, h, h]);
        quad([-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h]);
        for (const z of [-h, h])
            quad([-h, -h, z], [h, -h, z], [h, h, z], [-h, h, z]);
        for (const x of [-h, h])
            quad([x, -h, -h], [x, h, -h], [x, h, h], [x, -h, h]);
    }
    else if (s === 'pyr') {
        const c = [[-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h]];
        for (let i = 0; i < 4; i++)
            tri(c[i], c[(i + 1) % 4], [0, h, 0]);
        quad(c[0], c[1], c[2], c[3]);
    }
    else if (s === 'gem') {
        const c = [[-h, 0, 0], [0, 0, -h], [h, 0, 0], [0, 0, h]];
        for (let i = 0; i < 4; i++) {
            tri(c[i], c[(i + 1) % 4], [0, h, 0]);
            tri(c[i], c[(i + 1) % 4], [0, -h, 0]);
        }
    }
    else { // something turned on a lathe: rings of [radius, height, how far the normal leans up at the start and end of the band]
        const N = s === 'ball' ? 14 : 18, bands = [];
        if (s === 'ball') {
            const M = 8;
            for (let i = 0; i < M; i++) {
                const u = -1.5708 + i * 3.1416 / M, v = u + 3.1416 / M;
                bands.push([Math.cos(u) * h, Math.sin(u) * h, Math.cos(u), Math.sin(u), Math.cos(v) * h, Math.sin(v) * h, Math.cos(v), Math.sin(v)]);
            }
        }
        else
            bands.push([0, -h, 0, -1, .515, -h, 0, -1], [.515, -h, 1, 0, .515, .43, 1, 0], [.515, .43, .7, .7, .47, h, .7, .7], [.47, h, 0, 1, 0, h, 0, 1]);
        for (const [r, y, nr, ny, R, Y, nR, nY] of bands)
            for (let i = 0; i < N; i++) {
                const A = i / N * 6.28319, B = (i + 1) / N * 6.28319, pt = (q, rad, yy, na, nb) => [Math.cos(q) * rad, yy, Math.sin(q) * rad, Math.cos(q) * na, nb, Math.sin(q) * na], p0 = pt(A, r, y, nr, ny), p1 = pt(B, r, y, nr, ny), p2 = pt(B, R, Y, nR, nY), p3 = pt(A, R, Y, nR, nY);
                out.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
            }
    }
    return out;
}
const SHAPES = ['box', 'pyr', 'gem', 'cyl', 'ball'];
/** A transform you can move, turn and stamp shapes with. */
class Pen {
    constructor(bat) {
        this.bat = bat;
        this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
        this.p = [0, 0, 0];
        this.st = [];
        this.tint = null;
        this.tk = .55;
        this.flash = 0;
    }
    at(x, y, z, yaw = 0, s = 1) { const c = Math.cos(yaw) * s, n = Math.sin(yaw) * s; this.m = [c, 0, -n, 0, s, 0, n, 0, c]; this.p = [x, y, z]; this.st = []; return this; }
    push() { this.st.push([this.m.slice(), this.p.slice()]); return this; }
    pop() { [this.m, this.p] = this.st.pop(); return this; }
    move(x, y, z) { const m = this.m; this.p = [this.p[0] + m[0] * x + m[3] * y + m[6] * z, this.p[1] + m[1] * x + m[4] * y + m[7] * z, this.p[2] + m[2] * x + m[5] * y + m[8] * z]; return this; }
    rot(i, j, a) { const m = this.m, c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < 3; k++) {
        const u = m[i + k], v = m[j + k];
        m[i + k] = u * c + v * s;
        m[j + k] = v * c - u * s;
    } return this; }
    rx(a) { return this.rot(3, 6, a); }
    ry(a) { return this.rot(6, 0, a); }
    rz(a) { return this.rot(0, 3, a); }
    put(s, x, y, z, w, h, d, col, em = 0) {
        const q = this.bat[s], o = q.n * 16, D = q.data;
        if (o + 16 > D.length)
            return;
        q.n++;
        q.dirty = true;
        const m = this.m, P = this.p;
        let c = rgb(col);
        if (this.tint)
            c = mixc(c, this.tint, this.tk);
        if (this.flash > 0) {
            c = mixc(c, [1, 1, 1], .4);
            em = Math.max(em, .25);
        }
        if (em > 0)
            em *= 1 - .62 * Math.min(c[0], c[1], c[2]); // pale things glow less, so they keep their shape
        D[o] = m[0] * w;
        D[o + 1] = m[3] * h;
        D[o + 2] = m[6] * d;
        D[o + 3] = P[0] + m[0] * x + m[3] * y + m[6] * z;
        D[o + 4] = m[1] * w;
        D[o + 5] = m[4] * h;
        D[o + 6] = m[7] * d;
        D[o + 7] = P[1] + m[1] * x + m[4] * y + m[7] * z;
        D[o + 8] = m[2] * w;
        D[o + 9] = m[5] * h;
        D[o + 10] = m[8] * d;
        D[o + 11] = P[2] + m[2] * x + m[5] * y + m[8] * z;
        D[o + 12] = c[0];
        D[o + 13] = c[1];
        D[o + 14] = c[2];
        D[o + 15] = em;
    }
    box(x, y, z, w, h, d, col, em = 0) { this.put('box', x, y, z, w, h, d, col, em); }
    line(a, b, w, col, em) { const f = sub3(b, a), L = Math.hypot(f[0], f[1], f[2]); if (L < .01)
        return; const q = this.bat.box, o = q.n * 16, D = q.data; if (o + 16 > D.length)
        return; q.n++; q.dirty = true; const d = norm3(f), r = norm3(cross3([0, 1, .01], d)), u = cross3(d, r), c = rgb(col); for (let i = 0; i < 3; i++) {
        D[o + i * 4] = r[i] * w;
        D[o + i * 4 + 1] = u[i] * w;
        D[o + i * 4 + 2] = d[i] * L;
        D[o + i * 4 + 3] = (a[i] + b[i]) / 2;
    } D[o + 12] = c[0]; D[o + 13] = c[1]; D[o + 14] = c[2]; D[o + 15] = em; }
    /** Where a local point is in the world. */
    w(x, y, z) { const m = this.m, P = this.p; return [P[0] + m[0] * x + m[3] * y + m[6] * z, P[1] + m[1] * x + m[4] * y + m[7] * z, P[2] + m[2] * x + m[5] * y + m[8] * z]; }
}
const LIGHT_MAX = 32;
const GL_LIGHT = `
uniform vec3 uSun,uSunC,uAmb,uEye;uniform highp sampler2DShadow uSh;uniform mat4 uSVP;uniform vec4 uLP[${LIGHT_MAX}];uniform vec3 uLC[${LIGHT_MAX}];uniform int uLN;
vec3 gSpec=vec3(0.);
vec3 lit(vec3 w,vec3 n,float rim){vec3 ve=normalize(uEye-w);vec4 s=uSVP*vec4(w+n*.05,1.);vec3 q=s.xyz*.5+.5;float sh=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)sh+=texture(uSh,vec3(q.xy+vec2(i,j)*1.6/float(textureSize(uSh,0).x),q.z-.0011));sh/=9.;if(any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.))))sh=1.;gSpec=uSunC*pow(max(dot(n,normalize(uSun+ve)),0.),60.)*sh*.22*step(.06,w.y);
vec3 c=uAmb*mix(vec3(.72,.62,.56),vec3(1.02,1.06,1.14),n.y*.5+.5)*mix(vec3(.86,.93,1.1),vec3(1.),sh)+uSunC*max(dot(n,uSun),0.)*sh;
for(int i=0;i<uLN;i++){vec3 d=uLP[i].xyz-w;float l=length(d),a=max(0.,1.-l/uLP[i].w);c+=uLC[i]*a*a*(.35+.65*max(dot(n,d/l),0.));gSpec+=uLC[i]*a*pow(max(dot(n,normalize(d/l+ve)),0.),36.);}
c+=uAmb*rim*pow(1.-max(dot(n,ve),0.),3.);return c;}
uniform vec3 uFog;vec3 haze(vec3 c,vec3 w){float f=clamp((-w.z-17.)/9.,0.,1.)*.86;return mix(c,uFog*(1.+w.y*.12),f*step(.0001,uFog.r+uFog.g+uFog.b));}`;
class Renderer {
    constructor(cv, clear = false) {
        this.cv = cv;
        this.clear = clear;
        this.W = 2;
        this.H = 2;
        this.half = [GW / 2, GH / 2];
        this.base = 40;
        this.zoom = 1;
        this.pan = [0, 0];
        this.prog = {};
        this.bat = {};
        this.dec = new Float32Array(12 * 2600);
        this.decN = 0;
        this.fbo = [];
        this.dep = null;
        this.gTex = [];
        this.eye = [0, 24, 18];
        this.tgt = [0, 0, 0];
        this.vp = [];
        this.fov = .62;
        this.mid = 0;
        this.tilt = 1.8;
        this.slide = 0;
        this.table = true;
        this.lights = [];
        this.sun = norm3([.45, 1, .35]);
        this.sunC = [1, 1, 1];
        this.amb = [.3, .3, .4];
        this.shake = 0;
        this.time = 0;
        this.sat = 1;
        this.fog = [0, 0, 0];
        this.gloss = .3;
        const g = cv.getContext('webgl2', { antialias: false, alpha: clear, premultipliedAlpha: true, powerPreference: 'high-performance' });
        if (!g)
            throw new Error('This game needs WebGL 2');
        this.g = g;
        g.getExtension('EXT_color_buffer_float');
        g.getExtension('EXT_color_buffer_half_float');
        const H = '#version 300 es\nprecision highp float;';
        const VI = H + `layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 a0;layout(location=3)in vec4 a1;layout(location=4)in vec4 a2;layout(location=5)in vec4 aC;uniform mat4 uVP;out vec3 vW,vN,vC,vL;out float vE;flat out vec3 vS,vX,vY,vZ;void main(){vec4 p=vec4(aP,1.);vW=vec3(dot(a0,p),dot(a1,p),dot(a2,p));vec3 X=vec3(a0.x,a1.x,a2.x),Y=vec3(a0.y,a1.y,a2.y),Z=vec3(a0.z,a1.z,a2.z);vS=max(vec3(length(X),length(Y),length(Z)),vec3(1e-4));vX=X/vS.x;vY=Y/vS.y;vZ=Z/vS.z;vN=vX*aN.x/vS.x+vY*aN.y/vS.y+vZ*aN.z/vS.z;vL=aP;vC=aC.rgb;vE=aC.a;gl_Position=uVP*vec4(vW,1.);}`;
        this.mk('mesh', VI, H + GL_LIGHT + `in vec3 vW,vN,vC,vL;in float vE;flat in vec3 vS,vX,vY,vZ;uniform float uBev,uRim,uMut;out vec4 o;void main(){vec3 n=normalize(vN);float ed=0.;if(uBev>.5){vec3 g=(.5-abs(vL))*vS,w=min(vec3(.06),vS*.24),k=(1.-smoothstep(vec3(0.),w,g))*sign(vL);n=normalize(n*.35+vX*k.x+vY*k.y+vZ*k.z);ed=clamp(abs(k.x)+abs(k.y)+abs(k.z)-1.,0.,1.);}vec3 col=vC*(.8+.2*smoothstep(0.,1.2,vW.y))*(1.+.22*ed*max(n.y,0.));col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,uMut);vec3 l=lit(vW,n,uRim);o=vec4(haze(col*l+gSpec*.3*(.3+col)+col*min(vE,1.5)*.95+vec3(vE*vE*.012),vW),1.);}`);
        this.mk('shad', VI, H + `out vec4 o;void main(){o=vec4(1.);}`);
        this.mk('ground', H + `layout(location=0)in vec2 aP;uniform mat4 uVP;uniform vec2 uHf;out vec3 vW;void main(){vW=vec3(aP.x*uHf.x*3.,0.,aP.y*uHf.y*3.);gl_Position=uVP*vec4(vW,1.);}`, H + GL_LIGHT + `in vec3 vW;uniform sampler2D uT,uG;uniform float uTime,uGloss,uTb;uniform vec2 uHf;out vec4 o;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}void main(){vec2 uv=vW.xz/uHf*.5+.5;vec3 c=pow(texture(uT,uv).rgb,vec3(2.2)),e=pow(texture(uG,uv).rgb,vec3(2.2));float pu=.8+.2*sin(uTime*2.+vW.x*.6+vW.z*.4);float g0=no(vW.xz*.22)*.6+no(vW.xz*.7)*.25+no(vW.xz*7.)*.06;c*=.9+.2*g0;float cl=.94+.1*smoothstep(.3,.7,no(vW.xz*.09+vec2(uTime*.06,uTime*.03)));vec3 n=normalize(vec3((no(vW.xz*2.5)-.5)*.16,1.,(no(vW.xz*2.5+9.)-.5)*.16));vec3 gl=lit(vW,n,0.);vec3 r=c*gl*cl+min(gSpec,vec3(1.4))*uGloss*(.35+.65*g0)+e*.8*pu;vec2 bq=abs(vW.xz)-vec2(25.6,17.9);float bd=length(max(bq,0.))+min(max(bq.x,bq.y),0.)-.9;if(uTb<.5)r*=mix(1.,.34,smoothstep(.6,11.,bd));else if(bd>0.){float gr=no(vec2(vW.x*.5,vW.z*6.))*.6+no(vW.xz*9.)*.4,nz=no(vW.xz*14.);vec3 wood=mix(vec3(.17,.066,.026),vec3(.30,.13,.055),gr);vec3 nn=normalize(vec3(sign(vW.x)*step(bq.y,bq.x),0.,sign(vW.z)*step(bq.x,bq.y)));float tl=smoothstep(.75,1.25,bd)-smoothstep(.35,.0,bd);vec3 wl=lit(vW,normalize(vec3(0.,1.,0.)+nn*tl*.9),0.);float gold=smoothstep(.04,.09,bd-.42)*smoothstep(.2,.15,bd-.42);wood=mix(wood,vec3(.75,.48,.13),gold);float sh=smoothstep(1.2,4.2,bd);vec3 felt=vec3(.072,.0135,.026)*(.85+.3*nz)*mix(.3,1.,sh);felt*=mix(1.,.45,smoothstep(6.,34.,bd));r=mix(wood*wl,felt*lit(vW,vec3(0.,1.,0.),0.),smoothstep(1.22,1.28,bd));}else r*=mix(.8,1.,smoothstep(0.,.5,-bd));o=vec4(r,1.);}`);
        this.mk('dec', H + `layout(location=0)in vec2 aQ;layout(location=1)in vec3 aP;layout(location=2)in vec2 aS;layout(location=3)in vec4 aC;layout(location=4)in vec3 aM;uniform mat4 uVP;uniform vec3 uR,uU;out vec2 q;out vec4 c;flat out vec3 m;void main(){q=aQ;c=aC;m=aM;vec3 w;if(aM.x<1.5)w=aP+vec3(aQ.x*aS.x,0.,aQ.y*aS.y);else if(aM.x<2.5)w=aP+uR*aQ.x*aS.x+uU*aQ.y*aS.y;else w=aP+uR*aQ.x*aS.x+vec3(0,(aQ.y+1.)*.5*aS.y,0);gl_Position=uVP*vec4(w,1.);}`, H + `in vec2 q;in vec4 c;flat in vec3 m;out vec4 o;void main(){float r=length(q),a;if(m.x<.5)a=pow(max(0.,1.-r),2.);else if(m.x<1.5){float t=m.y;a=smoothstep(1.,1.-t*.5,r)*smoothstep(1.-t*2.,1.-t*.5,r);if(m.z>0.)a*=step(.35,fract(atan(q.y,q.x)/6.2832*m.z+m.y));}else if(m.x<2.5){a=pow(max(0.,1.-r),2.2);if(m.y>.5){float k=length(q-vec2(-.42,.45));a=smoothstep(1.,.93,r)*(.1+.9*pow(r,6.))+.9*smoothstep(.2,.05,k);}}else a=pow(max(0.,1.-abs(q.x)),1.5)*(.5-q.y*.5);o=vec4(c.rgb*c.a*a*.55,0.);}`);
        const VQ = H + `layout(location=0)in vec2 aQ;out vec2 v;void main(){v=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}`;
        this.mk('bright', VQ, H + `in vec2 v;uniform sampler2D uT;out vec4 o;void main(){vec3 c=min(texture(uT,v).rgb,vec3(9.));float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.9,2.,l),1.);}`);
        this.mk('down', VQ, H + `in vec2 v;uniform sampler2D uT;uniform vec2 uX;out vec4 o;void main(){vec3 c=texture(uT,v).rgb*4.;c+=texture(uT,v+uX).rgb+texture(uT,v-uX).rgb+texture(uT,v+vec2(uX.x,-uX.y)).rgb+texture(uT,v-vec2(uX.x,-uX.y)).rgb;o=vec4(c/8.,1.);}`);
        this.mk('up', VQ, H + `in vec2 v;uniform sampler2D uT;uniform vec2 uX;out vec4 o;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture(uT,v+uX*vec2(i,j)).rgb*float((2-abs(i))*(2-abs(j)));o=vec4(c/16.,1.);}`);
        this.mk('post', VQ, H + `in vec2 v;uniform sampler2D uT,uB,uD;uniform float uSat,uA,uTf;out vec4 o;vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float ld(vec2 p){float z=texture(uD,p).r*2.-1.;return 440./(221.-z*219.);}
float ao(vec2 p,float d,vec2 px){float s=0.,asp=px.y/px.x;vec2 rr=vec2(1./asp,1.)/(2.*d*uTf);float a0=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)*.52;for(int i=0;i<6;i++){float a=float(i)*.5236+a0,r=(i%2==0?.35:.8);vec2 o=vec2(cos(a),sin(a))*r*rr;float x=ld(p+o)-d,y=ld(p-o)-d;if(abs(x)>1.6)x=-y;if(abs(y)>1.6)y=-x;s+=smoothstep(.02,.45,-(x+y)*.5);}return 1.-.62*s/6.;}
void main(){vec2 tx=1./vec2(textureSize(uT,0));vec2 px=tx*max(1.,float(textureSize(uT,0).y)/800.);vec4 t=texture(uT,v);vec3 c=t.rgb,bl=texture(uB,v).rgb*.06;bl/=1.+2.2*max(bl.r,max(bl.g,bl.b));float d=ld(v),e=0.;e=max(e,ld(v+vec2(px.x,0.))-d);e=max(e,ld(v-vec2(px.x,0.))-d);e=max(e,ld(v+vec2(0.,px.y))-d);e=max(e,ld(v-vec2(0.,px.y))-d);c*=mix(vec3(1.),vec3(.46,.4,.5),smoothstep(.28,.62,e)*.85);if(uA<.5)c*=ao(v,d,px);c+=bl;vec2 q=v-.5;if(uA<.5)c*=1.-dot(q,q)*.28;c=ac(c*.98);float l=dot(c,vec3(.3,.59,.11));float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),vs=(hi-lo)/max(hi,.001);c=mix(vec3(l),c,uSat-.2*vs*vs*smoothstep(.1,.6,hi));if(uA<.5)c*=mix(vec3(.96,.99,1.06),vec3(1.03,1.01,.96),smoothstep(.05,.75,l));c=pow(max(c,vec3(0.)),vec3(1./2.2));float a=1.;if(uA>.5){a=clamp(t.a+max(bl.r,max(bl.g,bl.b))*.6,0.,1.);c=min(c,vec3(a));}o=vec4(c,a);}`);
        const qb = (d) => { const v = g.createVertexArray(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); return v; };
        const Q = [-1, -1, 1, -1, -1, 1, 1, 1];
        this.quad = qb(Q);
        this.gVao = qb(Q);
        this.decVao = qb(Q);
        this.decBuf = g.createBuffer();
        g.bindBuffer(g.ARRAY_BUFFER, this.decBuf);
        g.bufferData(g.ARRAY_BUFFER, this.dec.byteLength, g.DYNAMIC_DRAW);
        [[1, 3, 0], [2, 2, 3], [3, 4, 5], [4, 3, 9]].forEach(([l, n, o]) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 48, o * 4); g.vertexAttribDivisor(l, 1); });
        for (const kind of ['d', 's'])
            for (const s of SHAPES) {
                const vd = shapeVerts(s), vao = g.createVertexArray();
                g.bindVertexArray(vao);
                g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
                g.bufferData(g.ARRAY_BUFFER, new Float32Array(vd), g.STATIC_DRAW);
                [0, 1].forEach(l => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 3, g.FLOAT, false, 24, l * 12); });
                const cap = clear ? 1600 : s === 'box' ? 30000 : 8000, buf = g.createBuffer(), data = new Float32Array(16 * cap);
                g.bindBuffer(g.ARRAY_BUFFER, buf);
                g.bufferData(g.ARRAY_BUFFER, data.byteLength, g.DYNAMIC_DRAW);
                for (let i = 0; i < 4; i++) {
                    g.enableVertexAttribArray(2 + i);
                    g.vertexAttribPointer(2 + i, 4, g.FLOAT, false, 64, i * 16);
                    g.vertexAttribDivisor(2 + i, 1);
                }
                this.bat[kind + s] = { vao, buf, n: 0, data, verts: vd.length / 6, dirty: true };
            }
        const pen = (k) => new Pen(Object.fromEntries(SHAPES.map(q => [q, this.bat[k + q]])));
        this.pen = pen('d');
        this.spen = pen('s');
        this.shT = g.createTexture();
        g.bindTexture(g.TEXTURE_2D, this.shT);
        g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, clear ? 1024 : 3072, clear ? 1024 : 3072);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
        this.sh = g.createFramebuffer();
        g.bindFramebuffer(g.FRAMEBUFFER, this.sh);
        g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, this.shT, 0);
    }
    mk(n, vs, fs) { const g = this.g, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) {
        const o = g.createShader(t);
        g.shaderSource(o, s);
        g.compileShader(o);
        if (!g.getShaderParameter(o, g.COMPILE_STATUS))
            throw new Error(n + ': ' + g.getShaderInfoLog(o));
        g.attachShader(p, o);
    } g.linkProgram(p); const u = {}; const N = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < N; i++) {
        const a = g.getActiveUniform(p, i);
        u[a.name.replace('[0]', '')] = g.getUniformLocation(p, a.name);
    } this.prog[n] = { p, u }; }
    ground(a, b) { const g = this.g; this.gTex.forEach(t => g.deleteTexture(t)); this.gTex = [a, b].map(c => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; }); }
    resize(w, h, pH = 0) {
        const g = this.g;
        w = Math.max(2, w | 0);
        h = Math.max(2, h | 0);
        if (this.cv.width !== w || this.cv.height !== h) {
            this.cv.width = w;
            this.cv.height = h;
        }
        const H = Math.max(2, pH ? Math.min(h, pH) : Math.round(Math.min(Math.max(h, TUNE.sharp), h * 2))), W = Math.max(2, Math.round(H * w / h));
        if (W === this.W && H === this.H && this.fbo.length)
            return;
        this.W = W;
        this.H = H;
        for (const f of this.fbo) {
            g.deleteTexture(f.t);
            g.deleteFramebuffer(f.f);
        }
        this.fbo = [];
        for (let i = 0; i < 6; i++) {
            const fw = Math.max(1, W >> i), fh = Math.max(1, H >> i), t = g.createTexture();
            g.bindTexture(g.TEXTURE_2D, t);
            g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA16F, fw, fh);
            const fl = g.LINEAR;
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, fl);
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, fl);
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
            const f = g.createFramebuffer();
            g.bindFramebuffer(g.FRAMEBUFFER, f);
            g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
            if (i === 0) {
                if (this.dep)
                    g.deleteTexture(this.dep);
                const r = this.dep = g.createTexture();
                g.bindTexture(g.TEXTURE_2D, r);
                g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, fw, fh);
                for (const q of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER])
                    g.texParameteri(g.TEXTURE_2D, q, g.NEAREST);
                for (const q of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T])
                    g.texParameteri(g.TEXTURE_2D, q, g.CLAMP_TO_EDGE);
                g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, r, 0);
            }
            this.fbo.push({ f, t, w: fw, h: fh });
        }
    }
    begin() { for (const s of SHAPES)
        this.bat['d' + s].n = 0; this.decN = 0; this.lights = []; }
    clearStatic() { for (const s of SHAPES) {
        this.bat['s' + s].n = 0;
        this.bat['s' + s].dirty = true;
    } }
    decal(mode, x, y, z, sx, sy, col, a, m1 = 0, m2 = 0) { if (this.decN >= 2600)
        return; const c = rgb(col); this.dec.set([x, y, z, sx, sy, c[0], c[1], c[2], a, mode, m1, m2], this.decN++ * 12); }
    glow(x, z, r, col, a) { this.decal(0, x, .03, z, r, r, col, a); }
    ring(x, z, r, col, a, w = .07, dash = 0, y = .05) { this.decal(1, x, y, z, r, r, col, a, w, dash); }
    orb(x, y, z, r, col, a) { this.decal(2, x, y, z, r, r, col, a); }
    bubble(x, y, z, r, col, a) { this.decal(2, x, y, z, r, r, col, a, 1); }
    beam(x, z, w, h, col, a, y = 0) { this.decal(3, x, y, z, w, h, col, a); }
    light(x, y, z, r, col, k = 1) { const c = rgb(col); this.lights.push({ x, y, z, r, c: [c[0] * k, c[1] * k, c[2] * k] }); }
    basis() { const f = norm3(sub3(this.tgt, this.eye)), r = norm3(cross3(f, [0, 1, 0])); return { f, r, u: cross3(r, f) }; }
    /** The ground point under a spot on the canvas (0..1, 0..1). */
    pick(nx, ny) { const { f, r, u } = this.basis(), t = Math.tan(this.fov / 2), a = this.W / this.H, X = (nx * 2 - 1) * t * a, Y = (1 - ny * 2) * t, d = [f[0] + r[0] * X + u[0] * Y, f[1] + r[1] * X + u[1] * Y, f[2] + r[2] * X + u[2] * Y], k = -this.eye[1] / Math.min(-.001, d[1]); return [this.eye[0] + d[0] * k, this.eye[2] + d[2] * k]; }
    project(x, y, z) { const m = this.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) / 2, (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) / 2]; }
    setCam() { const s = this.shake, e = [this.eye[0] + (Math.random() - .5) * s, this.eye[1] + (Math.random() - .5) * s, this.eye[2]]; this.vp = mul4(persp(this.fov, this.W / this.H, 1, 220), lookAt(e, [this.tgt[0] + e[0] - this.eye[0], this.tgt[1], this.tgt[2]])); }
    /** Bring the camera as close as it can get with the whole map still on screen, then apply the player's zoom and pan. top and bot are the parts of the screen the buttons cover. */
    fit(top = .07, bot = .06) {
        const sh = this.shake, hx = TUNE.viewX, hz = TUNE.viewZ;
        let best = [1e9, 1.8, 0];
        this.shake = 0;
        this.slide = 0;
        this.fov = TUNE.viewFov;
        for (this.tilt of TUNE.viewTilt) {
            this.mid = 0;
            for (this.base = 30; this.base < 190; this.base += .5) {
                for (let i = 0; i < 3; i++) {
                    this.aimCam(1, 0, 0);
                    this.setCam();
                    const a = this.project(0, 0, -hz)[1], b = this.project(0, 0, hz)[1];
                    this.mid += ((a + b) / 2 - (top + 1 - bot) / 2) * 2 * hz / (b - a);
                }
                this.aimCam(1, 0, 0);
                this.setCam();
                if ([[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]].every(([x, z]) => { const [a, b] = this.project(x, 0, z); return a > 0 && a < 1 && b > top - .002 && b < 1.002 - bot; }))
                    break;
            }
            if (this.base < best[0] * .985)
                best = [this.base, this.tilt, this.mid];
        }
        [this.base, this.tilt, this.mid] = best;
        this.shake = sh;
        this.view();
    }
    aimCam(z, px, pz) { px += this.slide; const dir = norm3([0, this.tilt, 1]), d = this.base / z, m = this.mid / z; this.tgt = [px, 0, pz + m]; this.eye = [px + dir[0] * d, dir[1] * d, pz + dir[2] * d + m]; }
    view() { const k = 1 - 1 / this.zoom, hx = TUNE.mapX * k, hz = TUNE.mapZ * k; this.pan = [Math.max(-hx, Math.min(hx, this.pan[0])), Math.max(-hz, Math.min(hz, this.pan[1]))]; this.aimCam(this.zoom, this.pan[0], this.pan[1]); }
    use(n) { this.g.useProgram(this.prog[n].p); return this.prog[n].u; }
    lit(u, svp) { const g = this.g, L = this.lights.slice(0, LIGHT_MAX), a = new Float32Array(LIGHT_MAX * 4), b = new Float32Array(LIGHT_MAX * 3); L.forEach((l, i) => { a.set([l.x, l.y, l.z, l.r], i * 4); b.set(l.c, i * 3); }); g.uniform4fv(u.uLP, a); g.uniform3fv(u.uLC, b); g.uniform1i(u.uLN, L.length); g.uniform3fv(u.uSun, this.sun); g.uniform3fv(u.uSunC, this.sunC); g.uniform3fv(u.uAmb, this.amb); g.uniform3fv(u.uEye, this.eye); g.uniform3fv(u.uFog, this.fog); g.uniformMatrix4fv(u.uSVP, false, svp); g.activeTexture(g.TEXTURE0 + 5); g.bindTexture(g.TEXTURE_2D, this.shT); g.uniform1i(u.uSh, 5); g.uniformMatrix4fv(u.uVP, false, this.vp); }
    drawBat(u) { const g = this.g; for (const k in this.bat) {
        const b = this.bat[k];
        if (!b.n)
            continue;
        if (u) {
            const live = k[0] === 'd';
            g.uniform1f(u.uBev, k.endsWith('box') ? 1 : 0);
            g.uniform1f(u.uRim, live ? 1.5 : .5);
            g.uniform1f(u.uMut, live || this.clear ? 1 : .9);
        }
        g.bindVertexArray(b.vao);
        g.drawArraysInstanced(g.TRIANGLES, 0, b.verts, b.n);
    } }
    tex(i, t, u) { const g = this.g; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(u, i); }
    render(opt = {}) {
        const g = this.g;
        this.setCam();
        for (const k in this.bat) {
            const b = this.bat[k];
            if (b.dirty && b.n) {
                g.bindBuffer(g.ARRAY_BUFFER, b.buf);
                g.bufferSubData(g.ARRAY_BUFFER, 0, b.data, 0, b.n * 16);
                b.dirty = false;
            }
        }
        const S = this.sun, svp = mul4(ortho(opt.shadow || 33, 5, 120), lookAt([S[0] * 60, S[1] * 60, S[2] * 60], [0, 0, 0]));
        g.enable(g.DEPTH_TEST);
        g.depthMask(true);
        g.disable(g.BLEND);
        g.bindFramebuffer(g.FRAMEBUFFER, this.sh);
        const sm = this.clear ? 1024 : 3072;
        g.viewport(0, 0, sm, sm);
        g.clear(g.DEPTH_BUFFER_BIT);
        g.activeTexture(g.TEXTURE0 + 5);
        g.bindTexture(g.TEXTURE_2D, null);
        let u = this.use('shad');
        g.uniformMatrix4fv(u.uVP, false, svp);
        this.drawBat();
        g.bindFramebuffer(g.FRAMEBUFFER, this.fbo[0].f);
        g.viewport(0, 0, this.W, this.H);
        const sk = opt.sky || [.02, .006, .012];
        g.clearColor(sk[0], sk[1], sk[2], this.clear ? 0 : 1);
        g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
        if (opt.ground !== false && this.gTex.length) {
            u = this.use('ground');
            this.lit(u, svp);
            this.tex(0, this.gTex[0], u.uT);
            this.tex(1, this.gTex[1], u.uG);
            g.uniform1f(u.uTime, this.time);
            g.uniform2f(u.uHf, this.half[0], this.half[1]);
            g.uniform1f(u.uGloss, this.gloss);
            g.uniform1f(u.uTb, this.table ? 1 : 0);
            g.bindVertexArray(this.gVao);
            g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
        }
        u = this.use('mesh');
        this.lit(u, svp);
        this.drawBat(u);
        if (this.decN) {
            g.enable(g.BLEND);
            g.blendFunc(g.ONE, g.ONE);
            g.depthMask(false);
            u = this.use('dec');
            const b = this.basis();
            g.uniformMatrix4fv(u.uVP, false, this.vp);
            g.uniform3fv(u.uR, b.r);
            g.uniform3fv(u.uU, b.u);
            g.bindBuffer(g.ARRAY_BUFFER, this.decBuf);
            g.bufferSubData(g.ARRAY_BUFFER, 0, this.dec, 0, this.decN * 12);
            g.bindVertexArray(this.decVao);
            g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, this.decN);
            g.disable(g.BLEND);
            g.depthMask(true);
        }
        g.disable(g.DEPTH_TEST);
        g.bindVertexArray(this.quad);
        const pass = (n, src, dst, add = false) => { const F = this.fbo[dst], s = this.fbo[src], v = this.use(n); g.bindFramebuffer(g.FRAMEBUFFER, F.f); g.viewport(0, 0, F.w, F.h); this.tex(0, s.t, v.uT); if (v.uX)
            g.uniform2f(v.uX, 1 / s.w, 1 / s.h); if (add) {
            g.enable(g.BLEND);
            g.blendFunc(g.ONE, g.ONE);
        }
        else
            g.disable(g.BLEND); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
        pass('bright', 0, 1);
        for (let i = 1; i < 5; i++)
            pass('down', i, i + 1);
        for (let i = 5; i > 1; i--)
            pass('up', i, i - 1, true);
        g.disable(g.BLEND);
        g.bindFramebuffer(g.FRAMEBUFFER, null);
        g.viewport(0, 0, this.cv.width, this.cv.height);
        u = this.use('post');
        this.tex(0, this.fbo[0].t, u.uT);
        this.tex(1, this.fbo[1].t, u.uB);
        this.tex(2, this.dep, u.uD);
        g.uniform1f(u.uSat, this.sat);
        g.uniform1f(u.uTf, Math.tan(this.fov / 2));
        g.uniform1f(u.uA, this.clear ? 1 : 0);
        g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    }
}
// PROTOTYPE - NOT FOR PRODUCTION. Zombies, helpers, shots, things left on the road, and scenery.
const ZS = 1.4; // how big zombies are drawn
const DARK = '#1c1a26', STEEL = '#4a4a5c', STONE = '#6b6475', WOOD = '#5a3418';
const TIER_COL = ['#5cff8a', '#4ad8ff', '#4a7dff', '#b04dff', '#ff4fd8', '#ff3b4e', '#ff8a2a', '#ffe14a', '#ffffff', '#ff0040'];
const SKIN = ['#6f9a5a', '#5f8f74', '#5f86a0', '#7a6aa0', '#9a5f8a', '#a05a5a', '#a0724f', '#a09a55', '#8a8a92', '#4a2a35'];
function drawZombie(p, e, t, o = {}) {
    const s = e.size * ZS * (o.s ?? 1), run = e.k === 'runner' || e.fast, held = e.stunT > 0 || o.tip !== undefined, w = held ? 0 : Math.sin(t * (run ? 13 : 7) + e.id), gold = e.k === 'gold', g = TIER_COL[e.tier - 1] || '#ffffff', ge = gold ? '#fff3b0' : g, hit = Math.max(0, e.hurt) / .12;
    const skin = gold ? '#ffcf3a' : e.boss ? '#3c3150' : SKIN[e.tier - 1] || SKIN[0], cloth = gold ? '#b8860b' : e.boss ? '#241a33' : mixc(TIER_COL[e.tier - 1] || '#2c2f45', '#2c2f45', .45);
    if ((e.under || 0) > 0) {
        p.at(e.x, 0, e.z, e.yaw, s);
        for (let i = 0; i < 7; i++) {
            const a = i * 2.4, r = .1 + (i % 3) * .12;
            p.box(Math.cos(a) * r, .06 + Math.abs(Math.sin(t * 9 + i)) * .1, Math.sin(a) * r, .24, .2, .24, i % 2 ? '#6a4e30' : '#4e3820');
        }
        return;
    }
    const fly = e.k === 'flyer' && !e.boss;
    p.at(e.x, (fly ? 1.1 + Math.sin(t * 4 + e.id) * .12 : Math.abs(w) * .05) + (o.y || 0), e.z, e.yaw + (o.spin || 0), s);
    const qw = (o.w ?? 1) * (1 + hit * .07), qh = (o.h ?? 1) * (1 - hit * .09);
    for (let i = 0; i < 3; i++) {
        p.m[i] *= qw;
        p.m[3 + i] *= qh;
        p.m[6 + i] *= qw;
    }
    if (o.tip)
        p.move(0, .5, 0).rx(-o.tip).move(0, -.5, 0);
    else if (hit)
        p.rx(-hit * .16);
    p.flash = e.hurt > .04 ? 1 : 0;
    const ice = (e.iceT || 0) > 0;
    p.tk = ice ? .75 : .5;
    p.tint = ice ? rgb('#9fe8ff') : (e.fearT || 0) > 0 ? rgb('#c9b6ff') : e.slowT > 0 ? rgb('#7fe3ff') : e.dotT > 0 ? rgb('#8dff3c') : null;
    const eyes = (x, y, z, d = .08) => { p.box(x - d, y, z, .09, .07, .05, ge, 2.4); p.box(x + d, y, z, .09, .07, .05, ge, 2.4); };
    if (e.k === 'crawler' && !e.boss) {
        p.box(0, .22, 0, .34, .22, .6, cloth);
        p.box(0, .22, -.05, .36, .06, .5, g, .8);
        p.push().move(0, .32, .4).rz(w * .12);
        p.box(0, 0, 0, .3, .28, .28, skin);
        eyes(0, .03, .15);
        p.pop();
        for (const q of [-1, 1]) {
            p.push().move(q * .22, .16, .2).rx(w * q * .7);
            p.box(0, -.04, .16, .1, .1, .36, skin);
            p.pop();
            p.push().move(q * .18, .14, -.3).rx(-w * q * .5);
            p.box(0, -.04, -.1, .12, .1, .3, cloth);
            p.pop();
        }
    }
    else if (fly) {
        p.box(0, .3, 0, .36, .5, .28, cloth);
        p.box(0, .32, .15, .24, .06, .03, g, 1.4);
        p.box(0, .7, .03, .32, .3, .3, skin);
        eyes(0, .72, .2);
        for (const q of [-1, 1]) {
            p.push().move(q * .18, .45, -.1).rz(q * (.3 + Math.sin(t * 14 + e.id) * .5));
            p.box(q * .34, 0, 0, .6, .05, .36, '#2a2a3c');
            p.box(q * .6, 0, 0, .08, .06, .36, g, 1.2);
            p.pop();
        }
        p.put('pyr', 0, -.1, 0, .22, -.4 - Math.sin(t * 30) * .06, .22, '#4ad8ff', 2);
    }
    else if (e.k === 'ghost' && !e.boss) {
        p.move(0, .16 + Math.sin(t * 3 + e.id) * .08, 0);
        const c = mixc('#4a3a80', g, .25);
        p.box(0, .78, 0, .46, .42, .42, c, .25);
        p.box(0, .46, 0, .54, .34, .48, c, .2);
        for (let i = 0; i < 4; i++)
            p.box(-.2 + i * .135, .2 + Math.sin(t * 6 + i * 1.4) * .05, 0, .12, .3, .42, c, .16);
        eyes(0, .8, .22, .1);
        p.box(0, .64, .22, .12, .1, .03, '#120a22');
        for (const q of [-1, 1])
            p.box(q * .32, .52 + w * q * .04, .16, .14, .14, .3, c, .2);
        if (Math.sin(t * 17 + e.id * 3) > .8)
            p.box(.12, .7, 0, .5, .05, .46, '#ff3df0', 1.4);
    }
    else if (e.k === 'necro' && !e.boss) {
        for (let i = 0; i < 4; i++)
            p.box(0, .1 + i * .16, 0, .58 - i * .06, .18, .46 - i * .05, i % 2 ? '#2a1a40' : '#33204e');
        p.box(0, .8, 0, .42, .4, .38, '#2a1a40');
        p.put('pyr', 0, 1.08, -.03, .42, .26, .4, '#33204e');
        p.box(0, .78, .18, .28, .26, .06, '#0a0612');
        eyes(0, .82, .22);
        p.push().move(.36, .5, .2).rz(-.1 + w * .05);
        p.box(0, .1, 0, .06, 1.2, .06, '#4a3420');
        p.put('gem', 0, .82, 0, .22, .3, .22, '#b06bff', 1.6 + Math.sin(t * 5) * .6);
        p.pop();
        p.push().move(-.3, .6, .1).rx(-1.2 + w * .1);
        p.box(0, -.2, 0, .14, .4, .14, '#33204e');
        p.box(0, -.42, 0, .1, .1, .1, skin);
        p.pop();
    }
    else {
        const big = e.k === 'brute' || e.k === 'juggernaut' || e.k === 'titan' || (e.boss !== '' && !e.fast), fat = e.k === 'bloater' && !e.boss, bw = big ? .62 : fat ? .5 : .42, who = e.boss ? BOSSES.indexOf(e.boss) : -1;
        for (const q of [-1, 1]) {
            p.push().move(q * bw * .28, .42, 0).rx(w * q * .6);
            p.box(0, -.21, 0, .17, .42, .18, cloth);
            p.box(0, -.38, .04, .18, .1, .26, DARK);
            p.pop();
        }
        p.push().move(0, .42, 0).rx(run ? .34 : .12).rz(w * .05);
        p.box(0, .27, 0, bw, .52, .28, e.k === 'medic' ? '#d8e4ea' : e.k === 'splitter' ? mixc(cloth, '#ff4fd8', .12) : cloth);
        if (!fat)
            p.box(0, .3, .15, bw * .7, .07, .03, g, 1.5);
        if (e.k === 'splitter')
            for (let i = 0; i < 3; i++)
                p.box(-.1 + i * .1, .18 + i * .1, .15, .05, .14, .03, '#ff4fd8', 1.6);
        if (e.k === 'medic') {
            p.box(0, .32, .16, .24, .08, .03, '#ff3b4e', 2);
            p.box(0, .32, .16, .08, .24, .03, '#ff3b4e', 2);
            p.box(0, .3, -.24, .34, .36, .18, '#c8d4da');
        }
        if (fat) {
            const b = 1 + Math.sin(t * 3 + e.id) * .06;
            p.box(0, .2, .08, .78 * b, .5, .62 * b, mixc(skin, '#8dff3c', .25));
            p.box(0, .2, .1, .62 * b, .58, .5 * b, mixc(skin, '#8dff3c', .18));
            for (let i = 0; i < 5; i++)
                p.put('gem', Math.sin(i * 2.4) * .3, .14 + (i % 3) * .14, .34 * b, .13, .13, .13, '#b6ff5a', 1.1 + Math.sin(t * 4 + i) * .4);
        }
        for (const q of [-1, 1]) {
            p.push().move(q * (bw / 2 + .08), .44, .05).rx(-1.35 + w * q * .18);
            p.box(0, -.22, 0, .15, .5, .15, skin);
            p.box(0, -.46, 0, .17, .1, .17, g, .7);
            if (e.k === 'digger' && q > 0 && !e.boss) {
                p.push().move(0, -.6, 0).ry(t * 12);
                p.put('pyr', 0, -.12, 0, .26, -.5, .26, '#8a8aa0');
                p.box(0, -.06, 0, .3, .06, .06, '#ffb02e', .6);
                p.pop();
            }
            p.pop();
        }
        p.push().move(0, .56, .04).rz(Math.sin(t * 3 + e.id) * .1);
        p.box(0, .2, 0, .38, .36, .36, skin);
        eyes(0, .22, .19);
        p.box(0, .08, .19, .2, .06, .03, DARK);
        p.box(.02, .4, -.02, .34, .07, .34, gold ? '#fff3b0' : '#241f2c');
        if (e.k === 'runner' && !e.boss) {
            p.box(0, .3, .02, .42, .08, .42, '#ff3d6e', 1);
            p.box(0, .3, -.28 - Math.abs(w) * .04, .08, .06, .24, '#ff3d6e', .8);
        }
        if (e.k === 'jammer') {
            p.box(0, .6, 0, .05, .4, .05, STEEL);
            p.box(0, .82, 0, .14, .14, .14, '#ff3b4e', Math.sin(t * 9) > 0 ? 3 : .4);
            for (let i = 0; i < 2; i++)
                p.box(0, .62 + i * .1, 0, .26 - i * .08, .03, .03, STEEL);
        }
        if (e.k === 'digger' && !e.boss) {
            p.put('cyl', 0, .42, 0, .48, .12, .48, '#ffb02e');
            p.put('cyl', 0, .5, 0, .34, .12, .34, '#ffb02e');
            p.box(0, .5, .2, .14, .12, .08, '#fff6c0', 2.4);
        }
        if (gold) {
            p.put('cyl', 0, .5, 0, .34, .1, .34, '#ffd24a', .6);
            for (let i = 0; i < 5; i++) {
                p.push().ry(i * 1.257).move(.15, .6, 0);
                p.put('pyr', 0, 0, 0, .08, .16, .08, '#ffd24a', .7);
                p.pop();
            }
        }
        if (big && !e.boss) {
            p.box(0, .22, -.02, .44, .22, .42, '#5a5a6c');
            p.box(0, .22, .2, .3, .06, .03, ge, 2.4);
            if (e.k === 'brute') {
                p.put('cyl', 0, .44, 0, .46, .2, .46, '#8a8a9a');
                p.put('cyl', 0, .54, 0, .2, .06, .2, '#6a6a7a');
            }
            if (e.k === 'juggernaut') {
                p.box(0, .44, 0, .5, .12, .48, '#4a4a5c');
                p.put('pyr', 0, .62, 0, .14, .3, .14, g, .9);
            }
            if (e.k === 'titan')
                for (const q of [-1, 1]) {
                    p.push().move(q * .26, .4, 0).rz(-q * .9);
                    p.box(0, .14, 0, .16, .32, .16, '#1c1a26');
                    p.move(0, .3, 0).rz(q * .9);
                    p.put('pyr', 0, .2, 0, .16, .5, .16, g, .8);
                    p.pop();
                }
        }
        if (e.boss) {
            if (big) {
                p.box(0, .22, -.02, .44, .22, .42, '#5a5a6c');
                p.box(0, .22, .2, .3, .06, .03, g, 2.4);
            }
            if (who === 2 || who === 4) {
                p.put('cyl', 0, .44, 0, .64, .05, .64, '#16141e');
                p.put('cyl', 0, .66, 0, .42, .4, .42, '#1c1926');
                p.put('cyl', 0, .52, 0, .44, .08, .44, who === 4 ? '#ffd24a' : g, .8);
                if (who === 4)
                    p.box(.09, .22, .24, .16, .16, .04, '#ffd24a', .8);
            }
            else if (who === 1) {
                p.box(0, .24, -.06, .52, .52, .4, '#17121f');
                p.put('pyr', 0, .62, -.1, .5, .36, .42, '#17121f');
            }
            else if (who === 6) {
                p.push().move(0, .16, .2).rx(1.8);
                p.put('pyr', 0, .2, 0, .22, .5, .22, '#c8c0a8');
                p.pop();
                for (const q of [-1, 1])
                    p.put('cyl', q * .1, .22, .2, .14, .1, .14, '#8dff3c', 1);
            }
            else if (who === 8) {
                p.box(0, .34, .16, .48, .05, .26, '#3dff8a', .9);
                p.box(0, .36, 0, .44, .08, .42, '#16141e');
            }
            else if (who === 9) {
                p.put('pyr', 0, .62, 0, .74, .5, .7, '#b0203a');
                p.box(.18, .66, 0, .12, .36, .12, '#4a3a3a');
                for (const q of [-1, 1])
                    p.box(q * .3, .42, .3, .1, .1, .1, '#ffd24a', 1);
            }
            else {
                for (const q of [-1, 1])
                    p.put('pyr', q * .2, .52, 0, .14, .36, .14, g, 1.4);
                p.put('pyr', 0, .58, 0, .14, .46, .14, '#ffd24a', 1.2);
            }
            if (who === 0)
                for (const q of [-1, 1]) {
                    p.push().move(q * .24, .34, 0).rz(-q * 1.1);
                    p.box(0, .16, 0, .18, .34, .18, BONE);
                    p.move(0, .34, 0).rz(q * 1.1);
                    p.put('pyr', 0, .22, 0, .18, .5, .18, BONE);
                    p.pop();
                }
        }
        p.pop();
        if (big)
            for (const q of [-1, 1]) {
                p.box(q * (bw / 2 + .06), .52, 0, .3, .2, .4, '#6a6a7e');
                p.put('pyr', q * (bw / 2 + .06), .7, 0, .16, .2, .16, g, .9);
            }
        if (e.k === 'titan' && !e.boss) {
            p.box(0, .26, .16, .3, .24, .06, '#16141e');
            p.put('gem', 0, .26, .2, .22, .26, .12, g, 2);
        }
        if (who === 0)
            p.box(0, .46, -.28, .56, .8, .16, '#70707e');
        if (who === 5)
            for (let i = 0; i < 5; i++)
                p.box(-.22 + i * .11, .28 + [0, .12, -.1, .18, 0][(i + Math.floor(t * 6)) % 5], .17, .1, .05, .03, '#ff3b4e', 2);
        if (who === 1) {
            p.push().move(.56, .3, .4).rz(-.2);
            p.box(0, .1, 0, .07, 1.5, .07, '#3a2c20');
            p.box(-.28, .84, 0, .6, .12, .05, g, 1.4);
            p.put('pyr', -.62, .76, 0, .16, -.3, .05, g, 1.6);
            p.pop();
        }
        if (who === 8)
            for (let i = -1; i <= 1; i++) {
                p.push().move(.5, .3, .6).rz(-i * .4).move(0, .2, i * .02);
                cardFace(p, .26, i !== 0);
                p.pop();
            }
        if (who === 6)
            for (const q of [-1, 1]) {
                p.put('cyl', q * .18, .4, -.28, .22, .6, .22, '#4a5a30');
                p.put('cyl', q * .18, .4, -.28, .24, .14, .24, '#8dff3c', .9);
            }
        if (e.fast)
            for (const q of [-1, 1]) {
                p.box(q * .16, .3, -.22, .14, .4, .16, STEEL);
                p.put('pyr', q * .16, .02, -.24, .14, -.3 - Math.random() * .2, .14, '#4ad8ff', 2.5);
            }
        p.pop();
        if (e.k === 'shield') {
            p.box(0, .6, .5, .7, .9, .07, '#2a4a7a', e.shield > 0 ? .5 : .03);
            p.box(0, .6, .55, .5, .1, .04, '#8fe9ff', e.shield > 0 ? 1.6 : 0);
        }
    }
    p.flash = 0;
    p.tint = null;
    p.tk = .55;
    if (ice) {
        p.at(e.x, 0, e.z, e.id, s);
        for (let i = 0; i < 4; i++) {
            p.push().ry(i * 1.571).rz(-.35);
            p.put('gem', .34, .26, 0, .24, .7, .24, i % 2 ? '#bff2ff' : '#7fd8ff', .25);
            p.pop();
        }
    }
}
/** Scenery. */
function drawProp(p, k, x, z, s, yaw, th, t = 0) {
    p.at(x, 0, z, yaw, s);
    const r0 = Math.abs(Math.sin(x * 12.9 + z * 78.2));
    switch (k) {
        case 'lamp':
            p.put('cyl', 0, .1, 0, .5, .2, .5, '#3a3028');
            p.box(0, .7, 0, .26, 1.2, .26, '#4a3a2a');
            p.box(0, 1.5, 0, .5, .46, .5, th.lamp, 1.7);
            for (const a of [-1, 1])
                for (const b of [-1, 1])
                    p.box(a * .24, 1.5, b * .24, .07, .5, .07, '#4a3a2a');
            p.put('pyr', 0, 1.9, 0, .66, .36, .66, '#6a5a40');
            p.put('gem', 0, 2.12, 0, .12, .16, .12, th.lamp, 1);
            break;
        case 'tree': {
            p.put('cyl', 0, .5, 0, .3, 1, .3, '#7a5434');
            const g = mixc(th.pattern === 'ice' ? '#d8f0f8' : mixc(th.alt, '#3f8a3a', .5), WHITE, r0 * .12);
            if (th.pattern === 'ice' || r0 > .55)
                for (let i = 0; i < 3; i++)
                    p.put('pyr', 0, 1.1 + i * .5, 0, 1.5 - i * .34, .9, 1.5 - i * .34, i % 2 ? mixc(g, WHITE, .1) : g);
            else {
                p.put('ball', 0, 1.5, 0, 1.4, 1.2, 1.4, g);
                p.put('ball', .35, 1.95, .1, .8, .75, .8, mixc(g, WHITE, .1));
                p.put('ball', -.4, 1.75, .2, .7, .65, .7, mixc(g, WHITE, .06));
            }
            break;
        }
        case 'gem':
            p.put('gem', 0, .14, 0, .3, .3, .3, ['#ffe14a', '#ff8a2a', '#8fd8ff', '#ff9ad8', '#ffffff'][Math.floor(Math.abs(x * 7 + z * 3)) % 5], .35);
            break;
        case 'crystal':
            for (let i = 0; i < 4; i++) {
                p.push().ry(i * 1.7).rz(-.4 + i * .12);
                p.put('gem', .12, .4, 0, .3, 1 - i * .14, .3, i % 2 ? th.glow : mixc(th.glow, WHITE, .5), .6);
                p.pop();
            }
            break;
        case 'rock':
            p.box(0, .25, 0, .8, .5, .7, th.alt);
            p.box(.25, .5, .1, .4, .4, .4, mixc(th.alt, '#000000', .3));
            break;
        case 'pylon':
            p.put('cyl', 0, .15, 0, .6, .3, .6, DARK);
            p.box(0, 1.1, 0, .22, 2, .22, STEEL);
            for (let i = 0; i < 3; i++)
                p.box(0, .7 + i * .5, 0, .28, .08, .28, th.glow, .4);
            p.put('gem', 0, 2.4, 0, .36, .6, .36, th.glow, .5);
            break;
        case 'gear':
            p.box(0, .3, 0, .4, .6, .3, DARK);
            p.move(0, 1, 0).rx(1.57).ry(t * .6 + x);
            p.put('cyl', 0, 0, 0, 1.2, .25, 1.2, '#8a5a2a');
            for (let i = 0; i < 8; i++) {
                p.ry(.785);
                p.box(.68, 0, 0, .3, .26, .28, '#a8743a');
            }
            p.put('cyl', 0, 0, 0, .4, .32, .4, th.glow, 1.2);
            break;
        case 'mushroom':
            p.box(0, .4, 0, .3, .8, .3, '#d8c8a8');
            p.put('cyl', 0, .95, 0, 1.1, .35, 1.1, '#7a2a6a');
            p.put('cyl', 0, 1.2, 0, .7, .2, .7, '#8f3a7c');
            for (let i = 0; i < 5; i++) {
                p.push().ry(i * 1.25);
                p.box(.5, 1, 0, .14, .14, .14, th.glow, 1.6);
                p.pop();
            }
            break;
        case 'pumpkin':
            p.box(0, .22, 0, .56, .42, .5, '#e0701c');
            p.box(0, .22, 0, .42, .46, .58, '#ff8a2e');
            p.box(0, .22, 0, .62, .34, .36, '#f07a22');
            p.box(0, .5, 0, .1, .16, .1, '#3f7a2a');
            p.box(.1, .52, 0, .2, .05, .14, '#4f9a34');
            break;
        case 'hay':
            p.box(0, .34, 0, 1, .68, .7, '#c9a03a');
            for (const q of [-1, 1])
                p.box(q * .28, .34, 0, .08, .7, .72, '#8a6a20');
            p.box(.1, .86, .05, .7, .36, .5, '#d8b04a');
            break;
        case 'flag':
            p.box(0, .9, 0, .08, 1.8, .08, '#d8dce8');
            for (let i = 0; i < 4; i++)
                for (let j = 0; j < 3; j++)
                    p.box(.14 + i * .2, 1.64 - j * .18, Math.sin(t * 4 + i * .9 + x) * .06 * (i + 1) * .5, .2, .18, .05, (i + j) % 2 ? '#16161e' : '#f4f6ff', .05);
            break;
        case 'crate':
            p.box(0, .4, 0, .8, .8, .8, '#8a5a2c');
            for (const q of [-1, 1]) {
                p.box(q * .36, .4, 0, .1, .84, .84, '#6a4420');
                p.box(0, .4, q * .36, .84, .12, .12, '#6a4420');
            }
            p.box(0, .82, 0, .86, .06, .86, '#a06a34');
            if (r0 > .5) {
                p.push().move(.1, .84, .05).ry(.5);
                p.box(0, .26, 0, .5, .5, .5, '#9a6630');
                p.pop();
            }
            break;
        case 'buoy':
            p.put('cyl', 0, .2, 0, .8, .34, .8, '#e0483c');
            p.put('pyr', 0, .8, 0, .7, .9, .7, '#f4f0e8');
            p.box(0, .78, 0, .42, .16, .42, '#e0483c');
            p.put('gem', 0, 1.4, 0, .22, .26, .22, '#fff0c0', 1.4);
            break;
        case 'dome':
            p.put('cyl', 0, .3, 0, 2, .6, 2, '#c8ccd8');
            p.put('cyl', 0, .74, 0, 1.6, .34, 1.6, '#d8dce6');
            p.put('cyl', 0, 1.02, 0, 1, .26, 1, '#e4e8f0');
            p.box(0, .34, .98, .5, .5, .1, '#2a3040');
            p.box(0, .36, 1.04, .3, .3, .02, th.lamp, 1.2);
            for (let i = 0; i < 6; i++) {
                p.push().ry(i * 1.047 + .5);
                p.box(.8, .74, 0, .06, .14, .3, th.glow, 1);
                p.pop();
            }
            p.box(.2, 1.5, 0, .06, .8, .06, STEEL);
            p.box(.2, 1.92, 0, .12, .12, .12, '#ff4d5e', 1.6);
            break;
        case 'tomb':
            p.put('cyl', 0, .05, .2, .9, .1, 1.1, '#3a3024');
            p.push().rz((r0 - .5) * .3);
            p.box(0, .44, -.2, .6, .84, .18, '#70707e');
            p.box(0, .9, -.2, .42, .12, .18, '#7c7c8a');
            p.box(0, .56, -.1, .07, .36, .02, th.glow, .7);
            p.box(0, .64, -.1, .24, .07, .02, th.glow, .7);
            p.pop();
            break;
        case 'deadtree':
            p.box(0, .7, 0, .26, 1.4, .26, '#3a3038');
            for (let i = 0; i < 4; i++) {
                p.push().move(0, 1 + i * .16, 0).ry(i * 1.9 + x).rz(-.7 - (i % 2) * .2);
                p.box(0, .38, 0, .12, .8, .12, '#443842');
                p.move(0, .74, 0).rz(.7);
                p.box(0, .2, 0, .08, .44, .08, '#443842');
                p.pop();
            }
            break;
        case 'chip': {
            const n = 2 + Math.floor(r0 * 5), cs = ['#d02a4a', '#2a4ad0', '#1f8a4a', '#ffcf4a'];
            for (let i = 0; i < n; i++) {
                p.put('cyl', (i % 2) * .04, .08 + i * .15, 0, .9, .13, .9, cs[(i + Math.floor(r0 * 9)) % 4]);
                for (let j = 0; j < 4; j++) {
                    p.push().ry(j * 1.571 + i * .4);
                    p.box(.43, .08 + i * .15, 0, .1, .135, .16, '#f4f0ff', .2);
                    p.pop();
                }
            }
            p.put('cyl', 0, .02 + n * .15, 0, .5, .03, .5, '#f4f0ff', .25);
            break;
        }
        case 'bush': {
            const g = mixc(th.alt, '#3f8a3a', .45);
            for (const [x, z, q] of [[0, 0, 1], [.42, .1, .7], [-.38, .16, .66]])
                p.put('ball', x, q * .36, z, q, q * .85, q, mixc(g, WHITE, r0 * .12 + (q < 1 ? .06 : 0)));
            break;
        }
        case 'boulder': {
            const c = mixc(th.alt, '#8a8794', .3);
            p.push().ry(r0 * 5);
            p.put('gem', 0, .55, 0, 1.7, 1.6, 1.5, c);
            p.put('gem', .8, .3, .3, .9, .9, .9, mixc(c, '#000000', .12));
            p.put('gem', -.7, .26, .4, .8, .7, .8, mixc(c, WHITE, .08));
            p.pop();
            break;
        }
        case 'cactus': {
            const c = mixc('#4f8a4a', WHITE, r0 * .12);
            p.put('cyl', 0, .85, 0, .5, 1.7, .5, c);
            p.put('ball', 0, 1.7, 0, .5, .4, .5, c);
            for (const q of [-1, 1]) {
                p.push().move(q * .42, .7 + (q > 0 ? .25 : 0), 0);
                p.put('cyl', 0, .32, 0, .28, .7, .28, c);
                p.put('ball', 0, .66, 0, .28, .24, .28, c);
                p.box(-q * .2, 0, 0, .4, .24, .24, c);
                p.pop();
            }
            p.put('gem', 0, 1.95, 0, .22, .22, .22, '#f08ab0');
            break;
        }
        case 'palm': {
            let y = 0, q = 0;
            for (let i = 0; i < 5; i++) {
                p.put('cyl', q, y + .24, 0, .32 - i * .02, .5, .32 - i * .02, i % 2 ? '#8a6238' : '#7a5430');
                y += .46;
                q += .08;
            }
            for (let i = 0; i < 6; i++) {
                p.push().move(q, y + .1, 0).ry(i * 1.047).rx(.5);
                p.box(0, 0, .55, .36, .08, 1.1, i % 2 ? '#4f9a4a' : '#5fae54');
                p.move(0, -.14, 1.1).rx(.5);
                p.box(0, 0, .2, .26, .07, .6, '#4a8f46');
                p.pop();
            }
            for (let i = 0; i < 3; i++)
                p.put('ball', q + Math.cos(i * 2.1) * .2, y - .08, Math.sin(i * 2.1) * .2, .24, .24, .24, '#6a4526');
            break;
        }
        case 'stack': {
            const cs = ['#b8324a', '#2f5aa8', '#2f8a5a', '#e0b04a', '#4a3a5e'], n = 2 + Math.floor(r0 * 5);
            for (let i = 0; i < n; i++) {
                const c = cs[(i + Math.floor(r0 * 17)) % 5];
                p.push().move(Math.sin(i * 2.3 + x) * .08, .2 + i * .4, Math.cos(i * 1.7 + z) * .07).ry(i * .5);
                p.put('cyl', 0, 0, 0, 2.2, .38, 2.2, c);
                for (let j = 0; j < 8; j++) {
                    p.push().ry(j * .7854);
                    p.box(1.08, 0, 0, .14, .385, .34, '#efe6d6');
                    p.pop();
                }
                p.put('cyl', 0, .18, 0, 1.5, .04, 1.5, mixc(c, WHITE, .2));
                p.pop();
            }
            break;
        }
        case 'die':
            p.push().move(0, .75, 0);
            dieBlock(p, 1.5, r0 > .5 ? '#b8324a' : '#efe6d6', 0, r0 > .5 ? '#fff6e8' : '#2a2634');
            p.pop();
            break;
        case 'building': {
            const h = 1.8 + r0 * 2.6, c = mixc(th.alt, WHITE, .04 + r0 * .1);
            p.box(0, h / 2, 0, 2.2, h, 2, c);
            p.box(0, h + .05, 0, 2.3, .12, 2.1, mixc(c, '#000000', .3));
            p.box(0, h + .14, 0, 1.9, .08, 1.7, mixc(c, '#000000', .16));
            p.box(.5, h + .36, -.2, .7, .5, .6, mixc(c, WHITE, .1));
            for (let yy = .6; yy < h - .4; yy += .6)
                for (let i = -1; i <= 1; i++) {
                    const on = Math.sin(yy * 31 + i * 17 + x * 5) > .72;
                    p.box(i * .6, yy, 1.01, .3, .28, .04, on ? (i + Math.round(yy) & 1 ? th.lamp : th.glow) : mixc(th.base, '#10141f', .62), on ? .16 : 0);
                }
            break;
        }
    }
}
/** A little flying dragon, bird or bug, facing +z. */
function flierAt(p, t, o) {
    const em = o.em || 0;
    p.box(0, 0, 0, .24, .24, .52, o.body, em);
    p.box(0, .12, .34, .24, .24, .24, o.head || o.body, em);
    for (const s of [-1, 1]) {
        p.box(s * .09, .16, .46, .06, .06, .04, o.eye || '#ffe14a', 2);
        if (o.horn) {
            p.push().move(s * .08, .26, .28).rx(-.6);
            p.put('pyr', 0, .08, 0, .07, .2, .07, o.horn);
            p.pop();
        }
        p.push().move(s * .1, .08, 0).rz(s * (.15 + Math.sin(t * 11) * .7));
        p.box(s * .28, 0, 0, .46, .05, .34, o.wing, em + .15);
        p.move(s * .48, 0, -.04).rz(s * Math.sin(t * 11 - .6) * .5);
        p.box(s * .2, 0, 0, .4, .04, .24, o.wing, em + .25);
        p.pop();
    }
    if (o.beak) {
        p.push().move(0, .08, .48).rx(1.57);
        p.put('pyr', 0, .06, 0, .1, .18, .1, o.beak);
        p.pop();
    }
    for (let i = 0; i < 3; i++)
        p.box(Math.sin(t * 6 + i) * .04, -.02 - i * .03, -.36 - i * .18, .16 - i * .04, .1, .2, o.tail || o.body, em);
}
function sentryAt(p, yaw, col, fire, t) { for (let i = 0; i < 3; i++) {
    p.push().ry(i * 2.094).rz(.5);
    p.box(.16, .12, 0, .1, .5, .1, IRON);
    p.pop();
} p.put('cyl', 0, .4, 0, .34, .14, .34, STEEL); p.push().move(0, .6, 0).ry(yaw); p.move(0, 0, fire > 0 ? -.08 : 0); p.box(0, 0, 0, .4, .28, .42, '#6a6a80'); p.box(0, .16, -.04, .3, .06, .3, col, .7); p.box(0, 0, .22, .12, .08, .02, '#ff4a4a', 2); for (const s of [-1, 1]) {
    p.box(s * .13, -.02, .38, .09, .09, .42, '#2a2a34');
    p.box(s * .13, -.02, .6, .11, .11, .05, col, fire > 0 ? 2.6 : 1);
} p.pop(); }
function drawUnit(p, u, t, col, evo) {
    const kind = u.kind === 'dron' ? u.k : u.kind;
    if (u.kind === 'sent' || u.kind === 'turret') {
        p.at(u.x, 0, u.z, 0, 1.15);
        if (u.k === 'sky') {
            p.ry(u.yaw);
            person(p, { top: '#5a6a3a', legs: '#3a4626', arm: -1.4, arm2: -1.2 });
            p.put('cyl', 0, 1.16, 0, .44, .16, .44, '#4a5830');
            p.box(.1, .7, .4 + (u.fire > 0 ? -.06 : 0), .08, .1, .7, '#22222c');
            if (u.fire > 0)
                p.put('gem', .1, .7, .82, .2, .2, .2, '#fff0a0', 2.4);
        }
        else
            sentryAt(p, u.yaw, col, u.fire, t);
        return;
    }
    if (u.kind === 'air') {
        p.at(u.x, u.y, u.z, u.yaw, 1.5);
        p.rz(-.35);
        if (u.k === 'knight')
            flierAt(p, t, { body: '#c8954a', wing: '#f0e0c0', head: '#f8f4ea', beak: '#ffb02e', eye: '#2a1a10' });
        else
            planeAt(p, col, t);
        return;
    }
    if (u.kind === 'cloud') {
        p.at(u.x, u.y + Math.sin(t * 2 + u.q) * .1, u.z, 0, 1.9);
        const hot = u.fire > 0 ? .8 : .05;
        puff(p, '#4a5070', hot);
        p.move(.1, .18, -.08);
        puff(p, '#6a7298', hot);
        return;
    }
    if (u.kind === 'knight') {
        if (u.y < -1)
            return;
        p.at(u.x, 0, u.z, u.yaw, 1.05);
        const hit = u.fire > 0;
        if (hit)
            p.move(0, 0, .12);
        person(p, { skin: '#d8dce8', top: '#aab4c8', legs: '#6a7286', hair: '#aab4c8', eye: '#14121a', wide: 1.15, arm: hit ? -.5 : -1.9, arm2: -.9, held: () => { p.rx(1.4); swordAt(p, .75, GOLD, .15); }, held2: () => { p.box(0, -.04, .1, .36, .46, .07, col); p.box(0, -.04, .14, .06, .36, .02, WHITE, .15); } });
        p.box(0, 1.3, -.04, .08, .16, .34, col, .1);
        return;
    }
    p.at(u.x, u.y, u.z, u.yaw, kind === 'forge' ? .95 + u.evo * .06 : 1.15);
    switch (kind) {
        case 'fire':
            flierAt(p, t, { body: '#ff7a1f', wing: '#ffc23a', tail: '#ff4a1a', em: .5, beak: '#fff0b0' });
            p.put('pyr', 0, .34, .3, .1, .22, .1, '#ffe14a', 1.2);
            break;
        case 'thorn':
            flierAt(p, t, { body: '#e03a9a', wing: '#ff7ad0', tail: '#3fae52', horn: '#3fae52', em: .1 });
            break;
        case 'hawk':
            flierAt(p, t, { body: '#7a5230', wing: '#9a6a3a', head: '#f0e8d8', beak: '#ffb02e' });
            break;
        case 'grave':
            if (evo[0] === 0 && evo[1] === 0) {
                p.m = p.m.map(q => q * 1.5);
                flierAt(p, t, { body: BONE, wing: '#c8ccb4', eye: '#7fffc8', horn: '#8a8e78' });
            }
            else {
                const b = Math.sin(t * 4 + u.q) * .06;
                p.box(0, .1 + b, 0, .4, .36, .36, '#b8ffe0', .5);
                p.box(0, -.16 + b, -.02, .46, .26, .4, '#8affd0', .4);
                for (let i = 0; i < 3; i++)
                    p.box(-.14 + i * .14, -.36 + Math.sin(t * 7 + i) * .05, -.02, .11, .2, .3, '#6fe3b4', .35);
                for (const s of [-1, 1])
                    p.box(s * .09, .12 + b, .19, .08, .1, .03, '#06140e');
            }
            break;
        case 'blade':
            p.move(0, -.5 + Math.abs(Math.sin(t * 5 + u.q)) * .3, 0).rx(.25);
            person(p, { skin: '#2a2438', top: '#1c1828', legs: '#15121f', hair: '#1c1828', eye: col, arm: -2.2 + Math.sin(t * 12) * .8, arm2: -1, held: () => p.box(0, -.1, .34, .06, .06, .8, '#e8eeff', .4) });
            p.box(0, .86, -.3, .12, .08, .5, col, .5);
            break;
        case 'venom':
            flierAt(p, t * 2.2, { body: '#3a4a20', wing: '#c8ffd8', eye: '#ff3a3a', head: '#2a3818', tail: '#8aa030' });
            break;
        case 'swarm':
            flierAt(p, t * 2, { body: '#ffc23a', wing: '#e8f8ff', head: '#3a2a10', eye: '#ff6a3a', em: .1 });
            for (let i = 0; i < 2; i++)
                p.box(0, 0, -.08 - i * .16, .26, .26, .07, '#201408');
            break;
        case 'forge':
            robot(p, col, t, { big: 1.15, walk: u.tgt ? .5 : .2 });
            break;
        case 'plasma':
            p.box(0, 0, 0, .34, .18, .4, '#3a2030');
            p.box(0, .02, .2, .2, .08, .03, '#ff3d6e', 2.2);
            for (const a of [-1, 1])
                for (const b of [-1, 1]) {
                    p.box(a * .28, .06, b * .26, .26, .05, .06, STEEL);
                    p.push().move(a * .38, .12, b * .28).ry(t * 24 * a);
                    p.box(0, 0, 0, .4, .02, .06, '#dfe6ff', .3);
                    p.pop();
                }
            for (const s of [-1, 1]) {
                p.box(s * .12, -.12, .16, .07, .07, .34, '#22222c');
                p.box(s * .12, -.12, .34, .08, .08, .03, col, u.fire > 0 ? 2.6 : 1);
            }
            break;
        case 'sky':
            p.box(0, 0, .04, .44, .42, .72, col);
            p.box(0, .06, .38, .36, .26, .16, '#8fe0ff', .7);
            p.box(0, .06, -.62, .14, .14, .7, col);
            p.box(0, .22, -.92, .06, .34, .18, col, .3);
            p.push().move(.1, .16, -.94).rx(t * 20);
            p.box(0, 0, 0, .03, .4, .06, '#dfe6ff');
            p.pop();
            p.box(0, .3, 0, .08, .16, .08, STEEL);
            p.push().move(0, .4, 0).ry(t * 16);
            p.box(0, 0, 0, 1.7, .03, .12, '#2a2a34');
            p.box(0, 0, 0, .12, .03, 1.7, '#2a2a34');
            p.pop();
            for (const s of [-1, 1]) {
                p.box(s * .2, -.3, .02, .06, .06, .7, STEEL);
                p.box(s * .28, -.04, .2, .08, .08, .4, '#22222c');
                p.box(s * .28, -.04, .42, .1, .1, .03, '#ffe27a', u.fire > 0 ? 2.6 : .3);
            }
            break;
        case 'mimic':
            p.box(0, 0, 0, .34, .3, .4, '#ff8ad8');
            p.box(0, .06, .21, .26, .14, .02, '#fff0c0', .4);
            for (const s of [-1, 1]) {
                p.push().move(s * .18, .1, 0).rz(s * (.2 + Math.sin(t * 16) * .5));
                p.box(s * .2, 0, 0, .36, .04, .26, '#8fe0ff');
                p.pop();
            }
            p.push().move(0, 0, -.26).rz(t * 5);
            p.box(0, 0, 0, .34, .1, .06, GOLD, .2);
            p.pop();
            p.put('pyr', 0, .3, 0, .2, .26, .2, '#5ad8ff');
            break;
        case 'knight':
            for (let i = 0; i < 9; i++)
                p.m[i] *= 1.5;
            flierAt(p, t, { body: '#c0392b', wing: '#ff8a4a', head: '#d84a34', eye: '#ffe14a', horn: '#f4e8c8', tail: '#a02a20' });
            break;
        case 'puppet':
            p.move(0, -.4, 0);
            for (const s of [-1, 1])
                p.box(s * .12, 1.5, 0, .015, .8, .015, '#f4f0e8');
            person(p, { skin: '#e8c08a', top: col, legs: '#3a2450', hair: '#8a3a20', arm: -1.6 + Math.sin(t * 5) * .6, arm2: -1.6 - Math.sin(t * 5) * .6 });
            break;
        case 'school':
            p.move(0, -.3, 0);
            robot(p, col, t, { big: .7 });
            break;
        default:
            p.ry(t * 2);
            p.put('gem', 0, 0, 0, .3, .4, .3, col, 1.2);
            p.box(0, 0, 0, .6, .05, .1, WHITE, .4);
    }
}
/** Seven overlapping blocks that read as a rough ball. */
function ballAt(p, r, a, b, em = 0) { for (const [w, h, d] of [[.94, .56, .56], [.56, .94, .56], [.56, .56, .94], [.78, .78, .6], [.6, .78, .78], [.78, .6, .78]])
    p.box(0, 0, 0, w * r * 2, h * r * 2, d * r * 2, a, em * .3); for (const [x, y, z] of [[.36, .24, .12], [-.24, -.36, .24], [.12, .36, -.24], [0, -.12, .46], [-.4, .1, -.2]])
    p.box(x * r * 2, y * r * 2, z * r * 2, r * .4, r * .4, r * .4, b, em); }
function tornadoAt(p, t, h, w, col, bits) { for (let l = 0; l < 10; l++) {
    const r = (.12 + l * .1) * w, q = l / 10;
    p.push().move(Math.sin(t * 3 + l * .55) * .12 * (1 + q), .12 + q * h, Math.cos(t * 3 + l * .55) * .12 * (1 + q)).ry(t * (11 - l * .7) + l);
    for (let i = 0; i < 4; i++) {
        p.ry(1.5708);
        p.push().ry(.3);
        p.box(r, 0, 0, .14, h * .085, r * 1.55, (l + i) % 2 ? mixc(col, WHITE, .6) : col, .3);
        p.pop();
    }
    p.pop();
} for (let i = 0; i < 6; i++) {
    const a = t * 6 + i * 1.047, q = ((t * .5 + i / 6) % 1);
    p.push().move(Math.cos(a) * (.3 + q) * w, .2 + q * h, Math.sin(a) * (.3 + q) * w).rx(a).rz(a);
    p.box(0, 0, 0, .18, .18, .06, bits, .3);
    p.pop();
} }
function drawMover(p, m, t) {
    switch (m.kind) {
        case 'tor': {
            const gold = m.k === 'mint';
            p.at(m.x, 0, m.z, 0, 1);
            tornadoAt(p, t + m.id, 2.6, 1.05, gold ? GOLD : TD[m.k].color, gold ? '#fff0b0' : '#7a5a3a');
            R.ring(m.x, m.z, 1.3, TD[m.k].color, .6, .12, 7);
            break;
        }
        case 'wave': {
            p.at(m.x, 0, m.z, m.yaw, 1);
            const up = Math.min(1, m.t * 1.4);
            for (let j = 0; j < 10; j++) {
                const a = -1.15 + j * .4, r = .72;
                p.box(0, (.74 + Math.sin(a) * r) * up, -.1 - Math.cos(a) * r, 2.5 - j * .1, .28 * up, .34, ['#1f4fc0', '#2a6ae0', '#3f8cff'][j % 3], .2);
            }
            for (let i = -4; i <= 4; i++) {
                p.box(i * .27, (1.14 + Math.sin(t * 8 + i) * .08) * up, .4, .24, .22, .24, '#eaf6ff', .5);
                p.box(i * .27, (1.46 + Math.sin(t * 6 + i * 2) * .06) * up, .1, .26, .16, .26, WHITE, .4);
            }
            break;
        }
        case 'rock':
            p.at(m.x, .78, m.z, m.yaw, 1).rx(t * 7);
            ballAt(p, .74, m.k === 'frost' ? '#e8f6ff' : m.k === 'fire' ? '#4a221a' : '#9a7e54', m.k === 'frost' ? '#bfe4f6' : m.k === 'fire' ? '#ff6a1f' : '#6f5836', m.k === 'fire' ? 1.2 : 0);
            break;
        case 'bones': {
            const w = Math.sin(t * 9 + m.id) * .6;
            p.at(m.x, Math.abs(Math.sin(t * 9 + m.id)) * .06, m.z, m.yaw, 1.25);
            for (const s of [-1, 1]) {
                p.push().move(s * .1, .4, 0).rx(w * s);
                p.box(0, -.18, 0, .08, .38, .08, BONE);
                p.box(0, -.37, .05, .1, .06, .18, BONE);
                p.pop();
            }
            p.box(0, .66, 0, .08, .5, .08, BONE);
            for (let i = 0; i < 3; i++)
                p.box(0, .56 + i * .13, .02, .36 - i * .02, .06, .2, BONE);
            for (const s of [-1, 1]) {
                p.push().move(s * .24, .82, 0).rx(s > 0 ? -1.6 - w * .6 : w * .7);
                p.box(0, -.2, 0, .07, .42, .07, BONE);
                if (s > 0) {
                    p.move(0, -.42, 0).rx(1.5);
                    p.push().move(0, 0, .04);
                    swordAt(p, .7, '#7fffc8', .3);
                    p.pop();
                }
                p.pop();
            }
            p.push().move(0, 1.08, 0);
            skullAt(p, .36, '#7fffc8');
            if (m.n > 4) {
                p.box(0, .2, -.02, .42, .16, .4, '#5a6a7a');
                p.put('pyr', 0, .36, 0, .1, .22, .1, '#ff4d5e', .4);
            }
            p.pop();
            break;
        }
        case 'car':
            p.at(m.x, .04, m.z, m.yaw, 1.25);
            p.box(0, .24, 0, .5, .2, 1.5, '#ff2a3a', .15);
            p.box(0, .3, .5, .34, .12, .6, '#ff2a3a', .15);
            p.box(0, .42, -.1, .34, .2, .4, '#1c1a26');
            p.box(0, .46, .02, .28, .12, .1, '#8fe0ff', .9);
            p.box(0, .5, -.7, .9, .08, .26, '#f4f6ff', .1);
            p.box(0, .2, .84, .9, .06, .22, '#f4f6ff', .1);
            for (const a of [-1, 1])
                for (const b of [-.5, .5]) {
                    p.push().move(a * .36, .18, b).rx(t * 20);
                    p.box(0, 0, 0, .2, .36, .36, '#16161e');
                    p.box(a * .06, 0, 0, .1, .14, .14, '#8a8aa0');
                    p.pop();
                }
            for (const a of [-1, 1])
                p.box(a * .14, .24, -.78, .1, .1, .06, '#ffb02e', 2.4);
            break;
        case 'train':
            p.at(m.x, 0, m.z, m.yaw, 1.15);
            trainCar(p, t, m.n, m.n ? ['#3a6ea8', '#3f8a5a', '#d89a2a'][m.n % 3] : '#c8452e');
            break;
        case 'puppet': {
            const w = Math.sin(t * 8 + m.id);
            p.at(m.x, Math.abs(w) * .08, m.z, m.yaw, 1.2);
            person(p, { skin: '#8a7ab0', top: '#c77dff', legs: '#4a2e66', hair: '#3a2450', eye: '#ffe0ff', arm: -1.6 + w * .5, arm2: -1.6 - w * .5 });
            for (const s of [-1, 1])
                p.box(s * .2, 1.7, 0, .02, 1.3, .02, '#f0e0ff', .3);
            p.box(0, 2.34, 0, .56, .06, .08, '#8a5a2c');
            break;
        }
        case 'roller':
            p.at(m.x, 0, m.z, m.yaw, 1.35);
            p.push().move(0, .55, .8).rx(t * 5);
            p.push().rz(1.5708);
            p.put('cyl', 0, 0, 0, 1.1, 1.7, 1.1, '#8a8aa0');
            p.pop();
            for (let i = 0; i < 6; i++) {
                p.rx(1.047);
                p.box(0, .55, 0, 1.6, .04, .1, '#5a5a6c');
            }
            p.pop();
            p.box(0, .7, -.2, 1, .5, 1.2, '#ffb02e');
            p.box(0, 1.2, -.4, .9, .5, .7, '#ffb02e');
            p.box(0, 1.3, -.02, .7, .3, .08, '#8fe0ff', .6);
            p.box(0, 1.5, -.4, 1.1, .1, .9, '#c98a1a');
            for (const s of [-1, 1]) {
                p.box(s * .9, .56, .4, .1, .16, 1, '#4a4a5c');
                p.push().move(s * .55, .4, -.6).rx(t * 5);
                p.box(0, 0, 0, .24, .8, .5, '#16161e');
                p.box(0, 0, 0, .24, .5, .8, '#16161e');
                p.pop();
            }
            p.put('cyl', .3, 1.2, .2, .16, .6, .16, '#3a3a4a');
            break;
    }
}
/** What lies on the road: pools, spikes, walls and power-ups. */
function drawZone(p, z, t) {
    const k = z.k, fade = z.T < 900 ? Math.min(1, z.t * 1.6, (z.T - z.t) * 5 + .2) : 1, col = k === 'bubble' ? '#8fd8ff' : k === 'venom' ? '#9dff3c' : k === 'tide' ? '#3f8cff' : k === 'chrono' ? '#5affea' : k === 'light' ? '#fff3b0' : k === 'thorn' ? '#5aff6a' : k === 'swarm' ? '#ffb83a' : k === 'prism' ? '#ffb02e' : '#ff5a1a';
    switch (z.kind) {
        case 'pool': {
            const r = z.r * fade;
            p.at(z.x, 0, z.z, z.id, 1);
            R.glow(z.x, z.z, r * 1.5, col, .3);
            if (k === 'tide') {
                for (let l = 0; l < 3; l++) {
                    const q = r * (1 - l * .3);
                    R.ring(z.x, z.z, q, col, .9, .2, 5 + l, .05 + l * .01);
                }
                p.ry(-t * 4);
                for (let i = 0; i < 8; i++) {
                    const a = i * .785, q = r * (.3 + (i % 3) * .25);
                    p.box(Math.cos(a) * q, .06, Math.sin(a) * q, .3, .06, .12, i % 2 ? '#eaf6ff' : '#3f8cff', .5);
                }
            }
            else if (k === 'chrono') {
                R.ring(z.x, z.z, r, col, 1, .12, 12);
                p.ry(t * .6);
                for (let i = 0; i < 12; i++) {
                    p.push().ry(i * .5236).move(r * .92, .16 + Math.sin(t * 3 + i) * .06, 0);
                    p.box(0, 0, 0, .07, .2, .07, i % 3 ? col : WHITE, .9);
                    p.pop();
                }
            }
            else if (k === 'light') {
                R.ring(z.x, z.z, r, col, 1, .1, 0);
                R.ring(z.x, z.z, r * .7, col, .7, .1, 8);
                R.beam(z.x, z.z, r * .8, 2.4, col, .35);
            }
            else if (k === 'thorn')
                for (let i = 0; i < 9; i++) {
                    const a = i * 2.4, q = r * (.2 + (i % 4) * .22);
                    p.push().move(Math.cos(a) * q, 0, Math.sin(a) * q).rz(Math.sin(i) * .5);
                    p.box(0, .16 * fade, 0, .1, .36 * fade, .1, '#2f7a3a');
                    p.put('pyr', 0, .42 * fade, 0, .1, .22, .1, '#b8ff9a', .3);
                    p.pop();
                }
            else {
                const water = k === 'venom' || k === 'bubble' || k === 'swarm';
                p.put('cyl', 0, .025, 0, r * 2, .04, r * 2, water ? mixc(col, '#203010', .5) : '#3a1410', .1);
                p.put('cyl', 0, .05, 0, r * 1.5, .03, r * 1.5, col, water ? .45 : .9);
                for (let i = 0; i < 6; i++) {
                    const q = (t * .9 + i * .37) % 1, a = i * 2.4 + z.id, u = r * (.2 + (i % 3) * .28);
                    if (water)
                        p.box(Math.cos(a) * u, .06 + q * .3, Math.sin(a) * u, .18 * (1 - q), .18 * (1 - q), .18 * (1 - q), mixc(col, WHITE, .3), .8);
                    else {
                        p.push().move(Math.cos(a) * u, 0, Math.sin(a) * u);
                        flameAt(p, t + i, i, .22, .55 * fade);
                        p.pop();
                    }
                }
            }
            break;
        }
        case 'spikes': {
            const pod = (z.st && z.st.splash > 0) || z.pod;
            p.at(z.x, 0, z.z, z.id * 1.7, 1);
            const grow = Math.min(1, (z.born === undefined ? 9 : t - z.born) * 3);
            if (z.k === 'power')
                for (let i = 0; i < 6; i++) {
                    p.push().move(-.6 + i * .24, .12, (i % 2) * .24 - .12).ry(i);
                    for (const a of [0, 2.1, 4.2]) {
                        p.push().rz(a);
                        p.put('pyr', 0, .12, 0, .1, .26, .1, '#b8c0d0', .1);
                        p.pop();
                    }
                    p.pop();
                }
            else if (pod && z.cd) {
                p.m = p.m.map(q => q * 1.4);
                p.box(0, .28, 0, .7, .5, .6, '#e0701c');
                p.box(0, .28, 0, .54, .56, .72, '#ff8a2e');
                for (const s of [-1, 1])
                    p.put('pyr', s * .14, .36, .37, .16, .14, .04, '#fff0a0', 2);
                p.box(0, .16, .37, .3, .07, .03, '#fff0a0', 2);
                p.box(0, .62, 0, .12, .18, .12, '#3f7a2a');
            }
            else if (pod)
                for (let i = 0; i < 3; i++) {
                    const a = i * 2.1;
                    p.push().move(Math.cos(a) * .3, .2, Math.sin(a) * .3);
                    p.put('gem', 0, 0, 0, .34 * grow, .42 * grow, .34 * grow, '#ff9a3d', .3);
                    p.put('pyr', 0, .22, 0, .14, .14, .14, '#3fae52');
                    p.pop();
                }
            else
                for (let i = 0; i < 5; i++) {
                    const a = i * 1.257;
                    p.push().move(Math.cos(a) * .34, 0, Math.sin(a) * .34).rz(-Math.cos(a) * .25);
                    p.put('pyr', 0, .24 * grow, 0, .17, .5 * grow, .17, i % 2 ? '#3ddc6a' : '#2f9a4a', .15);
                    p.pop();
                }
            break;
        }
        case 'wall': {
            const bad = z.n < 1.5 ? Math.sin(t * 30) * .04 : 0, rise = Math.min(1, (z.T - z.t) * 4);
            p.at(z.x + bad, (rise - 1) * 1.3, z.z, z.cd, 1);
            if (k === 'frost')
                for (let i = -3; i <= 3; i++) {
                    p.put('gem', i * .42, .7, (i % 2) * .12, .6, 1.8 - Math.abs(i) * .12, .6, i % 2 ? '#bfeeff' : '#7fd8ff', .25);
                }
            else if (k === 'thorn')
                for (let i = -3; i <= 3; i++) {
                    p.box(i * .42, .5, 0, .5, 1 + (i % 2) * .2, .5, i % 2 ? '#2f8f4a' : '#247a3c');
                    p.put('pyr', i * .42, 1.2, 0, .2, .3, .2, '#8dff8a', .3);
                }
            else if (k === 'grave')
                for (let i = -3; i <= 3; i++) {
                    p.push().move(i * .42, 0, 0).rz(i * .06);
                    p.box(0, .6, 0, .16, 1.2, .16, BONE);
                    p.put('pyr', 0, 1.34, 0, .2, .3, .2, BONE);
                    p.pop();
                    if (i % 2)
                        p.box(i * .42, .6, .06, .5, .12, .12, '#c8ccb4');
                }
            else if (k === 'prism')
                for (let i = -2; i <= 2; i++)
                    p.box(i * .56, .7, 0, .5, 1.3, .08, i % 2 ? '#d8e8ff' : '#e8d0ff', .5);
            else if (k === 'magnet')
                for (let i = -2; i <= 2; i++)
                    p.box(i * .56, .7, 0, .5, 1.3, .08, i % 2 ? '#8fe0ff' : '#5ab8ff', .4);
            else if (k === 'forge' || k === 'power') {
                for (const s of [-1, 1])
                    p.box(s * 1.4, .7, 0, .3, 1.4, .4, '#4a4a5c');
                for (let i = 0; i < 3; i++) {
                    p.box(0, .28 + i * .42, 0, 2.7, .3, .22, k === 'power' ? '#8a5a2c' : '#7a7a92');
                    for (let j = -3; j <= 3; j += 2)
                        p.box(j * .34, .28 + i * .42, .12, .34, .1, .02, '#ffcf3a', .5);
                }
            }
            else if (k === 'hawk')
                for (const s of [-1, 1]) {
                    p.push().move(s * .7, .5, 0);
                    for (const a of [.8, -.8]) {
                        p.push().rz(a);
                        p.box(0, 0, 0, .16, 1.4, .16, WOOD);
                        p.pop();
                    }
                    p.pop();
                }
            else {
                for (let i = -2; i <= 2; i++)
                    for (let j = 0; j < 2; j++)
                        p.box(i * .56 + (j % 2) * .2, .3 + j * .52, 0, .54, .48, .5 - j * .06, (i + j) % 2 ? '#8a8078' : '#a09688');
            }
            break;
        }
        case 'glue':
            p.at(z.x, 0, z.z, z.id, 1);
            for (let i = 0; i < 4; i++)
                p.put('cyl', Math.sin(i * 2) * .7, .03 + i * .004, Math.cos(i * 2) * .5, 2 - i * .2, .04, 1.8 - i * .2, i % 2 ? '#e8c83a' : '#ffdf6a', .12);
            R.glow(z.x, z.z, z.r * 1.2, '#ffd24a', .2);
            break;
        case 'bomb':
            p.at(z.x, 0, z.z, 0, 1);
            p.put('cyl', 0, .12, 0, .9, .22, .9, '#3a3a4e');
            p.put('cyl', 0, .26, 0, .5, .1, .5, '#22222c');
            p.put('gem', 0, .36, 0, .22, .22, .22, '#ff3b4e', Math.sin(t * 8) > 0 ? 3 : .3);
            for (let i = 0; i < 6; i++) {
                p.push().ry(i * 1.047);
                p.put('pyr', .42, .26, 0, .12, .16, .12, '#8a8aa0');
                p.pop();
            }
            R.ring(z.x, z.z, 1.1, '#ff3b4e', .5, .06, 10);
            break;
        case 'totem':
            p.at(z.x, 0, z.z, 0, 1);
            p.put('cyl', 0, .1, 0, 1, .2, 1, DARK);
            ['#8a5a2c', '#a06a34', '#7a4a24'].forEach((c, i) => { p.box(0, .48 + i * .5, 0, .5, .48, .46, c); for (const s of [-1, 1])
                p.box(s * .12, .54 + i * .5, .24, .1, .1, .03, ['#ff4d5e', '#ffd24a', '#4affc0'][i], 2); p.box(0, .38 + i * .5, .24, .24, .06, .02, '#1c120a'); });
            for (const s of [-1, 1]) {
                p.push().move(s * .3, 1.5, 0).rz(-s * .6);
                p.box(0, .2, 0, .5, .14, .1, '#ffb02e', .3);
                p.pop();
            }
            p.put('gem', 0, 2 + Math.sin(t * 3) * .06, 0, .3, .4, .3, '#ffd24a', 1.4);
            R.ring(z.x, z.z, z.r, '#ffd24a', .4, .03, 24);
            break;
        case 'post':
            R.ring(z.x, z.z, .8, '#ff9a4d', .6, .1, 6);
            break;
    }
}
function drawItem(p, it, t, th) {
    const b = Math.abs(Math.sin(t * 3 + it.id));
    p.at(it.x, 0, it.z, Math.sin(t * 1.4 + it.id) * .3, 1.2);
    if (it.kind === 'pumpkin') {
        p.m[3] *= .94 + b * .1;
        p.m[4] *= .94 + b * .1;
        p.m[5] *= .94 + b * .1;
        drawPumpkin(p);
        R.ring(it.x, it.z, .7, '#ffb02e', .6 + b * .4, .12, 0);
    }
    else {
        const on = it.n > 0, c = on ? '#7affd8' : '#3a6a64';
        p.box(0, .34, 0, .26, .68, .26, '#b8c8c0');
        p.put('cyl', 0, .8, 0, 1, .3, 1, mixc(c, '#103030', .4), on ? .3 : 0);
        p.put('cyl', 0, 1.02, 0, .66, .2, .66, c, on ? .7 : .05);
        for (let i = 0; i < 5; i++) {
            p.push().ry(i * 1.257);
            p.box(.42, .84, 0, .14, .12, .14, c, on ? 1.6 : .2);
            p.pop();
        }
        if (on) {
            R.glow(it.x, it.z, 4.6, '#7affd8', .16);
            R.ring(it.x, it.z, 5, '#7affd8', .25, .02, 0);
        }
        else
            R.ring(it.x, it.z, .7, '#7affd8', .3 + b * .3, .1, 6);
    }
}
function drawPumpkin(p) { p.box(0, .26, 0, .64, .5, .56, '#e0701c'); p.box(0, .26, 0, .5, .54, .66, '#ff8a2e'); p.box(0, .26, 0, .7, .4, .42, '#f07a22'); p.box(0, .58, 0, .12, .18, .12, '#3f7a2a'); p.box(.12, .6, 0, .24, .06, .16, '#4f9a34'); }
function drawShot(p, s, t) {
    const D = TD[s.k] || TD.forge, el = TD[s.el] || D, c = s.c || (el !== D ? el.color : D.color), yaw = Math.atan2(s.tx - s.sx, s.tz - s.sz), z = (s.big ? 1.7 : 1) * (s.sub ? .7 : 1);
    p.at(s.x, s.y, s.z, yaw, z);
    if (s.kind === 2) { // dropped from the sky
        p.move(0, .2, 0);
        const k = s.k;
        if (k === 'storm' || k === 'cards' || k === 'light') {
            p.put('gem', 0, 0, 0, .4, 1.8, .4, '#fff6c0', 2);
            R.beam(s.x, s.z, .5, 8, '#fff6c0', .5, s.y);
        }
        else if (k === 'swarm' || k === 'plasma' || k === 'forge' || k === 'sky') {
            p.push().rx(3.14);
            p.box(0, -.3, 0, .3, .7, .3, '#c8ccd8');
            p.put('pyr', 0, .2, 0, .3, .34, .3, '#ff4a3a', .5);
            for (const a of [-1, 1]) {
                p.box(a * .2, -.6, 0, .16, .24, .06, '#ff4a3a');
                p.box(0, -.6, a * .2, .06, .24, .16, '#ff4a3a');
            }
            p.pop();
            p.put('pyr', 0, .9, 0, .26, .6, .26, '#ffb02e', 2);
        }
        else {
            p.rx(t * 8).rz(t * 5);
            ballAt(p, .42, k === 'frost' ? '#bfeeff' : k === 'tide' ? '#4aa8ff' : k === 'venom' ? '#8ae02a' : k === 'earth' ? '#8f6d42' : '#4a221a', c, k === 'earth' ? 0 : 1.4);
        }
        R.orb(s.x, s.y + .4, s.z, 1.1, c, .5);
        return;
    }
    if (s.kind === 3) {
        p.move(0, 0, 0).ry(t * 16);
        const wind = s.k === 'gale';
        p.put('cyl', 0, 0, 0, .3, .1, .3, wind ? c : '#2a2a3a', wind ? .6 : 0);
        for (let i = 0; i < 3; i++) {
            p.ry(2.094);
            p.box(.4, 0, .06, .6, .07, .2, wind ? mixc(c, WHITE, .5) : '#e8eeff', wind ? .7 : .25);
            p.push().move(.72, 0, .12).rz(-1.57);
            p.put('pyr', 0, .08, 0, .2, .28, .07, WHITE, .5);
            p.pop();
        }
        R.orb(s.x, s.y, s.z, .7, c, .3);
        return;
    }
    switch (s.k) {
        case 'fire':
            p.rx(t * 9);
            p.put('gem', 0, 0, 0, .34, .34, .34, '#ffb52e', 1.8);
            p.put('gem', 0, 0, 0, .2, .46, .2, '#fff0b0', 2);
            break;
        case 'blade':
            p.ry(t * 18);
            for (let i = 0; i < 4; i++) {
                p.ry(1.5708);
                p.push().move(.2, 0, 0).rz(-1.57);
                p.put('pyr', 0, .06, 0, .16, .34, .06, '#eef2ff', .4);
                p.pop();
            }
            p.put('cyl', 0, 0, 0, .16, .08, .16, c, 1);
            break;
        case 'dice':
            p.rx(t * 9).rz(t * 7);
            dieBlock(p, .34, s.big ? GOLD : '#ff3db8', .35);
            break;
        case 'frost':
            p.rx(1.5708);
            p.put('gem', 0, 0, 0, .2, .7, .2, '#bff2ff', 1);
            break;
        case 'earth':
            p.rx(t * 6);
            ballAt(p, .26, '#9a7e54', '#6f5836');
            break;
        case 'cards':
        case 'ace':
            p.rx(-.6).rz(t * 14);
            cardFace(p, .3, true, .6);
            break;
        case 'venom':
            p.rx(t * 5);
            p.put('gem', 0, 0, 0, .36, .4, .36, '#9dff3c', .7);
            p.put('gem', .12, .1, 0, .16, .16, .16, '#d8ff8a', .9);
            break;
        case 'mint':
            p.ry(t * 14);
            p.push().ry(1.57);
            coinUp(p, .42);
            p.pop();
            break;
        case 'grave':
            p.rx(Math.sin(t * 10) * .3);
            skullAt(p, .34, '#7fffc8');
            break;
        case 'swarm':
        case 'forge':
            p.rx(s.k === 'forge' ? 1.57 : 1.7);
            p.box(0, 0, 0, .13, .4, .13, '#c8ccd8');
            p.put('pyr', 0, .28, 0, .15, .18, .15, '#ff4a3a', .6);
            p.put('pyr', 0, -.3, 0, .12, -.24, .12, '#ffc23a', 2);
            break;
        case 'sky':
            p.rx(2.6);
            p.put('cyl', 0, 0, 0, .22, .4, .22, s.kind === 1 ? '#2a2e3a' : '#ffe9a0', s.kind === 1 ? 0 : 1.4);
            p.put('pyr', 0, .28, 0, .22, .2, .22, '#ff4a3a', .6);
            break;
        case 'lady':
            p.ry(t * 4);
            p.put('gem', -.09, .06, 0, .22, .26, .14, '#ff5aa8', 1);
            p.put('gem', .09, .06, 0, .22, .26, .14, '#ff5aa8', 1);
            p.put('pyr', 0, -.12, 0, .3, -.26, .12, '#ff5aa8', 1);
            break;
        case 'hawk':
            p.box(0, 0, 0, .1, .1, .5, '#ffe9a0', 1.6);
            break;
        case 'plasma':
            p.box(0, 0, 0, .12, .12, .46, '#ff6a9a', 1.8);
            break;
        case 'bubble':
            p.put('ball', 0, 0, 0, .44, .44, .44, '#bfeaff', .4);
            p.box(.1, .12, .12, .09, .09, .06, WHITE, .8);
            break;
        case 'bandit':
            p.ry(t * 12);
            coinUp(p, .4);
            break;
        default:
            p.rx(t * 9);
            p.put('gem', 0, 0, 0, .26, .26, .26, c, 1.5);
    }
    if (el !== D)
        p.put('gem', 0, 0, 0, .3, .3, .3, el.color, 1.4);
    R.orb(s.x, s.y, s.z, (s.big ? .8 : .45) * (s.sub ? .7 : 1), c, s.k === 'earth' || s.k === 'grave' ? .15 : .5);
}
// PROTOTYPE - NOT FOR PRODUCTION. How every tower looks, and what each evolution adds to it.
const TS = 1.25; // how big towers are drawn
const GOLD = '#ffd24a', BONE = '#e0e4cc', ICE = '#bfeeff', IRON = '#3a3a4e', WHITE = '#ffffff', BLACK = '#0b0912';
/** Repeat something in a circle. Inside, +x points outward. */
function around(p, n, r, spin, y, fn) { for (let i = 0; i < n; i++) {
    p.push().ry(spin + i * 6.2832 / n).move(r, y, 0);
    fn(i);
    p.pop();
} }
/** A blocky person, feet at y = 0, about 1.2 tall. arm and arm2 swing the right and left arm (0 hangs down, -1.5 points forward). */
function person(p, o) {
    const w = o.wide || 1, skin = o.skin || '#d9a07a';
    for (const s of [-1, 1])
        p.box(s * .11 * w, .18, 0, .16 * w, .36, .18, o.legs || '#24222e');
    p.box(0, .58, 0, .42 * w, .46, .28, o.top);
    for (const s of [-1, 1]) {
        p.push().move(s * .28 * w, .76, 0).rx((s > 0 ? o.arm : o.arm2) || 0);
        p.box(0, -.18, 0, .14 * w, .42, .16, o.top);
        p.box(0, -.4, 0, .13 * w, .12, .15, skin);
        p.move(0, -.42, 0);
        if (s > 0 && o.held)
            o.held();
        if (s < 0 && o.held2)
            o.held2();
        p.pop();
    }
    p.box(0, .97, 0, .34, .32, .32, skin);
    if (o.hair) {
        p.box(0, 1.14, -.02, .38, .1, .38, o.hair);
        p.box(0, 1.02, -.15, .38, .26, .08, o.hair);
    }
    for (const s of [-1, 1])
        p.box(s * .08, .99, .165, .07, .07, .02, o.eye || '#15121c', o.eye ? 2 : 0);
}
function dieBlock(p, s, col, em = .25, dot = WHITE) { p.box(0, 0, 0, s, s, s, col, em); const q = s / 2 + .005, d = s * .18, o = s * .28; const pip = (ax, sg, a, b) => ax === 0 ? p.box(sg * q, a, b, .02, d, d, dot, 1.2) : ax === 1 ? p.box(a, sg * q, b, d, .02, d, dot, 1.2) : p.box(a, b, sg * q, d, d, .02, dot, 1.2); pip(1, 1, 0, 0); for (const a of [-o, o]) {
    pip(0, 1, a, a);
    pip(0, -1, a, -a);
    for (const b of [-o, o]) {
        pip(2, 1, a, b);
        pip(1, -1, a, b);
    }
    for (const b of [-o, 0, o])
        pip(2, -1, a, b);
} pip(0, 1, 0, 0); }
function coinUp(p, r, col = GOLD) { p.push().rx(1.5708); p.put('cyl', 0, 0, 0, r, .1, r, col, .35); p.put('cyl', 0, 0, 0, r * .72, .13, r * .72, '#fff0b0', .3); p.pop(); p.box(0, 0, 0, r * .12, r * .5, .16, '#a8741a'); p.box(0, r * .12, 0, r * .3, r * .09, .16, '#a8741a'); p.box(0, -r * .12, 0, r * .3, r * .09, .16, '#a8741a'); }
function coinStack(p, h, r = .2) { for (let i = 0; i < h; i++)
    p.put('cyl', (i % 2) * .02, .04 + i * .07, 0, r, .05, r, i % 2 ? GOLD : '#e0a52a', .35); }
function cardFace(p, w, red, em = .3) { p.box(0, 0, 0, w, w * 1.45, .03, '#f4f1ff', em); p.push().rz(.785); p.box(0, 0, .02, w * .3, w * .3, .02, red ? '#ff2a4a' : '#1a1626', red ? .8 : 0); p.pop(); p.box(0, 0, -.02, w * .84, w * 1.25, .01, '#b0203a', .2); }
function skullAt(p, s, eye) { p.box(0, 0, 0, s, s * .8, s * .9, BONE); p.box(0, -s * .48, s * .1, s * .6, s * .24, s * .6, '#c8ccb4'); for (const q of [-1, 1])
    p.box(q * s * .24, 0, s * .46, s * .24, s * .26, s * .04, eye, 1.8); p.box(0, -s * .2, s * .46, s * .12, s * .14, s * .03, BLACK); }
function swordAt(p, L, col, em = .5) { p.box(0, L * .55, 0, L * .13, L * .8, L * .04, '#eef2ff', em); p.put('pyr', 0, L, 0, L * .13, L * .18, L * .04, WHITE, em); p.box(0, L * .14, 0, L * .42, L * .07, L * .09, col, .6); p.box(0, 0, 0, L * .08, L * .24, L * .08, '#4a2e1a'); }
function gearAt(p, r, col, hub, spin) { p.push().ry(spin); p.put('cyl', 0, 0, 0, r * 2, .14, r * 2, col); for (let i = 0; i < 8; i++) {
    p.ry(.7854);
    p.box(r * 1.08, 0, 0, r * .36, .15, r * .34, col);
} p.put('cyl', 0, 0, 0, r * .8, .18, r * .8, hub, 1.1); p.pop(); }
function puff(p, col, em = .05) { p.box(0, 0, 0, .5, .3, .4, col, em); p.box(-.28, -.04, .04, .34, .24, .32, col, em); p.box(.28, -.02, -.03, .36, .26, .34, col, em); p.box(.06, .16, 0, .3, .2, .28, col, em); p.box(-.08, -.04, .2, .3, .2, .2, col, em); }
function planeAt(p, col, t) { p.box(0, 0, 0, .2, .2, .8, '#d8dce8'); p.box(0, .02, .06, 1, .05, .24, col, .35); p.box(0, .02, -.36, .42, .04, .14, col, .35); p.box(0, .14, -.36, .05, .22, .14, col, .35); p.box(0, .1, .16, .14, .1, .2, '#8fe0ff', .8); p.push().move(0, 0, .43).rz(t * 30); p.box(0, 0, 0, .5, .06, .02, '#22222c'); p.pop(); for (const s of [-1, 1])
    p.box(s * .48, .02, .06, .05, .06, .1, s < 0 ? '#ff3b4e' : '#3dffa0', 2.4); }
function robot(p, col, t, o = {}) { const b = o.big || 1, w = Math.sin(t * 8) * (o.walk || 0); for (const s of [-1, 1]) {
    p.push().move(s * .15 * b, .42, 0).rx(w * s);
    p.box(0, -.18, 0, .15 * b, .4, .18, STEEL);
    p.box(0, -.38, .05, .18 * b, .08, .28, IRON);
    p.pop();
} p.box(0, .66, 0, .54 * b, .46, .38, col); p.box(0, .7, .2, .2, .16, .03, '#fff6c0', 1.6); p.box(0, 1.0, 0, .3, .22, .28, STEEL); p.box(0, 1.01, .15, .24, .07, .02, '#ff4a4a', 2.4); for (const s of [-1, 1]) {
    p.push().move(s * .38 * b, .8, 0).rx(-1.2);
    p.box(0, -.14, 0, .18, .36, .2, IRON);
    p.box(0, -.42, 0, .16, .3, .16, o.gun === false ? STEEL : '#22222c');
    p.box(0, -.6, 0, .1, .06, .1, col, 1.4);
    p.pop();
    p.box(s * .38 * b, .88, 0, .24, .16, .3, col);
} }
function flameAt(p, t, i, w, h, hot = '#ffb52e', cool = '#ff5a1a') { const s = .5 + .5 * Math.sin(t * 7 + i * 1.7); p.put('pyr', 0, h * .4 + s * h * .12, 0, w, h * (.7 + s * .45), w, i % 2 ? hot : cool, 1.4); }
function wingPair(p, col, t, n, len, em = .25) { for (const s of [-1, 1]) {
    p.push().move(s * .18, 0, 0).rz(s * (.35 + Math.sin(t * 2.4) * .14));
    for (let i = 0; i < n; i++)
        p.box(s * (len * .5 + i * .03), .02 + i * .15, -i * .02, len - i * .05, .13, .06, col, em + i * .05);
    p.pop();
} }
/** A chest with teeth; o is how far its lid is open. */
function chestAt(p, o, wood, trim, eye, t) {
    p.box(0, .26, 0, .96, .5, .66, wood);
    p.box(0, .5, 0, 1, .06, .7, trim, .1);
    for (const s of [-1, 1])
        p.box(s * .4, .26, 0, .12, .54, .7, trim, .1);
    p.box(0, .53, .02, .8, .04, .54, '#5a1424');
    p.push().move(0, .56, .2).rx(.2 + Math.sin(t * 3) * .1);
    p.box(0, 0, .22, .3, .06, .56, '#ff6a8a');
    p.pop();
    for (let i = -3; i <= 3; i++)
        p.put('pyr', i * .125, .62, .31, .11, .18, .08, WHITE);
    p.push().move(0, .56, -.33).rx(-o);
    p.box(0, .15, .33, .98, .26, .68, mixc(wood, WHITE, .08));
    p.box(0, .31, .33, .84, .1, .54, wood);
    for (const s of [-1, 1])
        p.box(s * .4, .18, .33, .12, .32, .72, trim, .1);
    p.box(0, .05, .67, 1, .09, .05, trim, .1);
    for (let i = -3; i <= 3; i++)
        p.put('pyr', i * .125, -.06, .6, .11, -.18, .08, WHITE);
    for (const s of [-1, 1]) {
        p.box(s * .22, .42, .5, .25, .24, .18, WHITE);
        p.box(s * .22, .41, .6, .11, .14, .03, eye);
    }
    p.pop();
}
/** A knight's helmet and shoulders. */
function helmAt(p, col, plume) { p.box(0, 0, 0, .5, .3, .34, col); for (const s of [-1, 1])
    p.box(s * .3, .06, 0, .2, .22, .32, mixc(col, BLACK, .2)); p.box(0, .34, 0, .36, .36, .36, mixc(col, WHITE, .25)); p.box(0, .35, .18, .28, .07, .03, '#14121a'); p.box(0, .26, .19, .05, .2, .03, mixc(col, BLACK, .3)); p.box(0, .58, -.05, .09, .16, .36, plume, .1); }
/** One car of a train, facing +z. n 0 is the engine, the rest are carriages. */
function trainCar(p, t, n, col, sleek = false) {
    p.box(0, .17, 0, .48, .12, 1.1, '#2c2834');
    for (const s of [-1, 1])
        for (const z of [-.36, 0, .36]) {
            p.push().move(s * .27, .15, z).rz(1.5708);
            p.put('cyl', 0, 0, 0, .28, .09, .28, '#1c1a24');
            p.put('cyl', 0, -s * .05, 0, .12, .03, .12, GOLD, .15);
            p.pop();
        }
    if (n) {
        p.box(0, .48, 0, .58, .48, 1.04, col);
        p.box(0, .32, 0, .6, .06, 1.06, GOLD, .1);
        p.box(0, .75, 0, .64, .08, 1.1, mixc(col, BLACK, .35));
        for (const s of [-1, 1])
            for (const z of [-.32, 0, .32])
                p.box(s * .295, .54, z, .02, .2, .22, '#ffe9a8', .4);
        return;
    }
    if (sleek) {
        p.box(0, .46, -.16, .58, .5, .8, col);
        p.push().move(0, .42, .22).rx(1.5708);
        p.put('pyr', 0, .34, 0, .58, .68, .5, col);
        p.pop();
        p.box(0, .62, .2, .46, .14, .14, '#8fe0ff', .3);
        p.box(0, .34, -.16, .6, .07, .82, '#3a8ae0', .15);
        for (const s of [-1, 1])
            p.box(s * .295, .56, -.2, .02, .14, .6, '#8fe0ff', .3);
        p.box(0, .3, .74, .14, .1, .06, '#fff6c8', .9);
        return;
    }
    p.push().move(0, .5, .16).rx(1.5708);
    p.put('cyl', 0, 0, 0, .5, .84, .5, col);
    for (const y of [-.2, .1, .4])
        p.put('cyl', 0, y, 0, .53, .05, .53, GOLD, .1);
    p.put('cyl', 0, .44, 0, .4, .06, .4, '#2c2834');
    p.pop();
    p.box(0, .62, -.38, .58, .66, .42, mixc(col, BLACK, .2));
    p.box(0, .98, -.38, .7, .08, .56, '#2c2834');
    for (const s of [-1, 1])
        p.box(s * .295, .74, -.38, .02, .22, .24, '#ffe9a8', .4);
    p.put('cyl', 0, .88, .38, .18, .34, .18, '#2c2834');
    p.put('cyl', 0, 1.06, .38, .3, .1, .3, '#2c2834');
    p.put('cyl', 0, .82, .04, .18, .16, .18, GOLD, .15);
    p.box(0, .74, .56, .14, .14, .08, '#fff6c8', .9);
    p.put('pyr', 0, .2, .62, .5, .28, .34, '#c03a2a');
    for (let i = 0; i < 3; i++) {
        const q = (t * .8 + i / 3) % 1, w = .14 + q * .2;
        p.put('ball', 0, 1.16 + q * .6, .38 - q * .6, w, w, w, '#eceaf0');
    }
}
/** The main figure. v is 0 before evolving, 1 on the first path, 2 on the second. */
function figure(p, k, v, L) {
    const { t, f, yaw, c, hi, n } = L, bob = Math.sin(t * 2.2 + p.p[0]) * .06, rec = f > 0 ? -.12 : 0;
    const B = (x, y, z, w, h, d, col, em = 0) => p.put('box', x, y, z, w, h, d, col, em), C = (y, r, h, col, em = 0, x = 0, z = 0) => p.put('cyl', x, y, z, r, h, r, col, em), G = (x, y, z, w, h, col, em = 0) => p.put('gem', x, y, z, w, h, w, col, em), Y = (x, y, z, w, h, col, em = 0) => p.put('pyr', x, y, z, w, h, w, col, em);
    switch (k + v) {
        // ---- fire
        case 'fire0':
            C(.12, .5, .24, '#3a1a10');
            C(.3, .8, .16, '#5a2614');
            for (let i = 0; i < 7; i++) {
                const a = i * 2.4, r = i ? .2 : 0;
                p.push().move(Math.cos(a) * r, .36, Math.sin(a) * r);
                flameAt(p, t, i, i ? .24 : .42, i ? .5 : .9);
                p.pop();
            }
            break;
        case 'fire1': {
            p.ry(yaw);
            for (let i = 0; i < 4; i++) {
                B(0, .12 + i * .2, -.24 + i * .07, .44 - i * .04, .24, .42 - i * .05, i % 2 ? '#8a2a14' : '#6a1e10');
                Y(0, .32 + i * .2, -.46 + i * .07, .1, .24, c, .5);
            }
            B(0, .3, .02, .26, .5, .1, '#e0a04a');
            p.move(0, .98, .06).rx(f > 0 ? -.12 : Math.sin(t * 2) * .05);
            B(0, .06, .06, .54, .36, .5, '#9a3018');
            B(0, .04, .46, .4, .2, .42, '#b03c1c');
            p.push().move(0, -.1, .16).rx(f > 0 ? .55 : .18);
            B(0, -.05, .28, .36, .1, .5, '#6a1e10');
            for (const s of [-1, 1])
                for (let i = 0; i < 3; i++)
                    Y(s * .15, .03, .2 + i * .14, .06, .1, WHITE, .2);
            p.pop();
            for (const s of [-1, 1]) {
                B(s * .2, .17, .3, .12, .09, .1, '#ffe14a', 2);
                B(s * .1, .15, .68, .06, .05, .04, '#ff5a1a', 2);
                p.push().move(s * .2, .22, -.1).rx(-.8).rz(-s * .3);
                Y(0, .24, 0, .14, .56, '#1c1214');
                p.pop();
            }
            if (f > 0)
                for (let i = 0; i < 5; i++)
                    G(Math.sin(t * 30 + i) * .05 * i, -.08, .72 + i * .24, .2 + i * .07, .26 + i * .07, i % 2 ? '#ffb52e' : '#ff5a1a', 1.6);
            break;
        }
        case 'fire2':
            C(.14, 1.02, .28, '#3a2420');
            C(.4, .8, .28, '#4a2c24');
            C(.66, .58, .26, '#38211c');
            C(.8, .44, .08, '#ff7a1a', 1.3);
            around(p, 5, .36, .3, .42, i => { p.rz(.42); B(0, -.06 - (i % 2) * .06, 0, .06, .56, .13, i % 2 ? '#ff8a1f' : '#ff4a10', 1.1); });
            for (let i = 0; i < 5; i++) {
                const q = (t * .7 + i / 5) % 1, a = i * 2.5;
                B(Math.cos(a) * q * .5, .86 + Math.sin(q * 3.14) * .8, Math.sin(a) * q * .5, .15 * (1.1 - q), .15 * (1.1 - q), .15 * (1.1 - q), '#ffb52e', 1.6);
            }
            break;
        // ---- blade
        case 'blade0':
            C(.08, .6, .16, IRON);
            B(0, .5, 0, .15, .9, .15, '#565672');
            B(0, .62, 0, .22, .08, .22, c, .6);
            p.move(0, 1.04 + bob, 0).ry(t * (f > 0 ? 14 : 3));
            C(0, .36, .14, '#2a2a3a');
            C(.02, .2, .2, c, .9);
            for (let i = 0; i < 3; i++) {
                p.ry(2.094);
                B(.38, 0, .05, .6, .06, .2, '#dfe6ff', .12);
                p.push().move(.7, 0, .1).rz(-1.57);
                Y(0, .1, 0, .18, .3, WHITE, .3);
                p.pop();
            }
            break;
        case 'blade1':
            C(.34, .58, .62, '#2c2c40');
            C(.2, .64, .08, c, .8);
            C(.6, .62, .08, c, .8);
            B(0, .86, 0, .4, .36, .4, '#5a5a78');
            Y(0, 1.14, 0, .34, .26, '#4a4a64');
            p.push().ry(yaw);
            B(0, .86, .21, .32, .07, .03, c, 2.2);
            p.pop();
            for (const [y, sp, m] of [[.38, 5, 4], [.7, -7, 3]]) {
                p.push().move(0, y, 0).ry(t * sp);
                for (let i = 0; i < m; i++) {
                    p.ry(6.283 / m);
                    p.push().rx(.3);
                    B(.58, 0, 0, .5, .05, .2, '#e8eeff', .15);
                    p.push().move(.82, 0, 0).rz(-1.57);
                    Y(0, .06, 0, .2, .22, WHITE, .4);
                    p.pop();
                    p.pop();
                }
                p.pop();
            }
            break;
        case 'blade2':
            p.ry(yaw);
            B(0, .24, 0, .6, .44, .6, IRON);
            B(0, .24, .31, .4, .1, .02, c, 1);
            for (const s of [-1, 1]) {
                B(s * .26, .62, .1, .1, .3, 1.05, '#565672');
                B(s * .26, .8, .1, .05, .05, 1.05, c, 1.2);
            }
            p.move(0, .66, .2 + rec * 2).ry(t * 12);
            C(0, .34, .1, '#2a2a3a');
            C(0, .2, .14, c, 1.4);
            for (let i = 0; i < 5; i++) {
                p.ry(1.2566);
                p.push().move(.28, 0, 0).rz(-1.57);
                p.put('pyr', 0, .06, 0, .22, .34, .06, '#eef2ff', .3);
                p.pop();
            }
            break;
        // ---- dice
        case 'dice0':
            p.move(0, .68 + bob, 0).ry(t * 1.1).rx(t * .8 + (f > 0 ? 3 : 0));
            dieBlock(p, .72, '#ff3db8');
            break;
        case 'dice1':
            p.move(0, .72, 0).ry(t * 1.1);
            for (const s of [-1, 1]) {
                p.push().move(s * .36, Math.sin(t * 2.4 + s) * .14, 0).rx(t * 1.3 * s + (f > 0 ? 3 : 0)).rz(t * .7);
                dieBlock(p, .54, s > 0 ? '#ff3db8' : '#f4f1ff', .25, s > 0 ? WHITE : '#ff1f8a');
                p.pop();
            }
            break;
        case 'dice2':
            around(p, 6, .4, .4, 0, i => coinStack(p, 2 + i % 3, .26));
            coinStack(p, 5, .4);
            p.move(0, .88 + bob, 0).ry(t * .9).rx(.6 + (f > 0 ? t * 9 : 0)).rz(.6);
            dieBlock(p, .64, '#ffc42e', .3);
            break;
        // ---- frost
        case 'frost0':
            for (let i = 0; i < 6; i++) {
                p.push().ry(i * 1.047 + .3).rz(-.5);
                G(.08, .34, 0, .26, .75, '#4fb8f0', .25);
                p.pop();
            }
            G(0, .65 + bob, 0, .42, 1.2, '#8fe9ff', .35);
            break;
        case 'frost1':
            for (let i = 0; i < 5; i++) {
                p.push().ry(i * 1.257).rz(-.8);
                G(.1, .34, 0, .2, .5, '#6fc8f0', .2);
                p.pop();
            }
            for (let i = 0; i < 9; i++) {
                const q = (t * .35 + i / 9) % 1, a = t * 2 + i * 2.1;
                B(Math.cos(a) * (.5 - q * .1), .1 + q * 1.3, Math.sin(a) * (.5 - q * .1), .1, .1, .1, WHITE, .5);
            }
            p.move(0, .9 + bob, 0).ry(t * .7);
            for (let i = 0; i < 6; i++) {
                p.rz(1.0472);
                B(.3, 0, 0, .56, .09, .09, '#dff6ff', .6);
                for (const s of [-1, 1]) {
                    p.push().move(.38, 0, 0).rz(s * .9);
                    B(.12, 0, 0, .24, .07, .07, ICE, .5);
                    p.pop();
                }
            }
            G(0, 0, 0, .3, .3, c, 1);
            break;
        case 'frost2':
            p.ry(yaw);
            around(p, 4, .34, .785, 0, () => { p.rz(.3); B(0, .2, 0, .12, .5, .12, '#2a4a6a'); });
            B(0, .48, 0, .34, .24, .5, '#35587c');
            p.push().move(0, .68, .12);
            for (const s of [-1, 1]) {
                p.push().ry(s * .5);
                B(s * .32, 0, 0, .6, .1, .12, '#4fb8f0', .2);
                G(s * .62, 0, 0, .14, .3, c, .8);
                p.pop();
            }
            p.pop();
            p.move(0, .76, .2 + rec * 3);
            B(0, 0, 0, .13, .13, 1.2, '#8fe9ff', .4);
            p.push().move(0, 0, .72).rx(1.5708);
            G(0, 0, 0, .28, .6, WHITE, .8);
            p.pop();
            break;
        // ---- gale
        case 'gale0':
            B(0, .4, 0, .16, .8, .16, '#d8ffe8');
            p.move(0, .75 + bob, 0);
            for (let l = 0; l < 3; l++) {
                p.push().ry(t * (6 - l) * (l % 2 ? -1 : 1));
                p.move(0, l * .16, 0);
                for (let i = 0; i < 3; i++) {
                    p.ry(2.094);
                    p.push().rx(.35);
                    B(.36 - l * .04, 0, 0, .5 - l * .05, .06, .2, l % 2 ? '#e8fff4' : '#5effb0', .4);
                    p.pop();
                }
                p.pop();
            }
            break;
        case 'gale1':
            for (let l = 0; l < 9; l++) {
                const r = .1 + l * .062;
                p.push().move(Math.sin(t * 3 + l * .5) * .05 * (1 + l * .1), .06 + l * .16, Math.cos(t * 3 + l * .5) * .05).ry(t * (9 - l * .6) + l);
                for (let i = 0; i < 4; i++) {
                    p.ry(1.5708);
                    p.push().ry(.3);
                    B(r, 0, 0, .1, .1, r * 1.5, (l + i) % 2 ? '#dffff0' : c, .35);
                    p.pop();
                }
                p.pop();
            }
            for (let i = 0; i < 3; i++) {
                const a = t * 5 + i * 2.1;
                B(Math.cos(a) * .55, .5 + i * .3, Math.sin(a) * .55, .1, .1, .1, '#7a5a3a');
            }
            break;
        case 'gale2':
            B(0, .5, 0, .2, 1, .2, '#c8f0e0');
            B(0, .12, 0, .5, .24, .5, '#3a6a60');
            p.move(0, 1, 0).ry(yaw);
            B(0, 0, 0, .26, .26, .5, '#4a8a7c');
            p.move(0, 0, .3).rz(t * (f > 0 ? 14 : 3.5));
            C(0, .01, .01, c);
            G(0, 0, 0, .24, .24, c, 1.4);
            for (let i = 0; i < 4; i++) {
                p.rz(1.5708);
                B(.32, 0, 0, .5, .12, .05, '#dffff2', .2);
                B(.58, .12, 0, .16, .3, .05, '#f4fffa', .3);
                B(.5, .26, 0, .12, .16, .05, c, .7);
            }
            break;
        // ---- thorn
        case 'thorn0':
            C(.15, .64, .3, '#8a4a2a');
            C(.31, .76, .1, '#a85e36');
            C(.66, .42, .66, '#2f9a4a');
            C(1.0, .34, .1, '#46c064');
            for (const s of [-1, 1]) {
                B(s * .3, .6 + s * .1, 0, .26, .15, .15, '#2f9a4a');
                B(s * .4, .74 + s * .1, 0, .15, .34, .15, '#3aae58');
            }
            around(p, 6, .22, 0, 0, i => { for (let q = 0; q < 3; q++) {
                p.push().move(0, .46 + q * .2 + (i % 2) * .08, 0).rz(-1.57);
                Y(0, .05, 0, .05, .14, '#f4ffd8', .3);
                p.pop();
            } });
            G(0, 1.12, 0, .26, .22, '#ff6aa8', .6);
            break;
        case 'thorn1':
            C(.12, .7, .24, '#5a3a22');
            B(0, .5, 0, .16, .8, .16, '#2f7a3a');
            around(p, 4, .3, .4, .28, () => { p.rz(.5); B(0, 0, 0, .5, .05, .2, '#3fae52'); });
            around(p, 3, .34, t * .3, .68, i => { B(-.16, .02, 0, .3, .08, .08, '#2f7a3a'); G(.06, -.06 + Math.sin(t * 2 + i) * .04, 0, .38, .5, '#ff9a3d', .25); Y(.06, .22, 0, .16, .14, '#3fae52'); });
            G(0, 1.1 + bob, 0, .52, .66, c, .35);
            around(p, 5, .2, 0, 1.1 + bob, () => { p.rz(-1.57); Y(0, .06, 0, .07, .16, '#fff0c0', .5); });
            Y(0, 1.46 + bob, 0, .26, .22, '#3fae52');
            break;
        case 'thorn2':
            C(.1, .8, .2, '#3a2a1c');
            for (let i = 0; i < 4; i++)
                for (let j = 0; j < 8; j++) {
                    const a = i * 1.57 + j * .55 + Math.sin(t * 1.4 + j * .4) * .12, r = .42 - j * .034;
                    B(Math.cos(a) * r, .1 + j * .13, Math.sin(a) * r, .15, .18, .15, j % 2 ? '#2f8f4a' : '#247a3c');
                    if (j % 3 === 1) {
                        p.push().move(Math.cos(a) * (r + .1), .14 + j * .13, Math.sin(a) * (r + .1));
                        G(0, 0, 0, .18, .1, '#5ad070', .1);
                        p.pop();
                    }
                }
            p.move(0, 1.12, 0).ry(yaw);
            G(0, 0, 0, .3, .3, '#2f8f4a');
            for (const s of [1, -1]) {
                p.push().move(0, .04 * s, -.1).rx(s * -(f > 0 ? .15 : .45 + Math.sin(t * 3) * .08));
                B(0, .06 * s, .26, .5, .1, .5, s > 0 ? '#e0406a' : '#b82a52', .15);
                for (let i = -2; i <= 2; i++)
                    Y(i * .11, -.02 * s, .5, .06, -.14 * s, '#fff6d8', .4);
                p.pop();
            }
            break;
        // ---- earth
        case 'earth0':
            p.ry(yaw);
            B(0, .34, 0, .7, .6, .5, '#7a5c36');
            B(0, .8, .05, .4, .34, .36, '#8f6d42');
            for (const s of [-1, 1])
                B(s * .1, .84, .24, .09, .07, .04, GOLD, 2);
            p.push().move(0, .55, 0).rx(f > 0 ? -1.2 : -2.6);
            for (const s of [-1, 1])
                B(s * .5, -.3, 0, .26, .7, .28, '#6a4e2c');
            p.pop();
            if (f <= 0)
                B(0, 1.25, -.1, .5, .42, .46, '#a48558');
            B(0, .62, 0, .72, .08, .52, '#58c24a');
            break;
        case 'earth1':
            p.ry(yaw);
            B(0, .4, -.05, .86, .66, .56, '#6a5238');
            B(0, .74, -.05, .9, .1, .6, '#58c24a');
            B(0, .96, .08, .42, .36, .4, '#8a7048');
            B(0, 1.02, .28, .34, .09, .03, '#ff9a2a', 2);
            for (const s of [-1, 1]) {
                const up = f > 0 ? 0 : .25 + .18 * Math.sin(t * 2 + s);
                B(s * .62, .62 + up * .4, .1, .24, .56, .26, '#5a452c');
                B(s * .64, .22 + up, .22, .44, .42, .46, '#7c6444');
                B(s * .64, .22 + up, .46, .3, .08, .02, c, 1.4);
            }
            around(p, 6, .62, .2, .03, () => B(0, 0, 0, .3, .05, .06, '#ff8a2a', 1.2));
            break;
        case 'earth2':
            p.ry(yaw);
            p.push().move(0, 0, -.26);
            B(0, .3, 0, .5, .5, .36, '#7a5c36');
            B(0, .68, .04, .32, .28, .3, '#8f6d42');
            for (const s of [-1, 1]) {
                B(s * .08, .71, .2, .07, .06, .03, GOLD, 2);
                B(s * .32, .5, .24, .16, .16, .5, '#6a4e2c');
            }
            B(0, .55, 0, .52, .07, .38, '#58c24a');
            p.pop();
            p.move(0, .46, .42).rx(t * 1.6);
            for (const [w, h, d] of [[.78, .46, .46], [.46, .78, .46], [.46, .46, .78], [.64, .64, .5], [.5, .64, .64], [.64, .5, .64]])
                B(0, 0, 0, w, h, d, '#9a7e54');
            for (const [x, y, z] of [[.3, .2, .1], [-.2, -.3, .2], [.1, .3, -.2], [0, -.1, .38]])
                B(x, y, z, .16, .16, .16, '#6f5836');
            break;
        // ---- hawk
        case 'hawk0':
            B(0, .14, 0, .78, .28, .78, WOOD);
            B(0, .29, 0, .86, .06, .86, '#7a4a24');
            for (const s of [-1, 1])
                B(s * .36, .42, .36, .08, .3, .08, WOOD);
            p.move(0, .3, -.05).ry(yaw);
            person(p, { top: '#5a4632', legs: '#3a2c20', arm: -1.4, arm2: -1.3, eye: c });
            B(0, 1.1, -.02, .42, .22, .42, '#4a3826');
            Y(0, 1.28, -.06, .4, .26, '#4a3826');
            B(.12, .74, .42 + rec, .07, .08, 1, '#22222c');
            B(.12, .84, .3 + rec, .07, .08, .26, '#3a3a4a');
            B(.12, .84, .44 + rec, .06, .06, .02, c, 2.4);
            break;
        case 'hawk1':
            B(0, .14, 0, .82, .28, .82, '#3a1c1c');
            B(0, .29, 0, .9, .06, .9, '#5a2a22');
            p.push().move(0, .5, .46);
            skullAt(p, .24, c);
            for (const s of [-1, 1]) {
                p.push().move(s * .12, .08, 0).rz(-s * .7);
                Y(0, .14, 0, .08, .34, BONE);
                p.pop();
            }
            p.pop();
            p.move(0, .3, -.05).ry(yaw);
            person(p, { top: '#7a1e22', legs: '#2a1618', arm: -1.45, arm2: -1.3, eye: '#ffe14a' });
            C(1.14, .74, .05, '#2a1618', 0, 0, -.02);
            C(1.24, .4, .2, '#2a1618', 0, 0, -.02);
            C(1.2, .42, .06, c, .8, 0, -.02);
            p.box(0, .5, -.24, .5, .8, .06, '#a02028', .1);
            B(.12, .72, .5 + rec, .11, .12, 1.3, '#16161e');
            B(.12, .88, .3 + rec, .1, .12, .4, '#3a3a4a');
            B(.12, .88, .52 + rec, .1, .1, .02, '#ff3a3a', 2.4);
            B(.12, .72, 1.18 + rec, .16, .16, .14, '#3a3a4a');
            break;
        case 'hawk2':
            B(0, .14, 0, .78, .28, .78, '#4a4234');
            C(.3, .66, .08, '#8a7a4a');
            p.move(0, .3, -.1).ry(yaw);
            person(p, { top: '#6a5a2a', legs: '#3a3020', arm: -1.35, arm2: -1.35, hair: '#3a2416' });
            B(0, 1.0, .17, .3, .12, .06, '#2a2a30');
            for (const s of [-1, 1])
                B(s * .08, 1.0, .21, .1, .09, .02, '#8fffe0', 2);
            for (const s of [-1, 1]) {
                B(s * .28, .72, .42 + (s * Math.sin(t * 14) > 0 ? rec : 0), .07, .08, .9, '#22222c');
                B(s * .28, .72, .84, .1, .1, .1, c, f > 0 ? 2.4 : .5);
                B(s * .28, .6, .3, .1, .2, .16, '#4a4234');
            }
            break;
        // ---- storm
        case 'storm0':
            B(0, .5, 0, .14, 1, .14, '#34344a');
            for (let i = 0; i < 4; i++)
                C(.18 + i * .22, .56 - i * .09, .1, i % 2 ? '#c9822e' : '#7a5a2a', i % 2 ? .25 : 0);
            G(0, 1.2, 0, .5, .5, '#fff08a', f > 0 ? 2.4 : 1);
            if (Math.sin(t * 13 + p.p[0] * 3) > .2) {
                const a = t * 9 % 6.28;
                p.line(p.w(0, 1.2, 0), p.w(Math.cos(a) * .5, .7, Math.sin(a) * .5), .05, '#fff6b0', 2);
            }
            break;
        case 'storm1':
            B(0, .34, 0, .16, .68, .16, '#34344a');
            for (let i = 0; i < 3; i++)
                C(.14 + i * .2, .62 - i * .1, .1, i % 2 ? '#c9822e' : '#7a5a2a', i % 2 ? .25 : 0);
            G(0, .8, 0, .34, .34, '#fff08a', 1);
            p.push().move(0, 1.42 + bob, 0);
            puff(p, '#4a5070', .04);
            p.push().move(.12, .2, -.1);
            puff(p, '#6a7298', .06);
            p.pop();
            p.pop();
            if (Math.sin(t * 9) > -.3) {
                const j = Math.sin(t * 31) * .2;
                p.line(p.w(j, 1.3, 0), p.w(-j, 1.08, .1), .06, '#fff6b0', 2.2);
                p.line(p.w(-j, 1.08, .1), p.w(0, .86, 0), .06, '#fff6b0', 2.2);
            }
            break;
        case 'storm2':
            C(.1, .9, .2, '#24303e');
            C(.5, .2, .8, '#34465a');
            for (let i = 0; i < 4; i++)
                C(.26 + i * .17, .34, .07, '#c9822e', .3);
            around(p, 10, .42, t * .6, 1.02, i => B(0, 0, 0, .2, .2, .3, i % 2 ? '#9ab8d0' : '#6a8aa4'));
            G(0, 1.24, 0, .4, .5, c, 1.2);
            around(p, 3, .52, .5, 0, i => { B(0, .4, 0, .12, .8, .12, '#34465a'); G(0, .88, 0, .2, .26, '#e8fbff', 1); if (Math.sin(t * 11 + i * 2) > .1)
                p.line(p.w(0, .88, 0), p.w(-.5, 1.06, 0), .05, '#dff6ff', 2); });
            break;
        // ---- tide
        case 'tide0':
            C(.14, .8, .28, '#2a4a7a');
            C(.29, .66, .04, '#4aa8ff', .6);
            p.ry(yaw);
            p.push().move(0, .75 + bob, 0);
            B(0, 0, 0, .42, .42, .42, '#3f8cff', .3);
            B(0, 0, 0, .52, .2, .52, '#8fd0ff', .3);
            p.pop();
            p.push().move(0, .75, rec).rx(1.2);
            B(0, .35, 0, .07, 1, .07, GOLD, .2);
            for (const a of [-.2, 0, .2])
                Y(a, .98, 0, .1, .36, '#ffe9a0', .6);
            B(0, .8, 0, .48, .07, .07, GOLD, .2);
            p.pop();
            break;
        case 'tide1':
            p.ry(yaw);
            C(.1, .95, .2, '#2a4a7a');
            C(.21, .8, .04, '#4aa8ff', .5);
            for (let j = 0; j < 10; j++) {
                const a = -1.1 + j * .4, r = .5 - j * .012;
                B(0, .68 + Math.sin(a) * r + Math.sin(t * 3) * .02, -.1 - Math.cos(a) * r, .92 - j * .05, .2, .24, ['#1f4fc0', '#2a6ae0', '#3f8cff'][j % 3], .18);
            }
            for (let i = -2; i <= 2; i++)
                B(i * .16, .96 + Math.sin(t * 5 + i) * .04, .3 + Math.abs(i) * -.02, .16, .16, .16, '#eaf6ff', .5);
            for (let i = -2; i <= 2; i++)
                B(i * .16, 1.16 + Math.sin(t * 4 + i * 2) * .04, .1, .18, .12, .18, WHITE, .4);
            break;
        case 'tide2':
            p.ry(yaw);
            for (const s of [-1, 1]) {
                p.push().move(s * .4, .24, -.05).rz(1.57);
                C(0, .48, .12, '#24384e');
                C(0, .2, .16, c, .6);
                p.pop();
            }
            B(0, .34, -.1, .56, .36, .7, '#2f5a8a');
            p.push().move(0, .74, -.24).rx(1.5708);
            C(0, .46, .56, '#3f8cff', .15);
            C(.2, .5, .06, '#8fd0ff', .4);
            C(-.2, .5, .06, '#8fd0ff', .4);
            p.pop();
            B(0, .62, .34 + rec * .4, .26, .26, .66, '#4a7aa8');
            B(0, .62, .7 + rec * .4, .36, .36, .14, '#8fb8d8');
            B(0, .62, .78 + rec * .4, .22, .22, .04, '#8ff0ff', f > 0 ? 2.4 : 1);
            break;
        // ---- cards
        case 'cards0':
            C(.08, .84, .08, '#16141e');
            C(.32, .54, .46, '#1c1926');
            C(.2, .56, .1, c, .6);
            p.move(0, .7 + bob, 0).ry(yaw);
            for (let i = -2; i <= 2; i++) {
                p.push().rz(-i * .34).move(0, .44, i * .025);
                cardFace(p, .3, i % 2 === 0);
                p.pop();
            }
            break;
        case 'cards1':
            p.ry(yaw);
            B(0, .3, -.06, .56, .46, .9, '#566a86');
            B(0, .22, 0, .5, .24, .86, '#dfe8f4');
            B(0, .44, .44, .46, .24, .3, '#6a80a0');
            B(0, .24, .5, .4, .1, .2, '#a02038');
            for (let i = -2; i <= 2; i++) {
                Y(i * .085, .33, .58, .07, -.12, WHITE, .3);
                Y(i * .085, .16, .56, .07, .1, WHITE, .3);
            }
            for (const s of [-1, 1]) {
                B(s * .24, .5, .34, .06, .09, .09, '#ff2a4a', 2);
                p.push().move(s * .32, .26, 0).rz(-s * .5);
                B(s * .16, 0, -.04, .34, .06, .24, '#566a86');
                p.pop();
            }
            p.push().move(0, .66, -.16).rx(-.5);
            Y(0, .16, 0, .2, .5, '#566a86');
            p.pop();
            C(.6, .6, .05, '#16141e', 0, 0, .18);
            C(.76, .38, .28, '#1c1926', 0, 0, .18);
            C(.68, .4, .07, c, .7, 0, .18);
            p.move(0, .98, -.3);
            for (let i = -3; i <= 3; i++) {
                p.push().rz(-i * .26).move(0, .34, i * .02);
                cardFace(p, .26, i % 2 === 0);
                p.pop();
            }
            break;
        case 'cards2': {
            C(.12, .72, .24, '#2a1440');
            C(.26, .78, .08, GOLD, .4);
            B(0, .46, 0, .54, .34, .5, '#f0e0d0');
            p.push().ry(yaw);
            for (const s of [-1, 1])
                B(s * .12, .5, .26, .1, .12, .02, c, 2);
            B(0, .36, .26, .28, .06, .02, '#ff2a4a', 1.2);
            p.pop();
            const cols = ['#ff2a4a', '#b04dff', '#3dffa0'];
            for (let i = 0; i < 3; i++) {
                p.push().ry(i * 2.094 + .5).move(.1, .66, 0);
                for (let j = 0; j < 4; j++) {
                    B(.06 + j * .13, .1 + Math.sin(j * .9) * .18, 0, .22 - j * .03, .24, .3 - j * .05, cols[i], .2);
                }
                G(.6, -.02 + Math.sin(t * 5 + i) * .05, 0, .18, .18, GOLD, 1);
                p.pop();
            }
            around(p, 5, .86, t * 1.1, .7, i => { p.ry(1.57).rz(.2); cardFace(p, .24, i % 2 === 0); });
            break;
        }
        // ---- venom
        case 'venom0':
            C(.28, .8, .5, '#26331e');
            C(.55, .9, .12, '#37452a');
            C(.6, .72, .06, '#8dff3c', .9);
            for (let i = 0; i < 5; i++) {
                const q = (t * .6 + i * .37) % 1, a = i * 2.3;
                B(Math.cos(a) * .2, .65 + q * .7, Math.sin(a) * .2, .2 * (1 - q), .2 * (1 - q), .2 * (1 - q), '#a8ff5a', 1);
            }
            for (const s of [-1, 1])
                B(s * .14, .3, .4, .14, .14, .06, '#c8ff8a', .8);
            break;
        case 'venom1':
            B(0, .46, 0, .82, .52, .74, '#cfd8b4');
            B(0, .14, .06, .54, .2, .56, '#b8c29c');
            for (let i = -2; i <= 2; i++)
                B(i * .1, .2, .35, .07, .14, .03, '#f4f8e0');
            for (const s of [-1, 1]) {
                B(s * .2, .48, .36, .24, .24, .06, '#101a08');
                G(s * .2, .48, .4, .16, .16, c, 1.8);
                B(s * .4, .3, .1, .1, .2, .4, '#b8c29c');
            }
            B(0, .34, .38, .1, .12, .04, '#101a08');
            C(.74, .72, .08, '#9aa47e');
            C(.79, .6, .05, '#9dff3c', 1);
            for (let i = 0; i < 6; i++) {
                const q = (t * .5 + i * .37) % 1, a = i * 2.3;
                B(Math.cos(a) * .22, .82 + q * .8, Math.sin(a) * .22, .2 * (1 - q), .2 * (1 - q), .2 * (1 - q), '#b8ff6a', 1);
            }
            B(.3, .8, .3, .14, .3, .14, '#9dff3c', .7);
            break;
        case 'venom2':
            C(.08, .96, .16, '#3a4030');
            for (let i = 0; i < 3; i++)
                C(.28 + i * .22, .68, .2, ['#8ae02a', '#a4f03a', '#c0ff4a'][i], .35);
            C(.9, .84, .12, '#4a5240');
            C(.98, .4, .1, '#3a4030');
            around(p, 4, .42, .785, 0, () => { B(0, .5, 0, .1, .86, .1, '#4a5240'); });
            for (let i = 0; i < 4; i++) {
                const q = (t * .5 + i / 4) % 1;
                B(Math.sin(i * 5) * .2, .2 + q * .6, .36, .1, .1, .06, '#f0ffb0', 1);
            }
            p.push().move(.5, .3, 0);
            B(0, .1, 0, .14, .5, .14, '#6a7258');
            B(-.08, .36, 0, .3, .14, .14, '#6a7258');
            p.pop();
            B(-.5, .2, .1, .2, .1, .2, '#c0ff4a', .7);
            p.push().ry(yaw);
            B(0, .96, .36, .18, .18, .5, '#6a7258');
            B(0, .96, .62, .22, .22, .06, '#d8ff6a', 1);
            p.pop();
            break;
        // ---- forge
        case 'forge0':
            B(0, .36, -.16, .78, .66, .5, '#4a3c3c');
            B(0, .72, -.16, .86, .1, .58, '#5c4c48');
            B(0, .28, .1, .38, .3, .04, '#ff7a2a', 1.3 + Math.sin(t * 6) * .2);
            B(.22, 1, -.24, .22, .56, .22, '#3a3030');
            B(.22, 1.3, -.24, .16, .06, .16, '#ff7a2a', 1);
            B(0, .12, .46, .16, .2, .16, STEEL);
            B(0, .27, .46, .4, .12, .22, '#6a6a80');
            p.push().move(.36, .44, .46).rz(.5 + Math.max(0, Math.sin(t * 5)) * -.9);
            B(-.2, 0, 0, .44, .06, .06, WOOD);
            B(-.42, 0, 0, .14, .22, .16, '#7a7a92');
            p.pop();
            break;
        case 'forge1':
            B(0, .3, -.1, .8, .56, .56, '#4a4038');
            B(0, .3, .19, .5, .2, .03, '#ff8a2a', 1.1);
            p.push().move(-.2, .62, .24).rx(1.5708);
            gearAt(p, .3, '#c9922e', '#ffb04d', t);
            p.pop();
            p.push().move(.26, .44, .26).rx(1.5708);
            gearAt(p, .2, '#a8743a', '#ffb04d', -t * 1.5);
            p.pop();
            B(0, .66, -.1, .5, .18, .44, '#5c5048');
            p.move(0, .9, -.1).ry(yaw);
            B(0, .06, 0, .4, .28, .4, '#6a6a80');
            for (const s of [-1, 1]) {
                B(s * .12, .08, .36, .1, .1, .5, '#2a2a34');
                B(s * .12, .08, .62, .12, .12, .04, c, 1.4);
            }
            G(0, .26, 0, .16, .16, '#ff4a4a', 2);
            break;
        case 'forge2':
            for (const s of [-1, 1]) {
                B(s * .52, .66, -.3, .14, 1.32, .14, '#4a4a5c');
                B(s * .52, 1.2, -.3, .18, .06, .18, c, 1.4);
            }
            B(0, 1.32, -.3, 1.2, .14, .18, '#4a4a5c');
            for (const s of [-1, 1])
                B(s * .3, 1.2, -.3, .05, .14, .05, '#6a6a80');
            p.push().move(0, .02, 0).ry(yaw * .4);
            robot(p, c, t);
            p.pop();
            if (Math.sin(t * 7) > .6)
                G(.4, .6, .2, .1, .1, '#fff6c0', 2.4);
            break;
        // ---- plasma
        case 'plasma0':
            p.ry(yaw);
            B(0, .35, 0, .5, .5, .55, '#3a2030');
            B(0, .62, -.05, .3, .14, .4, '#ff3d6e', .6);
            for (const s of [-1, 1])
                B(s * .36, .33, -.25, .18, .4, .4, '#50283c');
            p.move(0, .38, .3 + rec * .5).rz(f > 0 ? t * 25 : t);
            for (let i = 0; i < 3; i++) {
                p.rz(2.0944);
                B(.13, 0, .34, .09, .09, .7, STEEL);
                B(.13, 0, .7, .11, .11, .06, '#ff5a86', f > 0 ? 2.6 : 1);
            }
            break;
        case 'plasma1':
            p.ry(yaw);
            B(0, .3, -.1, .6, .44, .6, '#301a28');
            B(0, .62, -.14, .46, .26, .5, '#4a2638');
            p.push().move(0, .5, -.5).rx(1.5708);
            C(0, .56, .16, '#50283c');
            C(.04, .4, .14, c, 1);
            p.pop();
            for (const s of [-1, 1]) {
                B(s * .4, .5, -.1, .16, .5, .5, '#50283c');
                B(s * .49, .5, -.1, .02, .1, .4, c, 1.4);
            }
            p.move(0, .5, .2 + rec * .5).rz(f > 0 ? t * 32 : t * 1.5);
            p.push().rx(1.5708);
            C(.1, .5, .1, '#2a1a26');
            C(.62, .46, .08, '#2a1a26');
            p.pop();
            for (let i = 0; i < 6; i++) {
                p.rz(1.0472);
                B(.17, 0, .46, .1, .1, .9, '#5a5a6e');
                B(.17, 0, .92, .12, .12, .06, '#ff5a86', f > 0 ? 2.6 : .8);
            }
            break;
        case 'plasma2':
            p.ry(yaw);
            B(0, .3, -.1, .66, .4, .6, '#3a2030');
            p.push().move(0, .46, -.32).rz(1.5708);
            C(0, .5, .5, '#50283c');
            C(0, .3, .56, c, .8);
            p.pop();
            for (let i = -1; i <= 1; i++) {
                p.push().move(0, .56, 0).ry(i * .3);
                B(0, 0, .4 + rec, .2, .2, .7, '#4a4a5c');
                B(0, 0, .72 + rec, .3, .3, .2, '#2a2a34');
                B(0, 0, .83 + rec, .2, .2, .03, '#ff7a4a', f > 0 ? 2.6 : 1);
                p.pop();
            }
            B(0, .74, -.06, .3, .14, .34, c, .6);
            break;
        // ---- mint
        case 'mint0':
            B(0, .2, 0, .92, .4, .68, '#4a3a1e');
            B(0, .41, 0, 1, .06, .76, '#c9922e', .2);
            for (const s of [-1, 1])
                B(s * .4, .74, 0, .12, .7, .14, '#8a6a2a');
            B(0, 1.1, 0, .96, .14, .2, '#c9922e', .2);
            p.push().move(0, .74, 0).ry(t * 1.2);
            coinUp(p, .54);
            p.pop();
            p.push().move(.3, 0, .42);
            coinStack(p, 3);
            p.pop();
            p.push().move(-.28, 0, .44);
            coinStack(p, 2);
            p.pop();
            break;
        case 'mint1':
            B(0, .52, -.06, 1.02, 1.0, .74, '#565666');
            B(0, 1.05, -.06, 1.1, .1, .82, '#6a6a7c');
            for (const x of [-1, 1])
                for (const y of [.12, .92])
                    B(x * .44, y, .32, .1, .1, .03, '#8a8aa0');
            p.push().move(0, .52, .34).rx(1.5708);
            C(0, .8, .1, '#7c7c92');
            C(.03, .66, .1, '#50505f');
            p.pop();
            p.push().move(0, .52, .44).rz(t * .8);
            for (let i = 0; i < 4; i++) {
                p.rz(1.5708);
                B(.16, 0, 0, .32, .07, .05, GOLD, .5);
                B(.32, 0, 0, .09, .12, .07, GOLD, .6);
            }
            p.pop();
            G(0, .52, .48, .16, .16, c, .9);
            for (let i = 0; i < 4; i++)
                B((i % 2 - .5) * .36, 1.16 + (i > 1 ? .12 : 0), -.06, .3 - (i > 1 ? .1 : 0), .12, .5, GOLD, .4);
            break;
        case 'mint2':
            p.ry(yaw);
            for (const s of [-1, 1]) {
                p.push().move(s * .4, .28, -.04).rz(1.5708);
                C(0, .56, .12, '#6a4420');
                C(0, .2, .16, GOLD, .5);
                p.pop();
            }
            B(0, .34, -.1, .56, .22, .8, '#5a3a1c');
            p.move(0, .56, -.1).rx(-.3);
            p.push().rx(1.5708);
            C(-.1, .5, .4, '#c9922e', .15);
            C(.3, .42, .6, '#e0a838', .15);
            C(.62, .52, .12, GOLD, .4);
            C(-.32, .4, .1, '#a87820');
            p.pop();
            p.push().move(0, 0, .72 + rec).ry(1.57);
            coinUp(p, .3);
            p.pop();
            p.push().move(0, .3, -.1).ry(t * 2);
            coinUp(p, .34);
            p.pop();
            break;
        // ---- grave
        case 'grave0':
            C(.06, 1, .12, '#3a3024');
            B(0, .12, .16, .62, .14, .56, '#4a3c2c');
            B(0, .52, -.2, .62, .8, .18, '#70707e');
            B(0, .97, -.2, .44, .14, .18, '#7c7c8a');
            B(0, .6, -.1, .07, .4, .03, c, .9);
            B(0, .68, -.1, .26, .07, .03, c, .9);
            p.move(0, .5 + bob, .2);
            G(0, 0, 0, .34, .5, '#7fffc8', .9);
            Y(0, .3, 0, .22, .4, '#b8ffe0', .9);
            p.push().ry(yaw);
            for (const s of [-1, 1])
                B(s * .07, .02, .14, .07, .1, .06, BLACK);
            p.pop();
            break;
        case 'grave1':
            for (let i = 0; i < 7; i++) {
                p.push().ry(i * .9).move(.36, .08, 0).rz(.3);
                B(0, 0, 0, .5, .08, .08, BONE);
                B(.26, 0, 0, .12, .14, .12, BONE);
                p.pop();
            }
            B(0, .52, -.08, .1, .9, .1, BONE);
            for (let i = 0; i < 4; i++) {
                const w = .62 - i * .05;
                B(0, .3 + i * .16, .16, w, .07, .06, BONE);
                for (const s of [-1, 1])
                    B(s * w / 2, .3 + i * .16, .03, .07, .07, .28, BONE);
            }
            G(0, .54, .04, .24, .34, c, 1.4);
            B(0, .96, -.06, .7, .1, .12, BONE);
            p.push().move(0, 1.2 + bob, .02).ry(yaw);
            skullAt(p, .42, '#7fffc8');
            p.pop();
            for (const s of [-1, 1]) {
                p.push().move(s * .42, .92, 0).rx(-.9 + Math.sin(t * 3 + s) * .3);
                B(0, -.24, 0, .08, .5, .08, BONE);
                p.pop();
            }
            break;
        case 'grave2':
            p.ry(yaw);
            p.move(0, .12 + bob, 0);
            for (let i = 0; i < 4; i++)
                B(0, .1 + i * .18, 0, .62 - i * .08, .2, .5 - i * .06, i % 2 ? '#1c1626' : '#241c30');
            B(0, .92, 0, .46, .36, .44, '#1c1626');
            Y(0, 1.2, -.04, .46, .26, '#241c30');
            B(0, .92, .2, .3, .26, .06, BLACK);
            for (const s of [-1, 1])
                B(s * .08, .95, .24, .08, .06, .02, c, 2.4);
            for (const s of [-1, 1]) {
                p.push().move(s * .3, .66, .06).rx(-1.1);
                B(0, -.18, 0, .18, .4, .2, '#1c1626');
                B(0, -.42, 0, .1, .12, .1, BONE);
                p.pop();
            }
            p.push().move(.34, .5, .34).rz(f > 0 ? -.9 : -.12);
            B(0, .2, 0, .06, 1.5, .06, '#4a3420');
            B(-.26, .92, 0, .56, .1, .05, '#dfe6f0', .3);
            B(-.54, .82, 0, .18, .1, .04, '#dfe6f0', .4);
            B(-.68, .7, 0, .12, .14, .03, WHITE, .6);
            p.pop();
            break;
        // ---- beacon
        case 'beacon0':
            C(.08, .7, .16, '#24384a');
            around(p, 3, .26, 0, 0, () => { p.rz(.35); B(0, .24, 0, .1, .6, .14, '#35587c'); });
            B(0, .6, 0, .16, 1, .16, '#4a6a86');
            G(0, 1.22 + bob, 0, .4, .56, c, 1);
            p.push().move(0, 1.2, 0).rz(.25).ry(t * 1.6);
            around(p, 10, .46, 0, 0, i => B(0, 0, 0, .08, .08, .24, i % 2 ? c : '#dff6ff', .9));
            p.pop();
            break;
        case 'beacon1': {
            for (const s of [-1, 1])
                B(s * .46, .2, 0, .12, .4, .5, WOOD);
            C(.46, 1.04, .46, '#8a2e24');
            C(.28, 1.1, .08, GOLD, .3);
            C(.64, 1.1, .08, GOLD, .3);
            C(.72, .98, .06, '#f2e4c4', .1);
            around(p, 8, .54, 0, .46, () => { p.rz(.785); B(0, 0, 0, .16, .16, .04, GOLD, .3); });
            for (const s of [-1, 1]) {
                const h = Math.max(0, Math.sin(t * 6 + (s > 0 ? 0 : 3.14)));
                p.push().move(s * .5, 1.16 + h * .3, 0).rz(s * (.5 + h * .5));
                B(-s * .2, 0, 0, .5, .07, .07, '#c8a070');
                G(-s * .46, 0, 0, .18, .18, c, .7);
                p.pop();
            }
            break;
        }
        case 'beacon2':
            for (let i = 0; i < 4; i++)
                C(.16 + i * .26, .74 - i * .09, .26, i % 2 ? '#e0483c' : '#f4f0e8', .04);
            C(1.12, .62, .08, '#2a3446');
            G(0, 1.32, 0, .42, .42, '#fff6c0', 1.8);
            around(p, 4, .24, .785, 1.3, () => B(0, 0, 0, .05, .34, .05, '#2a3446'));
            C(1.5, .62, .06, '#2a3446');
            Y(0, 1.68, 0, .58, .34, '#e0483c');
            p.push().move(0, 1.32, 0).ry(t * .9);
            for (const s of [-1, 1])
                B(0, 0, s * .4, .16, .16, .5, '#fff6c0', .9);
            p.pop();
            break;
        // ---- swarm
        case 'swarm0':
            B(0, .06, 0, .7, .12, .7, '#4a3a22');
            [[.2, .66], [.4, .84], [.6, .84], [.8, .66], [.96, .4]].forEach(([y, r], i) => C(y, r, .2, i % 2 ? '#e0962a' : '#ffb42e', .08));
            p.push().ry(yaw);
            C(.46, .24, .2, BLACK, 0, 0, .36);
            B(0, .46, .46, .18, .2, .03, '#201408');
            B(0, .3, .5, .3, .05, .16, '#8a5a1c');
            p.pop();
            around(p, 2, .72, t * 1.3, .9, i => { p.move(0, Math.sin(t * 3 + i) * .1, 0); B(0, 0, 0, .22, .15, .32, '#ffcf3a', .2); B(0, 0, .02, .23, .16, .08, '#201408'); for (const s of [-1, 1])
                B(s * .18, .1, 0, .26, .02, .14, '#dff6ff', .5); });
            break;
        case 'swarm1':
            B(0, .16, 0, .5, .32, .8, '#4a4438');
            B(0, .4, 0, .86, .14, 1.3, '#5a5448');
            B(0, .48, 0, .7, .02, 1.2, '#33302a');
            for (let i = -2; i <= 2; i++)
                B(0, .5, i * .22, .05, .01, .12, '#ffe9a0', 1.2);
            B(.36, .66, -.2, .24, .4, .36, '#6a6456');
            B(.36, .78, -.01, .2, .1, .02, '#8fe0ff', 1.2);
            B(.36, .98, -.2, .04, .3, .04, STEEL);
            for (const s of [0, 1]) {
                p.push().move(-.2, .58, s * .5 - .3).ry(.2);
                B(0, 0, 0, .2, .1, .26, '#3a3428');
                B(0, .06, 0, .5, .02, .08, '#ffd98a', .6);
                B(0, 0, .14, .08, .05, .02, '#ff4a2e', 2.2);
                p.pop();
            }
            around(p, 2, .8, -t * 1.1, 1.2, i => { p.move(0, Math.sin(t * 3 + i) * .08, 0); B(0, 0, 0, .26, .14, .34, '#4c4438'); B(0, 0, .18, .12, .08, .03, '#ff4a2e', 2.2); B(0, .1, 0, .6, .03, .1, '#ffd98a', .5); });
            break;
        case 'swarm2':
            p.ry(yaw);
            C(.14, .7, .28, '#3a3428');
            B(0, .44, 0, .2, .4, .3, '#5a5448');
            p.move(0, .72, 0).rx(-.5 + (f > 0 ? .1 : 0));
            for (const s of [-1, 1]) {
                B(s * .36, 0, .05, .5, .5, .66, '#4a4438');
                B(s * .36, .27, .05, .52, .06, .68, '#ffb02e', .4);
                for (let i = 0; i < 2; i++)
                    for (let j = 0; j < 2; j++) {
                        B(s * .36 + (i - .5) * .22, (j - .5) * .2, .4, .17, .15, .04, BLACK);
                        p.push().move(s * .36 + (i - .5) * .22, (j - .5) * .2, .4).rx(1.5708);
                        Y(0, .06, 0, .12, .22, '#ff4a2e', .7);
                        p.pop();
                    }
            }
            B(0, 0, 0, .2, .3, .4, '#33302a');
            break;
        // ---- chrono
        case 'chrono0':
            B(0, .2, 0, .3, .4, .3, '#2a4a48');
            p.move(0, .85 + bob, 0).rx(-.35);
            for (let i = 0; i < 12; i++) {
                p.push().rz(i * .5236);
                B(0, .5, 0, .2, .12, .16, i % 3 ? '#b8863a' : '#ffd98a', i % 3 ? .05 : .6);
                p.pop();
            }
            B(0, 0, -.04, .74, .74, .06, '#123a38', .3);
            p.push().rz(-t * 1.5);
            B(0, .17, .04, .07, .4, .05, '#8ffff2', 1.6);
            p.pop();
            p.push().rz(-t * .3);
            B(0, .11, .04, .09, .28, .05, WHITE, 1.2);
            p.pop();
            break;
        case 'chrono1':
            C(.06, .86, .12, '#b8863a', .1);
            C(1.3, .86, .12, '#b8863a', .1);
            around(p, 4, .36, .785, 0, () => B(0, .68, 0, .08, 1.2, .08, '#8a6428'));
            p.push().move(0, .4, 0);
            Y(0, 0, 0, .56, .56, '#2a6a64', .3);
            Y(0, -.12, 0, .4, .3, '#ffd98a', .7);
            p.pop();
            Y(0, .96, 0, .56, -.56, '#2a6a64', .3);
            Y(0, 1.06, 0, .42, -.34, '#ffd98a', .7);
            B(0, .68, 0, .05, .5, .05, '#ffe9a0', 1.4);
            p.push().move(0, .68, 0).rz(.3).ry(-t * 2.2);
            around(p, 12, .62, 0, 0, i => B(0, 0, 0, .07, .1, .2, i % 3 ? c : WHITE, 1));
            p.pop();
            break;
        case 'chrono2':
            C(.1, .8, .2, '#1f3c3a');
            C(.22, .5, .06, c, .7);
            p.move(0, .86 + bob, 0);
            for (const [a, b] of [[0, 0], [1.57, 0], [0, 1.57]]) {
                p.push().rx(a).rz(b).ry(t * .8);
                around(p, 14, .54, 0, 0, i => B(0, 0, 0, .06, .06, .25, i % 2 ? c : '#dffff8', .7));
                p.pop();
            }
            p.push().rx(1.2).ry(0);
            C(0, .56, .08, '#123a38', .3);
            p.pop();
            p.push().rx(-.35).rz(-t * 2);
            B(0, .12, .06, .06, .28, .04, WHITE, 1.6);
            p.pop();
            p.push().rx(-.35).rz(-t * .5);
            B(0, .08, .06, .07, .2, .04, '#ffd98a', 1.2);
            p.pop();
            break;
        // ---- sky
        case 'sky0':
            B(0, .07, 0, 1.2, .14, .62, '#3a3e4c');
            for (let i = -2; i <= 2; i++)
                B(i * .22, .15, 0, .12, .01, .06, '#f4f6ff', .8);
            for (const s of [-1, 1])
                for (let i = -2; i <= 2; i++)
                    B(i * .24, .16, s * .28, .05, .04, .05, i % 2 ? '#ffd24a' : '#6aa8ff', 1.8);
            B(-.4, .44, -.36, .24, .6, .24, '#d8dce8');
            B(-.4, .82, -.36, .36, .2, .36, '#2a3446');
            B(-.4, .84, -.18, .3, .1, .02, '#8fe0ff', 1.2);
            B(-.4, 1.04, -.36, .03, .3, .03, STEEL);
            p.push().move(.12, .36, .04).ry(1.57).rx(-.1);
            p.m = p.m.map(q => q * .8);
            planeAt(p, c, t * .4);
            p.pop();
            break;
        case 'sky1':
            for (let i = 0; i < 4; i++) {
                const w = 1.02 - i * i * .07;
                B(0, .16 + i * .2, -.1, w, .2, .84, i % 2 ? '#5a6274' : '#6a7286');
            }
            B(0, .36, .33, .7, .6, .03, '#1a1e2a');
            B(0, .86, .3, .5, .08, .06, c, 1);
            for (const s of [-1, 1]) {
                B(s * .36, .36, .36, .08, .66, .04, '#ffcf3a', .3);
            }
            p.push().move(-.26, .16, .56).rx(1.5708);
            C(0, .18, .34, '#2a2e3a');
            Y(0, .24, 0, .18, .16, '#ff4a3a', .6);
            p.pop();
            p.push().move(.04, .16, .56).rx(1.5708);
            C(0, .18, .34, '#2a2e3a');
            Y(0, .24, 0, .18, .16, '#ff4a3a', .6);
            p.pop();
            p.push().move(.3, .16, .56).rx(1.5708);
            C(0, .18, .34, '#2a2e3a');
            Y(0, .24, 0, .18, .16, '#ff4a3a', .6);
            p.pop();
            break;
        case 'sky2':
            C(.08, 1.3, .16, '#33384a');
            C(.165, 1.14, .02, '#464c62');
            for (const s of [-1, 1])
                B(s * .2, .18, 0, .1, .02, .5, WHITE, 1);
            B(0, .18, 0, .34, .02, .1, WHITE, 1);
            around(p, 8, .58, 0, .18, i => B(0, .02, 0, .07, .05, .07, i % 2 ? c : '#ffd24a', Math.sin(t * 5 + i) > 0 ? 2 : .4));
            B(-.42, .6, -.36, .05, .9, .05, STEEL);
            p.push().move(-.42, 1, -.36).ry(Math.sin(t) * .4 + .6);
            for (let i = 0; i < 4; i++)
                B(.1 + i * .13, Math.sin(t * 5 + i) * .02, 0, .13, .2 - i * .03, .2 - i * .03, i % 2 ? WHITE : '#ff6a3a', .2);
            p.pop();
            break;
        // ---- prism
        case 'prism0':
            around(p, 3, .34, t * .4, .35, () => { p.rz(-.25); B(0, 0, 0, .1, .8, .14, '#3a2a55'); });
            p.move(0, .95 + bob, 0).ry(t * 1.2);
            G(0, 0, 0, .6, 1, ['#ff7ad0', '#c77dff', '#7ac8ff'][Math.floor(t * 1.5) % 3], f > 0 ? 1.2 : .5);
            G(0, 0, 0, .3, 1.2, WHITE, .6);
            break;
        case 'prism1':
            C(.1, .6, .2, '#3a2a55');
            B(0, .5, 0, .16, .8, .16, '#4a3870');
            p.push().move(0, 1.16 + bob, 0).ry(t);
            G(0, 0, 0, .44, .8, '#c77dff', .6);
            p.pop();
            around(p, 3, .56, t * .6, .78, i => { B(-.28, -.16, 0, .5, .07, .07, '#4a3870'); p.move(0, Math.sin(t * 2 + i * 2) * .06, 0).ry(t * 1.6); G(0, 0, 0, .36, .64, ['#ff7ad0', '#7ac8ff', '#8affb0'][i], .6); G(0, 0, 0, .16, .74, WHITE, .5); });
            break;
        case 'prism2':
            C(.12, .9, .24, '#3a2a55');
            C(.26, .7, .05, c, .8);
            B(0, .5, 0, .24, .5, .24, '#4a3870');
            p.move(0, .86, 0).ry(t * .9);
            C(0, .7, .14, '#2a1e44');
            for (const s of [-1, 1]) {
                B(s * .48, 0, 0, .4, .16, .24, '#5a4488');
                B(s * .7, 0, 0, .08, .26, .3, '#3a2a55');
                B(s * .75, 0, 0, .03, .2, .2, '#ffd0f0', 2);
            }
            G(0, .34 + bob, 0, .46, .74, c, .7);
            G(0, .34 + bob, 0, .22, .9, WHITE, .6);
            break;
        // ---- light
        case 'light0':
            p.ry(yaw);
            B(0, .4, 0, .44, .8, .34, '#e8e0c8');
            B(0, .95, 0, .3, .28, .28, '#fff6dc', .15);
            C(1.3 + bob, .5, .06, '#fff08a', 1.8);
            p.push().move(0, .66, -.14);
            wingPair(p, '#ffeeb0', t, 3, .56);
            p.pop();
            p.push().move(.36, .5, .15).rx(f > 0 ? 1.2 : .2);
            B(0, .2, 0, .07, 1.3, .07, '#ffe27a', 1.2);
            Y(0, .95, 0, .16, .3, WHITE, 1.6);
            p.pop();
            break;
        case 'light1':
            C(.1, .8, .2, '#b8ac88');
            C(.22, .6, .06, '#fff08a', .7);
            p.push().move(0, .66, -.12);
            wingPair(p, '#fff6dc', t, 4, .6, .15);
            p.pop();
            p.move(0, .26 + bob, 0).ry(t * .5);
            B(0, .5, 0, .22, .9, .07, '#fff6dc', .4);
            B(0, .5, 0, .07, .9, .09, '#fff08a', 1.2);
            Y(0, -.06, 0, .22, -.3, '#fff6dc', .5);
            B(0, .98, 0, .6, .12, .14, GOLD, .4);
            B(0, 1.18, 0, .11, .34, .11, '#8a6a2a');
            G(0, 1.4, 0, .22, .22, '#8fe0ff', 1.2);
            p.push().move(0, 1.5, 0);
            around(p, 12, .36, t, 0, () => B(0, 0, 0, .06, .06, .2, '#fff08a', 1.6));
            p.pop();
            break;
        case 'light2':
            p.ry(yaw);
            p.push().move(0, .74, -.16);
            wingPair(p, '#ffe9a0', t, 4, .66, .15);
            p.pop();
            person(p, { skin: '#f0d8b8', top: '#e8dcb0', legs: '#b89a4a', arm: f > 0 ? -2 : -.7, arm2: -.9, eye: '#8fe0ff', wide: 1.15, held: () => { p.rx(1.3); p.box(0, .3, 0, .07, 1.7, .07, '#ffe27a', .8); p.put('pyr', 0, 1.24, 0, .18, .36, .1, WHITE, 1.2); } });
            B(0, 1.14, 0, .4, .18, .4, GOLD, .3);
            B(0, 1.3, -.04, .08, .22, .34, '#ff5a5a', .3);
            p.push().move(-.34, .52, .4).rx(1.5708);
            C(0, .62, .1, '#f4ead0', .1);
            C(.04, .44, .08, GOLD, .4);
            C(.07, .2, .08, '#8fe0ff', 1);
            p.pop();
            break;
        // ---- void, straight from the notebook: spiky roots, a thin double stem, two tilted rings, a bowl with an eye, and horns
        case 'void0':
        case 'void1':
        case 'void2': {
            for (let i = 0; i < 9; i++) {
                p.push().ry(i * .698).move(.24, 0, 0).rz(.55);
                Y(0, .16, 0, .16, .62, i % 2 ? '#150a24' : '#2a1248');
                p.pop();
            }
            for (const s of [-1, 1])
                B(s * .09, .6, 0, .1, 1, .1, '#24103f');
            B(0, .6, 0, .06, .9, .06, '#a04dff', 1.1);
            const disc = (yy, r, a, e) => { p.push().move(0, yy, 0).rz(a).ry(t * .8); for (let i = 0; i < 10; i++) {
                p.ry(.6283);
                B(r, 0, 0, .12, .07, r * .5, '#6a28d0', e);
            } p.pop(); };
            disc(.95, .34, .12, .4);
            disc(1.18, .46, -.2 + Math.sin(t) * .1, .7);
            if (v === 1) {
                disc(.7, .58, .3, .8);
                disc(1.4, .74, -.14, 1);
            }
            p.move(0, 1.35 + bob, 0);
            for (let i = 0; i < 4; i++)
                C(.06 + i * .12, .28 + i * .16, .13, '#1b0c30');
            C(.53, .7, .05, '#0a0414');
            p.ry(yaw);
            if (v === 1) {
                p.push().move(0, .84, 0);
                G(0, 0, 0, .74, .74, '#030006');
                p.rz(.35).ry(t * 2);
                around(p, 12, .52, 0, 0, i => B(0, 0, 0, .1, .05, .26, i % 2 ? c : '#ffb0ff', 1.2));
                p.pop();
            }
            else {
                G(0, .58, 0, .66, .22, '#b06bff', .9);
                G(0, .62, .02, .22, .22, WHITE, f > 0 ? 2.4 : 1.3);
            }
            if (v === 2) {
                for (let i = 0; i < 10; i++) {
                    p.push().ry(i * .628).move(.36, .56, 0);
                    Y(0, .1, 0, .1, .24, '#f0e0ff', .4);
                    p.pop();
                }
                for (let i = 0; i < 4; i++) {
                    p.push().ry(i * 1.57 + .5).move(.46, .5, 0).rz(-.5 + Math.sin(t * 2 + i) * .15);
                    B(0, .22, 0, .06, .5, .06, '#4a1a5a');
                    B(0, .5, 0, .2, .2, .2, WHITE, .3);
                    B(.09, .5, 0, .04, .1, .1, '#ff1f5a', 1.8);
                    p.pop();
                }
            }
            for (const s of [-1, 1]) {
                p.push().move(s * .4, .5, 0).rz(-s * .5);
                B(0, .16, 0, .14, .4, .14, '#1b0c30');
                p.move(0, .34, 0).rz(s * 1);
                B(0, .16, 0, .11, .4, .11, '#2a1248');
                Y(0, .46, 0, .11, .26, '#c77dff', .8);
                p.pop();
            }
            break;
        }
        // ---- mimic
        case 'mimic0':
            p.ry(yaw);
            chestAt(p, f > 0 ? 1.1 : .45 + Math.sin(t * 2.4) * .1, '#8a4f24', '#e0b04a', BLACK, t);
            break;
        case 'mimic1':
            p.ry(yaw);
            chestAt(p, f > 0 ? 1.15 : .55 + Math.sin(t * 2.4) * .08, '#d89a2a', '#fff0b0', '#7a1c1c', t);
            B(0, .6, -.06, .7, .14, .36, GOLD, .2);
            for (const [x, z, h] of [[-.58, .3, 3], [.6, .26, 5], [.52, -.3, 2]]) {
                p.push().move(x, 0, z);
                coinStack(p, h);
                p.pop();
            }
            G(-.2, .74, -.02, .16, .2, '#ff4a6a', .3);
            G(.16, .76, -.1, .16, .2, '#5ad8ff', .3);
            break;
        case 'mimic2':
            p.ry(yaw);
            p.move(0, .16 + Math.abs(Math.sin(t * 5)) * .05, 0);
            for (const s of [-1, 1])
                for (const z of [-.22, .22]) {
                    B(s * .4, -.04, z, .17, .26, .17, '#5a1828');
                    Y(s * .4, -.08, z + .13, .1, .14, WHITE);
                }
            chestAt(p, f > 0 ? 1.3 : .75 + Math.sin(t * 5) * .12, '#a8283c', '#4a1828', '#ff2a2a', t);
            for (let i = -1; i <= 1; i++)
                Y(i * .3, 1.02, -.44, .16, .36, '#4a1828');
            break;
        // ---- bubble
        case 'bubble0':
            C(.24, .96, .44, '#f2ede4');
            C(.46, 1.06, .07, WHITE);
            C(.47, .88, .06, '#7fcdf0', .1);
            for (const a of [.4, 2.4, 4.4])
                p.put('ball', Math.cos(a) * .3, .52, Math.sin(a) * .3, .3, .24, .3, WHITE);
            for (const a of [.8, 2.4, 3.9, 5.5])
                B(Math.cos(a) * .42, .04, Math.sin(a) * .42, .12, .1, .12, GOLD, .1);
            p.push().ry(yaw).move(0, .5, .12).rx(f > 0 ? .8 : .3);
            B(0, .3, 0, .07, .62, .07, '#ff7ab0');
            p.move(0, .84, 0);
            for (let i = 0; i < 10; i++) {
                p.push().rz(i * .628);
                B(0, .24, 0, .17, .07, .07, '#ff7ab0');
                p.pop();
            }
            p.pop();
            for (let i = 0; i < 4; i++) {
                const q = (t * .35 + i / 4) % 1, w = .12 + q * .16;
                p.put('ball', Math.sin(i * 2.4 + q * 3) * .36, .6 + q, Math.cos(i * 2.4 + q * 3) * .36, w, w, w, '#c8ecff', .3);
            }
            break;
        case 'bubble1':
            C(.2, .92, .4, '#f4a8cc');
            C(.45, .8, .12, WHITE);
            C(.72, .64, .42, '#a8dcf4');
            C(.98, .56, .1, WHITE);
            C(1.14, .42, .22, '#f4a8cc');
            p.put('ball', 0, 1.36, 0, .4, .4, .4, '#c8ecff', .25);
            p.ry(yaw);
            for (const s of [-1, 1]) {
                p.push().move(s * .32, .76, .16 + rec).rx(1.5708);
                C(.1, .2, .4, '#d878a8');
                C(.32, .3, .08, GOLD, .15);
                p.pop();
                p.put('ball', s * .32, .76, .58, .22, .22, .22, '#c8ecff', .3);
            }
            break;
        case 'bubble2': {
            p.ry(yaw);
            C(.1, .7, .2, '#2a5a7a');
            p.move(0, .72 + bob, 0);
            const w = f > 0 ? 1.06 : .92;
            p.put('ball', 0, 0, 0, w, w * .92, w, '#ffa04a');
            p.put('ball', 0, -.1, .06, w * .86, w * .74, w * .9, '#fff0d0');
            for (let i = 0; i < 12; i++) {
                p.push().ry(i * 2.4).rz(.5 - (i % 4) * .4).move(w * .48, 0, 0).rz(-1.5708);
                Y(0, .06, 0, .1, .2, '#e0782a');
                p.pop();
            }
            for (const s of [-1, 1]) {
                B(s * .26, .2, .34, .2, .2, .12, WHITE);
                B(s * .26, .2, .41, .09, .12, .03, BLACK);
                p.push().move(s * .5, -.04, 0).rz(s * (.3 + Math.sin(t * 6) * .3));
                B(s * .12, 0, 0, .28, .08, .24, '#ff7a3a');
                p.pop();
            }
            p.push().move(0, -.06, .46).rx(1.5708);
            C(0, .26, .12, '#e0783a');
            C(.06, .16, .04, '#5a1c10');
            p.pop();
            break;
        }
        // ---- bandit
        case 'bandit0':
        case 'bandit1':
        case 'bandit2': {
            p.ry(yaw);
            const gold = v === 1, body = gold ? '#d89a2a' : v === 2 ? '#7a2a9a' : '#b82a50', dark = gold ? '#8a5a14' : v === 2 ? '#3f1458' : '#6a1430';
            B(0, .1, 0, .98, .2, .68, dark);
            B(0, .66, -.08, .86, 1, .56, body);
            B(0, .74, .2, .74, .46, .06, '#fff6e0', .1);
            for (let i = -1; i <= 1; i++) {
                const go = f > 0 ? Math.floor(t * 14) + i + 2 : Math.floor(t * .4);
                B(i * .23, .74, .24, .2, .4, .03, WHITE, .15);
                G(i * .23, .74, .28, .15, .18, ['#ff4a5a', '#ffd24a', '#7a5aff', '#3fbf6a'][go * (f > 0 ? i + 3 : 1) % 4], .3);
            }
            B(0, .74, .27, .76, .025, .02, '#ff3a4a', .4);
            B(0, .38, .24, .6, .1, .12, dark);
            if (gold) {
                C(1.2, .86, .1, '#ffe27a', .1, 0, -.08);
                p.put('ball', 0, 1.24, -.08, .76, .56, .6, GOLD, .15);
                p.put('ball', 0, 1.56, -.08, .18, .18, .18, '#ff4a5a', .4);
            }
            else {
                B(0, 1.24, -.08, .96, .2, .66, GOLD, .1);
                for (let i = -2; i <= 2; i++)
                    B(i * .18, 1.24, .26, .1, .1, .04, Math.sin(t * 6 + i * 2) > 0 ? '#fff3c0' : '#ff8aa0', .7);
            }
            if (v === 2)
                for (const s of [-1, 1]) {
                    p.push().move(s * .3, 1.02, .3 + rec).rx(1.5708);
                    C(.1, .2, .5, '#3a3648');
                    C(.34, .26, .08, GOLD, .15);
                    p.pop();
                }
            p.push().move(.52, .62, 0).rx(f > 0 ? 1.1 : -.3);
            B(0, .22, 0, .07, .46, .07, '#c8ccd8');
            p.put('ball', 0, .5, 0, .2, .2, .2, gold ? '#fff0b0' : '#ff3a4a', .2);
            p.pop();
            break;
        }
        // ---- magnet
        case 'magnet0':
            C(.14, .72, .28, '#5a586c');
            C(.42, .26, .36, '#7a788e');
            p.move(0, .82 + bob, 0).ry(yaw);
            for (const s of [-1, 1]) {
                B(s * .32, 0, .08, .24, .28, .56, '#e0483c');
                B(s * .32, 0, .46, .26, .3, .22, '#f0f2f6');
                B(s * .22, 0, -.24, .26, .28, .24, '#e0483c');
            }
            B(0, 0, -.32, .4, .28, .24, '#e0483c');
            if (f > 0)
                for (let i = 0; i < 2; i++)
                    p.line(p.w(-.32, 0, .6), p.w(.32, Math.sin(t * 50 + i) * .2, .6 + i * .1), .05, '#9fe8ff', 1.4);
            break;
        case 'magnet1':
            C(.14, .8, .28, '#4a4460');
            for (const s of [-1, 1]) {
                B(s * .56, .5, 0, .14, .8, .2, '#6a6484');
                B(s * .56, .92, 0, .2, .1, .26, c, .3);
            }
            p.move(0, .86 + bob, 0).ry(yaw);
            p.push().rx(t * .9).rz(.5);
            for (let i = 0; i < 16; i++) {
                p.push().rz(i * .3927);
                B(0, .46, 0, .19, .1, .14, i % 8 < 4 ? '#e0483c' : '#4a8ae0');
                p.pop();
            }
            p.pop();
            p.put('ball', 0, 0, 0, .4, .4, .4, '#2a2438');
            p.put('ball', 0, 0, 0, .28, .44, .28, c, .5);
            break;
        case 'magnet2':
            p.ry(yaw);
            B(0, .16, -.1, .8, .32, .8, '#e0a83a');
            B(0, .5, -.26, .5, .44, .44, '#e8b84a');
            B(0, .56, -.02, .36, .2, .04, '#8fe0ff', .3);
            B(.26, .9, -.3, .14, 1.1, .14, '#8a6a20');
            p.push().move(.26, 1.4, -.3).ry(-.35);
            B(0, 0, .42, .12, .12, 1, '#e0a83a');
            p.pop();
            B(-.06, 1.2, .52, .03, .36, .03, '#3a3648');
            C(.94, .5, .18, '#c9822e', .1, -.06, .52);
            for (let i = 0; i < 3; i++)
                C(.88 + i * .07, .54, .03, '#ffb45a', .1, -.06, .52);
            C(.8, .58, .1, '#7a788e', 0, -.06, .52);
            if (f > 0)
                for (let i = 0; i < 3; i++)
                    p.line(p.w(-.06, .78, .52), p.w(-.06 + Math.sin(i * 2 + t * 40) * .4, .1, .52 + Math.cos(i * 2 + t * 30) * .3), .05, '#9fe8ff', 1.4);
            break;
        // ---- knight
        case 'knight0':
            C(.22, .96, .44, '#8f8b98');
            C(.56, .86, .26, '#a19dab');
            C(.74, 1, .12, '#b4b0be');
            around(p, 6, .42, 0, .88, () => p.box(0, 0, 0, .2, .2, .18, '#b4b0be'));
            p.ry(yaw);
            B(0, .26, .45, .3, .46, .1, '#5a3418');
            B(0, .5, .44, .38, .08, .1, GOLD, .15);
            p.push().move(0, .96, 0);
            helmAt(p, '#c8d0e0', '#e0483c');
            p.pop();
            p.push().move(.42, .8, .16).rx(f > 0 ? 1 : .15);
            swordAt(p, .8, GOLD, .2);
            p.pop();
            break;
        case 'knight1':
            p.ry(yaw);
            for (const s of [-1, 1]) {
                C(.5, .44, 1, '#8f8b98', 0, s * .44, -.16);
                C(1.04, .52, .12, '#b4b0be', 0, s * .44, -.16);
                Y(s * .44, 1.3, -.16, .48, .42, c);
            }
            B(0, .56, -.18, .5, 1.1, .2, '#a19dab');
            B(0, .42, -.06, .42, .8, .06, '#3a2c22');
            for (let i = -1; i <= 1; i++)
                B(i * .13, .42, -.02, .04, .8, .04, '#8a8aa0');
            for (const s of [-1, 0, 1]) {
                p.push().move(s * .36, .34, .36 - Math.abs(s) * .08).ry(s * .3);
                B(0, .04, 0, .3, .44, .07, c);
                Y(0, -.24, 0, .3, -.16, c);
                B(0, .06, .04, .05, .4, .02, WHITE, .2);
                B(0, .1, .04, .22, .05, .02, WHITE, .2);
                p.pop();
            }
            break;
        case 'knight2':
            C(.07, .96, .14, '#5a2030');
            C(.16, .8, .05, GOLD, .15);
            p.ry(yaw);
            p.move(0, .18, 0);
            person(p, { skin: '#d8dce8', top: '#c8d0e0', legs: '#7a8296', hair: '#c8d0e0', wide: 1.25, arm: f > 0 ? -2.6 : -1.5, arm2: -.6, eye: '#14121a', held: () => { p.rx(1.4); swordAt(p, 1, GOLD, .25); }, held2: () => { p.box(0, -.06, .1, .4, .5, .07, c); p.box(0, -.06, .14, .07, .4, .02, GOLD, .2); } });
            around(p, 5, .2, 0, 1.28, () => p.box(0, 0, 0, .06, .18, .1, GOLD, .3));
            B(0, .62, -.24, .52, .8, .06, '#a8243a');
            break;
        // ---- puppet
        case 'puppet0':
            p.ry(yaw);
            B(0, .1, 0, 1.12, .2, .8, '#6a4020');
            B(0, .21, 0, 1.04, .04, .72, '#8a5a2c');
            B(0, .74, -.32, 1, 1.06, .08, '#3a2450');
            for (const s of [-1, 1])
                for (let i = 0; i < 3; i++)
                    B(s * (.5 - i * .07), .72, -.2 + i * .12, .1, 1 - i * .06, .12, i % 2 ? '#a8326a' : '#c03a7a');
            B(0, 1.28, -.04, 1.16, .22, .66, '#c03a7a');
            for (let i = -2; i <= 2; i++)
                Y(i * .22, 1.13, .26, .22, -.16, GOLD, .15);
            p.push().move(Math.sin(t * 2.2) * .12, .24 + Math.abs(Math.sin(t * 4)) * .06, .06).ry(Math.sin(t * 1.6) * .5);
            for (const s of [-.1, .1])
                p.box(s, .66, 0, .015, .7, .015, '#f4f0e8');
            for (let i = 0; i < 9; i++)
                p.m[i] *= .52;
            person(p, { skin: '#e8c08a', top: c, legs: '#3a5aa0', hair: '#8a3a20', arm: -1.6 + Math.sin(t * 4) * .8, arm2: -1.6 - Math.sin(t * 4) * .8 });
            p.pop();
            break;
        case 'puppet1':
            p.ry(yaw);
            C(.1, .86, .2, '#4a2e66');
            C(.22, .7, .05, GOLD, .15);
            p.push().move(0, 1.66 + bob * .5, -.06).ry(.785);
            B(0, 0, 0, .96, .08, .12, '#9a6630');
            B(0, 0, 0, .12, .08, .96, '#9a6630');
            p.pop();
            for (const s of [-1, 1]) {
                B(s * .34, 1.24, .06, .02, .8, .02, '#f4f0e8');
                B(s * .12, 1.3, -.06, .02, .7, .02, '#f4f0e8');
                p.push().move(s * .42, .74 + Math.sin(t * 2 + s) * .08, .2).rx(f > 0 ? -.7 : 0);
                B(0, 0, 0, .3, .26, .18, '#f4f0e8');
                for (let i = 0; i < 4; i++)
                    B(-.12 + i * .08, -.2, .03, .06, .2, .09, '#f4f0e8');
                B(-s * .18, .02, .06, .08, .18, .08, '#f4f0e8');
                B(0, .18, 0, .34, .1, .22, c, .1);
                p.pop();
            }
            p.push().move(0, .62, -.06);
            B(0, -.2, 0, .44, .4, .3, c);
            B(0, .24, 0, .46, .44, .4, '#e8c08a');
            B(0, .5, -.02, .5, .14, .44, '#7a2a1c');
            for (const s of [-1, 1]) {
                B(s * .11, .3, .2, .09, .11, .03, BLACK);
                B(s * .13, .12, .2, .02, .16, .03, '#7a4a24');
            }
            B(0, .1 + (f > 0 ? -.04 : 0), .2, .22, .1, .04, '#c89a60');
            p.pop();
            break;
        case 'puppet2':
            p.ry(yaw);
            C(.08, .8, .16, '#2a1838');
            p.move(0, .16 + Math.abs(bob), 0);
            person(p, { skin: '#e0d0ea', top: '#3a2450', legs: '#241434', hair: '#c0285a', eye: c, arm: f > 0 ? -.4 : -1.9, arm2: f > 0 ? -.4 : -1.2, held: () => { p.rx(1.4); swordAt(p, .66, c, .2); }, held2: () => { p.rx(1.4); swordAt(p, .66, c, .2); } });
            B(0, .56, .16, .05, .3, .03, '#f4f0e8');
            for (const s of [-1, 1])
                B(s * .2, 1.6, 0, .02, .9, .02, '#f4f0e8');
            B(0, 2.04, 0, .6, .07, .09, '#9a6630');
            break;
        // ---- train
        case 'train0':
        case 'train1':
        case 'train2': {
            p.ry(yaw);
            B(0, .05, 0, .96, .1, 1.4, '#8a7a5e');
            for (let i = -2; i <= 2; i++)
                B(0, .11, i * .28, .84, .05, .13, '#6a4420');
            for (const s of [-1, 1])
                B(s * .24, .15, 0, .06, .06, 1.44, '#a8a8b4');
            p.move(0, .16, f > 0 ? .12 : 0);
            const sc = v === 1 ? .66 : .94;
            if (v === 1) {
                p.push().move(0, 0, -.42);
                for (let i = 0; i < 9; i++)
                    p.m[i] *= sc;
                trainCar(p, t, 1, '#3a6ea8');
                p.pop();
                p.move(0, 0, .36);
            }
            for (let i = 0; i < 9; i++)
                p.m[i] *= sc;
            trainCar(p, t, 0, v === 2 ? '#e8ecf4' : '#c8452e', v === 2);
            break;
        }
        // ---- school
        case 'school0':
            C(.04, 1.3, .08, '#7a9a5a');
            B(0, .46, -.04, 1.04, .76, .74, '#c05a40');
            B(0, .1, -.04, 1.1, .08, .8, '#e8e0d0');
            for (let i = 0; i < 4; i++)
                B(0, .86 + i * .1, -.04, 1.16, .1, .86 - i * .2, i % 2 ? '#4a5a70' : '#54667e');
            B(0, 1.22, .1, .34, .56, .34, '#e8e0d0');
            Y(0, 1.64, .1, .48, .34, '#4a5a70');
            p.push().move(0, 1.28, .28).rx(1.5708);
            C(0, .26, .03, WHITE, .15);
            p.pop();
            B(0, 1.32, .3, .025, .1, .02, BLACK);
            B(.03, 1.28, .3, .08, .025, .02, BLACK);
            B(0, .34, .34, .24, .46, .04, '#5a3418');
            for (const s of [-1, 1])
                for (const y of [.36, .62])
                    B(s * .33, y, .335, .18, .18, .03, '#ffe9a8', .4);
            p.put('ball', 0, 1.5, .3, .14, .14, .14, GOLD, .2);
            break;
        case 'school1':
            B(0, .06, 0, 1.16, .12, .9, '#e8e0d0');
            B(0, .16, 0, 1.04, .08, .8, '#d8d0c0');
            B(0, .56, -.16, .9, .72, .44, '#c8b8a0');
            for (let i = -2; i <= 2; i++)
                C(.56, .13, .74, WHITE, 0, i * .22, .24);
            B(0, .98, .02, 1.14, .12, .84, '#e8e0d0');
            for (let i = 0; i < 3; i++)
                B(0, 1.08 + i * .09, .02, 1 - i * .32, .1, .8 - i * .06, '#d8d0c0');
            B(0, .44, .07, .24, .5, .04, '#5a3418');
            p.move(0, 1.62 + bob, 0).ry(t * .7).rx(-.35);
            for (const s of [-1, 1]) {
                p.push().rz(s * .3);
                B(s * .2, 0, 0, .4, .05, .46, c);
                B(s * .2, .04, 0, .36, .04, .42, '#fff8e8', .15);
                p.pop();
            }
            break;
        case 'school2':
            C(.04, 1.3, .08, '#9a8a5a');
            p.push().move(-.22, 0, -.2);
            p.put('pyr', 0, .42, 0, .8, .84, .8, '#6a7a4a');
            B(0, .24, .3, .2, .44, .1, '#3a4426');
            p.pop();
            p.push().move(.34, 0, .22);
            B(0, .4, 0, .1, .8, .1, WOOD);
            B(0, .62, 0, .56, .1, .1, WOOD);
            p.put('cyl', 0, .5, 0, .34, .44, .34, '#d8b878');
            p.put('ball', 0, .9, 0, .32, .32, .32, '#e0c48a');
            B(0, .5, .17, .16, .16, .04, '#e0483c');
            p.pop();
            B(-.5, .7, .3, .06, 1.4, .06, WOOD);
            for (let i = 0; i < 3; i++)
                B(-.36 + i * .16, 1.22 + Math.sin(t * 4 + i) * .03, .3, .17, .3, .04, c, .1);
            break;
        // ---- heroes
        case 'ace0':
        case 'ace1':
        case 'ace2':
        case 'ace3':
            p.ry(yaw);
            person(p, { top: ['#1c5a44', '#4a2080', '#f0eef8', '#c8901c'][v], legs: ['#16141e', '#241038', '#d8d4e8', '#7a1020'][v], hair: '#2a1a12', arm: f > 0 ? -2.2 : -1.1, arm2: -.9, held: () => { p.rx(1.4); for (let i = -1; i <= 1; i++) {
                    p.push().rz(-i * .4).move(0, .16, i * .02);
                    cardFace(p, .2, i !== 0);
                    p.pop();
                } } });
            B(0, .6, .15, .16, .4, .02, '#f4f1ff');
            B(0, .74, .17, .14, .06, .03, '#ff2a4a', .6);
            B(0, 1.1, .12, .42, .05, .24, c, .9);
            B(0, 1.12, 0, .4, .06, .36, '#16141e');
            if (v === 1 || v === 2) {
                C(1.17, .6, .05, v === 1 ? '#2a1048' : '#e8e4f4');
                C(1.36, .38, .34, v === 1 ? '#2a1048' : '#e8e4f4');
                C(1.24, .4, .08, c, .8);
            }
            p.push().move(-.5, .7 + bob, .2).ry(t).rx(t);
            dieBlock(p, .2, '#ff3db8');
            p.pop();
            break;
        case 'lady0':
        case 'lady1':
        case 'lady2':
        case 'lady3':
            p.ry(yaw);
            for (let i = 0; i < 4; i++)
                B(0, .08 + i * .13, 0, .62 - i * .08, .14, .5 - i * .06, i % 2 ? ['#e0408a', '#f4e6ff', '#6a0f2c', '#e0a020'][v] : ['#ff5aa8', '#ffffff', '#a01840', '#ffd24a'][v], .06);
            p.push().move(0, .04, 0);
            person(p, { skin: '#f0c0a0', top: ['#ff6ab8', '#ffe0f4', '#8a1030', '#ffc53d'][v], legs: '#e0408a', hair: ['#ffd24a', '#ffd24a', '#20101c', '#fff6d8'][v], arm: f > 0 ? -2.2 : -1.2, arm2: -.4, held: () => p.put('gem', 0, -.14, .06, .2, .2, .2, c, 1.4) });
            B(0, .72, -.18, .44, .5, .12, GOLD, .1);
            C(1.2, .7, .05, '#c02a72', 0, 0, -.04);
            C(1.3, .36, .2, '#c02a72', 0, 0, -.04);
            for (const s of [0, 1, 2, 3]) {
                p.push().move(.22, 1.34, .14).rz(s * 1.571 + .785);
                B(.07, 0, 0, .1, .1, .04, '#3dff8a', .9);
                p.pop();
            }
            p.pop();
            break;
        case 'bruno0':
        case 'bruno1':
        case 'bruno2':
        case 'bruno3':
            p.ry(yaw);
            person(p, { skin: '#b07a52', top: ['#26262e', '#1c3a7a', '#7a1418', '#3a1a66'][v], legs: ['#1c1c22', '#14244a', '#2a0c10', '#1c0c36'][v], hair: '#15121c', wide: 1.5 + v * .12, arm: f > 0 ? -.2 : -1.6 + Math.sin(t * 2) * .1, arm2: f > 0 ? -.2 : -1.6 - Math.sin(t * 2) * .1, held: () => p.box(0, -.06, 0, .3, .24, .3, c, .35), held2: () => p.box(0, -.06, 0, .3, .24, .3, c, .35) });
            B(0, .62, .15, .18, .36, .02, '#f4f1ff');
            B(0, .62, .17, .07, .34, .02, '#ff3d3d', .4);
            B(0, 1.0, .18, .34, .09, .03, BLACK);
            B(.06, 1.02, .2, .06, .03, .01, WHITE, 1);
            break;
        case 'volt0':
        case 'volt1':
        case 'volt2':
        case 'volt3':
            p.ry(yaw);
            B(0, .62, -.24, .4, .5, .2, '#3a4a6a');
            for (const s of [-1, 1]) {
                C(1.02, .1, .4, '#c9822e', .2, s * .13, -.24);
                G(s * .13, 1.28, -.24, .16, .18, '#8fe8ff', 1.2);
            }
            if (Math.sin(t * 12) > .2)
                p.line(p.w(-.13, 1.28, -.24), p.w(.13, 1.3 + Math.sin(t * 40) * .1, -.24), .04, '#dff6ff', 2);
            person(p, { top: ['#2a5aa0', '#1c7a6a', '#c89a1c', '#4a3a66'][v], legs: ['#4a3a24', '#1c4a44', '#3a3a44', '#2a2040'][v], hair: ['#e0662a', '#e0662a', '#8fe8ff', '#f4f1ff'][v], arm: f > 0 ? -2 : -.8, arm2: -.3, held: () => { p.box(0, -.16, .04, .08, .44, .08, '#8a8aa0'); p.box(0, -.4, .04, .2, .12, .08, '#8a8aa0'); } });
            B(0, .58, .15, .3, .4, .02, '#8a5a2a');
            B(0, 1.06, .17, .34, .11, .05, '#8a5a2a');
            for (const s of [-1, 1])
                B(s * .08, 1.06, .2, .1, .08, .03, c, 1.8);
            break;
        case 'zara0':
        case 'zara1':
        case 'zara2':
        case 'zara3': {
            p.ry(yaw);
            const R1 = ['#4a2a8a', '#7a1c6a', '#1c3a8a', '#0f6a66'][v], R2 = ['#6a3fc0', '#b02c98', '#2c5ad0', '#1ca89a'][v];
            for (let i = 0; i < 4; i++)
                B(0, .08 + i * .13, 0, .64 - i * .07, .14, .54 - i * .06, i % 2 ? R1 : R2, .08);
            person(p, { skin: '#b98260', top: R2, legs: R1, hair: '#1c1424', arm: f > 0 ? -2 : -1.35, arm2: f > 0 ? -2 : -1.35, eye: v ? c : undefined });
            B(0, 1.16, -.02, .46, .16, .44, R1);
            B(0, 1.06, -.19, .46, .34, .1, R1);
            G(0, 1.16, .22, .12, .14, GOLD, .8);
            for (const s of [-1, 1])
                B(s * .2, .84, .05, .06, .06, .06, GOLD, .6);
            p.push().move(0, .82 + bob, .48);
            G(0, 0, 0, .42, .42, c, f > 0 ? 2 : .9);
            G(0, .02, 0, .2, .2, WHITE, 1.2);
            p.pop();
            break;
        }
        case 'rocco0':
        case 'rocco1':
        case 'rocco2':
        case 'rocco3': {
            p.ry(yaw);
            const T1 = ['#d8741c', '#e0b020', '#2a5a78', '#1c1a20'][v], hat = ['#ffb020', '#ffe14a', '#4dc8ff', '#c01818'][v];
            person(p, { skin: '#c08a62', top: T1, legs: ['#3a3f52', '#4a3a1c', '#1c2c3a', '#3a0c10'][v], hair: '#1c1612', wide: 1.2 + v * .08, arm: f > 0 ? -.4 : -2.4, arm2: -.5, held: () => { for (const a of [-.07, 0, .07])
                    p.box(a, -.12, .04, .07, .3, .07, '#e02a2a', .15); p.box(0, -.1, .04, .24, .05, .1, '#f0e0c0'); p.box(0, -.32, .04, .03, .12, .03, '#f0e0c0'); p.put('gem', 0, -.42, .04, .12, .12, .12, '#ffe14a', 2); } });
            C(1.14, .5, .1, hat, .15);
            B(0, 1.22, 0, .36, .16, .36, hat, .15);
            B(0, 1.2, .2, .12, .1, .04, '#fff6c0', 2);
            B(0, .56, .15, .46, .07, .03, '#fff0a0', .9);
            for (const s of [-1, 1])
                B(s * .14, .68, .15, .07, .3, .03, '#fff0a0', .9);
            B(0, .88, .17, .28, .12, .06, '#3a2416');
            break;
        }
        case 'duke0':
        case 'duke1':
        case 'duke2':
        case 'duke3': {
            p.ry(yaw);
            const coat = ['#6b4a30', '#7a5a2c', '#6a2a26', '#e6dcc4'][v], hat = ['#4a3222', '#3a2c20', '#2a1a1a', '#f2ead6'][v], gun = () => { p.box(0, -.14, .04, .07, .16, .1, '#5a3a22'); p.box(0, -.26, .04, .06, .34, .07, '#b8bcc8'); p.box(0, -.2, .06, .11, .12, .11, '#8a8f9c'); };
            person(p, { skin: '#d8a880', top: coat, legs: ['#33405a', '#33405a', '#22222c', '#8a744a'][v], hair: '#5a3a22', arm: f > 0 ? -1.9 : -1.45, arm2: v ? (f > 0 ? -1.9 : -1.45) : -.3, held: gun, held2: v ? gun : undefined });
            B(0, .62, .15, .16, .4, .02, '#e8dcc0');
            B(0, .84, .16, .3, .12, .06, ['#b8403a', '#c8902c', '#d9705a', '#b8403a'][v]);
            B(.16, .68, .16, .08, .08, .02, GOLD, .3);
            for (const s of [-1, 1])
                B(s * .17, .3, .02, .18, .36, .34, coat);
            C(1.16, .74, .05, hat);
            for (const s of [-1, 1])
                B(s * .33, 1.2, 0, .06, .08, .4, hat);
            B(0, 1.28, 0, .36, .22, .34, hat);
            B(0, 1.2, 0, .38, .06, .36, GOLD, .15);
            break;
        }
        case 'olive0':
        case 'olive1':
        case 'olive2':
        case 'olive3': {
            p.ry(yaw);
            const vest = ['#4a6a34', '#2f6a70', '#8a3a5c', '#3a3a4a'][v], apron = ['#2a3a24', '#1c3c40', '#4a1c30', '#8a6a24'][v];
            person(p, { skin: '#c8926a', top: '#f0ece0', legs: '#24262e', hair: ['#7a3a20', '#7a3a20', '#3a1c14', '#e8c878'][v], arm: f > 0 ? -2.4 : -1.5 + Math.sin(t * 6) * .25, arm2: -.9, held: () => { p.box(0, -.16, .04, .16, .26, .16, '#c4c8d2', .05); p.box(0, -.33, .04, .12, .1, .12, '#9aa0ae'); }, held2: () => { p.box(0, -.14, .06, .06, .14, .06, '#dfe8ea'); p.put('pyr', 0, -.28, .06, .22, -.16, .22, c, .25); } });
            B(0, .64, .15, .34, .34, .04, vest);
            B(0, .64, -.15, .34, .34, .04, vest);
            B(0, .86, .18, .16, .07, .04, '#b8403a');
            B(0, .34, .17, .36, .3, .03, apron);
            B(0, 1.28, -.16, .2, .2, .2, ['#7a3a20', '#7a3a20', '#3a1c14', '#e8c878'][v]);
            for (let i = -1; i <= 1; i++) {
                p.put('cyl', i * .2, .12, .46, .12, .24, .12, ['#8ac0c8', '#9fc46a', '#d98ab0'][i + 1], .12);
                p.put('cyl', i * .2, .28, .46, .05, .12, .05, '#d8d4c8');
            }
            B(0, .02, .46, .72, .05, .22, '#5a3a22');
            break;
        }
    }
}
/** The extras evolutions add, stamped on top of the figure. */
const PARTS = {
    wings: (p, n, L) => { p.ry(L.yaw).move(0, .74, -.28); wingPair(p, L.c, L.t * 1.5, 3, .62, .35); for (const s of [-1, 1]) {
        p.push().move(s * .2, .3, 0).rz(-s * .9);
        p.put('pyr', 0, .3, 0, .1, .5, .1, '#1c1214');
        p.pop();
    } },
    fwings: (p, n, L) => { p.ry(L.yaw).move(0, .8, -.3); wingPair(p, mixc(L.c, WHITE, .6), L.t, 5, .72, .3); },
    bwings: (p, n, L) => { p.ry(L.yaw).move(0, .8, -.3); for (const s of [-1, 1]) {
        p.push().move(s * .16, 0, 0).rz(s * (.4 + Math.sin(L.t * 3) * .2));
        p.box(s * .36, .16, 0, .74, .06, .06, '#1a1020');
        for (let i = 0; i < 3; i++) {
            p.box(s * (.16 + i * .24), .02 - i * .02, 0, .22, .3 - i * .05, .03, L.c, .25);
            p.put('pyr', s * (.26 + i * .24), -.16, 0, .06, -.14, .04, '#1a1020');
        }
        p.pop();
    } },
    heads: (p, n, L) => { p.ry(L.yaw); for (let i = 0; i < n; i++) {
        const s = i % 2 ? -1 : 1;
        p.push().move(s * .42, .2, -.05).rz(-s * .5);
        for (let q = 0; q < 4; q++)
            p.box(Math.sin(L.t * 2 + q * .6 + i) * .04, q * .17, q * .03, .22, .2, .22, q % 2 ? L.c : mixc(L.c, '#000000', .4));
        p.move(0, .74, .12).rz(s * .5);
        p.box(0, 0, .08, .34, .26, .44, L.c);
        p.box(0, -.16, .14, .26, .08, .34, mixc(L.c, '#000000', .5));
        for (const e of [-1, 1]) {
            p.box(e * .13, .08, .22, .08, .07, .08, '#ffe14a', 2);
            p.put('pyr', e * .12, .2, -.08, .08, .2, .08, '#1c1214');
        }
        p.pop();
    } },
    flames: (p, n, L) => around(p, 7, .64, 0, .02, i => flameAt(p, L.t, i, .2, .46, mixc(L.c, '#ffe9a0', .5), L.c)),
    rocks: (p, n, L) => around(p, n, .68, .5, .1, i => { p.ry(i * 1.3).rz(i * .5); p.box(0, 0, 0, .3, .26, .28, '#4a3f3a'); p.box(.06, .05, .1, .2, .2, .14, mixc('#4a3f3a', L.c, .5), .25); }),
    stacks: (p, n, L) => { p.ry(L.yaw); for (const s of [-1, 1]) {
        p.put('cyl', s * .4, .5, -.4, .22, 1, .22, '#35303a');
        p.put('cyl', s * .4, 1, -.4, .28, .1, .28, L.c, .8);
        for (let i = 0; i < 3; i++) {
            const q = (L.t * .5 + i / 3 + s * .2) % 1;
            p.box(s * .4 + q * .1, 1.1 + q * .7, -.4, .2 * (1 - q * .7), .2 * (1 - q * .7), .2 * (1 - q * .7), '#5a5666', .05);
        }
    } },
    tanks: (p, n, L) => { p.ry(L.yaw); for (const s of [-1, 1]) {
        p.put('cyl', s * .56, .34, -.1, .3, .6, .3, mixc(L.c, '#20202a', .5), .1);
        p.put('cyl', s * .56, .34, -.1, .32, .12, .32, L.c, .9);
        p.put('cyl', s * .56, .68, -.1, .18, .1, .18, STEEL);
    } },
    crown: (p, n, L) => { p.move(0, 1.86 + Math.sin(L.t * 2) * .05, 0).ry(L.t * .5); around(p, 8, .3, 0, 0, i => { p.box(0, 0, 0, .06, .12, .24, GOLD, .4); if (i % 2)
        p.put('pyr', 0, .16, 0, .1, .22, .1, GOLD, .5);
    else
        p.put('gem', 0, .1, 0, .08, .1, .08, L.c, 1.6); }); },
    halo: (p, n, L) => { p.move(0, 1.8 + Math.sin(L.t * 2) * .05, 0).rz(.12).ry(L.t * .8); around(p, 12, .4, 0, 0, () => p.box(0, 0, 0, .07, .06, .22, mixc(L.c, WHITE, .5), 1.5)); },
    minis: (p, n, L) => around(p, n, .92, L.t * 1.2, 1.1, i => { p.move(0, Math.sin(L.t * 3 + i * 2) * .14, 0); p.put('gem', 0, 0, 0, .2, .26, .2, L.c, .9); for (const s of [-1, 1]) {
        p.push().rz(s * (.4 + Math.sin(L.t * 12 + i) * .5));
        p.box(s * .18, .04, 0, .26, .03, .14, mixc(L.c, WHITE, .5), .5);
        p.pop();
    } p.box(0, .02, .1, .12, .05, .03, WHITE, 1.6); }),
    sun: (p, n, L) => { p.ry(L.yaw).move(0, 1.05, -.52); p.push().rx(1.5708); p.put('cyl', 0, 0, 0, .9, .06, .9, mixc(L.c, '#ffe9a0', .5), .7); p.pop(); p.rz(L.t * .4); for (let i = 0; i < 10; i++) {
        p.rz(.6283);
        p.put('pyr', 0, .66, 0, .18, .36, .06, i % 2 ? L.c : '#fff0b0', .9);
    } },
    spikes: (p, n, L) => around(p, 8, .6, .2, .04, i => { p.rz(-1.05); p.put('pyr', 0, .2, 0, .18, .56, .18, i % 2 ? '#25202e' : L.c, i % 2 ? 0 : .35); }),
    hands: (p, n, L) => { p.ry(L.yaw); for (const s of [-1, 1]) {
        p.push().move(s * .78, .72 + Math.sin(L.t * 2 + s) * .1, .16).rz(-s * .2).rx(L.f > 0 ? -.6 : 0);
        p.box(0, 0, 0, .18, .36, .34, mixc(L.c, '#20202a', .35), .1);
        for (let i = 0; i < 3; i++)
            p.box(-s * .02, .3, -.11 + i * .11, .14, .28, .09, mixc(L.c, '#20202a', .2), .1);
        p.box(-s * .1, .08, .2, .12, .24, .1, mixc(L.c, '#20202a', .2));
        p.box(0, -.22, 0, .22, .1, .38, L.c, .8);
        p.pop();
    } },
    horns: (p, n, L) => { p.ry(L.yaw); for (const s of [-1, 1]) {
        p.push().move(s * .3, 1.1, -.06).rz(-s * .9);
        p.box(0, .16, 0, .17, .36, .17, '#1c1622');
        p.move(0, .32, 0).rz(s * .8);
        p.box(0, .14, 0, .13, .32, .13, '#2a2032');
        p.put('pyr', 0, .44, 0, .13, .36, .13, L.c, .7);
        p.pop();
    } },
    skulls: (p, n, L) => around(p, 3, .68, L.yaw - 1.57, .18, () => { p.ry(1.57); skullAt(p, .28, L.c); }),
    blades: (p, n, L) => around(p, n, .94, L.t * 2.2, .62, () => { p.rx(.25); p.box(0, 0, 0, .16, .05, .5, '#e8eeff', .15); p.push().move(0, 0, .3).rx(1.57); p.put('pyr', 0, .06, 0, .16, .24, .05, WHITE, .4); p.pop(); p.box(0, 0, -.28, .22, .09, .07, L.c, 1); }),
    gears: (p, n, L) => { for (let i = 0; i < n; i++) {
        const s = i % 2 ? -1 : 1;
        p.push().ry(L.yaw).move(s * .56, .4 + Math.floor(i / 2) * .42, -.16).rz(1.5708);
        gearAt(p, .2 + (i % 3) * .03, '#a8743a', L.c, L.t * s * 1.6);
        p.pop();
    } },
    swords: (p, n, L) => around(p, n, .88, L.t * .9, .72, i => { p.move(0, Math.sin(L.t * 2 + i) * .06, 0).ry(1.57); p.push().rz(3.1416).move(0, -.4, 0); swordAt(p, .72, L.c, .35); p.pop(); }),
    orbs: (p, n, L) => around(p, n, .9, -L.t * 1.1, .95, i => { p.move(0, Math.sin(L.t * 2.4 + i * 1.8) * .18, 0); p.put('gem', 0, 0, 0, .22, .22, .22, i % 2 ? L.c : mixc(L.c, WHITE, .55), 1.1); }),
    lamps: (p, n, L) => around(p, 4, .66, .785, 0, () => { p.box(0, .3, 0, .07, .6, .07, '#35303a'); p.box(0, .66, 0, .18, .2, .18, mixc(L.c, '#ffe9a0', .4), 1.2); p.put('pyr', 0, .82, 0, .24, .14, .24, '#35303a'); }),
    shards: (p, n, L) => around(p, n, .68, L.t * .7, 1.42, i => { p.move(0, Math.sin(L.t * 2 + i) * .08, 0).rz(-.4); p.put('gem', 0, 0, 0, .16, .42, .16, i % 2 ? mixc(L.c, WHITE, .5) : L.c, .7); }),
    cape: (p, n, L) => { p.ry(L.yaw).move(0, .86, -.3); for (let i = 0; i < 4; i++)
        p.box(0, -.12 - i * .2, -.05 - i * .05 + Math.sin(L.t * 3 + i * .7) * .04, .6 + i * .07, .21, .06, i % 2 ? mixc(L.c, '#000000', .25) : L.c, .12); p.box(0, .02, .02, .5, .1, .12, GOLD, .4); },
    gyro: (p, n, L) => { p.move(0, .85, 0).rz(.45).ry(L.t * 1.3); around(p, 16, .86, 0, 0, i => p.box(0, 0, 0, .06, .08, .24, i % 4 ? L.c : WHITE, .9)); },
    eyes: (p, n, L) => { for (let i = 0; i < n; i++) {
        const a = L.yaw + (i - (n - 1) / 2) * .75, y = .5 + (i % 2) * .5;
        p.push().ry(a).move(0, y + Math.sin(L.t * 2 + i) * .05, .72);
        p.box(0, 0, 0, .24, .22, .16, '#f4f0ff', .25);
        p.box(0, 0, .09, .11, .16, .03, L.c, 1.8);
        p.box(0, .13, 0, .28, .06, .2, '#2a1838');
        p.pop();
    } },
    hole: (p, n, L) => { p.put('cyl', 0, .02, 0, 1.5, .03, 1.5, '#040008'); around(p, 12, .78, -L.t * 1.4, .05, i => p.box(0, 0, 0, .09, .07, .26, i % 2 ? L.c : mixc(L.c, '#000000', .4), .9)); },
    dice: (p, n, L) => { for (let i = 0; i < n; i++) {
        const a = L.t * .9 + i * 6.283 / n;
        p.push().move(Math.cos(a) * .88, .9 + Math.sin(L.t * 2 + i) * .16, Math.sin(a) * .88).ry(L.t + i).rx(L.t * 1.3);
        dieBlock(p, .24, i % 2 ? L.c : '#f4f1ff', .25, i % 2 ? WHITE : '#ff1f8a');
        p.pop();
    } },
    coins: (p, n, L) => around(p, n, .7, .3, 0, i => coinStack(p, 2 + (i * 2) % 4, .24)),
    cards: (p, n, L) => around(p, n, .94, -L.t * .9, 1, i => { p.ry(1.57).rz(Math.sin(L.t * 2 + i) * .2); cardFace(p, .26, i % 2 === 0, .25); }),
    funnel: (p, n, L) => { for (let l = 0; l < 5; l++) {
        p.push().move(0, .1 + l * .3, 0).ry(L.t * (5 - l * .5) + l);
        for (let i = 0; i < 3; i++) {
            p.ry(2.094);
            p.push().ry(.35);
            p.box(.56 + l * .08, 0, 0, .07, .12, .55 + l * .07, l % 2 ? mixc(L.c, WHITE, .6) : L.c, .4);
            p.pop();
        }
        p.pop();
    } },
    waves: (p, n, L) => { for (let r = 0; r < 2; r++)
        around(p, 12, .68 + r * .16, r * .26 + L.t * .3, .06 + r * .02, i => p.box(0, Math.sin(L.t * 4 + i * 1.6 + r) * .07, 0, .16, .18, .34, (i + r) % 3 ? L.c : '#eaf6ff', .3)); },
    pillars: (p, n, L) => around(p, 4, .72, .785, 0, () => { p.box(0, .06, 0, .28, .12, .28, '#6a6475'); p.put('cyl', 0, .5, 0, .18, .9, .18, '#8a8496'); p.box(0, .98, 0, .28, .12, .28, '#6a6475'); p.put('gem', 0, 1.2, 0, .18, .26, .18, L.c, 1); }),
    snow: (p, n, L) => { for (let i = 0; i < 12; i++) {
        const q = (L.t * .3 + i / 12) % 1, a = i * 2.4;
        p.box(Math.cos(a + L.t * .5) * (.5 + (i % 3) * .15), 2 - q * 1.9, Math.sin(a + L.t * .5) * (.5 + (i % 3) * .15), .09, .09, .09, WHITE, .6);
    } p.put('cyl', 0, .02, 0, 1.4, .06, 1.4, '#eaf8ff', .05); },
    crystals: (p, n, L) => around(p, 6, .62, .4, 0, i => { p.rz(-.5); p.put('gem', 0, .22 + (i % 2) * .08, 0, .2, .6 + (i % 2) * .22, .2, i % 2 ? L.c : mixc(L.c, WHITE, .5), .45); }),
    cloud: (p, n, L) => { p.move(Math.sin(L.t * .8) * .1, 1.95, 0); p.push(); for (let i = 0; i < 9; i++)
        p.m[i] *= 1.3; puff(p, mixc(L.c, '#8088a8', .7), .06); p.pop(); p.push().move(-.2, .2, -.1); puff(p, mixc(L.c, '#c0c8e0', .6), .06); p.pop(); },
    spires: (p, n, L) => { p.ry(L.yaw); [[-.5, 1.5], [0, 2], [.5, 1.5]].forEach(([x, h]) => { p.box(x, h * .4, -.46, .2, h * .8, .2, mixc(L.c, '#2a2836', .75)); p.put('pyr', x, h * .8 + .2, -.46, .24, .44, .24, L.c, .6); p.box(x, h * .55, -.35, .07, .2, .02, L.c, 1.4); }); },
    cannon: (p, n, L) => { p.ry(L.yaw).move(.46, .82, .1 + (L.f > 0 ? -.12 : 0)); p.push().rx(1.5708); p.put('cyl', 0, .25, 0, .28, .9, .28, '#2a2a34'); p.put('cyl', 0, .7, 0, .36, .16, .36, '#4a4a5c'); p.put('cyl', 0, .79, 0, .22, .04, .22, L.c, L.f > 0 ? 2.4 : 1); p.put('cyl', 0, -.2, 0, .36, .2, .36, '#4a4a5c'); p.pop(); p.box(0, -.22, -.05, .16, .34, .2, STEEL); },
    bigeye: (p, n, L) => { p.move(0, 1.86 + Math.sin(L.t * 2) * .06, 0).ry(L.yaw); p.box(0, 0, 0, .52, .42, .4, '#f4f0ff', .2); p.box(0, 0, .21, .26, .3, .03, L.c, 1.2); p.box(0, 0, .23, .1, .22, .03, BLACK); p.box(0, .24, 0, .58, .1, .46, mixc(L.c, '#000000', .6)); p.box(0, -.24, 0, .58, .08, .46, mixc(L.c, '#000000', .6)); },
    dish: (p, n, L) => { p.move(-.36, .95, -.36); p.box(0, -.3, 0, .09, .9, .09, STEEL); p.move(0, .24, 0).ry(L.t * .9).rx(-.7); p.put('cyl', 0, 0, 0, .24, .08, .24, STEEL); p.put('cyl', 0, .06, 0, .66, .06, .66, '#c8ccdc'); p.put('cyl', 0, .1, 0, .46, .04, .46, '#8a8ea2'); p.box(0, .26, 0, .05, .34, .05, STEEL); p.put('gem', 0, .46, 0, .14, .16, .14, L.c, 2); },
    bolts: (p, n, L) => { for (let i = 0; i < 3; i++) {
        if (Math.sin(L.t * 8 + i * 2.1) < -.2)
            continue;
        const a = i * 2.094 + Math.floor(L.t * 6), r = .72;
        let q = p.w(Math.cos(a) * .2, 1.7, Math.sin(a) * .2);
        for (let j = 1; j <= 4; j++) {
            const u = j / 4, v = p.w(Math.cos(a) * r * u + Math.sin(L.t * 50 + j + i) * .12, 1.7 - u * 1.5, Math.sin(a) * r * u + Math.cos(L.t * 60 + j) * .12);
            p.line(q, v, .05, mixc(L.c, WHITE, .5), 1.8);
            q = v;
        }
    } },
    flags: (p, n, L) => { p.ry(L.yaw); for (const s of [-1, 1]) {
        p.push().move(s * .6, 0, -.36);
        p.box(0, .8, 0, .06, 1.6, .06, '#4a3a2a');
        p.put('gem', 0, 1.66, 0, .12, .16, .12, GOLD, .8);
        for (let i = 0; i < 3; i++)
            p.box(s * (.12 + i * .16), 1.38 + Math.sin(L.t * 4 + i) * .03, 0, .17, .36 - i * .05, .04, i % 2 ? mixc(L.c, '#000000', .2) : L.c, .2);
        p.pop();
    } },
    prop: (p, n, L) => { p.move(0, 1.72, 0); p.box(0, -.1, 0, .09, .3, .09, STEEL); p.ry(L.t * 14); p.put('cyl', 0, .06, 0, .2, .1, .2, L.c, .8); for (let i = 0; i < 3; i++) {
        p.ry(2.094);
        p.push().rx(.25);
        p.box(.42, .06, 0, .7, .04, .16, '#dfe4f0', .1);
        p.box(.74, .06, 0, .06, .05, .17, L.c, 1.2);
        p.pop();
    } },
    arch: (p, n, L) => { p.ry(L.yaw).move(0, 0, -.5); for (const s of [-1, 1]) {
        p.box(s * .58, .7, 0, .24, 1.4, .24, '#6a6475');
        p.box(s * .58, .7, .13, .07, 1, .02, L.c, 1);
    } p.box(0, 1.46, 0, 1.5, .22, .28, '#7c7688'); p.put('pyr', 0, 1.76, 0, .5, .38, .26, '#7c7688'); p.put('gem', 0, 1.46, .16, .2, .2, .1, L.c, 1.4); },
    vines: (p, n, L) => { for (let j = 0; j < 18; j++) {
        const a = j * .55, r = .6 - j * .008, y = -.3 + j * .07;
        p.push().move(Math.cos(a) * r, y, Math.sin(a) * r);
        p.box(0, 0, 0, .13, .14, .13, j % 2 ? '#2f8f4a' : '#247a3c');
        if (j % 3 === 0)
            p.put('gem', Math.cos(a) * .12, .06, Math.sin(a) * .12, .18, .14, .18, L.c, .35);
        p.pop();
    } },
    shrooms: (p, n, L) => around(p, 4, .68, .6, 0, i => { const h = .22 + (i % 2) * .16; p.box(0, h / 2, 0, .12, h, .12, '#e8dcc0'); p.put('cyl', 0, h + .05, 0, .36, .14, .36, i % 2 ? L.c : mixc(L.c, '#ff3d6e', .5), .2); p.put('cyl', 0, h + .14, 0, .22, .08, .22, i % 2 ? L.c : mixc(L.c, '#ff3d6e', .5), .3); p.box(.06, h + .18, .04, .07, .04, .07, WHITE, .8); }),
    tree: (p, n, L) => { p.ry(L.yaw).move(0, 0, -.46); p.box(0, .6, 0, .24, 1.2, .24, WOOD); for (const s of [-1, 1]) {
        p.push().move(s * .1, .8, 0).rz(-s * .8);
        p.box(0, .25, 0, .12, .5, .12, WOOD);
        p.pop();
    } p.box(0, 1.55, 0, 1, .46, .7, '#2f8f4a'); p.box(.1, 1.9, 0, .66, .34, .5, '#3fae58'); for (let i = 0; i < 4; i++)
        p.put('gem', -.36 + i * .24, 1.5 + (i % 2) * .2, .36, .14, .14, .14, L.c, 1); },
    antenna: (p, n, L) => { p.ry(L.yaw).move(.4, 0, -.4); p.box(0, .95, 0, .07, 1.9, .07, STEEL); for (let i = 0; i < 3; i++)
        p.box(0, 1.1 + i * .26, 0, .4 - i * .1, .04, .04, STEEL); p.put('gem', 0, 1.98, 0, .16, .2, .16, L.c, Math.sin(L.t * 6) > 0 ? 2.4 : .5); },
    coils: (p, n, L) => around(p, n, .7, .785, 0, i => { p.box(0, .24, 0, .1, .48, .1, '#34344a'); for (let q = 0; q < 3; q++)
        p.put('cyl', 0, .12 + q * .14, 0, .24 - q * .03, .06, .24 - q * .03, '#c9822e', .2); p.put('gem', 0, .6, 0, .2, .22, .2, L.c, 1 + Math.sin(L.t * 9 + i * 2) * .6); }),
    barrels: (p, n, L) => { p.ry(L.yaw).move(0, .62, .42 + (L.f > 0 ? -.08 : 0)); for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * .22;
        p.box(x, 0, .1, .13, .13, .6, '#2a2a34');
        p.box(x, 0, .4, .17, .17, .1, '#4a4a5c');
        p.box(x, 0, .46, .09, .09, .02, L.c, L.f > 0 ? 2.4 : 1);
    } },
    chains: (p, n, L) => { for (let r = 0; r < 2; r++) {
        p.push().rz(r ? .4 : -.4);
        around(p, 12, .72, L.t * .4 * (r ? 1 : -1), .55, i => { p.rx(i % 2 ? 1.57 : 0); p.box(0, 0, 0, .06, .13, .24, '#8a8aa0'); });
        p.pop();
    } },
    shield: (p, n, L) => { p.ry(L.yaw).move(0, .6 + Math.sin(L.t * 2) * .04, .76).rx(-.1); p.box(0, .06, 0, .66, .6, .08, '#4a4a60'); p.put('pyr', 0, -.4, 0, .66, -.34, .08, '#4a4a60'); p.box(0, .06, .05, .52, .46, .03, L.c, .35); p.box(0, .06, .07, .1, .5, .03, WHITE, .5); p.box(0, .1, .07, .44, .1, .03, WHITE, .5); },
    tents: (p, n, L) => around(p, n, .58, .4, 0, i => { p.rz(-.35); for (let q = 0; q < 6; q++) {
        p.box(0, .08, 0, .22 - q * .03, .22, .22 - q * .03, q % 2 ? mixc(L.c, '#180a24', .6) : mixc(L.c, '#180a24', .4), .05);
        p.box(.1 - q * .012, .08, 0, .04, .1, .1, L.c, .6);
        p.move(0, .19, 0).rz(-.08 + q * .1 + Math.sin(L.t * 2.4 + i * 1.7 + q * .5) * .16).rx(Math.sin(L.t * 1.9 + i + q * .4) * .12);
    } }),
    shell: (p, n, L) => { p.ry(L.yaw).move(0, .5, -.36).rx(-.5); p.put('cyl', 0, 0, 0, .96, .2, .96, mixc(L.c, '#203040', .55)); p.put('cyl', 0, .14, 0, .74, .18, .74, mixc(L.c, '#203040', .4)); p.put('cyl', 0, .28, 0, .44, .16, .44, mixc(L.c, '#203040', .25)); around(p, 6, .3, 0, .2, () => p.box(0, 0, 0, .14, .16, .14, L.c, .5)); },
    throne: (p, n, L) => { p.ry(L.yaw).move(0, 0, -.46); p.box(0, .8, 0, .86, 1.6, .16, '#3a1c28'); p.box(0, .86, .09, .6, 1.1, .03, mixc(L.c, '#5a1020', .5), .15); for (const s of [-1, 1]) {
        p.box(s * .46, .9, 0, .14, 1.8, .2, GOLD, .25);
        p.put('pyr', s * .46, 1.98, 0, .2, .36, .2, GOLD, .5);
    } p.put('gem', 0, 1.76, .04, .34, .44, .2, L.c, 1.2); },
    racks: (p, n, L) => { p.ry(L.yaw); for (const s of [-1, 1]) {
        p.push().move(s * .58, .92, -.06).rx(-.35);
        p.box(0, 0, 0, .34, .34, .56, '#35303a');
        p.box(0, .19, 0, .36, .05, .58, L.c, .6);
        for (let i = 0; i < 4; i++) {
            p.push().move((i % 2 - .5) * .16, (i > 1 ? .5 : -.5) * .15, .3).rx(1.57);
            p.put('pyr', 0, .06, 0, .12, .22, .12, '#ff4a3a', .7);
            p.pop();
        }
        p.pop();
    } },
    moon: (p, n, L) => { p.ry(L.yaw).move(0, 1.5, -.5); for (let i = 0; i < 9; i++) {
        const a = -2 + i * .5, w = .24 - Math.abs(i - 4) * .04;
        p.box(-Math.cos(a) * .5, Math.sin(a) * .5, 0, w, w, .1, '#f4ecc8', .6);
    } p.put('gem', .16, .1, 0, .16, .2, .1, L.c, 1.4); },
};
/** Stamp one tower: the stand, its figure and everything its evolutions added. */
function drawTower(p, k, evo, x, z, yaw, t, f, s = 1, y0 = 0, A) {
    const D = TD[k], n = evo.length, list = evoList(k, evo), c = n ? list[n - 1].c : D.color, c0 = D.color, H = .3 + n * .1, w = 1 + n * .035;
    p.at(x, y0 + (A ? A.y : 0), z, A ? A.spin : 0, TS * s);
    if (A) {
        if (A.tilt)
            p.rz(A.tilt);
        for (let i = 0; i < 3; i++) {
            p.m[i] *= A.w;
            p.m[3 + i] *= A.h;
            p.m[6 + i] *= A.w;
        }
    }
    p.put('cyl', 0, .11, 0, 1.28 * w, .22, 1.28 * w, mixc(c0, '#2a2438', .3));
    around(p, 8, .61 * w, 0, .11, () => p.box(0, 0, 0, .12, .225, .2, '#f4efe4'));
    p.put('cyl', 0, .235, 0, 1.0 * w, .03, 1.0 * w, mixc(c, WHITE, .1), .04);
    p.put('cyl', 0, .24 + H / 2, 0, .86, H, .86, k === 'light' ? '#b8ae98' : k === 'earth' ? '#7a5c3a' : mixc('#6a6478', c0, .18));
    p.put('cyl', 0, .24 + H, 0, 1.06, .14, 1.06, '#d8d0c8');
    p.put('cyl', 0, .32 + H, 0, .9, .05, .9, mixc(c, WHITE, .08), .04);
    if (n >= 1)
        around(p, 8, .5, 0, .25 + H, i => p.box(0, 0, 0, .05, .08, .14, i % 2 ? c : c0, .35));
    if (n >= 2)
        around(p, 4, .58, .785, 0, () => { p.box(0, .4, 0, .2, .8, .2, DARK); p.box(0, .82, 0, .26, .08, .26, STEEL); p.put('pyr', 0, 1, 0, .2, .3, .2, c, .35); });
    if (n >= 3) {
        p.push().ry(t * .5);
        around(p, 6, .78, 0, .14, i => { p.box(0, 0, 0, .06, .16, .22, c, .4); p.put('gem', 0, .3 + Math.sin(t * 2 + i) * .06, 0, .12, .18, .12, mixc(c, WHITE, .3), .5); });
        p.pop();
    }
    p.move(0, .345 + H, 0);
    const kick = D.atk === 'beam' || k === 'plasma' ? 0 : Math.max(0, f) / .15, idle = Math.sin(t * 2.6 + x * 3 + z) * .012, g = 1.2 * (1 + n * .07);
    for (let i = 0; i < 3; i++) {
        p.m[i] *= g * (1 + kick * .1 - idle);
        p.m[3 + i] *= g * (1 - kick * .12 + idle);
        p.m[6 + i] *= g * (1 + kick * .1 - idle);
    }
    const L = { t, f, yaw, c, hi: mixc(c, WHITE, .45), n };
    p.push();
    figure(p, k, D.hero ? n : n ? 1 + evo[0] : 0, n ? { ...L, c: n > 1 ? c : list[0].c } : L);
    p.pop();
    list.forEach(e => e.look.forEach(([name, num]) => { const q = PARTS[name]; if (q) {
        p.push();
        q(p, num, { ...L, c: e.c, hi: mixc(e.c, WHITE, .45) });
        p.pop();
    } }));
}
function drawUlt(p, tw, t) {
    const cols = tw.parts.map(q => { const l = evoList(q.k, q.evo); return l.length ? l[l.length - 1].c : TD[q.k].color; });
    p.at(tw.x, 0, tw.z, 0, 1.15);
    p.put('cyl', 0, .15, 0, 2.3, .3, 2.3, DARK);
    cols.forEach((c, i) => { p.put('cyl', 0, .4 + i * .3, 0, 1.9 - i * .3, .28, 1.9 - i * .3, i % 2 ? '#2c2a3a' : '#3a364c'); p.put('cyl', 0, .5 + i * .3, 0, 1.94 - i * .3, .07, 1.94 - i * .3, c, 1); });
    p.put('gem', 0, 2.9 + Math.sin(t * 2) * .1, 0, .7, 1.2, .7, WHITE, tw.fire > 0 ? 1.4 : .7);
    p.push().move(0, 2.9, 0).rz(.4).ry(-t * 2);
    around(p, 14, .9, 0, 0, i => p.box(0, 0, 0, .08, .08, .3, cols[i % 3], 1.2));
    p.pop();
    tw.parts.forEach((q, i) => { const a = t * .5 + i * 2.0944; drawTower(p, q.k, q.evo, tw.x + Math.cos(a) * 1.05, tw.z + Math.sin(a) * 1.05, tw.aim, t, tw.fire, .62, .95 + Math.sin(t * 1.6 + i * 2) * .12); });
}
// PROTOTYPE - NOT FOR PRODUCTION. Paints each map's floor and places its scenery.
const GW = 76, GH = 58; // how much ground is painted, in map units (the playable part is 50 by 35)
function seeded(n) { let s = n; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
/** Two pictures of a map's floor: its colors, and the parts that glow. gs is pixels per map unit. */
function paintMap(m, roads, gs = 40) {
    const X0 = GW / 2, Z0 = GH / 2, mk = () => { const c = document.createElement('canvas'); c.width = GW * gs; c.height = GH * gs; const x = c.getContext('2d'); x.scale(gs, gs); x.translate(X0, Z0); return [c, x]; };
    const [A, a] = mk(), [B, b] = mk(), T = m.theme, r = seeded(m.name.length * 977 + m.id.charCodeAt(0) * 31), rx = () => r() * GW - X0, rz = () => r() * GH - Z0, felt = m.mech === 'casino' || m.mech === 'house';
    a.fillStyle = T.base;
    a.fillRect(-X0, -Z0, GW, GH);
    b.fillStyle = '#000';
    b.fillRect(-X0, -Z0, GW, GH);
    const rect = (x, z, w, h, c, al) => { a.globalAlpha = al; a.fillStyle = c; a.fillRect(x, z, w, h); a.globalAlpha = 1; }, blob = (x, z, R, c) => { const g = a.createRadialGradient(x, z, 0, x, z, R); g.addColorStop(0, c); g.addColorStop(1, c.slice(0, 7) + '00'); a.fillStyle = g; a.fillRect(x - R, z - R, 2 * R, 2 * R); };
    if (T.pattern === 'grass' || T.pattern === 'swamp') {
        for (let i = 0; i < 190; i++)
            blob(rx(), rz(), 1 + r() * 3.4, T.alt);
        for (let i = 0; i < 5600; i++)
            rect(rx(), rz(), .06, .2, r() > .5 ? '#e8ffb0' : '#1c3010', .13);
    }
    if (T.pattern === 'sand') {
        for (let i = 0; i < 110; i++)
            blob(rx(), rz(), 1 + r() * 3.6, T.alt);
        for (let i = 0; i < 90; i++) {
            const x = rx(), z = rz();
            a.strokeStyle = '#ffffff';
            a.globalAlpha = .07;
            a.lineWidth = .06;
            a.beginPath();
            a.moveTo(x, z);
            a.quadraticCurveTo(x + 1, z - .4, x + 2 + r() * 2, z);
            a.stroke();
            a.globalAlpha = 1;
        }
        for (let i = 0; i < 1900; i++)
            rect(rx(), rz(), .08, .08, r() > .5 ? '#ffffff' : '#000000', .1);
    }
    if (T.pattern === 'swamp')
        for (let i = 0; i < 24; i++) {
            const x = rx() * .7, z = rz() * .6, R = .7 + r() * 1.4;
            a.fillStyle = '#3f6b1a';
            a.beginPath();
            a.ellipse(x, z, R * 1.4, R, 0, 0, 7);
            a.fill();
            b.fillStyle = '#2a4a10';
            b.beginPath();
            b.ellipse(x, z, R * 1.3, R * .9, 0, 0, 7);
            b.fill();
        }
    if (T.pattern === 'tile' || T.pattern === 'metal') {
        for (let x = -X0; x < X0; x += 2)
            for (let z = -Z0; z < Z0; z += 2) {
                rect(x + .05, z + .05, 1.9, 1.9, T.alt, .3 + r() * .6);
                rect(x + .05, z + .05, 1.9, .08, '#ffffff', .07);
                if (T.pattern === 'metal')
                    for (const [u, v] of [[.2, .2], [1.7, .2], [.2, 1.7], [1.7, 1.7]])
                        rect(x + u, z + v, .1, .1, '#000000', .5);
                if (!felt && r() < .015) {
                    b.strokeStyle = T.glow;
                    b.globalAlpha = .35;
                    b.lineWidth = .05;
                    b.strokeRect(x + .15, z + .15, 1.7, 1.7);
                    b.globalAlpha = 1;
                }
            }
        if (!felt)
            for (let i = 0; i < 5; i++) {
                let x = Math.floor(r() * 30) * 2 - X0, z = Math.floor(r() * 20) * 2 - Z0;
                b.strokeStyle = T.glow;
                b.globalAlpha = .3;
                b.lineWidth = .06;
                b.beginPath();
                b.moveTo(x, z);
                for (let q = 0; q < 4; q++) {
                    if (r() > .5)
                        x += 2 * (r() > .5 ? 1 : -1);
                    else
                        z += 2 * (r() > .5 ? 1 : -1);
                    b.lineTo(x, z);
                }
                b.stroke();
                b.globalAlpha = 1;
            }
        if (felt)
            for (let x = -X0; x < X0; x += 2)
                for (let z = -Z0; z < Z0; z += 2) {
                    a.globalAlpha = .4;
                    a.fillStyle = (x + z) % 4 ? T.alt : T.base;
                    a.beginPath();
                    a.moveTo(x + 1, z);
                    a.lineTo(x + 2, z + 1);
                    a.lineTo(x + 1, z + 2);
                    a.lineTo(x, z + 1);
                    a.fill();
                    a.globalAlpha = .09;
                    a.fillStyle = T.edge;
                    a.font = '.9px Georgia,serif';
                    a.textAlign = 'center';
                    a.textBaseline = 'middle';
                    a.fillText('♠♥♣♦'[Math.abs(x / 2 + z) % 4], x + 1, z + 1);
                    a.globalAlpha = 1;
                }
    }
    if (T.pattern === 'ice' || T.pattern === 'rock') {
        for (let i = 0; i < 600; i++) {
            const x = rx(), z = rz(), R = .5 + r() * 1.5;
            a.globalAlpha = .25 + r() * .4;
            a.fillStyle = r() > .4 ? T.alt : '#00000055';
            a.beginPath();
            for (let q = 0; q < 6; q++) {
                const an = q * 1.047 + r() * .5;
                a.lineTo(x + Math.cos(an) * R, z + Math.sin(an) * R);
            }
            a.fill();
        }
        a.globalAlpha = 1;
        if (m.mech !== 'lunar')
            for (let i = 0; i < 38; i++) {
                let x = rx(), z = rz();
                b.strokeStyle = T.glow;
                b.globalAlpha = m.mech === 'magma' ? .8 : .3;
                b.lineWidth = m.mech === 'magma' ? .14 : .05;
                b.beginPath();
                b.moveTo(x, z);
                for (let q = 0; q < 4; q++) {
                    x += r() * 2 - 1;
                    z += r() * 2 - 1;
                    b.lineTo(x, z);
                }
                b.stroke();
                b.globalAlpha = 1;
            }
    }
    if (m.mech === 'lunar')
        for (let i = 0; i < 46; i++) {
            const x = rx(), z = rz(), R = .3 + r() * r() * 1.9;
            a.globalAlpha = .5;
            a.fillStyle = '#2a2c38';
            a.beginPath();
            a.ellipse(x, z, R, R * .9, 0, 0, 7);
            a.fill();
            a.strokeStyle = '#8a8ea6';
            a.globalAlpha = .4;
            a.lineWidth = .1;
            a.beginPath();
            a.ellipse(x, z + .05, R, R * .9, 0, .2, 2.9);
            a.stroke();
            a.globalAlpha = 1;
        }
    if (m.mech === 'tide') {
        const g = a.createLinearGradient(0, 15.4, 0, Z0);
        g.addColorStop(0, '#3f9ac0');
        g.addColorStop(.1, '#1f5f90');
        g.addColorStop(1, '#0f2f55');
        a.fillStyle = g;
        a.beginPath();
        a.moveTo(-X0, Z0);
        a.lineTo(-X0, 16);
        for (let x = -X0; x <= X0; x += 1)
            a.lineTo(x, 16.1 + Math.sin(x * .7) * .3);
        a.lineTo(X0, Z0);
        a.fill();
        b.strokeStyle = '#8fe8ff';
        b.globalAlpha = .6;
        b.lineWidth = .12;
        b.beginPath();
        for (let x = -X0; x <= X0; x += .5)
            b.lineTo(x, 16.1 + Math.sin(x * .7) * .3);
        b.stroke();
        b.globalAlpha = 1;
    }
    if (!felt && T.pattern !== 'sand') {
        b.strokeStyle = T.glow;
        b.lineWidth = .035;
        b.globalAlpha = .025;
        for (let x = -X0; x <= X0; x += 2) {
            b.beginPath();
            b.moveTo(x, -Z0);
            b.lineTo(x, Z0);
            b.stroke();
        }
        for (let z = -Z0; z <= Z0; z += 2) {
            b.beginPath();
            b.moveTo(-X0, z);
            b.lineTo(X0, z);
            b.stroke();
        }
        b.globalAlpha = 1;
    }
    // ---- round plazas and turning floors
    const cobble = (cx, cz, R) => { a.fillStyle = T.edge; a.beginPath(); a.arc(cx, cz, R + .35, 0, 7); a.fill(); for (let q = R; q > .9; q -= .55) {
        const n = Math.max(6, Math.floor(q * 5.5)), off = r();
        for (let i = 0; i < n; i++) {
            const k = .55 + r() * .6;
            a.fillStyle = `rgb(${190 * k},${165 * k},${110 * k})`;
            a.beginPath();
            a.arc(cx, cz, q - .04, (i + off + .06) / n * 6.283, (i + off + .94) / n * 6.283);
            a.arc(cx, cz, q - .5, (i + off + .94) / n * 6.283, (i + off + .06) / n * 6.283, true);
            a.fill();
        }
    } b.strokeStyle = T.glow; b.lineWidth = .07; b.globalAlpha = .7; b.beginPath(); b.arc(cx, cz, R + .1, 0, 7); b.stroke(); b.beginPath(); b.arc(cx, cz, .95, 0, 7); b.stroke(); b.globalAlpha = 1; a.fillStyle = '#d9a93a'; a.beginPath(); for (let i = 0; i < 16; i++) {
        const an = i * .3927, q = i % 2 ? .35 : .85;
        a.lineTo(cx + Math.cos(an) * q, cz + Math.sin(an) * q);
    } a.fill(); };
    const roulette = (cx, cz, R) => { for (let i = 0; i < 24; i++) {
        a.fillStyle = i ? i % 2 ? '#a01c34' : '#16141e' : '#1f8a4a';
        a.beginPath();
        a.moveTo(cx, cz);
        a.arc(cx, cz, R, i * .2618, (i + 1) * .2618);
        a.fill();
    } a.fillStyle = '#6a3a1a'; a.beginPath(); a.arc(cx, cz, R * .55, 0, 7); a.fill(); b.strokeStyle = '#ffcf4a'; b.globalAlpha = .8; b.lineWidth = .1; for (const q of [R, R * .55]) {
        b.beginPath();
        b.arc(cx, cz, q, 0, 7);
        b.stroke();
    } b.globalAlpha = 1; };
    for (const [x, z, R] of m.plaza || [])
        m.mech === 'casino' ? roulette(x, z, R) : cobble(x, z, R);
    if (m.mech === 'clock')
        for (let i = 0; i < 60; i++) {
            const an = i * .1047, big = i % 5 === 0;
            b.strokeStyle = T.glow;
            b.globalAlpha = big ? .7 : .25;
            b.lineWidth = big ? .16 : .07;
            b.beginPath();
            b.moveTo(Math.cos(an) * 5.6, Math.sin(an) * 2.9);
            b.lineTo(Math.cos(an) * (big ? 6.3 : 6), Math.sin(an) * (big ? 3.4 : 3.15));
            b.stroke();
            b.globalAlpha = 1;
        }
    for (const [x, z, R] of m.discs || []) {
        a.fillStyle = '#15161c';
        a.beginPath();
        a.arc(x, z, R + .5, 0, 7);
        a.fill();
        a.fillStyle = '#4a4438';
        a.beginPath();
        a.arc(x, z, R, 0, 7);
        a.fill();
        for (let q = R; q > .4; q -= .7) {
            a.strokeStyle = q % 1.4 > .7 ? '#5c5444' : '#3a352c';
            a.lineWidth = .5;
            a.beginPath();
            a.arc(x, z, q - .3, 0, 7);
            a.stroke();
        }
        b.strokeStyle = T.glow;
        b.globalAlpha = .6;
        b.lineWidth = .07;
        b.beginPath();
        b.arc(x, z, R, 0, 7);
        b.stroke();
        b.globalAlpha = 1;
    }
    // ---- roads, carried on past the edge of the screen
    for (const c of [a, b]) {
        c.lineJoin = 'round';
        c.lineCap = 'round';
    }
    const trace = (c, L) => { c.beginPath(); L.forEach(([x, z], i) => i ? c.lineTo(x, z) : c.moveTo(x, z)); c.stroke(); }, off = (q) => [Math.abs(q[0]) >= TUNE.mapX + 2 ? Math.sign(q[0]) * 44 : q[0], Math.abs(q[1]) >= TUNE.mapZ + 2 ? Math.sign(q[1]) * 34 : q[1]];
    const all = [];
    for (const R of roads)
        for (const L of R.lines)
            all.push([off(L[0]), ...L, off(L[L.length - 1])]);
    const S = (c, w, col, al = 1, dash = []) => { c.lineWidth = w; c.strokeStyle = col; c.globalAlpha = al; c.setLineDash(dash); c.lineCap = dash.length ? 'butt' : 'round'; all.forEach(L => trace(c, L)); c.globalAlpha = 1; c.setLineDash([]); c.lineCap = 'round'; };
    S(a, 2.9, '#000000', .12);
    S(a, 2.6, '#000000', .18);
    S(a, 2.25, T.edge);
    if (m.mech === 'race')
        S(a, 2.25, '#e0333f', 1, [.6, .6]);
    S(a, 1.85, T.road);
    S(a, 1.1, '#ffffff', .06);
    if (m.mech === 'dark' || m.mech === 'grotto')
        S(b, 2.3, T.glow, .35);
    S(b, 2.14, '#000000');
    if (m.mech === 'belts')
        S(a, 1.7, '#000000', .3, [.12, .5]);
    for (const R of roads) {
        for (let d = .3; d < R.total; d += .32) {
            const p = R.at(d), o = (r() - .5) * 1.45;
            a.save();
            a.translate(p.x + Math.cos(p.a) * o, p.z - Math.sin(p.a) * o);
            a.rotate(m.mech === 'tide' ? -p.a : r() * 3);
            a.globalAlpha = .09;
            a.fillStyle = r() > .5 ? '#000000' : '#ffffff';
            if (m.mech === 'tide')
                a.fillRect(-.9, -.02, 1.8, .06);
            else
                a.fillRect(-.17, -.1, .34, .2);
            a.restore();
        }
        for (let d = 2; d < R.total; d += m.mech === 'belts' ? 1.6 : 3) {
            const p = R.at(d);
            b.save();
            b.translate(p.x, p.z);
            b.rotate(-p.a);
            b.strokeStyle = T.glow;
            b.globalAlpha = m.mech === 'belts' ? .7 : .16;
            b.lineWidth = .09;
            b.beginPath();
            b.moveTo(-.28, -.15);
            b.lineTo(0, .15);
            b.lineTo(.28, -.15);
            b.stroke();
            b.restore();
        }
        if (m.mech === 'race') {
            const p = R.at(8);
            a.save();
            a.translate(p.x, p.z);
            a.rotate(-p.a);
            for (let i = 0; i < 8; i++)
                for (let j = 0; j < 3; j++) {
                    a.fillStyle = (i + j) % 2 ? '#16161e' : '#f4f6ff';
                    a.fillRect(-.92 + i * .23, j * .23, .23, .23);
                }
            a.restore();
        }
    }
    return [A, B];
}
/** A small picture of a map for the menus. */
function mapPic(m) {
    const gs = 8, roads = m.paths.map(p => new Road(p)), [A, B] = paintMap(m, roads, gs), c = document.createElement('canvas');
    c.width = 55 * gs;
    c.height = 37.5 * gs;
    const x = c.getContext('2d');
    x.filter = 'brightness(1.05)';
    x.drawImage(A, -(GW - 55) / 2 * gs, -(GH - 37.5) / 2 * gs);
    x.filter = 'none';
    x.globalCompositeOperation = 'lighter';
    x.drawImage(B, -(GW - 55) / 2 * gs, -(GH - 37.5) / 2 * gs);
    x.globalCompositeOperation = 'source-over';
    x.setTransform(gs, 0, 0, gs, 27.5 * gs, 18.75 * gs);
    for (const R of roads) {
        const dot = (q, col) => { x.fillStyle = '#000a'; x.beginPath(); x.arc(q.x, q.z, 1.1, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(q.x, q.z, .75, 0, 7); x.fill(); };
        dot(R.at(outIn(R, 1)), '#ff4d6a');
        dot(R.at(outIn(R, -1)), '#3df0a0');
    }
    return c;
}
/** What grows beyond the edge of each map: big things, then small ones. */
const AROUND = {
    plaza: 'tree tree tree boulder, bush bush rock gem', speed: 'tree tree tree building, bush flag bush', ice: 'tree tree tree crystal, rock crystal', farm: 'tree tree hay, hay bush pumpkin', clock: 'gear pylon building, gear crate', swamp: 'tree tree mushroom, mushroom bush',
    magma: 'boulder boulder crystal, rock crystal', storm: 'building building pylon, crate pylon', casino: 'stack die stack pylon, chip gem chip', rift: 'crystal boulder pylon, crystal', gears: 'gear pylon building, gear crate', belts: 'building crate pylon, crate gear', docks: 'palm palm boulder, crate rock bush', grotto: 'boulder mushroom crystal, mushroom rock',
    twin: 'crystal pylon building, crystal gear', blackout: 'building building pylon, crate', lunar: 'dome boulder pylon, rock crystal', grave: 'deadtree tree deadtree, tomb tomb bush', cross: 'cactus boulder cactus, rock cactus', house: 'stack die stack, chip gem',
};
/** Fill the static batch with a map's scenery. Returns the pieces that move. */
function placeProps(p, m, w, table = false) {
    const th = m.theme, r = seeded(m.id.charCodeAt(1) * 31 + m.id.length * 7 + 7), far = (x, z) => Math.min(...w.roads.map(q => q.dist(x, z))), live = [], put = (k, x, z, s, yaw) => { if (k === 'flag' || k === 'gear')
        live.push([k, x, z, s, yaw]);
    else
        drawProp(p, k, x, z, s, yaw, th); };
    if (m.mech !== 'grotto')
        for (const [x, z] of w.lamps)
            if (!w.towers.some(t => Math.hypot(t.x - x, t.z - z) < 1.15))
                put('lamp', x, z, 1.1, 0);
    const tall = th.props.filter(q => q === 'building' || q === 'tree' || q === 'deadtree' || q === 'pylon' || q === 'dome'), low = th.props.filter(q => q !== 'building' && q !== 'lamp' && q !== 'dome' && q !== 'pylon' && q !== 'tree' && q !== 'deadtree'), mid = th.props.filter(q => q !== 'building' && q !== 'lamp'), of = (L) => L[Math.floor(r() * L.length)] || 'rock';
    // the land beyond the edge of play: thick at the back and sides, low along the front so nothing hides the map
    const [wild, scrub] = AROUND[m.id].split(', ').map(q => q.split(' '));
    if (!table)
        for (let x = -36; x <= 36; x += 2.5)
            for (let z = -25; z <= 24; z += 2.4) {
                const px = x + r() * 1.6, pz = z + r() * 1.6, out = Math.max(Math.abs(px) - 25.6, Math.abs(pz) - 18.4), roll = r(), big = out > 1 && (pz < 0 || pz > 21.5), k = of(big ? wild : scrub);
                if (out < 0 || far(px, pz) < 2.4 || m.mech === 'tide' && pz > 15 || roll > (big ? .7 : .4))
                    continue;
                put(k, px, pz, big ? .72 + r() * .45 : .5 + r() * .3, r() * 6);
            }
    else {
        for (let x = -24; x <= 24; x += 2.1) {
            const px = x + r() * 1.1, pz = -17.5 - r() * .5;
            if (far(px, pz) > 1.9 && r() < .8)
                put(of(tall.length ? tall.filter(q => q !== 'building') : mid), px, pz, .62 + r() * .25, r() * 6);
        }
        for (let x = -24; x <= 24; x += 4) {
            const px = x + r() * 2, pz = 17.7;
            if (far(px, pz) > 1.6 && m.mech !== 'tide' && r() < .7)
                put(of(low.length ? low : ['rock']), px, pz, .4 + r() * .2, r() * 6);
        }
    }
    // behind the menus the board lies on a casino table, with giant chips, dice and cards
    const chips = (x, z, n, off) => { const cs = ['#b8324a', '#2f5aa8', '#2f8a5a', '#e0b04a', '#4a3a5e']; for (let i = 0; i < n; i++) {
        const c = cs[(i + off) % 5];
        p.at(x + Math.sin(i * 2.3 + off) * .14, .32 + i * .66, z + Math.cos(i * 1.7) * .12, i * .5 + off);
        p.put('cyl', 0, 0, 0, 4, .62, 4, c);
        for (let j = 0; j < 8; j++) {
            p.push().ry(j * .7854);
            p.box(1.96, 0, 0, .24, .63, .62, '#efe6d6');
            p.pop();
        }
        p.put('cyl', 0, .3, 0, 2.7, .06, 2.7, mixc(c, WHITE, .2));
    } };
    const die = (x, z, yaw, c) => { p.at(x, 1.4, z, yaw); dieBlock(p, 2.8, c, 0, '#fff6e8'); }, card = (x, z, yaw, red, y = .06) => { p.at(x, y, z, yaw); p.box(0, 0, 0, 4.2, .06, 6, '#f4efe4'); const c = red ? '#c8324a' : '#2a2634'; p.push().ry(.785); p.box(0, .04, 0, 1.2, .02, 1.2, c); p.pop(); for (const q of [-1, 1])
        p.box(q * 1.6, .04, q * 2.3, .4, .02, .6, c); };
    const sh = Math.floor(r() * 5);
    if (table) {
        [[-23, 3], [-19.5, 6], [-16, 2], [12, 2], [15.5, 5], [19, 3]].forEach(([x, n], i) => chips(x, -24.5 - (i % 2) * 2.4, n, i + sh));
        die(-9.5, -23.6, .5, '#b8324a');
        die(-6, -25, 1.1, '#b8324a');
        card(1, -24.6, .25, true);
        card(3.4, -25.2, -.12, false, .14);
        card(5.8, -25.2, -.45, true, .22);
        chips(26, -25, 4, sh);
        chips(-27, -26, 5, sh + 2);
        chips(-31.5, -8, 2, sh + 1);
        chips(-31.5, 6, 3, sh + 3);
        chips(31.5, -11, 3, sh);
        chips(31.8, 1, 2, sh + 4);
        die(31.5, 13, .7, '#2f5aa8');
        die(-31.4, 15, .3, '#b8324a');
    }
    for (let i = 0; i < 16; i++) {
        const x = r() * 48 - 24, z = r() * 33 - 16.5;
        if (far(x, z) < 1.5 || (m.discs || []).some(q => Math.hypot(x - q[0], z - q[1]) < q[2] + .6) || (m.plaza || []).some(q => Math.hypot(x - q[0], z - q[1]) < q[2]))
            continue;
        const k = r() < 0 ? 'gem' : of(low.length ? low : ['rock']);
        put(k, x, z, k === 'gem' ? .6 + r() * .6 : .34 + r() * .2, r() * 6);
    }
    // a low kerb down both sides of every road, with a light set into every sixteenth stone
    for (const R of w.roads) {
        let n = 0;
        for (let d = outIn(R, 1) - 3 > 0 ? outIn(R, 1) - 3 : .4; d < R.total - .4; d += .82) {
            const q = R.at(d);
            n++;
            for (const sd of [-1.12, 1.12]) {
                const x = q.x + Math.cos(q.a) * sd, z = q.z - Math.sin(q.a) * sd;
                if (far(x, z) < 1.02)
                    continue;
                p.at(x, 0, z, q.a, 1);
                if (n % 16)
                    p.box(0, .07, 0, .2, .2, .8, mixc(th.edge, '#8a8378', .45));
                else {
                    p.box(0, .1, 0, .24, .28, .5, mixc(th.edge, WHITE, .3));
                }
            }
        }
    }
    // tufts and pebbles
    const lush = th.pattern === 'grass' || th.pattern === 'swamp', tint = th.pattern === 'ice' ? '#cfeeff' : th.edge;
    if (th.pattern !== 'tile' && th.pattern !== 'metal')
        for (let i = 0; i < 170; i++) {
            const x = r() * 54 - 27, z = r() * 37 - 18;
            if (far(x, z) < 1.5 || (m.mech === 'tide' && z > 15) || (m.plaza || []).some(q => Math.hypot(x - q[0], z - q[1]) < q[2] + .4))
                continue;
            p.at(x, 0, z, r() * 6, .7 + r() * .6);
            if (lush)
                for (let j = 0; j < 3; j++)
                    p.put('pyr', (j - 1) * .12, .13 + (j === 1 ? .04 : 0), (j % 2) * .08, .1, .28 + r() * .18, .1, mixc(th.alt, '#a8e05a', .12 + r() * .3));
            else
                p.put('gem', 0, .06, 0, .2 + r() * .16, .18, .2, mixc(th.alt, tint, r() * .35));
        }
    const houseAt = (x, z, a) => {
        p.at(x, 0, z, a);
        p.box(0, .16, 0, 3, .32, 2.8, '#8a6a30');
        p.box(0, 1.1, 0, 2.6, 1.7, 2.4, '#a8324a');
        for (const q of [-1, 1])
            for (const d of [-1, 1])
                p.box(q * 1.28, 1.1, d * 1.18, .26, 1.8, .26, '#e0b04a', .05);
        p.box(0, 2.02, 0, 2.9, .2, 2.7, '#e0b04a', .05);
        p.box(0, 2.3, 0, 2.1, .44, 1.9, '#8a2438');
        p.box(0, 2.56, 0, 2.3, .12, 2.1, '#e0b04a', .05);
        p.put('ball', 0, 2.7, 0, 1.3, .9, 1.3, '#e0b04a', .05);
        for (let i = 0; i < 4; i++) {
            p.push().ry(i * 1.5708);
            p.box(0, .82, i % 2 ? 1.31 : 1.21, 1.1, 1.3, .04, '#2a1420');
            p.box(0, 1.52, i % 2 ? 1.32 : 1.22, 1.3, .14, .08, '#ffe9a8', .4);
            p.pop();
        }
        p.at(x, 3.5, z, 0);
        p.box(0, 0, 0, 1.5, 1, .16, '#2a1420');
        for (let i = -2; i <= 2; i++)
            for (const q of [-1, 1])
                p.box(i * .36, q * .5, .06, .14, .14, .12, '#ffe9a8', .7);
        p.push().move(0, 0, .12).rz(.785);
        p.box(0, 0, 0, .46, .46, .06, '#ff5a6a', .3);
        p.pop();
    };
    const cryptAt = (x, z, a) => {
        p.at(x, 0, z, a);
        p.move(0, 0, -.7);
        for (const q of [-1, 1]) {
            p.box(q * 1.36, .9, 0, .6, 1.8, 2.4, '#8a8794');
            for (const d of [-1, 0, 1])
                p.box(q * 1.42, .9, d * .95, .62, 2, .34, '#a3a0ac');
        }
        p.box(0, 2, 0, 3.4, .5, 2.6, '#7a7786');
        p.box(0, 2.34, 0, 2.7, .3, 2.1, '#8f8c9a');
        p.box(0, .86, -.2, 2.1, 1.7, 1.8, '#17101c');
        p.box(0, 1.86, 1.28, 2.2, .24, .16, '#a3a0ac');
        p.at(x - Math.sin(a) * .7, 3.15, z - Math.cos(a) * .7, 0);
        skullAt(p, 1.3, '#ff4a5a');
        for (const q of [-1, 1]) {
            p.box(q * 1.1, .1, 0, .1, 1.9, .1, '#4a3a2a');
            p.box(q * 1.45, .74, 0, .6, .5, .06, '#c8324a');
        }
    };
    const ends = w.roads.map(R => { const d = outIn(R, -1), inside = R.total - d < 1; return { e: inside ? R.at(d) : { ...R.at(d), a: R.at(R.total - .1).a }, inside }; });
    if (ends.length > 1 && ends.every(q => q.inside))
        houseAt(ends.reduce((n, q) => n + q.e.x, 0) / ends.length, ends.reduce((n, q) => n + q.e.z, 0) / ends.length, 0);
    else
        ends.forEach(({ e }) => houseAt(e.x + Math.sin(e.a) * .6, e.z + Math.cos(e.a) * .6, e.a));
    for (const R of w.roads) {
        const s = R.at(outIn(R, 1));
        cryptAt(s.x, s.z, R.at(.1).a);
        for (let i = 1; i < R.lines.length; i++)
            for (const q of [R.lines[i - 1][R.lines[i - 1].length - 1], R.lines[i][0]]) {
                p.at(q[0], 0, q[1]);
                for (let j = 0; j < 12; j++) {
                    const an = j * .5236;
                    p.box(Math.cos(an) * 1.05, .1 + (j % 2) * .12, Math.sin(an) * 1.05, .3, .3, .3, '#b04dff', j % 2 ? 1.6 : .4);
                }
            }
    }
    return live;
}
// PROTOTYPE - NOT FOR PRODUCTION. Animation helpers: page updates that keep buttons alive, springs, rolling numbers, timers.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3), easeIn = (k) => Math.pow(clamp(k), 3);
/** Runs past 1 and settles back. */
const easeBack = (k) => { k = clamp(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
/** A bounce that dies away: 1 at the start, then swings around 0. */
const spring = (t, fast = 24, fade = 7) => Math.exp(-fade * t) * Math.cos(fast * t);
let timers = [];
const later = (sec, f) => { timers.push({ t: sec, f }); };
function runTimers(dt) { if (!timers.length)
    return; const due = []; timers = timers.filter(q => (q.t -= dt) > 0 || (due.push(q.f), false)); due.forEach(f => f()); }
// ---- page updates. Only what changed is touched, so a button being pressed or animated survives.
const $ = (id) => document.getElementById(id);
const keyOf = (n) => n.nodeType === 1 ? n.getAttribute('data-k') || n.getAttribute('data-a') || n.id || '' : '';
function morph(a, b) {
    const free = Array.from(a.childNodes).filter(n => !n.bye), out = [];
    for (const n of Array.from(b.childNodes)) {
        const key = keyOf(n), i = free.findIndex(o => o.nodeName === n.nodeName && keyOf(o) === key);
        if (i < 0) {
            out.push(n);
            continue;
        }
        const o = free.splice(i, 1)[0];
        out.push(o);
        if (o.nodeType !== 1) {
            if (o.nodeValue !== n.nodeValue)
                o.nodeValue = n.nodeValue;
            continue;
        }
        const e = o, f = n, live = e.hasAttribute('data-keep');
        for (const q of Array.from(f.attributes))
            if (e.getAttribute(q.name) !== q.value && !(live && q.name === 'style'))
                e.setAttribute(q.name, q.value);
        for (const q of Array.from(e.attributes))
            if (!f.hasAttribute(q.name) && !(live && q.name === 'style'))
                e.removeAttribute(q.name);
        if (e instanceof HTMLInputElement && document.activeElement !== e)
            e.value = f.getAttribute('value') || '';
        if (!live)
            morph(e, f);
    }
    for (const o of free) {
        const e = o;
        if (o.nodeType === 1 && e.dataset.out !== undefined && !calm) {
            o.bye = true;
            e.inert = true;
            e.classList.add('bye');
            setTimeout(() => e.remove(), 180);
        }
        else
            o.remove();
    }
    let at = a.firstChild;
    for (const n of out) {
        while (at && at.bye)
            at = at.nextSibling;
        if (at === n)
            at = at.nextSibling;
        else
            a.insertBefore(n, at);
    }
}
const lastHtml = {};
function patch(id, html) { if (lastHtml[id] === html)
    return false; lastHtml[id] = html; const t = document.createElement('template'); t.innerHTML = html; morph($(id), t.content); return true; }
// ---- things that answer a press
let lastBtn = null, lastBtnAt = 0;
function press(el, x, y) {
    lastBtn = el;
    lastBtnAt = performance.now();
    if (calm)
        return;
    el.animate([{ scale: '1' }, { scale: '.92', offset: .22 }, { scale: '1.05', offset: .58 }, { scale: '1' }], { duration: 280, easing: 'ease-out' });
    const r = el.getBoundingClientRect(), box = document.createElement('i'), dot = document.createElement('u'), far = Math.hypot(r.width, r.height);
    box.className = 'rip';
    box.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(el).borderRadius}`;
    dot.style.cssText = `left:${x - r.left - far}px;top:${y - r.top - far}px;width:${far * 2}px;height:${far * 2}px`;
    box.append(dot);
    document.body.append(box);
    dot.animate([{ transform: 'scale(0)', opacity: .34 }, { transform: 'scale(1)', opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => box.remove();
}
/** Shake the thing that was just pressed: it did not work. */
function nope(el = performance.now() - lastBtnAt < 600 ? lastBtn : null) { if (el && el.isConnected && !calm)
    el.animate([0, -7, 7, -5, 5, -2, 0].map(x => ({ translate: x + 'px 0' })), { duration: 340 }); }
function bump(el, big = 1.14) { if (el && !calm)
    el.animate([{ scale: '1' }, { scale: String(big), offset: .3 }, { scale: '.97', offset: .65 }, { scale: '1' }], { duration: 320, easing: 'ease-out' }); }
// ---- numbers that roll up and down
const rolls = {};
function roll(id, to, f = n => String(n), big = 0) { const r = rolls[id]; if (!r) {
    rolls[id] = { v: to, to, f, s: '', at: 0 };
    return;
} if (r.to === to)
    return; const up = to > r.to, now = performance.now(), far = Math.abs(to - r.to); r.to = to; const el = document.getElementById(id); if (!el || far < big || now - r.at < 140)
    return; r.at = now; const box = el.closest('.chip,.bal') || el; bump(box, up ? 1.1 : .94); if (!calm)
    el.animate([{ color: up ? '#8dffc4' : '#ff8a9a' }, {}], { duration: 500 }); }
function runRolls(dt) { for (const id in rolls) {
    const r = rolls[id], el = document.getElementById(id);
    r.v += (r.to - r.v) * Math.min(1, dt * 10);
    if (calm || Math.abs(r.to - r.v) < .6)
        r.v = r.to;
    if (!el) {
        r.v = r.to;
        r.s = '';
        continue;
    }
    const s = r.f(Math.round(r.v));
    if (s !== r.s || !el.textContent) {
        r.s = s;
        el.textContent = s;
    }
} }
// ---- little messages
function toast(s, kind = '', icon = '') { const box = $('toasts'); for (const o of Array.from(box.children))
    if (o.textContent === s) {
        bump(o, 1.05);
        return;
    } const e = document.createElement('div'); e.className = 'toast ' + kind; e.innerHTML = icon + `<span>${s}</span>`; box.append(e); while (box.children.length > 3)
    box.firstChild.remove(); setTimeout(() => { e.classList.add('bye'); setTimeout(() => e.remove(), 220); }, kind === 'feat' ? 4200 : 2300); }
function banner(a, b = '', col = '') { const e = $('banner'); e.innerHTML = `<div style="--c:${col || '#ffffff'}"><b>${a}</b>${b ? `<span>${b}</span>` : ''}</div>`; }
/** Cover the screen, change what is behind, and open up again. */
function wipe(f) { const e = $('wipe'); if (calm || document.hidden) {
    f();
    return;
} e.className = ''; void e.offsetWidth; e.className = 'go'; setTimeout(f, 260); setTimeout(() => { e.className = ''; }, 620); }
// PROTOTYPE - NOT FOR PRODUCTION. Synth sound effects.
let ac = null, muted = (() => { try {
    return localStorage.getItem('gtd-mute') === '1';
}
catch {
    return false;
} })();
const sfxLast = {};
function tone(f, f2, d, type, v, at = 0) { if (!ac)
    return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(soundOut); o.start(t); o.stop(t + d); }
let noiseBuf = null;
/** A burst of air, for thuds, wind and water. */
function hiss(f, f2, d, v, at = 0) { if (!ac)
    return; if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const q = noiseBuf.getChannelData(0);
    for (let i = 0; i < q.length; i++)
        q[i] = Math.random() * 2 - 1;
} const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = noiseBuf; b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(soundOut); s.start(t, Math.random() * .4); s.stop(t + d); }
const OFTEN = new Set(['shot', 'zap', 'die', 'boom', 'pop', 'coin', 'cone']);
function sfx(n, k = 0) {
    if (muted || !ac)
        return;
    const now = ac.currentTime;
    if (now - (sfxLast[n] ?? -9) < (OFTEN.has(n) ? .07 : .03))
        return;
    sfxLast[n] = now;
    switch (n) {
        case 'shot':
            tone(520, 180, .08, 'square', .014);
            break;
        case 'zap':
            tone(1400, 300, .09, 'sawtooth', .014);
            break;
        case 'rail':
            tone(900, 120, .2, 'sawtooth', .024);
            break;
        case 'cone':
            hiss(900, 400, .16, .03);
            break;
        case 'boom':
            tone(160, 40, .22, 'triangle', .07);
            hiss(700, 120, .18, .03);
            break;
        case 'die':
            tone(240, 70, .14, 'square', .02);
            break;
        case 'pop':
            tone(700, 350, .05, 'sine', .02);
            break;
        case 'leak':
            tone(300, 60, .35, 'square', .06);
            break;
        case 'toot':
            tone(620, 600, .16, 'triangle', .05);
            tone(780, 760, .16, 'triangle', .04);
            tone(620, 580, .3, 'triangle', .05, .2);
            hiss(1500, 500, .4, .02);
            break;
        case 'whoosh':
            hiss(300, 1400, .3, .06);
            break;
        case 'splash':
            hiss(1800, 300, .45, .07);
            break;
        case 'shield':
            tone(300, 900, .25, 'sine', .05);
            break;
        case 'fall':
            hiss(1600, 400, .24, .04);
            break;
        case 'thud':
            tone(150, 45, .2, 'triangle', .16);
            hiss(420, 120, .16, .08);
            break;
        case 'lvl':
            tone(560, 840, .1, 'triangle', .07);
            tone(840, 1260, .12, 'triangle', .05, .07);
            break;
        case 'sell':
            [880, 1175, 1568].forEach((f, i) => tone(f, f, .12, 'sine', .05, i * .05));
            hiss(1200, 300, .25, .03);
            break;
        case 'charge':
            tone(140, 900, .5, 'sawtooth', .03);
            hiss(300, 2400, .5, .03);
            break;
        case 'evo':
            [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f * 1.01, .34, 'sawtooth', .032, i * .06));
            tone(90, 40, .4, 'triangle', .14);
            break;
        case 'win':
            [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, 'triangle', .07, i * .09));
            break;
        case 'bad':
            tone(180, 90, .25, 'sawtooth', .05);
            break;
        case 'lose':
            tone(320, 240, .18, 'square', .04);
            tone(240, 110, .4, 'square', .045, .18);
            break;
        case 'wave':
            tone(110, 220, .5, 'sawtooth', .05);
            break;
        case 'clear':
            [659, 784, 988].forEach((f, i) => tone(f, f, .16, 'triangle', .05, i * .07));
            break;
        case 'boss':
            tone(80, 45, 1.2, 'sawtooth', .11);
            tone(84, 48, 1.2, 'square', .05);
            break;
        case 'ability':
            tone(220, 880, .35, 'sawtooth', .05);
            hiss(400, 3000, .5, .06);
            break;
        case 'click':
            tone(620, 760, .05, 'sine', .05);
            break;
        case 'open':
            tone(420, 640, .08, 'sine', .045);
            hiss(900, 2200, .1, .015);
            break;
        case 'close':
            tone(640, 420, .08, 'sine', .04);
            break;
        case 'pick':
            tone(760, 980, .06, 'triangle', .05);
            break;
        case 'coin':
            tone(1250, 1250, .04, 'sine', .022);
            tone(1870, 1870, .07, 'sine', .018, .035);
            break;
        case 'buy':
            tone(988, 988, .07, 'square', .025);
            tone(1319, 1319, .2, 'square', .025, .07);
            break;
        case 'tick':
            tone(1500 + k * 300, 1200, .025, 'square', .022);
            break;
        case 'reel':
            tone(260, 180, .06, 'square', .04);
            break;
        case 'plat':
            [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, f, .18, 'sine', .035, i * .06));
            break;
    }
}
let soundOut = null, musicOut = null;
/** Set how loud the sounds and the music are. */
function volume() { if (!ac || !soundOut || !musicOut)
    return; const t = ac.currentTime; soundOut.gain.setTargetAtTime(muted ? 0 : profile.set.sound * 1.25, t, .015); musicOut.gain.setTargetAtTime(muted ? 0 : profile.set.music * .9, t, .12); }
function wake() { try {
    if (!ac) {
        ac = new AudioContext();
        soundOut = ac.createGain();
        musicOut = ac.createGain();
        musicOut.gain.value = 0;
        soundOut.connect(ac.destination);
        musicOut.connect(ac.destination);
        volume();
    }
    if (ac.state === 'suspended')
        ac.resume();
}
catch { /* no sound */ } }
addEventListener('pointerdown', wake);
addEventListener('keydown', wake);
// PROTOTYPE - NOT FOR PRODUCTION. Soft lounge music, made up as it plays: an electric piano, a bass, brushes and now and then a few bells.
/** For each chord, the bass note and the notes the piano plays. 60 is middle C. */
const CHORDS = {
    F: [41, [57, 60, 64, 67]], Dm: [38, [53, 57, 60, 64]], Gm: [43, [53, 57, 58, 62]], C: [36, [52, 57, 58, 62]], Am: [45, [55, 60, 64, 67]],
    D: [38, [54, 57, 60, 64]], Bb: [46, [57, 60, 62, 65]], A: [45, [55, 58, 61, 64]], G: [43, [53, 57, 59, 64]], Eb: [39, [55, 58, 62, 65]],
};
const TUNES = { lounge: 'F Dm Gm C Am D Gm C Bb A Dm G Gm C F C'.split(' '), boss: 'Dm Dm Bb A Gm Dm Eb A'.split(' ') };
const BELLS = [69, 72, 74, 77, 79, 81, 84], COMP = [[0, 1.64], [0, 2.64], [0, 1.64, 3], [.64, 2], [0]];
/** Set the instruments up, all of them playing into one place. */
function makeBand(c, out) {
    const soft = c.createBiquadFilter(), pan = c.createStereoPanner(), sway = c.createOscillator(), deep = c.createGain(), low = c.createBiquadFilter(), bell = c.createGain(), echo = c.createDelay(1), back = c.createGain(), wet = c.createGain();
    soft.type = 'lowpass';
    soft.frequency.value = 1900;
    sway.frequency.value = 4.2;
    deep.gain.value = .22;
    sway.connect(deep).connect(pan.pan);
    sway.start();
    soft.connect(pan).connect(out);
    low.type = 'lowpass';
    low.frequency.value = 520;
    low.connect(out);
    bell.connect(out);
    echo.delayTime.value = .33;
    back.gain.value = .3;
    wet.gain.value = .24;
    bell.connect(echo);
    pan.connect(echo);
    echo.connect(back).connect(echo);
    echo.connect(wet).connect(out);
    const air = c.createBuffer(1, c.sampleRate / 2, c.sampleRate), q = air.getChannelData(0);
    for (let i = 0; i < q.length; i++)
        q[i] = Math.random() * 2 - 1;
    return { c, keys: soft, low, bell, air };
}
function playNote(b, kind, t, n, len, v) {
    const c = b.c, f = 440 * Math.pow(2, (n - 69) / 12), o = c.createOscillator(), g = c.createGain(), end = t + len + (kind === 'low' ? .09 : .35);
    o.frequency.value = f;
    o.connect(g).connect(b[kind]);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (kind === 'bell' ? .006 : .016));
    g.gain.exponentialRampToValueAtTime(v * (kind === 'low' ? .5 : .3), t + len);
    g.gain.exponentialRampToValueAtTime(.0001, end);
    if (kind === 'low')
        o.type = 'triangle';
    else {
        const m = c.createOscillator(), d = c.createGain(), k = kind === 'bell' ? .5 : .85;
        m.frequency.value = f * (kind === 'bell' ? 4 : 1);
        d.gain.setValueAtTime(f * k, t);
        d.gain.exponentialRampToValueAtTime(f * k * .1, t + .5);
        m.connect(d).connect(o.frequency);
        m.start(t);
        m.stop(end);
    }
    o.start(t);
    o.stop(end);
}
function brush(b, t, len, v) { const c = b.c, s = c.createBufferSource(), h = c.createBiquadFilter(), g = c.createGain(); s.buffer = b.air; h.type = 'highpass'; h.frequency.value = 5200; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(h).connect(g).connect(b.bell); s.start(t, Math.random() * .2); s.stop(t + len); }
let bellAt = 3;
/** One bar of four beats. Mood 0 is the menus, 1 between rounds, 2 a round and 3 a boss. */
function playBar(b, t, beat, chord, next, mood) {
    const [root, notes] = CHORDS[chord], to = CHORDS[next][0], r = Math.random, hits = COMP[mood > 1 ? Math.floor(r() * 4) : Math.floor(r() * COMP.length)];
    hits.forEach((h, i) => { const len = Math.min(2.2, (hits[i + 1] ?? 4) - h) * beat * .86; notes.forEach((n, j) => playNote(b, 'keys', t + h * beat + j * .014, n, len, (i ? .036 : .046) * (.85 + r() * .3))); });
    if (mood < 2) {
        playNote(b, 'low', t, root, beat * 1.7, .13);
        if (r() < .75)
            playNote(b, 'low', t + beat * 2, root + (r() < .5 ? 7 : 0) - (root > 43 ? 12 : 0) + (root > 43 && r() < .5 ? 12 : 0), beat * 1.5, .1);
    }
    else {
        const low = (n) => { n = n % 12 + 36; return n < 38 && r() < .5 ? n + 12 : n; };
        [root, low(notes[r() < .5 ? 0 : 1]), low(notes[2]), to + (r() < .6 ? -1 : 1)].forEach((n, i) => playNote(b, 'low', t + beat * i, n, beat * .82, i ? .105 : .13));
        for (let i = 0; i < 4; i++) {
            brush(b, t + beat * i, i % 2 ? .16 : .06, i % 2 ? .03 : .011);
            if (i % 2)
                brush(b, t + beat * (i + .64), .05, .013);
        }
    }
    if (r() < (mood === 3 ? .15 : .34)) {
        let at = Math.floor(r() * 3) * .5 + .5;
        for (let i = 0, n = 2 + Math.floor(r() * 3); i < n && at < 4; i++) {
            bellAt = Math.max(0, Math.min(BELLS.length - 1, bellAt + Math.floor(r() * 5) - 2));
            playNote(b, 'bell', t + (Math.floor(at) + (at % 1 ? .64 : 0)) * beat, BELLS[bellAt], beat * 1.1, .026);
            at += r() < .5 ? .5 : 1;
        }
    }
}
const music = { band: null, next: 0, bar: 0, tune: '' };
/** Called every frame: when the bar that is playing is about to end, write the next one. */
function tickMusic(mood) {
    if (!ac || !musicOut || ac.state !== 'running' || muted || profile.set.music <= 0) {
        music.next = 0;
        return;
    }
    if (!music.band)
        music.band = makeBand(ac, musicOut);
    const now = ac.currentTime;
    if (music.next < now)
        music.next = now + .1;
    if (music.next - now > .3)
        return;
    const tune = mood === 3 ? 'boss' : 'lounge', L = TUNES[tune], beat = 60 / (mood === 3 ? 104 : mood === 2 ? 94 : 86);
    if (music.tune !== tune) {
        music.tune = tune;
        music.bar = 0;
    }
    playBar(music.band, music.next, beat, L[music.bar % L.length], L[(music.bar + 1) % L.length], mood);
    music.bar++;
    music.next += beat * 4;
}
// PROTOTYPE - NOT FOR PRODUCTION. Line icons, drawn on a 24 by 24 grid.
const ICONS = {
    target: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 1.500v5M12 17.500v5M1.500 12h5M17.500 12h5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.500V12l3.500 2.500"/>', bolt: '<path class="f" d="M13.500 2 4.500 13.500H11L9.500 22l9.500-12h-6.500z"/>', wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7"/>',
    roller: '<circle cx="7.500" cy="15" r="5.500"/><path d="M13 16h5M11 10V5h7l2 6v5"/><circle cx="19.500" cy="18" r="2.500"/>', coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.200c-.5-1.100-1.600-1.700-3-1.700-1.700 0-2.900.9-2.900 2.200 0 3 6 1.600 6 4.600 0 1.400-1.300 2.200-3.100 2.200-1.500 0-2.700-.6-3.200-1.800M12 5.500v13"/>',
    crate: '<path d="M3 8h18v12H3zM3 8l3-4h12l3 4M12 4v16M8 13h8"/>', heart: '<path class="f" d="M12 20.500C6 16 2.500 12.700 2.500 8.600A4.900 4.900 0 0 1 12 6.700a4.900 4.900 0 0 1 9.500 1.900c0 4.100-3.500 7.400-9.500 11.900z"/>', up: '<path d="M12 4l7 8h-4v8H9v-8H5z"/>',
    spikes: '<path d="M2 20 6 9l3 7 3-13 3 13 3-7 4 11z"/>', drop: '<path d="M12 2.500c4 5 6.500 8.300 6.500 11.700a6.500 6.500 0 0 1-13 0C5.500 10.800 8 7.500 12 2.500z"/>', flame: '<path d="M12.500 2c.6 4 5 6 5 11.500a5.500 5.500 0 0 1-11 0c0-2.500 1.300-4 2.400-5 0 2 .8 3 1.800 3C12.200 8.500 10.500 5.500 12.500 2z"/>',
    wall: '<path d="M3 5h18v14H3zM3 9.700h18M3 14.300h18M9 5v4.700M15.500 9.700v4.600M9 14.300V19"/>', mine: '<circle cx="12" cy="13" r="6"/><path d="M12 3v4M4.500 5.500l3 3M19.500 5.500l-3 3M2 13h4M18 13h4M12 13h.01"/>', totem: '<path d="M8 2.500h8V9H8zM6.500 9h11v6h-11zM8 15h8v6.500H8zM10.500 5.700h.01M13.500 5.700h.01M10 12h.01M14 12h.01M10 18.300h4"/>',
    turret: '<path d="M5 21h8l-1.500-5h-5zM4 16V9h9v7M13 11h9M13 14h6"/>', lamp: '<path d="M9.500 2.500h5M8 6h8l1.500 3.500V17L16 20.500H8L6.500 17V9.500zM12 10v6"/>', clover: '<circle cx="8.300" cy="8.300" r="3.500"/><circle cx="15.700" cy="8.300" r="3.500"/><circle cx="8.300" cy="14.500" r="3.500"/><circle cx="15.700" cy="14.500" r="3.500"/><path d="M12 12c0 4 1 7 4 9.500"/>',
    wheel: '<circle cx="12" cy="13" r="8.500"/><path d="M12 4.500v17M3.500 13h17M6 7l12 12M18 7 6 19"/><path class="f" d="M9.500 1h5L12 6z"/>', shield: '<path d="M12 2.500 20 5.500v6c0 5.200-4 8.700-8 10-4-1.300-8-4.800-8-10v-6z"/>', gift: '<path d="M3 8.500h18V13H3zM5 13v8h14v-8M12 8.500V21M12 8.500c-5 0-5.500-6-2.500-6 2 0 2.500 3 2.500 6 0-3 .5-6 2.500-6 3 0 2.500 6-2.500 6z"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M5.500 12h.01M18.500 12h.01"/>', tag: '<path d="M3 12.500V4h8.500L21 13.500 13.500 21zM7.500 8.500h.01"/>', sell: '<path d="M4 9h13l-4-4M20 15H7l4 4"/>', dice: '<rect x="3.500" y="3.500" width="17" height="17" rx="3.500"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01"/>',
    slot: '<rect x="2.500" y="5" width="15.500" height="14" rx="2"/><path d="M7.700 5v14M12.800 5v14M18 11h3.500V5"/><circle cx="21.500" cy="4" r="1"/>', eye: '<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', skull: '<path d="M4.500 11a7.500 7.500 0 0 1 15 0v3.500L17 16.500V20H7v-3.500l-2.500-2zM12 15v2M10 20v-2M14 20v-2"/><path class="f" d="M8.800 10a1.700 1.700 0 1 0 .01 0zM15.200 10a1.700 1.700 0 1 0 .01 0z"/>',
    plat: '<path d="M12 2 20.500 7v10L12 22l-8.500-5V7z"/><path class="f" d="M12 7.500l4 4.500-4 4.500L8 12z"/>', snow: '<path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M12 6 9.500 4M12 6l2.500-2M12 18l-2.500 2M12 18l2.500 2"/>', hole: '<circle class="f" cx="12" cy="12" r="3"/><path d="M12 5a7 7 0 0 1 7 7M12 19a7 7 0 0 1-7-7M21 8.500C19.500 5 16.500 2.500 12 2.500M3 15.500c1.500 3.500 4.500 6 9 6"/>', sun: '<circle cx="12" cy="12" r="4.200"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
    quake: '<path d="M2 12h4l2-7 4 15 3-11 2 5h5"/>', rocket: '<path d="M12 2c4 3.500 5 7.500 5 12H7c0-4.500 1-8.500 5-12zM7 11l-3 4v3l3-1.500M17 11l3 4v3l-3-1.500M10 17l2 5 2-5"/>', play: '<path class="f" d="M7 4v16l13-8z"/>', sound: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', quiet: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', back: '<path d="M14.500 5l-7 7 7 7"/>', next: '<path d="M9.500 5l7 7-7 7"/>', gear: '<circle cx="12" cy="12" r="6.500"/><circle cx="12" cy="12" r="2.400"/><path d="M12 5.500v-3M12 21.500v-3M5.500 12h-3M21.500 12h-3M7.400 7.400 5.300 5.300M18.700 18.700l-2.100-2.100M7.400 16.600l-2.100 2.100M18.700 5.300l-2.100 2.100"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', undo: '<path d="M9 7H15a5 5 0 0 1 0 10H8M9 7l3.500-3.500M9 7l3.500 3.500"/>', pin: '<path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/>', check: '<path d="M5 12.500l4.500 4.500L19 7"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', trophy: '<path d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H3.500c0 4 1.500 6 4 6M17 5h3.500c0 4-1.500 6-4 6M12 15v4M8 21h8"/>', day: '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 2.500V7M16 2.500V7M9 15l2 2 4-4"/>', two: '<circle cx="8.500" cy="8" r="3.500"/><path d="M2 20c0-4 2.500-6.500 6.500-6.500S15 16 15 20M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14c2.500.8 4 3 4 6"/>',
    bag: '<path d="M5 8h14l1.500 13h-17zM8.500 8V7a3.500 3.500 0 0 1 7 0v1"/>', book: '<path d="M4 4.500h6a2 2 0 0 1 2 2V20a2 2 0 0 0-2-1.500H4zM20 4.500h-6a2 2 0 0 0-2 2V20a2 2 0 0 1 2-1.500h6z"/>', help: '<circle cx="12" cy="12" r="9.500"/><path d="M9 9.500a3 3 0 1 1 4.300 2.700c-.9.500-1.300 1-1.300 2M12 17.500h.01"/>', auto: '<path d="M20 8A8.500 8.500 0 0 0 4.500 9.500M4 16a8.500 8.500 0 0 0 15.500-1.500M20.500 3.500V8H16M3.500 20.500V16H8"/>', sword: '<path d="M14.500 9.500 21 3M21 3h-5L7 12l5 5 9-9zM5 14l5 5M7.500 16.500 3 21"/>', range: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/><circle class="f" cx="12" cy="12" r="2"/>', swap: '<path d="M7 4v16M7 4 3.500 7.500M7 4l3.500 3.500M17 20V4M17 20l-3.500-3.500M17 20l3.500-3.500"/>', star: '<path class="f" d="M12 2.500l2.900 6.200 6.600.8-4.900 4.600 1.300 6.700L12 17.500l-5.900 3.300 1.300-6.700L2.500 9.500l6.600-.8z"/>', tree: '<path d="M12 3v5M12 8c-4 0-6 2-6 5M12 8c4 0 6 2 6 5"/><circle class="f" cx="12" cy="3.500" r="2"/><circle class="f" cx="6" cy="16" r="2.500"/><circle class="f" cx="18" cy="16" r="2.500"/>', save: '<path d="M4 4h13l3 3v13H4zM8 4v5h7V4M7 20v-7h10v7"/>', bet: '<path d="M12 2.500l2.500 5 5.500.8-4 3.900.9 5.500L12 15l-4.900 2.700.9-5.500-4-3.900 5.500-.8zM4 21.500h16"/>',
};
const icon = (id, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[id] || ''}</svg>`;
const PKEY = 'gtd-profile';
const profile = { plat: 60, inv: {}, perks: {}, heroes: ['ace'], hero: 'ace', best: {}, stats: {}, feats: [], built: [], daily: '', game: null, pinned: true, set: { sound: .8, music: .5, shake: true, gfx: 'auto' } };
const SETTINGS = profile.set;
try {
    Object.assign(profile, JSON.parse(localStorage.getItem(PKEY) || '{}'));
    const old = JSON.parse(localStorage.getItem('gtd-best') || '{}');
    if (!Object.keys(profile.best).length)
        for (const k in old)
            profile.best[k] = { medium: old[k] };
}
catch { /* start fresh */ }
profile.set = { ...SETTINGS, ...profile.set };
let unsaved = false, saveT = 0;
const keep = () => { unsaved = true; };
function flush() { if (!unsaved)
    return; unsaved = false; try {
    localStorage.setItem(PKEY, JSON.stringify(profile));
}
catch { /* storage is full or blocked */ } }
addEventListener('pagehide', flush);
const have = (id) => profile.inv[id] || 0, perkLv = (id) => profile.perks[id] || 0, stat = (id) => profile.stats[id] || 0;
function earn(n) { if (n <= 0)
    return; profile.plat += n; keep(); }
function pay(n) { if (profile.plat < n)
    return false; profile.plat -= n; keep(); return true; }
/** Count something an achievement may be waiting for. */
function tally(id, n = 1) { profile.stats[id] = stat(id) + n; keep(); feats(id); }
function record(id, v) { if (v > stat(id)) {
    profile.stats[id] = v;
    keep();
    feats(id);
} }
function feats(id) { for (const f of FEATS)
    if (f.stat === id && stat(id) >= f.goal && !profile.feats.includes(f.id)) {
        profile.feats.push(f.id);
        earn(f.plat);
        toast(`<b>${f.name}</b> ${f.text}. +${f.plat} platinum`, 'feat', icon('trophy'));
        sfx('plat');
    } }
const bestOn = (map, diff) => { const b = profile.best[map] || {}; return diff ? b[diff] || 0 : Math.max(0, ...Object.values(b)); };
function clearedRound(w) { const b = profile.best[w.map.id] = profile.best[w.map.id] || {}; if (w.round > (b[w.diff.id] || 0))
    b[w.diff.id] = w.round; record('best', w.round); record('toured', MAPS.filter(m => bestOn(m.id) >= 10).length); keep(); }
// ---- the daily challenge: one map, eight towers, the same for everyone that day
const DAILY = { rounds: 25, plat: 80 };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function dailyGame() { let s = 0; for (const c of today())
    s = (s * 31 + c.charCodeAt(0)) >>> 0; const r = seeded(s * 7 + 13); for (let i = 0; i < 5; i++)
    r(); const map = MAPS[Math.floor(r() * 18)], pool = TOWERS.map(t => t.id), allowed = []; while (allowed.length < 8) {
    const k = pool[Math.floor(r() * pool.length)];
    if (!allowed.includes(k) && (allowed.length > 2 || TOWERS.findIndex(t => t.id === k) < 6))
        allowed.push(k);
} return { map, allowed, seed: s | 0 }; }
// PROTOTYPE - NOT FOR PRODUCTION. Two-player co-op: the host runs the game, the guest sends orders. Players swap two codes; there is no game server.
const E_KEYS = ['id', 'k', 'tier', 'lane', 'd', 'hp', 'max', 'x', 'z', 'yaw', 'slowT', 'stunT', 'dotT', 'hurt', 'shield', 'smax', 'boss', 'fast', 'size', 'under', 'lift', 'iceT', 'fearT', 'strip', 'vulT', 'skulls', 'bub'];
const S_KEYS = ['x', 'y', 'z', 'sx', 'sz', 'tx', 'tz', 'k', 't', 'T', 'kind', 'big', 'sub', 'c', 'el', 'a'], U_KEYS = ['id', 'kind', 'k', 'x', 'y', 'z', 'yaw', 'fire', 'evo', 'tw', 'q', 'tgt'], Z_KEYS = ['id', 'kind', 'x', 'z', 'r', 't', 'T', 'k', 'n', 'cd', 'd', 'lane', 'keep'], M_KEYS = ['id', 'kind', 'k', 'x', 'z', 'yaw', 'r', 'v', 't', 'n'];
const W_KEYS = ['round', 'phase', 'lives', 'players', 'towers', 'buffs', 'spins', 'free', 'bets', 'time', 'waveT', 'par', 'auto', 'items', 'rule', 'turn', 'over', 'rush', 'lantern', 'used', 'clover', 'loaded', 'insure', 'freeplay', 'kills', 'vent', 'leaked'];
class Net {
    constructor(host) {
        this.host = host;
        this.pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
        this.ch = null;
        this.onmsg = () => { };
        this.onopen = () => { };
        this.onclose = () => { };
        if (!host)
            this.pc.ondatachannel = e => this.wire(e.channel);
    }
    wire(c) { this.ch = c; c.onopen = () => this.onopen(); c.onclose = () => this.onclose(); c.onmessage = e => { try {
        this.onmsg(JSON.parse(e.data));
    }
    catch { /* ignore a bad message */ } }; }
    async code() { if (this.pc.iceGatheringState !== 'complete')
        await new Promise(res => { const t = setTimeout(res, 4000); this.pc.addEventListener('icegatheringstatechange', () => { if (this.pc.iceGatheringState === 'complete') {
            clearTimeout(t);
            res();
        } }); }); return btoa(JSON.stringify(this.pc.localDescription)); }
    async invite() { this.wire(this.pc.createDataChannel('g')); await this.pc.setLocalDescription(await this.pc.createOffer()); return this.code(); }
    async join(code) { await this.pc.setRemoteDescription(JSON.parse(atob(code.trim()))); await this.pc.setLocalDescription(await this.pc.createAnswer()); return this.code(); }
    async accept(code) { await this.pc.setRemoteDescription(JSON.parse(atob(code.trim()))); }
    send(m) { if (this.ch && this.ch.readyState === 'open' && this.ch.bufferedAmount < 600000)
        this.ch.send(JSON.stringify(m, (k, v) => k === 'tm' ? undefined : typeof v === 'number' ? Math.round(v * 100) / 100 : v)); }
    close() { this.pc.close(); }
}
const pack = (L, keys) => L.map(o => keys.map(k => o[k])), unpack = (L, keys) => L.map(a => { const o = {}; keys.forEach((k, i) => o[k] = a[i]); return o; });
function snapshot(w, ev, speed) { const s = {}; for (const k of W_KEYS)
    s[k] = w[k]; s.holes = w.holes.map(h => ({ x: h.x, z: h.z, r: h.r, t: h.t })); return { s, e: pack(w.enemies, E_KEYS), sh: pack(w.shots, S_KEYS), u: pack(w.units, U_KEYS), zo: pack(w.zones, Z_KEYS), pod: w.zones.filter(z => z.st && z.st.splash > 0).map(z => z.id), mo: pack(w.movers, M_KEYS), q: w.queue.length, ev, speed }; }
function applySnapshot(w, m) {
    Object.assign(w, m.s);
    const old = new Map(w.enemies.map(e => [e.id, e]));
    w.enemies = unpack(m.e, E_KEYS).map(o => { const q = old.get(o.id); o.nx = o.x; o.nz = o.z; if (q && Math.hypot(q.x - o.x, q.z - o.z) < 2) {
        o.x = q.x;
        o.z = q.z;
    } return o; });
    w.shots = unpack(m.sh, S_KEYS);
    w.units = unpack(m.u, U_KEYS);
    w.zones = unpack(m.zo, Z_KEYS);
    w.zones.forEach(z => z.pod = m.pod.includes(z.id));
    w.movers = unpack(m.mo, M_KEYS);
    w.queue = Array.from({ length: m.q }, () => ({ k: 'walker', tier: 1, t: 0 }));
    w.dirty();
    w.ev.push(...m.ev);
}
// PROTOTYPE - NOT FOR PRODUCTION. The spinning wheel (level gambles and the Money Wheel) and the slot reels.
const TAU = Math.PI * 2;
const wheel = { ang: .4, ch: .5, spin: null, peg: 0, flap: 0, doneAt: -9e9, won: false };
/** Send the wheel round so that it stops where the roll landed: r below ch is a win. */
function spinWheel(r, ch, win, T) {
    const W = TAU / 4, j = Math.floor(r * 997) % 4, u = clamp(win ? r / ch : (r - ch) / (1 - ch)), spot = j * W + (win ? (.07 + .86 * u) * ch * W : ch * W + (.07 + .86 * u) * (1 - ch) * W), a0 = wheel.ang % TAU;
    let a1 = a0 + TAU * 6;
    a1 += ((-spot - a1) % TAU + TAU) % TAU;
    wheel.spin = { at: performance.now(), T, a0, a1, win, ch };
    wheel.ch = ch;
    wheel.doneAt = -9e9;
}
/** The Money Wheel stays still and its pointer goes round: 5 turns, then to where the roll landed. Green is the first part of the circle. */
const moneyRing = { at: -9e9, r: 0 };
function runRing() { const e = document.getElementById('ptr'); if (!e)
    return; const k = clamp((performance.now() - moneyRing.at) / 1000 / TUNE.wheelTime), q = 1 - Math.pow(1 - k, 3); e.style.transform = `rotate(${((moneyRing.at > 0 ? 1800 * q : 0) + moneyRing.r * 360 * q).toFixed(2)}deg)`; }
const spinning = () => !!wheel.spin;
/** Draw the wheel on its canvas, if it is open. */
function runWheel(dt, ch, good, bad) {
    const now = performance.now(), s = wheel.spin;
    let fast = 0;
    if (s) {
        const k = (now - s.at) / 1000 / s.T, was = wheel.ang;
        wheel.ang = s.a0 + (s.a1 - s.a0) * (1 - Math.pow(1 - clamp(k), 3.2));
        fast = (wheel.ang - was) / Math.max(.001, dt);
        if (k >= 1) {
            wheel.spin = null;
            wheel.doneAt = now;
            wheel.won = s.win;
        }
    }
    else {
        wheel.ch += (ch - wheel.ch) * Math.min(1, dt * 9);
        if (now - wheel.doneAt > 2600)
            wheel.ang += dt * .12;
    }
    const peg = Math.floor(wheel.ang / (TAU / 24));
    if (peg !== wheel.peg) {
        wheel.peg = peg;
        if (s) {
            wheel.flap = Math.min(.6, .28 + fast * .02);
            sfx('tick', clamp(1 - fast / 14));
        }
    }
    wheel.flap *= Math.pow(.0004, dt);
    const cv = document.getElementById('wheel');
    if (!cv)
        return;
    const c = cv.getContext('2d'), S = cv.width, R = S / 2, since = now - wheel.doneAt, shown = since < 2400;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, S, S);
    c.translate(R, R);
    const circle = (r, col) => { c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); };
    circle(R * .985, '#c9932a');
    circle(R * .965, '#1b1410'); // the rim and its bulbs
    for (let i = 0; i < 32; i++) {
        const a = i / 32 * TAU, on = shown ? Math.floor(now / 120) % 2 === i % 2 : s ? (i - Math.floor(now / 45)) % 4 === 0 : (i + Math.floor(now / 520)) % 2 === 0;
        c.fillStyle = on ? shown ? wheel.won ? '#7dffc4' : '#ff8296' : '#ffe9a8' : '#59431f';
        c.shadowColor = c.fillStyle;
        c.shadowBlur = on ? R * .06 : 0;
        c.beginPath();
        c.arc(Math.cos(a) * R * .922, Math.sin(a) * R * .922, R * .021, 0, TAU);
        c.fill();
    }
    c.shadowBlur = 0;
    const W = TAU / 4, g = wheel.ch;
    c.save();
    c.rotate(wheel.ang - Math.PI / 2);
    for (let j = 0; j < 4; j++)
        for (const [from, to, col, txt, dark] of [[0, g, j % 2 ? '#1c9d70' : '#22b581', good, '#03251a'], [g, 1, j % 2 ? '#8e2140' : '#a6294b', bad, '#ffd5dd']]) {
            const a = (j + from) * W, b = (j + to) * W;
            c.fillStyle = col;
            c.beginPath();
            c.moveTo(0, 0);
            c.arc(0, 0, R * .87, a, b);
            c.fill();
            c.strokeStyle = '#12141f';
            c.lineWidth = R * .012;
            c.stroke();
            if (b - a > .24) {
                c.save();
                c.rotate((a + b) / 2);
                c.translate(R * .63, 0);
                c.rotate(Math.PI / 2);
                c.fillStyle = dark;
                c.font = `800 ${R * Math.min(.15, (b - a) * .26)}px "Avenir Next Condensed","Bahnschrift","Arial Narrow",sans-serif`;
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText(txt, 0, 0);
                c.restore();
            }
        }
    for (let i = 0; i < 24; i++) {
        const a = i / 24 * TAU;
        c.fillStyle = '#f3e2b4';
        c.beginPath();
        c.arc(Math.cos(a) * R * .845, Math.sin(a) * R * .845, R * .012, 0, TAU);
        c.fill();
    }
    c.restore();
    if (shown && since < 420) {
        c.globalAlpha = .5 * (1 - since / 420);
        circle(R * .87, wheel.won ? '#b8ffe0' : '#ff4d6a');
        c.globalAlpha = 1;
    }
    const sh = c.createRadialGradient(0, 0, R * .3, 0, 0, R * .87);
    sh.addColorStop(0, '#00000066');
    sh.addColorStop(.35, '#00000000');
    sh.addColorStop(.85, '#00000000');
    sh.addColorStop(1, '#00000055');
    circle(R * .87, sh);
    circle(R * .36, '#c9932a');
    circle(R * .335, '#12141f');
    c.save();
    c.translate(0, -R * .975);
    c.rotate(-wheel.flap);
    c.fillStyle = '#ffc53d';
    c.strokeStyle = '#12141f';
    c.lineWidth = R * .02;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-R * .07, -R * .015);
    c.lineTo(R * .07, -R * .015);
    c.lineTo(0, R * .2);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
}
// ---- slot reels
const REEL_H = 104;
let reelsDone = 0;
const reelCell = (s, col) => `<div style="--c:${col}">${s}</div>`;
function reelFace(i, rank, stat, amt) { const col = RANKS[rank][3]; return reelCell(i === 0 ? RANKS[rank][0] : i === 1 ? BUFFS.find(b => b[0] === stat)[1] : `${amt > 0 ? '+' : '-'}${Math.abs(Math.round(amt * 100))}%`, col); }
function randomFace(i) { const r = Math.floor(Math.random() * 6), b = BUFFS[Math.floor(Math.random() * BUFFS.length)]; return reelFace(i, r, b[0], RANKS[r][2] * b[2]); }
/** Fill the reels with something to look at before the first spin. */
function fillReels() { const box = document.getElementById('reels'); if (!box || box.childElementCount)
    return; box.innerHTML = [0, 1, 2].map(i => `<div class="reel"><div class="strip">${reelFace(i, [1, 3, 5][i], ['dmg', 'gold', 'rate'][i], .28)}</div></div>`).join(''); }
function spinReels(rank, stat, amt) {
    const end = [900, 1500, 2200];
    reelsDone = performance.now() + end[2];
    const box = document.getElementById('reels');
    if (!box)
        return;
    fillReels();
    Array.from(box.children).forEach((reel, i) => {
        const strip = reel.firstElementChild, n = 12 + i * 7, keepFace = strip.lastElementChild ? strip.lastElementChild.outerHTML : '';
        reel.classList.remove('hit');
        strip.getAnimations().forEach(a => a.cancel());
        strip.innerHTML = keepFace + Array.from({ length: n }, () => randomFace(i)).join('') + reelFace(i, rank, stat, amt);
        const to = `translateY(${-(n + 1) * REEL_H}px)`, a = strip.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-(n + 1) * REEL_H - 16}px)`, offset: .9, easing: 'ease-out' }, { transform: to }], { duration: calm ? 1 : end[i], easing: 'cubic-bezier(.2,.55,.35,1)', fill: 'forwards' });
        a.onfinish = () => { strip.innerHTML = reelFace(i, rank, stat, amt); a.cancel(); reel.classList.add('hit'); bump(reel, 1.06); sfx('reel'); };
    });
}
const fx = {
    bits: [], lines: [], rings: [], flashes: [],
    texts: [], cols: [], coins: [], paper: [], tide: 9, zap: 0,
};
function burst(x, y, z, c, n, v, s = .13, o = {}) { for (let i = 0; i < n && fx.bits.length < 800; i++) {
    const a = Math.random() * TAU, q = v * (.3 + Math.random() * .7);
    fx.bits.push({ x, y, z, vx: Math.cos(a) * q, vy: (o.up ?? 1) + Math.random() * v * 1.2 * (o.up ?? 1), vz: Math.sin(a) * q, t: 0, T: .35 + Math.random() * .5, s: s * (.5 + Math.random()), c: rgb(c), e: o.e ?? 1.5, g: o.g ?? 9 });
} }
/** A puff of dust that rolls outward along the ground. */
function dust(x, z, n = 18, v = 3.4) { for (let i = 0; i < n && fx.bits.length < 800; i++) {
    const a = i / n * TAU + Math.random() * .3, q = v * (.7 + Math.random() * .5), k = .5 + Math.random() * .4;
    fx.bits.push({ x: x + Math.cos(a) * .7, y: .18, z: z + Math.sin(a) * .7, vx: Math.cos(a) * q, vy: .8 + Math.random() * .8, vz: Math.sin(a) * q, t: 0, T: .45 + Math.random() * .3, s: .2 + Math.random() * .2, c: [.34 * k, .3 * k, .36 * k], e: 0, g: 2.4 });
} }
const ring = (x, z, r, c, T = .45, w = .12) => { if (fx.rings.length < 60)
    fx.rings.push({ x, z, r, c, t: 0, T, w }); };
const flash = (x, z, c, r) => { if (fx.flashes.length < 6)
    fx.flashes.push({ x, z, c, t: 0, r }); };
const column = (x, z, c, w = .9, h = 4.5, T = .6) => { if (fx.cols.length < 40)
    fx.cols.push({ x, z, w, h, c, t: 0, T }); };
const beamTo = (a, b, c, T, w, zig = false) => { if (fx.lines.length < 140)
    fx.lines.push({ a, b, c, t: 0, T, w, zig }); };
function say(x, z, s, c, big = false) { if (fx.texts.length > 26 || fx.texts.some(t => t.t < .4 && t.s === s && Math.hypot(t.x - x, t.z - z) < 1))
    return; fx.texts.push({ x, z, s, c, t: 0, big }); }
// ---- coins that fly to the counters, and confetti. These are drawn over the whole page.
function pageAt(x, y, z) { const r = $('gl').getBoundingClientRect(), [a, b] = R.project(x, y, z); return [r.left + a * r.width, r.top + b * r.height]; }
function coins(px, py, n, kind = 'cash', spread = 26) { if (calm || document.hidden)
    return; for (let i = 0; i < n && fx.coins.length < 46; i++)
    fx.coins.push({ x: px + (Math.random() - .5) * spread, y: py + (Math.random() - .5) * spread, mx: (Math.random() - .5) * 120, my: -40 - Math.random() * 90, t: -i * .05 - Math.random() * .04, T: .62 + Math.random() * .2, kind }); }
function confetti(px, py, n = 90, v = 620) { if (calm)
    return; const cs = ['#ffc53d', '#ff4d6a', '#22c58b', '#5aa9ff', '#c9d8ee', '#ff8ad8']; for (let i = 0; i < n && fx.paper.length < 320; i++) {
    const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, q = v * (.35 + Math.random() * .75);
    fx.paper.push({ x: px, y: py, vx: Math.cos(a) * q, vy: Math.sin(a) * q, a: Math.random() * 6, va: (Math.random() - .5) * 16, w: 5 + Math.random() * 6, c: cs[i % cs.length], t: 0 });
} }
let fxInk = false;
function drawPage(dt) {
    const cv = $('fx');
    if (!fx.coins.length && !fx.paper.length) {
        if (fxInk) {
            cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
            fxInk = false;
        }
        return;
    }
    if (cv.width !== innerWidth || cv.height !== innerHeight) {
        cv.width = innerWidth;
        cv.height = innerHeight;
    }
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    fxInk = true;
    const goal = {};
    for (const q of fx.coins) {
        q.t += dt;
        if (q.t < 0)
            continue;
        if (goal[q.kind] === undefined) {
            const e = document.getElementById(q.kind === 'plat' ? 'c-plat' : 'c-cash'), r = e && e.getBoundingClientRect();
            goal[q.kind] = r && r.width ? [r.left + 22, r.top + r.height / 2] : null;
        }
        const to = goal[q.kind];
        if (!to) {
            q.t = 9;
            continue;
        }
        const k = clamp(q.t / q.T), u = k * k * (3 - 2 * k), x = q.x + (to[0] - q.x) * u + q.mx * Math.sin(k * Math.PI), y = q.y + (to[1] - q.y) * u + q.my * Math.sin(k * Math.PI), w = Math.abs(Math.cos(q.t * 11)) * 7 + 1.5;
        if (q.kind === 'plat') {
            c.fillStyle = '#eef5ff';
            c.strokeStyle = '#7f93b8';
            c.lineWidth = 1.5;
            c.beginPath();
            for (let i = 0; i < 6; i++)
                c.lineTo(x + Math.cos(i * 1.047 + .52) * w, y + Math.sin(i * 1.047 + .52) * 8);
            c.closePath();
            c.fill();
            c.stroke();
        }
        else {
            c.fillStyle = '#b87a10';
            c.beginPath();
            c.ellipse(x, y + 1, w, 8, 0, 0, TAU);
            c.fill();
            c.fillStyle = '#ffc53d';
            c.beginPath();
            c.ellipse(x, y, w, 7.4, 0, 0, TAU);
            c.fill();
            c.fillStyle = '#fff0b8';
            c.beginPath();
            c.ellipse(x - w * .2, y - 1, w * .45, 4, 0, 0, TAU);
            c.fill();
        }
        if (k >= 1) {
            q.t = 9;
            sfx(q.kind === 'plat' ? 'tick' : 'coin');
            bump(document.getElementById(q.kind === 'plat' ? 'c-plat' : 'c-cash'), 1.08);
        }
    }
    fx.coins = fx.coins.filter(q => q.t < 8);
    for (const q of fx.paper) {
        q.t += dt;
        q.vy += 900 * dt;
        q.vx *= Math.pow(.25, dt);
        q.vy = Math.min(q.vy, 330);
        q.x += q.vx * dt + Math.sin(q.t * 6 + q.a) * .8;
        q.y += q.vy * dt;
        q.a += q.va * dt;
        c.save();
        c.translate(q.x, q.y);
        c.rotate(q.a);
        c.scale(1, Math.cos(q.a * 1.7));
        c.globalAlpha = clamp((3 - q.t) * 1.5);
        c.fillStyle = q.c;
        c.fillRect(-q.w / 2, -q.w / 3, q.w, q.w * .66);
        c.restore();
    }
    fx.paper = fx.paper.filter(q => q.t < 3 && q.y < innerHeight + 30);
}
// ---- how towers move: seconds since each thing happened to them
const FALL = .3, MORPH = .6;
const feels = new Map();
let gone = [], arriving = false;
/** Watch the list of towers and start the right animation for anything that changed. Works for a co-op guest too. */
function trackTowers(w, dt) {
    const here = new Set();
    let k = 0;
    for (const t of w.towers) {
        here.add(t.id);
        const evo = t.parts[0].evo.join('');
        let v = feels.get(t.id);
        if (!v) {
            v = { t, drop: calm ? 9 : arriving ? -.5 - .08 * k++ : 0, lvl: 9, evo: 9, sel: 9, won: 9, lost: 9, n: t.lvl, now: evo, was: [] };
            feels.set(t.id, v);
        }
        v.t = t;
        if (t.lvl > v.n)
            v.lvl = 0;
        v.n = t.lvl;
        if (evo !== v.now) {
            if (evo.length > v.now.length) {
                v.evo = calm ? 9 : 0;
                v.was = v.now.split('').map(Number);
            }
            v.now = evo;
        }
        const d = v.drop;
        v.drop += dt;
        v.lvl += dt;
        v.evo += dt;
        v.sel += dt;
        v.won += dt;
        v.lost += dt;
        if (d < FALL && v.drop >= FALL) {
            const c = w.color(t.parts[0]);
            dust(t.x, t.z, t.ult ? 34 : 18, t.ult ? 5.5 : 3.6);
            ring(t.x, t.z, t.ult ? 4 : 2.1, c, .5, .16);
            burst(t.x, .3, t.z, c, t.ult ? 40 : 10, 2.6, .1);
            R.shake = Math.max(R.shake, t.ult ? .5 : .1);
            sfx('thud');
        }
    }
    for (const [id, v] of feels)
        if (!here.has(id)) {
            feels.delete(id);
            gone.push({ t: v.t, a: 0 });
            burst(v.t.x, 1, v.t.z, w.color(v.t.parts[0]), 16, 2.4, .12);
            ring(v.t.x, v.t.z, 1.6, '#ffc53d', .4);
            if (app.sel === id)
                app.sel = 0;
        }
    arriving = false;
}
function poseOf(v, t) {
    const o = { y: 0, w: 1, h: 1, spin: 0, tilt: 0 };
    if (calm)
        return o;
    const squash = (n) => { o.h *= 1 - n; o.w *= 1 + n * .7; };
    if (v.drop < FALL) {
        const k = v.drop / FALL;
        o.y = 7 * (1 - k * k);
        o.h = 1.22;
        o.w = .88;
    }
    else if (v.drop < 1.3) {
        const q = v.drop - FALL;
        squash(.4 * spring(q, 20, 6));
        o.y += Math.max(0, Math.sin(q * 12 - .5)) * .5 * Math.exp(-q * 7);
    }
    if (v.lvl < .9) {
        const k = v.lvl / .32;
        if (k < 1) {
            o.y += Math.sin(k * Math.PI) * .8;
            squash(-.12 * Math.sin(k * Math.PI));
        }
        else
            squash(.2 * spring(v.lvl - .32, 22, 8));
    }
    if (v.evo < MORPH) {
        const k = v.evo / MORPH;
        o.y += 1.2 * easeOut(k);
        o.spin += k * k * k * 16;
        o.w *= 1 - .3 * k;
        o.h *= 1 + .18 * k;
    }
    else if (v.evo < MORPH + 1) {
        const q = v.evo - MORPH, k = easeBack(q / .45);
        o.w *= .4 + .6 * k;
        o.h *= .3 + .7 * k;
        o.y += 1.2 * Math.max(0, 1 - q / .22);
        if (q > .22)
            squash(.18 * spring(q - .22, 20, 7));
    }
    if (v.sel < .6)
        squash(.16 * spring(v.sel, 22, 9));
    if (t.lock > 0) {
        o.tilt += Math.sin(clock * 30) * .07;
        o.y += Math.abs(Math.sin(clock * 14)) * .12;
    }
    if (v.won < .9) {
        const k = v.won / .5;
        if (k < 1) {
            o.y += Math.sin(k * Math.PI) * 1.5;
            o.spin += easeOut(k) * TAU;
        }
        else
            squash(.24 * spring(v.won - .5, 22, 8));
    }
    if (v.lost < 1.2) {
        const k = v.lost / 1.2;
        squash(.34 * Math.sin(Math.PI * Math.sqrt(k)));
        o.tilt += .24 * Math.sin(k * 18) * (1 - k);
    }
    return o;
}
// ---- zombies: they pop up at the gate and topple over when they are beaten
const zSeen = new Map();
let zDead = [];
function trackZombies(w, dt) {
    const here = new Set();
    for (const e of w.enemies) {
        here.add(e.id);
        const v = zSeen.get(e.id);
        if (v) {
            v.e = e;
            v.a += dt;
            v.hp += (e.hp - v.hp) * (1 - Math.exp(-dt * 7));
        }
        else
            zSeen.set(e.id, { e, a: 0, hp: e.max });
    }
    for (const [id, v] of zSeen)
        if (!here.has(id)) {
            zSeen.delete(id);
            const e = v.e, r = w.roads[e.lane];
            if (!calm && e.d > 0 && e.x > -90 && r && r.total - e.d > .6 && zDead.length < 44)
                zDead.push({ e: { ...e, slowT: 0, stunT: 0, iceT: 0, under: 0, fearT: 0, shield: 0 }, a: 0, way: 0 });
        }
}
function clearFx() { fx.bits = []; fx.lines = []; fx.rings = []; fx.flashes = []; fx.texts = []; fx.cols = []; fx.coins = []; gone = []; zDead = []; feels.clear(); zSeen.clear(); fx.tide = 9; }
// PROTOTYPE - NOT FOR PRODUCTION. Menus and panels (HTML over the 3D view).
const money = (n) => { n = Math.floor(n); return n >= 1e9 ? (n / 1e9).toFixed(1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e5 ? Math.round(n / 1e3) + 'k' : n.toLocaleString('en-US'); };
const pct = (n) => Math.round(n * 100) + '%', signed = (n) => `${n > 0 ? '+' : '-'}${Math.abs(Math.round(n * 100))}%`, many = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
const ui = {
    modal: '', codex: 'fire', tab: 'power', diff: 'medium', mode: 'standard', mapFor: 'solo', tray: false, drawer: false, again: '', from: '', earned: 0, tip: '', tipBox: null,
    step: 1, gid: 0, gres: null, stake: 25, mult: 2, mres: null, slot: null,
    betType: 0, betPart: .5, repeat: false, sure: false, log: [], fuse: [], coop: { mode: '', code: '', msg: '' },
};
const btn = (a, body, o = {}) => `<button data-a="${a}" class="${o.cls || 'btn'}"${o.dis ? ' disabled' : ''}${o.poor ? ' data-poor' : ''}${o.on !== undefined ? ` aria-pressed="${o.on}"` : ''}${o.tip ? ` data-tip="${o.tip}"` : ''}${o.label ? ` aria-label="${o.label}"` : ''}${o.c ? ` style="--c:${o.c}"` : ''}>${body}</button>`;
const seg = (a, list, cur, cls = '', dis = false) => `<div class="seg ${cls}" style="--n:${list.length};--i:${Math.max(0, list.findIndex(q => q[0] === cur))}">${list.map(([v, l, s]) => `<button data-a="${a}:${v}" aria-pressed="${v === cur}"${dis ? ' disabled' : ''}><b>${l}</b>${s ? `<i>${s}</i>` : ''}</button>`).join('')}</div>`;
const row = (a, ic, label, sub = '', badge = '', cls = '', tip = '') => `<button data-a="${a}" class="row ${cls}"${tip ? ` data-tip="${tip}"` : ''}><span class="rc">${icon(ic)}</span><span class="rl"><b>${label}</b>${sub ? `<i>${sub}</i>` : ''}</span>${badge ? `<em>${badge}</em>` : ''}</button>`;
const platCost = (n) => `${icon('plat', 'pl')}${money(n)}`;
// ---- pictures of towers, zombies and maps. They are drawn a few at a time, and the page fills in as they finish.
const NO_PIC = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const pics = {}, picQueue = [];
function pic(key) { if (pics[key])
    return pics[key]; if (!picQueue.includes(key))
    picQueue.push(key); return NO_PIC; }
const img = (key, alt = '') => `<img data-pic="${key}" src="${pic(key)}" alt="${alt}" draggable="false">`;
const tpic = (k, evo = []) => img('t:' + k + ':' + evo.join(''));
// ---- what a tower's numbers mean, in words
const SAYS = {
    splash: n => `Blast ${n.toFixed(1)} wide`, dot: () => 'Keeps hurting for 3s', slow: n => `Slows ${pct(Math.min(.75, n))}`, stun: n => `${pct(Math.min(.6, n))} to stun`, chain: n => `Jumps to ${n} more`, multi: n => `${many(n, 'extra shot')}`, crit: n => `${pct(Math.min(1, n))} critical hits`, gold: n => `+${pct(n)} money`, push: () => 'Knocks back', det: () => 'Sees ghosts',
    hop: n => `Bounces ${many(n, 'time')}`, frag: n => `Bursts into ${n}`, pool: () => 'Leaves pools', boom: () => 'Kills explode', mark: n => `Marks for +${pct(n)} damage`, strip: () => 'Breaks armor', exec: n => `Finishes off under ${pct(n)}`, big: n => `+${pct(n)} to bosses`, rewind: n => `${pct(n)} to send back`, fear: n => `${pct(n)} to scare`, ice: n => `${pct(n)} to freeze`, shat: n => `+${pct(n)} to chilled zombies`, spread: () => 'Poison spreads', jack: n => `${pct(n)} jackpots`,
    ramp: () => 'Speeds up in a fight', chg: n => `Fifth shot hits x${n}`, dbl: () => 'Doubles explode', wild: () => 'Random elements', tor: n => many(n, 'tornado').replace('dos', 'does'), surge: n => many(n, 'wave'), roll: n => `Rolls ${n} up the road`, met: n => `${many(n, 'extra strike')} every 4s`, cloud: n => many(n, 'storm cloud'), wall: () => 'Raises walls', nova: () => 'Blasts all around', grab: n => `Grabs ${n}`, orb: n => `${n} circling it`, spin: n => many(n, 'sweeping beam'),
    sent: n => n === 1 ? '1 sentry' : `${n} sentries`, dron: n => many(n, 'helper'), air: n => many(n, 'plane'), rise: () => 'Raises the dead', adm: n => `Neighbors +${pct(n)} damage`, asp: n => `Neighbors +${pct(n)} speed`, arg: n => `Neighbors +${pct(n)} range`, adet: () => 'Neighbors see ghosts', aluck: n => `Gambles nearby +${pct(n)}`, acost: n => `Levels nearby ${pct(n)} cheaper`, cash: () => 'Pays every round', int: n => `${pct(n)} interest`, life: n => `+${n} ${n === 1 ? 'life' : 'lives'} a round`,
    feed: () => 'Kills sharpen its teeth', luck: n => `Three alike +${pct(n)}`, bub: n => `Floats zombies ${n.toFixed(1)}s`, pull: n => `Pulls back ${n.toFixed(1)}`, kn: n => many(n, 'knight'), charm: n => `Charms up to ${n.toFixed(1)}x its damage`, cars: n => many(n, 'carriage'), teach: n => `${many(n, 'free level')} a round`,
};
/** What one evolution changes, in a few short facts. */
function evoFacts(k, evo) {
    const a = rawStats(k, evo.slice(0, -1)), b = rawStats(k, evo), n = evo.length, pw = b.dmg * b.rate / (a.dmg * a.rate) * TUNE.evoDmg[n] / TUNE.evoDmg[n - 1], out = [];
    if (b.atk !== 'none' || ['sent', 'dron', 'air', 'orb', 'spin', 'nova', 'met', 'cloud', 'kn'].some(q => b[q] > 0))
        out.push(`<em class="pow">x${pw.toFixed(1)} power</em>`);
    if (Math.abs(b.range / a.range - 1) > .01)
        out.push(`<em>${signed(b.range / a.range - 1)} range</em>`);
    for (const q of Object.keys(SAYS))
        if (b[q] > 0 && Math.abs(b[q] - a[q]) > 1e-6)
            out.push(`<em>${SAYS[q](b[q])}</em>`);
    return `<span class="facts">${out.join('')}</span>`;
}
const traitChips = (s) => Object.keys(SAYS).filter(k => s[k] > 0).map(k => `<li>${SAYS[k](s[k])}</li>`).join('');
const statCells = (s, pay = 0) => { const c = []; if (s.atk !== 'none' || s.kn)
    c.push(['Damage', s.dmg < 10 ? s.dmg.toFixed(1) : money(s.dmg)], ['Attacks', s.rate.toFixed(2) + '/s']); c.push(['Range', s.atk === 'snipe' ? 'Whole map' : s.range.toFixed(1)]); if (pay)
    c.push(['Pays', '$' + money(pay)]); return `<dl class="stats">${c.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`; };
const capOf = (w, t) => { const n = t.parts[0].evo.length; return n < 3 && !w.hero(t) ? EVO_LV[n] : TUNE.maxLevel; };
/** What the next few levels cost together: how many, and the price. */
function bundle(w, t, most = 5) { const was = t.lvl, cap = capOf(w, t); let n = 0, c = 0; while (n < most && t.lvl < cap) {
    c += w.levelCost(t);
    t.lvl++;
    n++;
} t.lvl = was; return [n, c]; }
// ---- the panel on the right of the game
function sideHtml() {
    const w = app.world, t = w.tw(app.sel), sum = {};
    for (const b of performance.now() < reelsDone ? w.buffs.slice(0, -1) : w.buffs)
        sum[b.stat] = (sum[b.stat] || 0) + b.amt;
    const list = BUFFS.filter(b => Math.abs(sum[b[0]] || 0) > .004).map(([s, label, sign]) => `<li class="${sum[s] * sign > 0 ? 'good' : 'bad'}"><b>${signed(sum[s])}</b> ${label}</li>`).join('');
    return grip() + `<div class="sc"><div class="pane" data-out data-k="${t ? 't' + t.id : 'store'}">${t ? cardHtml(w, t) : storeHtml(w)}</div></div>${list ? `<div class="buffs"><h4>Buffs</h4><ul>${list}</ul></div>` : ''}`
        + ctlHtml(w);
}
/** The little tab on the edge of the tower menu that hides it, shows it, or keeps it open. */
function grip() { const open = drawer(); return `<div class="grip">${!wide() ? btn('pin:0', icon('next'), { cls: 'gp', label: 'Hide the tower menu', tip: 'say:Hide the tower menu and see more of the map. Or press F' }) : btn('drawer', open ? icon('next') : `${icon('back')}<span>Towers</span>`, { cls: 'gp' + (open ? '' : ' out'), label: open ? 'Hide the tower menu' : 'Show the tower menu' }) + (open ? btn('pin:1', icon('pin'), { cls: 'gp', label: 'Keep the tower menu open', tip: 'say:Keep the tower menu open' }) : '')}</div>`; }
function ctlHtml(w, cls = '') {
    const prep = w.phase === 'prep', left = w.enemies.length + w.queue.length;
    return `<div class="ctl ${cls}">${btn('start', `${prep ? icon('play') : ''}<span><b>${prep ? `Start round&nbsp;${w.round + 1}` : `Round ${w.round}`}</b>${prep ? '' : `<i>${many(left, 'zombie')} left</i>`}</span>`, { cls: 'btn start ' + (prep ? 'go ready' : 'on') })}${btn('speed', `<b>${app.speed}x</b>`, { cls: 'btn sq', label: 'Game speed', on: app.speed > 1 })}${btn('auto', icon('auto'), { cls: 'btn sq', on: w.auto, label: 'Start rounds automatically', tip: 'say:Start every round automatically' })}</div>`;
}
function storeHtml(w) {
    const me = w.players[app.me], mine = w.towers.find(q => q.p === app.me && w.hero(q)), ok = w.opt.allowed;
    const cell = (d) => { const c = w.cost(d.id, app.me); return btn('pick:' + d.id, `${tpic(d.id)}<i>$${money(c)}</i>`, { cls: 'tw', c: d.color, on: app.placing === d.id, poor: me.cash < c, tip: 'tw:' + d.id, label: `${d.name}, $${c}` }); };
    const hero = (d) => !profile.heroes.includes(d.id) ? btn('shop:hero', `${tpic(d.id)}<i>${icon('lock')}</i>`, { cls: 'tw locked', c: d.color, tip: 'tw:' + d.id, label: d.name + ', locked' }) : !mine ? cell(d) : mine.parts[0].k === d.id ? btn('sel:' + mine.id, `${tpic(d.id)}<i>Placed</i>`, { cls: 'tw', c: d.color, tip: 'tw:' + d.id, label: d.name }) : btn('-', `${tpic(d.id)}<i>-</i>`, { cls: 'tw', dis: true, c: d.color, label: d.name });
    return CLASSES.map(C => { const L = C.ids.filter(i => !ok || ok.includes(i)); return L.length ? `<h3 class="cl" data-k="cl-${C.id}" data-tip="say:${C.name} ${C.text}">${icon(C.icon)}${C.name}</h3><div class="grid" data-k="gr-${C.id}">${L.map(i => cell(TD[i])).join('')}</div>` : ''; }).join('') + `<h3 class="cl" data-k="cl-hero">${icon('star')}Heroes<span>one per game</span></h3><div class="grid six" data-k="gr-hero">${HEROES.map(hero).join('')}</div>`;
}
function cardHtml(w, t) {
    const me = w.players[app.me], pt = t.parts[0], k = pt.k, D = TD[k], evo = pt.evo, n = evo.length, hero = w.hero(t), mine = t.p === app.me, gate = w.gate(t), s = w.stats(t, 0), last = evoList(k, evo)[n - 1], c = last ? last.c : D.color, cap = capOf(w, t);
    let h = `<div class="who" style="--c:${c}">${tpic(k, evo)}<div><h3>${t.ult ? 'Ultimate' : towerName(k, evo)}</h3><p>${t.ult ? t.parts.map(p => TD[p.k].name).join(', ') : hero ? D.title : (n ? D.name + ' Tower, ' + classOf(k).one.toLowerCase() : classOf(k).one)}</p><p>${money(t.kills)} kills, ${money(t.dealt)} damage${mine ? '' : `<br>Belongs to ${w.players[t.p].name}`}</p></div>${btn('desel', icon('x'), { cls: 'ib x', label: 'Close' })}</div>`;
    h += `<div class="lv" style="--c:${c}"><p><b>Level ${t.lvl}</b><span>${t.lvl >= TUNE.maxLevel ? 'Top level' : gate ? 'Ready to evolve' : n < 3 ? `Evolves at ${EVO_LV[n]}` : `Top level is ${TUNE.maxLevel}`}</span></p><div class="bar"><u style="width:${(t.lvl / TUNE.maxLevel * 100).toFixed(1)}%"></u>${EVO_LV.map((l, i) => `<s class="${n > i ? 'on' : ''}" style="left:${l / TUNE.maxLevel * 100}%"></s>`).join('')}</div></div>`;
    h += t.ult ? `<p class="does">Three towers in one. Each part still does its own thing, three times as hard.</p>` + t.parts.map(p => { const L = evoList(p.k, p.evo), q = L[L.length - 1]; return `<div class="te" style="--c:${q ? q.c : TD[p.k].color}">${tpic(p.k, p.evo)}<p><b>${towerName(p.k, p.evo)}</b> ${q ? q.desc : TD[p.k].blurb}</p></div>`; }).join('')
        : `<p class="does">${last ? last.desc : D.how}</p>` + statCells(s, s.cash ? w.mintPay(t, 0) * w.goldMult() : 0) + `<ul class="chips">${traitChips(s)}</ul>`;
    if (!mine)
        return h;
    for (const q of w.abils(t)) {
        const A = ABILITIES[q], wait = Math.ceil(w.wait(t, q));
        h += row(`ab:${t.id}:${q}`, A.icon, A.name, wait > 0 ? `Ready in ${wait}s` : A.text, '', wait > 0 ? 'wait' : 'hot');
    }
    if (hero) {
        if (n < 3) {
            const e = D.tree[nodeIndex(evo, 0)], A = ABILITIES[HERO_AB[k][n]];
            h += `<h4>Next form, at level ${EVO_LV[n]}</h4><div class="te" style="--c:${e.c}">${tpic(k, [...evo, 0])}<p><b>${e.name}</b> ${e.desc} New ability, ${A.name}: ${A.text}</p></div>`;
        }
        h += `<p class="does dim">Heroes gain a level every round.</p>`;
    }
    else if (gate) {
        const c2 = w.evoCost(t);
        h += `<h4>Choose its evolution<span>$${money(c2)}</span></h4>` + [0, 1].map(i => { const e = D.tree[nodeIndex(evo, i)]; return btn('evo:' + i, `${tpic(k, [...evo, i])}<span><b>${e.name}</b><i>${e.desc}</i>${evoFacts(k, [...evo, i])}</span>`, { cls: 'evo', c: e.c, poor: me.cash < c2 }); }).join('');
    }
    else if (!t.ult && t.lvl < TUNE.maxLevel) {
        const c1 = w.levelCost(t), [bn, bc] = bundle(w, t), busy = t.lock > 0;
        h += `<div class="lvl">${btn('level:1', `<b>Level up</b><i>$${money(c1)}</i>`, { cls: 'btn go', poor: me.cash < c1, dis: busy })}${bn > 1 ? btn('level:' + bn, `<b>+${bn}</b><i>$${money(bc)}</i>`, { cls: 'btn go soft', poor: me.cash < bc, dis: busy }) : ''}</div>`;
        h += btn('gamble', `${icon('wheel')}<span><b>${busy ? 'Spinning…' : 'Gamble a level'}</b><i>${pct(w.gambleOdds(t))} to win, from $${money(w.gambleCost(t))}</i></span>`, { cls: 'btn risk wide' });
        if (n < 3)
            h += `<h4>At level ${EVO_LV[n]}, one of these</h4><div class="two">${[0, 1].map(i => `<div class="soon" data-tip="ev:${k}:${[...evo, i].join('')}" style="--c:${D.tree[nodeIndex(evo, i)].c}">${tpic(k, [...evo, i])}<b>${D.tree[nodeIndex(evo, i)].name}</b></div>`).join('')}</div>`;
    }
    else if (!t.ult) {
        const L = w.ultReady(app.me);
        if (L.length && !ui.fuse.includes(t.id))
            ui.fuse = [t.id];
        h += `<h4>Fuse an Ultimate<span>$${money(TUNE.ultCost)}</span></h4>` + (L.length < 3 ? `<p class="does">Get three towers to level 35. You have ${L.length}.</p>` : `<p class="does">Pick two more. All three melt into one tower that does everything they did, three times as hard.</p><div class="two">${L.filter(q => q.id !== t.id).map(q => btn('fuse:' + q.id, `${tpic(q.parts[0].k, q.parts[0].evo)}<b>${towerName(q.parts[0].k, q.parts[0].evo)}</b>`, { cls: 'soon', on: ui.fuse.includes(q.id) })).join('')}</div>${btn('ult', '<b>Fuse them</b>', { cls: 'btn gold wide', dis: ui.fuse.length !== 3, poor: me.cash < TUNE.ultCost })}`);
    }
    if (!['none', 'mine', 'pulse', 'pull', 'train'].includes(s.atk))
        h += `<h4>Aims at</h4>${seg('mode', AIMS.map((m, i) => [i, m]), t.mode)}`;
    return h + `<div class="two end">${t.ult ? '' : btn('tree:' + k, hero ? 'All forms' : 'All evolutions')}${btn('sell', `${w.fresh(t) ? 'Full refund' : 'Sell for'} $${money(w.refund(t))}`, { cls: 'btn bad', dis: t.lock > 0 })}</div>`;
}
// ---- over the map
let waveKey = '', waveLine = '';
function nextWave(w) { const key = w.map.id + w.round + w.mode.id; if (key !== waveKey) {
    waveKey = key;
    const n = {}, L = w.makeWave(w.round + 1);
    let boss = '';
    for (const q of L)
        if (q.boss)
            boss = q.boss;
        else
            n[q.k] = (n[q.k] || 0) + 1;
    waveLine = Object.keys(n).map(k => `<span class="zc${ZOMBIES[k].from === w.round + 1 ? ' new' : ''}" data-tip="z:${k}">${img('z:' + k)}<b>${n[k]}</b></span>`).join('') + (boss ? `<span class="zc boss" data-tip="say:${boss} leads this round">${icon('skull')}<b>${boss}</b></span>` : '');
} return waveLine; }
function hudHtml() {
    const w = app.world, b = w.bets.find(q => q.p === app.me), sand = w.mode.id === 'sandbox', last = app.daily ? DAILY.rounds : TUNE.rounds;
    let h = `<div class="hl"><div class="line"><div class="chip cash" id="c-cash">${icon('coin')}${sand ? '<b>Endless</b>' : '<b id="n-cash" data-keep></b>'}</div><div class="chip life" id="c-life">${icon('heart')}${sand ? '<b>Endless</b>' : '<b id="n-life" data-keep></b>'}</div><div class="chip"><span>Round</span><b data-k="r${w.round}" class="pop">${w.round}</b>${w.freeplay ? '' : `<span>/ ${last}</span>`}</div></div>`;
    if (w.phase === 'prep')
        h += `<div class="line wave" data-k="wave"><span class="nx">Next</span>${nextWave(w)}</div>`;
    if (w.players.length > 1) {
        const o = w.players[1 - app.me];
        h += `<div class="line"><div class="chip sm">${icon('two')}<b>${app.local ? `Playing as ${w.players[app.me].name}` : o.name}</b><span>${app.local ? '' : '$' + money(o.cash)}</span></div>${app.local ? btn('swap', `${icon('swap')}Switch player`, { cls: 'btn sm', tip: 'say:Or press Tab' }) : ''}${btn('send', 'Send $100', { cls: 'btn sm', poor: w.players[app.me].cash < 100 })}</div>`;
    }
    if (b)
        h += `<div class="line"><div class="chip sm ${b.ok ? 'ok' : 'off'}">${icon('bet')}<b>${BET_NAMES[b.type]}</b><span>${b.ok ? `pays $${money(b.stake * w.betMult(b.type))}${b.type === 1 && w.phase === 'wave' ? `, ${Math.max(0, Math.ceil(w.par - w.waveT))}s left` : ''}` : 'lost'}</span></div></div>`;
    if (w.map.mech === 'house' && w.phase === 'wave')
        h += `<div class="line"><div class="chip sm">${icon('dice')}<b>${HOUSE[w.rule][0]}</b></div></div>`;
    const tip = app.aim ? `${{ road: 'Click on the road', field: 'Click beside the road', tower: 'Click one of your towers' }[PW[app.aim].aim]} to use ${PW[app.aim].name}. Esc cancels.` : app.placing ? `Click beside the road to place ${TD[app.placing].hero ? TD[app.placing].name : `a ${TD[app.placing].name} Tower`}. Esc cancels.` : w.round === 0 && !w.towers.length ? wide() && !drawer() ? 'Open the tower menu on the right and pick a tower.' : 'Pick a tower on the right, then click beside the road.' : w.round === 0 && w.phase === 'prep' ? 'Press Start round 1 when you are ready.' : '';
    return h + `</div><div class="hm">${tip ? `<p class="hint" data-k="hint" data-out>${tip}</p>` : bossHtml()}</div><div class="hr"><div class="chip plat bal" id="c-plat">${icon('plat', 'pl')}<b id="n-plat" data-keep></b></div>${btn('mute', icon(muted ? 'quiet' : 'sound'), { cls: 'ib', label: muted ? 'Turn sound on' : 'Turn sound off' })}${btn('pause', icon('menu'), { cls: 'ib', label: 'Pause' })}</div>`;
}
function bossHtml() { const b = app.world.enemies.find(e => e.boss); return b ? `<div class="bb" data-k="b${b.id}" data-out><p><b>${b.boss}</b><span>${[0, 1, 2].map(i => `<u class="${i < b.skulls ? 'on' : ''}">${icon('skull')}</u>`).join('')}</span></p><div class="bar"><u style="width:${(Math.max(0, b.hp / b.max) * 100).toFixed(1)}%"></u>${b.shield > 0 && b.smax > 0 ? `<s style="width:${(b.shield / b.smax * 100).toFixed(0)}%"></s>` : ''}</div></div>` : ''; }
function dockHtml() {
    const w = app.world, c = w.slotCost(app.me), prep = w.phase === 'prep', held = POWERS.reduce((n, p) => n + have(p.id), 0), abs = w.towers.filter(t => t.p === app.me).flatMap(t => w.abils(t).map(n => [t, n]));
    const pow = POWERS.filter(p => have(p.id)).map(p => { const used = w.used[app.me]?.[p.id] || 0, out = used >= TUNE.powerLimit; return btn('power:' + p.id, `${icon(p.icon)}<em>${have(p.id)}</em>`, { cls: 'pw' + (app.aim === p.id ? ' aim' : ''), tip: 'pw:' + p.id, poor: out || (p.wave && prep), label: p.name }); }).join('');
    return `${abs.length ? `<div class="abs">${abs.map(([t, n]) => { const A = ABILITIES[n], k = w.wait(t, n) / A.cd; return btn(`ab:${t.id}:${n}`, `${icon(A.icon)}${k > 0 ? `<b>${Math.ceil(w.wait(t, n))}</b>` : ''}`, { cls: 'ab' + (k > 0 ? '' : ' hot'), tip: 'ab:' + n, label: A.name }).replace('<button', `<button style="--k:${k.toFixed(2)};--c:${w.color(t.parts[0])}"`); }).join('')}</div>` : ''}${ui.tray ? `<div class="tray" data-k="tray" data-out><h4>Power-ups</h4>${pow ? `<div class="pws">${pow}</div>` : '<p>You have none yet. Buy them with the platinum you earn for every round you clear.</p>'}${btn('shop:power', `${icon('plat', 'pl')}Open the shop`, { cls: 'btn sm' })}</div>` : ''}`
        + `<div class="rows">${row('modal:slots', 'slot', 'Slots', '', c ? '$' + money(c) : 'Free', c === 0 ? 'hot' : '', 'say:Spin for a buff that lasts the whole game')}${row('modal:wheel', 'wheel', 'Money wheel', '', '', '', 'say:Bet your money to multiply it')}${row('modal:bets', 'bet', 'Round bets', '', '', prep ? '' : 'wait', 'say:Bet on how the next round will go')}${row('tray', 'bag', 'Power-ups', '', held ? String(held) : '', ui.tray ? 'open' : '')}</div>${wide() ? ctlHtml(w, 'fl') : ''}`;
}
// ---- the little card that explains whatever the pointer is on
const heroForms = (k) => [1, 2, 3].map(n => { const evo = Array(n).fill(0), e = evoList(k, evo)[n - 1], A = ABILITIES[HERO_AB[k][n - 1]]; return `<div class="te" style="--c:${e.c}">${tpic(k, evo)}<p><b>Level ${n * 10}, ${e.name}</b> New ability, ${A.name}: ${A.text}</p></div>`; }).join('');
function tipHtml(id) {
    const [kind, a, b] = [id.slice(0, id.indexOf(':')), ...id.slice(id.indexOf(':') + 1).split(':')];
    switch (kind) {
        case 'say': return `<p>${id.slice(4)}.</p>`;
        case 'tw': {
            const D = TD[a], w = app.world, kids = D.hero ? [] : [0, 1];
            return `<div class="th" style="--c:${D.color}">${tpic(a)}<div><h3>${D.hero ? `${D.name} ${D.title}` : D.name + ' Tower'}</h3>${D.hero ? '' : `<p class="dim">${classOf(a).one}</p>`}<p class="price">$${money(w ? w.cost(a, app.me) : D.cost)}${!D.hero || profile.heroes.includes(a) ? '' : `<span>Unlock in the shop</span>`}</p></div></div><p class="big">${D.blurb}</p><p>${D.how}</p>${statCells(rawStats(a, []))}<p class="gw"><b class="good">Good against</b> ${D.good}<br><b class="bad">Struggles with</b> ${D.weak}</p>${kids.map(i => `<div class="te" style="--c:${D.tree[i].c}">${tpic(a, [i])}<p><b>${D.tree[i].name}</b> ${D.tree[i].desc}</p></div>`).join('')}${D.hero ? heroForms(a) : ''}`;
        }
        case 'ev': {
            const evo = (b || '').split('').map(Number), e = TD[a].tree[nodeIndex(evo.slice(0, -1), evo[evo.length - 1])];
            return `<div class="th" style="--c:${e.c}">${tpic(a, evo)}<div><h3>${e.name}</h3><p>${e.desc}</p></div></div>${evoFacts(a, evo)}`;
        }
        case 'z': {
            const Z = ZOMBIES[a];
            return `<div class="th">${img('z:' + a)}<div><h3>${Z.name}</h3><p>${Z.note} Costs ${Z.lives === 1 ? 'a life' : Z.lives + ' lives'} or more if it gets through.</p></div></div>`;
        }
        case 'pw': {
            const P = PW[a], w = app.world, used = w ? w.used[app.me]?.[a] || 0 : 0;
            return `<h3>${P.name}</h3><p>${P.text}</p><p class="dim">${P.wave ? 'Works during a round. ' : ''}${TUNE.powerLimit - used} of ${TUNE.powerLimit} uses left this game.</p>`;
        }
        case 'ab': {
            const A = ABILITIES[+a];
            return `<h3>${A.name}</h3><p>${A.text}</p><p class="dim">Ready again after ${A.cd} seconds.</p>`;
        }
    }
    return '';
}
// ---- things that open over the game
const closeX = btn('close', icon('x'), { cls: 'ib x', label: 'Close' });
function modalHtml() {
    const w = app.world;
    let h = '', cls = '';
    switch (ui.modal) {
        case 'gamble':
            if (w) {
                h = gambleHtml(w);
                cls = 'wheelm';
            }
            break;
        case 'wheel':
            if (w) {
                h = moneyHtml(w);
                cls = 'wheelm';
            }
            break;
        case 'slots':
            if (w)
                h = slotsHtml(w);
            break;
        case 'bets':
            if (w)
                h = betsHtml(w);
            break;
        case 'shop':
            h = `<h2>Shop</h2>${shopHtml()}`;
            cls = 'huge';
            break;
        case 'tree':
            h = codexHtml(ui.codex);
            cls = 'huge';
            break;
        case 'pause':
            if (w)
                h = `<h2>Paused</h2><p class="sub">${w.map.name}, ${w.diff.name.toLowerCase()}${w.mode.id === 'standard' ? '' : ', ' + w.mode.name.toLowerCase()}. ${w.map.rule}</p><div class="stack">${btn('close', 'Keep playing', { cls: 'btn go big' })}<div class="two">${btn('modal:report', `${icon('chart')}Tower report`)}${btn('modal:set', `${icon('gear')}Settings`)}</div>${btn('restart', ui.sure ? 'Press again to lose this game' : 'Start this map again', { cls: ui.sure ? 'btn risk' : 'btn', dis: !!app.net && !app.net.host })}${btn('quit', 'Quit to the menu', { cls: 'btn bad' })}</div>${app.net || app.daily ? '' : '<p class="sub">Your game is saved after every round, so you can pick it up later.</p>'}`;
            break;
        case 'end':
            if (w)
                h = endHtml(w);
            break;
        case 'set':
            h = setHtml();
            break;
        case 'report':
            if (w)
                h = `<h2>Tower report</h2><p class="sub">The damage each tower has done so far this game.</p>${reportHtml(w, 8)}`;
            break;
    }
    return h ? `<div class="veil" data-k="veil" data-out><div class="modal ${cls}" data-k="m-${ui.modal}" role="dialog" aria-modal="true" aria-label="${{ gamble: 'Gamble a level', wheel: 'Money wheel', slots: 'Slots', bets: 'Round bets', shop: 'Shop', tree: 'Evolutions', pause: 'Paused', end: 'Game over', set: 'Settings', report: 'Tower report' }[ui.modal] || ''}">${ui.modal === 'end' ? '' : closeX}${h}</div></div>` : '';
}
const wheelBox = (hub) => `<div class="wb"><canvas id="wheel" data-keep width="760" height="760"></canvas><div class="hub">${hub}</div></div>`, verdict = (r, idle) => `<p class="res ${r && !spinning() ? r.ok ? 'won' : 'lost' : ''}" data-k="${r && !spinning() ? r.text : 'idle'}">${spinning() ? 'Spinning…' : r ? r.text : idle}</p>`;
const stepsFor = (w, t) => TUNE.gambleSteps.filter(n => n === 1 || n <= capOf(w, t) - t.lvl);
function gambleHtml(w) {
    const t = w.tw(ui.gid);
    if (!t)
        return '';
    const pt = t.parts[0], name = towerName(pt.k, pt.evo), busy = t.lock > 0 || spinning(), steps = stepsFor(w, t);
    if (!steps.includes(ui.step))
        ui.step = steps[steps.length - 1];
    const n = ui.step, gate = w.gate(t), top = t.lvl >= TUNE.maxLevel, cost = w.gambleCost(t, n), up = Math.min(capOf(w, t), t.lvl + n), down = Math.max(1, t.lvl - w.gambleDrop(t.lvl)), loses = pt.evo.length && down < EVO_LV[pt.evo.length - 1], safe = w.insure[app.me] > 0;
    return `${wheelBox(tpic(pt.k, pt.evo))}<div class="wc"><h2>Gamble a level</h2><p class="sub">${name}, level ${t.lvl}</p>${gate || top ? `<p class="does">${top ? 'It is already at the top level.' : 'Choose its evolution before you gamble again.'}</p>${btn('close', 'Back to the tower', { cls: 'btn go big' })}` : `<h4>Play for</h4>${seg('step', steps.map(q => [q, '+' + q, pct(w.gambleOdds(t, q))]), n, '', busy)}<ul class="outs"><li class="good"><b>Green</b> Goes up to level ${up}</li><li class="bad"><b>Red</b> ${safe ? 'Nothing happens, your safety net catches it' : down === t.lvl ? 'Nothing to lose at level 1' : `Drops to level ${down}${loses ? ` and loses ${name}` : ''}`}</li></ul>${btn('spin', busy ? 'Spinning…' : `Spin for $${money(cost)}`, { cls: 'btn gold big', dis: busy, poor: w.players[app.me].cash < cost })}`}${verdict(ui.gres, 'Land on green to win.')}</div>`;
}
function moneyHtml(w) {
    const cash = Math.floor(w.players[app.me].cash), busy = spinning(), st = Math.max(0, Math.floor(cash * ui.stake / 100)), ch = w.wheelOdds(app.me, ui.mult);
    return `<div class="wb ring"><div class="rg" id="ring" style="--g:${((busy ? wheel.ch : ch) * 360).toFixed(1)}deg"></div><div class="ptr" id="ptr" data-keep></div><div class="hub"><b>${pct(busy ? wheel.ch : ch)}</b><span>to win</span></div></div><div class="wc"><h2>Money wheel</h2><p class="sub">Land in the green to win. Miss and the stake is gone.</p><h4>Stake</h4>${seg('stake', [10, 25, 50, 100].map(n => [n, n === 100 ? 'All' : n + '%', '$' + money(cash * n / 100)]), ui.stake, '', busy)}<h4>Multiply by</h4>${seg('mult', [1.5, 2, 3, 5, 10].map(n => [n, 'x' + n, pct(w.wheelOdds(app.me, n))]), ui.mult, '', busy)}${btn('mwheel', busy ? 'Spinning…' : `Spin for $${money(st)}`, { cls: 'btn gold big', dis: busy || st < 1 })}${verdict(ui.mres, st ? `A win pays $${money(st * ui.mult)}.` : 'You need money to spin.')}</div>`;
}
function slotsHtml(w) {
    const c = w.slotCost(app.me), busy = performance.now() < reelsDone, s = ui.slot, tot = RANKS.reduce((n, r) => n + r[1], 0);
    return `<h2>Slots</h2><p class="sub">Every spin gives your whole team a buff for the rest of the game. Mind the curses.</p><div class="reels" id="reels" data-keep></div><p class="res" data-k="${busy ? 'b' : w.buffs.length}">${busy ? 'Spinning…' : s ? `<b style="color:${RANKS[s.rank][3]}">${RANKS[s.rank][0]}.</b> ${signed(s.amt)} ${BUFFS.find(b => b[0] === s.stat)[1]}` : 'Good luck.'}</p>${btn('slot', busy ? 'Spinning…' : c ? `Spin for $${money(c)}` : 'Spin for free', { cls: 'btn gold big', dis: busy, poor: w.players[app.me].cash < c })}<ul class="odds">${RANKS.map(r => `<li style="--c:${r[3]}"><b>${r[0]}</b> ${(r[1] / tot * 100).toFixed(r[1] < 1 ? 1 : 0)}%</li>`).join('')}</ul>`;
}
function betsHtml(w) {
    const b = w.bets.find(q => q.p === app.me), cash = w.players[app.me].cash + (b ? b.stake : 0), cap = w.betCap(), st = Math.floor(cap * ui.betPart), prep = w.phase === 'prep';
    return `<h2>Bet on round ${w.round + 1}</h2><p class="sub">${prep ? 'Say how the next round will go.' : 'Bets open again when this round ends.'}</p><div class="stack">${[0, 1, 2].map(i => `<button class="row ${ui.betType === i ? 'open' : ''}" data-a="bt:${i}" aria-pressed="${ui.betType === i}"><span class="rc">${icon(['shield', 'clock', 'wall'][i])}</span><span class="rl"><b>${BET_NAMES[i]}</b><i>${BET_TIPS[i]}</i></span><em>pays x${w.betMult(i)}</em></button>`).join('')}</div><h4>Stake</h4>${seg('bp', [[.25, 'Low'], [.5, 'Middle'], [1, 'Most']].map(([f, l]) => [f, l, '$' + money(cap * f)]), ui.betPart)}${btn('bet', b ? `Change the bet to $${money(st)}` : `Bet $${money(st)}`, { cls: 'btn gold big', dis: !prep, poor: cash < st })}<p class="res">A win pays $${money(st * w.betMult(ui.betType))}.</p><div class="two">${btn('rep', ui.repeat ? 'Repeating every round' : 'Repeat every round', { on: ui.repeat })}${btn('unbet', 'Take the bet back', { dis: !b || !prep })}</div>${ui.log.length ? `<p class="log">${ui.log.slice(-6).join(' ')}</p>` : ''}`;
}
/** Which towers have done the most damage. */
function reportHtml(w, n) {
    const L = w.towers.filter(t => t.dealt > 0).sort((a, b) => b.dealt - a.dealt), all = L.reduce((s, t) => s + t.dealt, 0);
    return L.length ? `<div class="rep">${L.slice(0, n).map(t => `<div class="rp">${tpic(t.parts[0].k, t.parts[0].evo)}<div><p><b>${t.ult ? 'Ultimate' : towerName(t.parts[0].k, t.parts[0].evo)}</b><span>${money(t.dealt)} damage, ${many(t.kills, 'kill')}</span></p><div class="bar"><u style="width:${(t.dealt / L[0].dealt * 100).toFixed(1)}%"></u></div></div><em>${Math.round(t.dealt / all * 100)}%</em></div>`).join('')}</div>` : '<p class="sub">Your towers have not hit anything yet.</p>';
}
function setHtml() {
    const s = profile.set, slide = (k, name) => { const v = muted ? 0 : Math.round(s[k] * 100); return `<label class="sl"><b>${name}</b><input type="range" min="0" max="100" step="5" value="${v}" data-k="set-${k}" data-set="${k}" style="--v:${v}%"><em>${v ? v + '%' : 'Off'}</em></label>`; };
    return `<h2>Settings</h2><div class="sets">${slide('sound', 'Sounds')}${slide('music', 'Music')}<div class="sl"><b>Graphics</b>${seg('gfx', [['auto', 'Auto'], ['sharp', 'Sharp'], ['fast', 'Fast']], s.gfx)}</div><div class="sl"><b>Screen shake</b>${seg('shake', [['on', 'On'], ['off', 'Off']], s.shake ? 'on' : 'off')}</div></div><div class="stack">${document.fullscreenEnabled ? btn('full', `${icon('full')}${document.fullscreenElement ? 'Leave full screen' : 'Full screen'}`) : ''}${btn('close', ui.from ? 'Back' : 'Done', { cls: 'btn go big' })}</div>`;
}
function endHtml(w) {
    const won = w.phase === 'won', day = app.daily && w.round >= DAILY.rounds, guest = !!app.net && !app.net.host;
    return `<h2 class="huge">${won || day ? 'You beat the house' : 'The house wins'}</h2><p class="sub">${day ? `Daily challenge finished on ${w.map.name}.` : won ? `All ${TUNE.rounds} rounds survived on ${w.map.name}.` : `The zombies got through on round ${w.round} of ${w.map.name}.`}</p><div class="sums"><div><b>${money(w.round)}</b><span>rounds</span></div><div><b>${money(w.kills)}</b><span>zombies destroyed</span></div><div class="pt"><b>${icon('plat', 'pl')}${money(ui.earned)}</b><span>platinum earned</span></div></div>${w.towers.some(t => t.dealt > 0) ? reportHtml(w, 3) : ''}<div class="stack">${won && !day ? btn('free', 'Keep going past round 100', { cls: 'btn go big', dis: guest }) : ''}${ui.again && !won ? btn('retry', `Try round ${w.round} again<i>${w.tries > 1 ? `${w.tries} tries left` : 'Last try'}</i>`, { cls: 'btn go big' }) : ''}${app.daily ? '' : btn('restart', ui.again && !won ? 'Start this map over' : 'Play this map again', { cls: won || ui.again ? 'btn' : 'btn go big', dis: guest })}${btn('shop:power', `${icon('plat', 'pl')}Spend platinum`)}${btn('quit', 'Back to the menu')}</div>`;
}
// ---- the shop and the encyclopedia, used in the menus and in the game
function shopHtml() {
    const item = (ic, name, text, side) => `<div class="item"><span class="rc">${ic}</span><div><b>${name}</b><p>${text}</p></div><div class="buy">${side}</div></div>`;
    let L = '';
    if (ui.tab === 'power')
        L = POWERS.map(p => item(icon(p.icon), p.name, p.text, `${have(p.id) ? `<em>${have(p.id)} owned</em>` : ''}${btn('buy:' + p.id, platCost(p.price), { poor: profile.plat < p.price, label: `Buy ${p.name} for ${p.price} platinum` })}`)).join('');
    else if (ui.tab === 'perk')
        L = PERKS.map(p => { const n = perkLv(p.id), full = n >= p.max, c = perkPrice(p, n); return item(icon(p.icon), p.name, p.text(Math.min(p.max, n + 1)), `<span class="dots">${Array.from({ length: p.max }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</span>${full ? '<em>Finished</em>' : btn('perk:' + p.id, platCost(c), { poor: profile.plat < c, label: `Upgrade ${p.name} for ${c} platinum` })}`); }).join('');
    else
        L = HEROES.map(d => { const own = profile.heroes.includes(d.id), c = HERO_PRICE[d.id]; return `<div class="item hero" style="--c:${d.color}" data-tip="tw:${d.id}">${tpic(d.id)}<div><b>${d.name} <span>${d.title}</span></b><p>${d.blurb}</p><div class="minis">${[1, 2, 3].map(n => `<figure>${tpic(d.id, Array(n).fill(0))}<figcaption>Level ${n * 10}</figcaption></figure>`).join('')}</div></div><div class="buy">${own ? `<em class="own">${icon('check')}Unlocked</em>` : btn('hero:' + d.id, platCost(c), { poor: profile.plat < c, label: `Unlock ${d.name} for ${c} platinum` })}</div></div>`; }).join('');
    return `<div class="shead"><div class="chip plat bal">${icon('plat', 'pl')}<b>${money(profile.plat)}</b></div>${seg('tab', [['power', 'Power-ups'], ['perk', 'Upgrades'], ['hero', 'Heroes']], ui.tab)}<p class="sub">${{ power: `Use these in a game, up to ${TUNE.powerLimit} of each.`, perk: 'These help in every game from now on.', hero: 'One hero can join each game.' }[ui.tab]}</p></div><div class="shop" data-k="shop-${ui.tab}">${L}</div>`;
}
/** A hero's page: who they are, and the three forms they grow into. */
function heroPage(k) {
    const D = TD[k], own = profile.heroes.includes(k), c = HERO_PRICE[k];
    return `<div class="cx" data-k="cx-${k}"><div class="chead" style="--c:${D.color}">${tpic(k)}<div><h2>${D.name} <span>${D.title}</span></h2><p class="big">${D.blurb}</p><p>${D.how}</p><p class="gw"><b class="good">Good against</b> ${D.good}<br><b class="bad">Struggles with</b> ${D.weak}</p></div><div>${statCells(rawStats(k, []))}<p class="price">Costs $${money(D.cost)} in a game</p>${own ? `<p class="own">${icon('check')}Unlocked</p>` : btn('hero:' + k, `Unlock for ${platCost(c)}`, { cls: 'btn gold', poor: profile.plat < c, label: `Unlock ${D.name} for ${c} platinum` })}</div></div><p class="sub">Heroes gain a level every round. At levels 10, 20 and 30 they change form and learn a new ability.</p><div class="forms3">${[1, 2, 3].map(n => { const evo = Array(n).fill(0), e = evoList(k, evo)[n - 1], A = ABILITIES[HERO_AB[k][n - 1]]; return `<div class="form" style="--c:${e.c}">${tpic(k, evo)}<span class="at">Level ${n * 10}</span><h3>${e.name}</h3><p>${e.desc}</p><div class="abl"><span class="rc">${icon(A.icon)}</span><p><b>${A.name}</b>${A.text} <span class="dim">Every ${A.cd}s.</span></p></div></div>`; }).join('')}</div></div>`;
}
function codexHtml(k) {
    if (TD[k].hero)
        return heroPage(k);
    const D = TD[k], node = (evo) => { const e = D.tree[nodeIndex(evo.slice(0, -1), evo[evo.length - 1])]; return `<div class="br"><div class="nd" style="--c:${e.c}">${tpic(k, evo)}<b>${e.name}</b><p>${e.desc}</p>${evoFacts(k, evo)}</div>${evo.length < 3 ? `<div class="kids">${node([...evo, 0])}${node([...evo, 1])}</div>` : ''}</div>`; };
    return `<div class="cx" data-k="cx-${k}"><div class="chead" style="--c:${D.color}">${tpic(k)}<div><h2>${D.name} Tower</h2><p class="big">${D.blurb}</p><p>${D.how}</p><p class="gw"><b class="good">Good against</b> ${D.good}<br><b class="bad">Struggles with</b> ${D.weak}</p></div><div>${statCells(rawStats(k, []))}<p class="price">Costs $${money(D.cost)}</p></div></div><div class="levels"><span>Level 10</span><span>Level 20</span><span>Level 30</span></div><div class="tree">${node([0])}${node([1])}</div></div>`;
}
// ---- menus
const LOGO = `<span class="rr" aria-hidden="true">${'GAMBLE'.split('').map(ch => `<span class="tl">${ch}</span>`).join('')}</span><span class="tdl" aria-hidden="true">Tower Defense</span>`;
const link = (a, ic, label, badge = '') => `<button class="hl2" data-a="${a}">${icon(ic)}<b>${label}</b>${badge ? `<em>${badge}</em>` : ''}</button>`;
const back = () => btn('go:menu', `${icon('back')}Menu`, { cls: 'btn ghost' }), page = (key, title, body, side = '') => `<div class="page" data-k="${key}" data-out><header>${back()}<h2>${title}</h2>${side || `<div class="chip plat bal">${icon('plat', 'pl')}<b>${money(profile.plat)}</b></div>`}</header><div class="body">${body}</div></div>`;
function sceneHtml() {
    switch (app.scene) {
        case 'title': return `<div class="title" data-k="title" data-out><h1 aria-label="Gamble Tower Defense"><span class="rr" aria-hidden="true">${'GAMBLE'.split('').map((ch, i) => `<span class="ltr" style="--i:${i}"><span>${[...'♠7♦A♣K♥Q'].map((_, q, L) => `<b>${L[(q + i * 3) % 8]}</b>`).join('')}<b>${ch}</b></span></span>`).join('')}</span><span class="td" aria-hidden="true">Tower Defense</span></h1><button class="play" data-a="go:menu" aria-label="Play">${icon('play')}</button></div>`;
        case 'menu': {
            const d = dailyGame(), done = profile.daily === today(), g = profile.game, got = profile.feats.length;
            return `<div class="menu home" data-k="menu" data-out><div class="hleft"><h1 class="logo" aria-label="Gamble Tower Defense">${LOGO}</h1><div class="hgo"><button class="btn gold hplay" data-a="solo">${icon('play')}<b>Play</b></button><button class="btn hco" data-a="go:coop">${icon('two')}<b>Co-op</b></button>${g ? btn('continue', `${icon('save')}<span><b>Continue</b><i>${(MAPS.find(m => m.id === g.map) || MAPS[0]).name}, round ${g.round}</i></span>`, { cls: 'btn cont' }) : ''}</div>`
                + `<nav class="hnav" aria-label="Menu">${link('go:towers', 'tree', 'Towers and heroes')}${link('go:zombies', 'skull', 'Zombies')}${link('go:shop', 'bag', 'Shop')}${link('go:feats', 'trophy', 'Achievements', `${got}/${FEATS.length}`)}${link('go:help', 'help', 'How to play')}</nav></div>`
                + `<div class="htop"><div class="chip plat bal" id="c-plat">${icon('plat', 'pl')}<b id="n-plat" data-keep></b></div>${btn('mute', icon(muted ? 'quiet' : 'sound'), { cls: 'ib', label: muted ? 'Turn sound on' : 'Turn sound off' })}${btn('modal:set', icon('gear'), { cls: 'ib', label: 'Settings' })}</div>`
                + `<button class="ticket" data-a="${done ? '-' : 'daily'}"${done ? ' disabled' : ''}>${img('m:' + d.map.id)}<span><i>Daily challenge</i><b>${d.map.name}</b><u>${done ? 'Done. Come back tomorrow.' : `${DAILY.rounds} rounds with 8 towers`}</u></span>${done ? `<em>${icon('check')}</em>` : `<em>${icon('plat', 'pl')}${DAILY.plat}</em>`}</button></div>`;
        }
        case 'maps': {
            const D = DIFFS.find(d => d.id === ui.diff), M = GAMEMODES.find(m => m.id === ui.mode), card = (m) => { const b = profile.best[m.id] || {}, top = bestOn(m.id); return `<button class="map" data-a="map:${m.id}"><span class="mp">${img('m:' + m.id)}</span><b>${m.name}</b><i>${m.rule}</i><span class="md">${DIFFS.map(d => `<u class="${(b[d.id] || 0) >= TUNE.rounds ? 'full' : b[d.id] ? 'some' : ''}" style="--c:${d.color}" title="${d.name}: ${b[d.id] ? 'reached round ' + b[d.id] : 'not played'}"></u>`).join('')}<s>${top ? 'Best round ' + top : ''}</s></span></button>`; };
            return page('maps', ui.mapFor === 'solo' ? 'Pick a map' : 'Pick a map for two', `<div class="opts"><div><h4>Difficulty</h4>${seg('diff', DIFFS.map(d => [d.id, d.name]), ui.diff)}<p class="sub">${D.text}. ${D.plat === 1 ? 'Normal' : 'x' + D.plat} platinum.</p></div><div><h4>Mode</h4>${seg('gm', GAMEMODES.map(m => [m.id, m.name]), ui.mode)}<p class="sub">${M.text}${M.plat && M.plat !== 1 ? ` x${M.plat} platinum.` : ''}</p></div></div>` + TIERS.map((T, i) => `<section><h3 style="--c:${T[2]}"><u></u>${T[0]}<span>${T[1] === 1 ? '' : `x${T[1]} platinum`}</span></h3><div class="maps">${MAPS.filter(m => m.tier === i).map(card).join('')}</div></section>`).join(''));
        }
        case 'towers': {
            const cell = (d) => btn('cx:' + d.id, `${tpic(d.id)}<i>${d.name}</i>`, { cls: 'tw' + (d.hero && !profile.heroes.includes(d.id) ? ' lk' : ''), c: d.color, on: ui.codex === d.id, label: d.name }), grp = (ic, name, text, L) => `<h3 class="cl" title="${text}">${icon(ic)}${name}</h3><div class="picks">${L.map(cell).join('')}</div>`;
            return page('towers', 'Towers and heroes', `<div class="lib"><div class="rail">${grp('star', 'Heroes', 'one can join each game', HEROES)}${CLASSES.map(C => grp(C.icon, C.name, C.text, C.ids.map(i => TD[i]))).join('')}</div><div class="det">${codexHtml(ui.codex)}${TD[ui.codex].hero ? '' : '<p class="sub">Three level 35 towers can fuse into one Ultimate.</p>'}</div></div>`);
        }
        case 'zombies': return page('zombies', 'Zombies', `<p class="sub">Every ten rounds zombies move up a rank. Their eyes change color, they pay more, and they cost more lives.</p><div class="zs">${Object.keys(ZOMBIES).map(k => `<div class="zb">${img('z:' + k)}<div><b>${ZOMBIES[k].name}</b><p>${ZOMBIES[k].note}</p><p class="dim">From round ${ZOMBIES[k].from}. Costs ${many(ZOMBIES[k].lives, 'life').replace('lifes', 'lives')}.</p></div></div>`).join('')}</div><h3>Bosses</h3><p class="sub">One every ten rounds. Odd ones are tough and even ones are fast. Each has three skulls, and breaking a skull sets off a trick: it calls its pack, raises a shield, shuts down towers or whips the horde into a run.</p><div class="zs">${BOSSES.map((b, i) => `<div class="zb">${img('b:' + i)}<div><b>${b}</b><p class="dim">Round ${(i + 1) * 10}. ${i % 2 ? 'Very fast.' : 'Huge health.'}</p></div></div>`).join('')}</div>`);
        case 'shop': return page('shop', 'Shop', shopHtml(), '<span></span>');
        case 'feats': return page('feats', 'Achievements', `<div class="prog"><p><b>${profile.feats.length} of ${FEATS.length}</b> finished</p><div class="bar"><u style="width:${profile.feats.length / FEATS.length * 100}%"></u></div></div><div class="shop">${FEATS.map(f => { const got = profile.feats.includes(f.id), n = Math.min(f.goal, stat(f.stat)); return `<div class="item feat ${got ? 'got' : ''}"><span class="rc">${icon(got ? 'check' : 'trophy')}</span><div><b>${f.name}</b><p>${f.text}</p>${f.goal > 1 && !got ? `<div class="bar"><u style="width:${n / f.goal * 100}%"></u></div>` : ''}</div><div class="buy"><em>${got ? 'Done' : f.goal > 1 ? `${money(n)} of ${money(f.goal)}` : ''}</em><span class="pc">${platCost(f.plat)}</span></div></div>`; }).join('')}</div>`);
        case 'help': return page('help', 'How to play', `<div class="help">${[['tree', 'Build', 'Pick a tower on the right, then click beside the road. Zombies walk the road from the red gate. Every one that reaches the end costs lives.'], ['up', 'Level up', 'Towers go up to level 35. At 10, 20 and 30 you choose one of two evolutions, and each one changes how the tower fights.'], ['wheel', 'Gamble a level', 'It costs very little. Pick how many levels to play for and spin. Miss and the tower drops a level, or 2 from level 11, or 3 from level 21. Drop below an evolution and you lose it.'], ['slot', 'Slots', 'Each spin gives a buff for the rest of the game, from Curse to Divine.'], ['cash', 'Money wheel', 'Bet some of your money. Green multiplies it, red takes it.'], ['bet', 'Round bets', 'Before a round, bet that you will clear it without a leak, in time, or far from the end.'], ['bolt', 'Combos', 'Two different towers hitting one zombie can set off a combo, such as Storm then Tide.'], ['plat', 'Platinum', 'Every round you clear pays platinum, with extra for bosses and a big bonus for winning. Spend it in the shop on power-ups, upgrades and heroes.'], ['star', 'Ultimates', 'Three level 35 towers can fuse into one Ultimate that does everything all three did.'], ['skull', 'Win', 'A boss comes every 10 rounds. Beat the one on round 100.']].map(([i, a, b]) => `<div class="item"><span class="rc">${icon(i)}</span><div><b>${a}</b><p>${b}</p></div></div>`).join('')}</div><div class="keys">${[['Space', 'Start a round, or change speed'], ['F', 'Hide or show the tower menu'], ['Z', 'Take back the tower you just built'], ['U', 'Level up'], ['G', 'Gamble a level'], ['1 or 2', 'Pick an evolution'], ['Delete', 'Sell'], ['Shift', 'Hold it to build several'], ['M', 'Sound on or off'], ['Esc', 'Go back'], ['Scroll', 'Zoom'], ['Drag', 'Look around']].map(([a, b]) => `<span><kbd>${a}</kbd>${b}</span>`).join('')}</div>`);
        case 'coop': {
            const c = ui.coop, box = (t, b) => `<h4>${t}</h4>${b}`;
            return page('coop', 'Co-op', `<div class="narrow"><p class="sub">Two players share lives. Each has their own money and towers, and you can send each other money.</p>${!c.mode ? `<div class="stack">${row('cc:local', 'swap', 'Same computer', 'Take turns with the Tab key')}${row('cc:host', 'two', 'Host online', 'Send a friend a code')}${row('cc:join', 'two', 'Join online', 'Paste a code from a friend')}</div>` : c.mode === 'host' ? box('1. Send this code to your friend', `<textarea readonly id="c1" aria-label="Your code">${c.code || 'Making your code…'}</textarea>${btn('cc:copy', 'Copy the code')}`) + box('2. Paste the code they send back', `<textarea id="c2" aria-label="Their code" autocomplete="off" spellcheck="false"></textarea>${btn('cc:accept', 'Connect', { cls: 'btn go big' })}`) : box("1. Paste the host's code", `<textarea id="c2" aria-label="Their code" autocomplete="off" spellcheck="false"></textarea>${btn('cc:answer', 'Make my code', { cls: 'btn go' })}`) + box('2. Send this code back, then wait', `<textarea readonly id="c1" aria-label="Your code">${c.code}</textarea>${btn('cc:copy', 'Copy the code')}`)}<p class="res">${c.msg}</p></div>`);
        }
    }
    return '';
}
// PROTOTYPE - NOT FOR PRODUCTION. Wires everything together: the loop, the mouse and keys, and what happens on screen.
const app = { scene: 'title', world: null, me: 0, local: false, net: null, pal: {}, daily: false, sel: 0, placing: '', aim: '', hover: null, hoverTower: 0, hoverZ: 0, low: 0, speed: 1, streak: 0, dirty: true };
let R, R2 = null, live = [], acc = 0, lastT = 0, clock = 0, netT = 0, outbox = [], count = {}, countT = 0, refused = 9, ghost = [0, 0];
const guest = () => !!app.net && !app.net.host;
// ---- what happens on screen when something happens in the battle
const plus = (id, n = 1) => { count[id] = (count[id] || 0) + n; };
const wheelSpot = () => { const e = document.getElementById('wheel') || document.getElementById('ring'); if (!e)
    return [innerWidth / 2, innerHeight / 2]; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function onEvent(e) {
    const [n, x, z] = e, w = app.world, me = (p) => app.scene === 'game' && (p === app.me || app.local);
    switch (n) {
        case 'build':
            sfx('fall');
            if (me(e[4])) {
                if (TD[e[5]] && !TD[e[5]].hero && !profile.built.includes(e[5])) {
                    profile.built.push(e[5]);
                    record('built', profile.built.length);
                    keep();
                }
                if (w.lamps.some(l => Math.hypot(l[0] - x, l[1] - z) < 1.15))
                    later(FALL, () => scenery(w));
            }
            break;
        case 'lvl':
            say(x, z, e[3], e[4]);
            column(x, z, e[4], .9, 4.6, .6);
            burst(x, .5, z, e[4], 10, 1.4, .1, { g: -2 });
            ring(x, z, 1.7, e[4], .4);
            sfx('lvl');
            break;
        case 'evo': {
            const c = e[3], name = e[4], hop = e[6] || !e[6] && w.towers.some(t => Math.hypot(t.x - x, t.z - z) < .1 && (feels.get(t.id)?.drop ?? 0) > FALL);
            sfx('charge');
            column(x, z, c, 1.1, 7, hop ? MORPH + .3 : .7);
            later(hop ? MORPH : FALL, () => { burst(x, 1.4, z, c, 60, 4.6, .15); burst(x, 1.4, z, '#ffffff', 16, 3, .1); ring(x, z, 3.6, c, .8, .16); ring(x, z, 2.2, '#ffffff', .5); column(x, z, c, 1.5, 11, .9); flash(x, z, c, 6); say(x, z, name, '#ffe9a8', true); sfx('evo'); R.shake = Math.max(R.shake, .22); });
            if (e[6] && me(e[5])) {
                tally('evos');
                if (e[6] === 3)
                    tally('evo3');
            }
            break;
        }
        case 'ult':
            later(FALL, () => { burst(x, 1, z, '#fff3b0', 130, 7, .2); ring(x, z, 6, '#fff3b0', 1.2, .2); column(x, z, '#fff3b0', 2.4, 14, 1.4); flash(x, z, '#fff3b0', 10); sfx('evo'); sfx('boss'); R.shake = .5; });
            banner('Ultimate fusion', '', '#ffe9a8');
            if (me(e[3]))
                tally('ults');
            break;
        case 'gspin':
            if (e[2] === app.me) {
                ui.gres = null;
                spinWheel(e[3], e[4], e[6], TUNE.gambleTime);
            }
            break;
        case 'gres': {
            const [, , , win, lost, p, lv, , id] = e, v = feels.get(id);
            if (v) {
                if (win)
                    v.won = 0;
                else if (lost !== 'safe')
                    v.lost = 0;
            }
            const text = win ? lv ? `Won ${many(lv, 'level')}` : 'Won' : lost === 'safe' ? 'Your safety net caught it' : lost ? `Lost ${many(lv, 'level')} and ${lost}` : lv ? `Lost ${many(lv, 'level')}` : 'Missed';
            say(x, z, win ? `+${lv}` : lost === 'safe' ? 'Saved' : `-${lv}`, win ? '#5dffb0' : lost === 'safe' ? '#c9d8ee' : '#ff5a72', true);
            if (win) {
                burst(x, 1.4, z, '#5dffb0', 30, 3.4);
                column(x, z, '#5dffb0', 1.2, 7, .9);
                ring(x, z, 2.6, '#5dffb0', .6);
                sfx('win');
            }
            else {
                burst(x, .5, z, '#ff4d6a', 18, 2.4);
                dust(x, z, 12, 2.4);
                sfx('lose');
                R.shake = Math.max(R.shake, .16);
            }
            if (p === app.me && app.scene === 'game') {
                if (ui.modal === 'gamble' && ui.gid === id) {
                    ui.gres = { ok: win || lost === 'safe', text: text + '.' };
                    const [a, b] = wheelSpot();
                    if (win)
                        confetti(a, b, 90);
                    else
                        shakeBox();
                }
                else
                    toast(text + '.', win ? 'good' : 'bad');
                if (win) {
                    tally('gwins');
                    if (e[7] === 5)
                        tally('g5');
                }
            }
            break;
        }
        case 'txt':
            say(x, z, e[3], e[4]);
            break;
        case 'combo':
            say(x, z, e[3], '#ffe27a');
            ring(x, z, 1.6, '#ffe27a', .4);
            burst(x, .7, z, '#ffe27a', 9, 3);
            sfx('boom');
            if (app.scene === 'game')
                plus('combos');
            break;
        case 'die': {
            const boss = !!e[6], c = boss ? '#ffc53d' : TIER_COL[e[4] - 1] || '#ffffff';
            if (boss || calm || app.scene !== 'game') {
                burst(x, .7, z, c, boss ? 150 : 8, boss ? 7 : 2.4, boss ? .22 : .13);
                burst(x, .6, z, '#3a3048', boss ? 40 : 4, 2, .13, { e: .2 });
            }
            sfx(boss ? 'evo' : 'die');
            if (app.scene !== 'game')
                break;
            plus('kills');
            if (e[5] > 0) {
                if (boss || e[3] === 'gold')
                    say(x, z, '+$' + money(e[5]), '#ffd66b', boss);
                if (boss || e[3] === 'gold' || Math.random() < .12) {
                    const [a, b] = pageAt(x, .8, z);
                    coins(a, b, boss ? 16 : e[3] === 'gold' ? 6 : 1);
                }
            }
            if (boss) {
                plus('bosses');
                R.shake = .6;
                banner(`${e[6]} is down`, '', '#ffc53d');
                flash(x, z, '#ffc53d', 10);
                ring(x, z, 6, '#ffc53d', 1, .2);
                column(x, z, '#ffc53d', 2, 12, 1.2);
            }
            break;
        }
        case 'boom':
            burst(x, .4, z, e[3], Math.round(8 + e[4] * 5), 1.6 + e[4] * 1.2, .15);
            ring(x, z, e[4], e[3], .3);
            flash(x, z, e[3], 2 + e[4] * 1.5);
            sfx('boom');
            break;
        case 'pop':
            burst(x, e[2], e[3], e[4], 4, 1.6, .09);
            break;
        case 'shot':
            sfx('shot');
            break;
        case 'zap':
            beamTo([e[1], e[2], e[3]], [e[4], e[5], e[6]], e[7], .16, .07, true);
            sfx('zap');
            break;
        case 'beam':
            beamTo([e[1], e[2], e[3]], [e[4], e[5], e[6]], e[7], .14, .09);
            if (Math.random() < .4)
                burst(e[4], e[5], e[6], e[7], 1, 1.5, .08);
            break;
        case 'ray':
            beamTo([e[1], e[2], e[3]], [e[4], e[5], e[6]], e[7], .22, .1);
            break;
        case 'rail':
        case 'wavehit':
            beamTo([e[1], e[2], e[3]], [e[4], e[5], e[6]], e[7], .3, n === 'rail' ? Math.min(.24, e[8] || .2) : .5);
            for (let i = 1; i < 6; i++) {
                const k = i / 6;
                burst(e[1] + (e[4] - e[1]) * k, .7, e[3] + (e[6] - e[3]) * k, e[7], 3, 1.4, .1);
            }
            sfx('rail');
            break;
        case 'cone':
            for (let i = 0; i < 9 && fx.bits.length < 700; i++) {
                const a = e[3] + (Math.random() - .5) * .9, v = e[4] / .5 * (.7 + Math.random() * .5);
                fx.bits.push({ x, y: 1.5, z, vx: Math.sin(a) * v, vy: -1.4 + Math.random(), vz: Math.cos(a) * v, t: 0, T: .42 + Math.random() * .12, s: .16 + Math.random() * .16, c: mixc(e[5], '#ffffff', Math.random() * .3), e: 1.3, g: 0 });
            }
            sfx('cone');
            break;
        case 'sky':
            column(x, z, e[3], .9 + e[4] * .5, 13, .45);
            ring(x, z, e[4], e[3], .35);
            burst(x, .3, z, e[3], 10, 2.4, .11);
            flash(x, z, e[3], 3);
            sfx('rail');
            break;
        case 'ring':
            ring(x, z, e[3], e[4]);
            break;
        case 'bite':
            burst(x, .7, z, '#ffffff', 5, 1.6, .1);
            ring(x, z, .7 * e[3], e[4], .22);
            sfx('pop');
            break;
        case 'suck':
            ring(x, z, e[3], e[4], .4);
            ring(x, z, e[3] * .6, '#ffffff', .25);
            sfx('zap');
            break;
        case 'burst':
            burst(x, .9, z, '#cfeeff', 12, 2.2, .11);
            ring(x, z, e[3], '#bfe8ff', .3);
            sfx('pop');
            break;
        case 'toot':
            dust(x, z, 8, 1.6);
            sfx('toot');
            break;
        case 'nova':
            ring(x, z, e[3], e[4], .6, .22);
            ring(x, z, e[3] * .7, '#ffffff', .45);
            flash(x, z, e[4], e[3]);
            burst(x, .4, z, e[4], 40, e[3] * 1.5, .16, { up: .5 });
            dust(x, z, 20, 4);
            R.shake = Math.max(R.shake, .16);
            sfx('boom');
            break;
        case 'grab':
            ring(x, z, .8, e[4], .5, .3);
            burst(x, .4, z, e[4], 8, 1.6);
            break;
        case 'exec':
            say(x, z, 'Finished', '#ff8aa0');
            ring(x, z, 1.1, '#ff4d6a', .3, .3);
            burst(x, 1, z, '#ff4d6a', 12, 3.4);
            break;
        case 'blink':
            ring(x, z, .9, '#5affea', .4, .2);
            burst(x, .8, z, '#5affea', 8, 1.6);
            break;
        case 'jack': {
            say(x, z, '+$' + money(e[3]), '#ffd66b', true);
            burst(x, 1, z, '#ffc53d', 14, 2.6, .14);
            if (app.scene === 'game') {
                const [a, b] = pageAt(x, 1, z);
                coins(a, b, 5);
            }
            sfx('coin');
            break;
        }
        case 'splash':
            burst(x, .6, z, '#7fc8ff', 14, 2.6);
            sfx('splash');
            break;
        case 'whoosh':
            sfx('whoosh');
            break;
        case 'tide':
            fx.tide = 0;
            sfx('splash');
            break;
        case 'shake':
            R.shake = Math.max(R.shake, e[1]);
            break;
        case 'ability': {
            const A = ABILITIES[e[3]];
            banner(A.name, '', e[4]);
            sfx('ability');
            R.shake = Math.max(R.shake, .25);
            column(x, z, e[4], 1.6, 14, 1);
            for (let i = 0; i < 3; i++)
                later(i * .12, () => ring(x, z, 8 + i * 7, e[4], 1, .035));
            sweep(A.icon, w, e[4]);
            break;
        }
        case 'power':
            powered(e[2], e[3], e[4], w);
            if (app.scene === 'game' && (e[1] === app.me || app.local)) {
                if (have(e[2])) {
                    profile.inv[e[2]]--;
                    keep();
                }
                tally('used');
            }
            break;
        case 'wave':
            banner(`Round ${e[1]}`, e[2] ? `${e[2]} is coming` : '', e[2] ? '#ff4d6a' : '#ffffff');
            sfx('wave');
            if (ui.modal === 'bets')
                ui.modal = '';
            break;
        case 'rule':
            toast(`The House says: ${e[1]}.`, '', icon('dice'));
            break;
        case 'boss':
            sfx('boss');
            R.shake = .4;
            break;
        case 'skull':
            toast(`${e[3]}.`, 'bad', icon('skull'));
            say(x, z, 'Skull broken', '#ffc53d', true);
            ring(x, z, 3, '#ff4d6a', .7, .2);
            burst(x, 2, z, '#ffffff', 26, 4);
            R.shake = Math.max(R.shake, .3);
            sfx('shield');
            break;
        case 'clear':
            cleared(e);
            break;
        case 'bet':
            if (e[1] === app.me) {
                ui.log.push(`<span class="${e[2] ? 'good' : 'bad'}">${e[2] ? '+' : '-'}$${money(e[4])}</span>`);
                toast(e[2] ? `${e[3]}: your bet won $${money(e[4])}.` : `${e[3]}: your bet lost $${money(e[4])}.`, e[2] ? 'good' : 'bad', icon('bet'));
                sfx(e[2] ? 'win' : 'bad');
                if (e[2]) {
                    coins(innerWidth * .4, innerHeight * .5, 10);
                    tally('betw');
                }
            }
            break;
        case 'leak':
            R.shake = Math.max(R.shake, .2);
            if (e[1] > 0) {
                say(e[2], e[3], '-' + e[1], '#ff4d6a', true);
                $('hurt').classList.remove('go');
                void $('hurt').offsetWidth;
                $('hurt').classList.add('go');
                const q = document.getElementById('c-life');
                if (q && !calm)
                    q.animate([0, -6, 6, -4, 4, 0].map(d => ({ translate: d + 'px 0' })), { duration: 300 });
            }
            sfx('leak');
            break;
        case 'slot':
            if (e[1] === app.me || app.local) {
                ui.slot = { rank: e[2], stat: e[3], amt: e[4] };
                spinReels(e[2], e[3], e[4]);
                later(calm ? .05 : 2.25, () => { sfx(e[2] === 0 ? 'bad' : e[2] >= 4 ? 'evo' : 'win'); const b = document.getElementById('reels')?.getBoundingClientRect(); if (e[2] === 0)
                    shakeBox();
                else if (e[2] >= 3 && b)
                    confetti(b.left + b.width / 2, b.top + b.height / 2, 30 + e[2] * 25); if (!b)
                    toast(`${RANKS[e[2]][0]}: ${signed(e[4])} ${BUFFS.find(q => q[0] === e[3])[1]}.`, e[2] ? 'good' : 'bad'); });
                if (e[2] === 0)
                    tally('curses');
                if (e[2] === 6)
                    tally('divine');
            }
            break;
        case 'wheel':
            if (e[1] === app.me) {
                const [, , r, m, win, st, ch] = e;
                ui.mres = null;
                moneyRing.at = performance.now();
                moneyRing.r = r;
                spinWheel(r, ch, win, TUNE.wheelTime);
                later(TUNE.wheelTime + .05, () => { ui.mres = { ok: win, text: win ? `You won $${money(st * m)}.` : `You lost $${money(st)}.` }; sfx(win ? 'win' : 'lose'); if (ui.modal === 'wheel') {
                    const [a, b] = wheelSpot();
                    if (win) {
                        confetti(a, b, 60 + m * 14);
                        coins(a, b, Math.min(24, 6 + m * 3), 'cash', 120);
                    }
                    else
                        shakeBox();
                }
                else
                    toast(ui.mres.text, win ? 'good' : 'bad'); if (win && m === 10)
                    tally('w10'); });
            }
            break;
        case 'toast':
            toast(e[1] + (/[.!]$/.test(e[1]) ? '' : '.'));
            break;
        case 'won':
        case 'over': {
            countUp();
            ui.modal = 'end';
            app.placing = app.aim = '';
            ui.again = '';
            let back = null;
            if (n === 'over' && !app.net && !app.daily && w.tries > 0 && w.mark) {
                back = JSON.parse(w.mark);
                back.tries = w.tries - 1;
                back.lives = Math.max(back.lives, Math.ceil(w.diff.lives * TUNE.tryLives));
                ui.again = JSON.stringify(back);
            }
            if (!app.net && !app.daily && !app.local) {
                profile.game = back;
                keep();
            }
            if (n === 'won') {
                if (w.mode.id !== 'sandbox')
                    tally('wins');
                sfx('evo');
                sfx('plat');
                party();
            }
            else {
                sfx('lose');
                R.shake = .5;
            }
            break;
        }
    }
}
function party() { for (let i = 0; i < 6; i++)
    later(i * .4, () => confetti(innerWidth * (.15 + Math.random() * .7), innerHeight * .75, 60, 900)); }
function shakeBox() { const m = document.querySelector('.modal'); if (m && !calm)
    m.animate([0, -9, 9, -6, 6, -3, 0].map(d => ({ translate: d + 'px 0' })), { duration: 380 }); }
function countUp() { for (const k in count)
    tally(k, count[k]); count = {}; }
/** The end of a round: pay out, save the game, and see whether the daily challenge is done. */
function cleared(e) {
    const w = app.world, real = w.mode.id !== 'sandbox', got = real ? Math.ceil(e[3] * (1 + .08 * perkLv('plat'))) : 0;
    countUp();
    earn(got);
    ui.earned += got;
    sfx('clear');
    toast(`Round ${e[1]} cleared. +$${money(e[2])}${got ? ` and ${got} platinum` : ''}.`, 'good', icon('check'));
    const r = $('gl').getBoundingClientRect();
    coins(r.left + r.width / 2, r.top + r.height * .4, 8, 'cash', 80);
    if (got) {
        later(.2, () => coins(r.left + r.width / 2, r.top + r.height * .4, Math.min(12, 2 + got / 4), 'plat', 80));
        sfx('plat');
    }
    if (real) {
        clearedRound(w);
        app.streak = e[4] ? 0 : app.streak + 1;
        record('clean', app.streak);
    }
    if (ui.repeat && w.phase === 'prep' && !w.auto)
        issue({ t: 'bet', b: ui.betType, stake: Math.floor(w.betCap() * ui.betPart) });
    if (app.daily && e[1] >= DAILY.rounds) {
        ui.modal = 'end';
        if (profile.daily !== today()) {
            profile.daily = today();
            earn(DAILY.plat);
            ui.earned += DAILY.plat;
            tally('dailies');
        }
        party();
        sfx('plat');
    }
    else if (!app.net && !app.local && !app.daily && w.phase !== 'won') {
        profile.game = JSON.parse(JSON.stringify(w.save()));
        keep();
    }
}
/** Something that washes over the whole map. */
function sweep(ic, w, c) { const all = w.enemies.slice(0, 40); if (ic === 'flame' || ic === 'rocket')
    all.forEach((e, i) => later(i * .02, () => { burst(e.x, .5, e.z, '#ff8a2a', 8, 2.4); column(e.x, e.z, '#ff6a1f', .8, 5, .5); }));
else if (ic === 'snow' || ic === 'clock')
    all.forEach(e => burst(e.x, .8, e.z, '#bfeeff', 8, 2));
else if (ic === 'sun')
    all.forEach(e => column(e.x, e.z, '#fff3b0', .8, 10, .8));
else if (ic === 'bolt')
    w.towers.forEach(t => { column(t.x, t.z, '#ffe14a', .9, 5, .7); ring(t.x, t.z, 1.8, '#ffe14a', .6); });
else
    all.forEach(e => burst(e.x, .8, e.z, c, 5, 2)); }
function powered(k, x, z, w) {
    const P = PW[k];
    sfx(k === 'freeze' || k === 'glue' ? 'splash' : k === 'shock' || k === 'roller' ? 'whoosh' : P.wave ? 'ability' : 'buy');
    if (P.wave)
        banner(P.name, '', '#ffc53d');
    if (k === 'strike') {
        w.enemies.slice(0, 40).forEach((e, i) => later(i * .03, () => { column(e.x, e.z, '#ff5a3a', 1, 14, .5); burst(e.x, .4, e.z, '#ff8a3a', 10, 3); }));
        R.shake = .5;
    }
    else if (k === 'shock') {
        for (let i = 0; i < 4; i++)
            later(i * .12, () => ring(0, 0, 24, '#8fe0ff', .9, .06));
        R.shake = .4;
    }
    else if (P.wave)
        sweep(P.icon, w, '#ffc53d');
    if (P.aim) {
        ring(x, z, 2, '#ffc53d', .6, .2);
        dust(x, z, 14, 2.6);
        burst(x, .5, z, '#ffc53d', 14, 2.4);
    }
}
// ---- doing things. Every player action goes through here, so a guest's reach the host.
function issue(c) { const w = app.world; if (!w)
    return false; c.p = app.me; if (guest()) {
    app.net.send({ c });
    return true;
} return runCmd(c, true); }
function runCmd(c, mine) { if (c.t === 'speed') {
    app.speed = app.speed % 3 + 1;
    return true;
} const er = app.world.apply(c); if (er) {
    if (mine)
        refuse(er);
    else
        app.net.send({ er });
} return !er; }
function refuse(why) { toast(why + '.', 'bad'); sfx('bad'); nope(); refused = 0; }
function select(id) { if (id !== app.sel) {
    ui.fuse = [];
    if (id)
        sfx('pick');
    else if (app.sel)
        sfx('close');
} app.sel = id; const v = feels.get(id); if (v)
    v.sel = 0; }
function openBox(m) { if (ui.modal === m)
    return; ui.modal = m; ui.gres = ui.mres = null; if (m === 'slots')
    ui.slot = null; sfx('open'); ui.tip = ''; }
function startGame(map, nP, o = {}, seed = (Date.now() % 1e9) | 0, from) {
    const w = app.world = from || new World(map, nP, seed, o);
    app.daily = !!w.opt.daily;
    app.sel = 0;
    app.placing = app.aim = '';
    app.speed = 1;
    app.streak = 0;
    app.hover = null;
    acc = 0;
    ui.modal = '';
    ui.tray = false;
    ui.earned = 0;
    ui.log = [];
    ui.fuse = [];
    ui.slot = ui.gres = ui.mres = null;
    wheel.spin = null;
    reelsDone = 0;
    waveKey = '';
    timers = [];
    count = {};
    clearFx();
    arriving = true;
    loadMap(w);
    cam.z = 1;
    cam.x = cam.y = 0;
    cam.t = 0;
    const g = w.roads[0].at(outIn(w.roads[0], 1));
    cam.from = [g.x, g.z];
    go('game');
    if (app.net && app.net.host)
        app.net.send({ start: { map, o: w.opt, seed } });
}
const myGame = () => ({ diff: ui.diff, mode: ui.mode, perks: [profile.perks, app.net ? app.pal : profile.perks] });
let shown = '';
function loadMap(w) { const m = w.map; if (shown !== m.id) {
    shown = m.id;
    const [a, b] = paintMap(m, w.roads);
    R.ground(a, b);
    const dim = m.mech === 'dark' || m.mech === 'grotto';
    R.sunC = m.theme.sun.map((q, i) => dim ? q + .25 : q * .75 + [.42, .38, .32][i]);
    R.amb = m.theme.amb.map((q, i) => dim ? q + .14 : q * .5 + [.3, .31, .36][i]);
    R.fog = [0, 0, 0];
    R.gloss = { tile: .9, metal: .7, ice: 1, swamp: .35, rock: .25, grass: .06, sand: .1 }[m.theme.pattern];
} scenery(w); }
function scenery(w) { R.clearStatic(); R.table = w === demo; live = placeProps(R.spen, w.map, w, R.table); }
function go(s) {
    const was = app.scene;
    app.scene = s;
    document.body.className = s === 'game' ? 'in' : 'out';
    if (s !== 'game') {
        ui.modal = '';
        if (s !== 'coop' || was === 'game') {
            if (!demo)
                demo = makeDemo();
            clearFx();
            loadMap(demo);
        }
    }
    ui.tip = '';
    app.dirty = true;
    for (const id of ['side', 'hud', 'dock'])
        if (s !== 'game')
            patch(id, '');
    ui.drawer = false;
    shell();
    layout();
}
/** Change scene behind a closing and opening shutter. */
function travel(f) { sfx('whoosh'); wipe(f); }
function quit() { ui.modal = ''; if (app.net) {
    app.net.close();
    app.net = null;
} app.world = null; app.me = 0; app.local = false; flush(); go('menu'); }
/** Is the tower menu tucked away? It slides back over the map when asked for, or when a tower is chosen. */
const wide = () => app.scene === 'game' && !profile.pinned, drawer = () => wide() && !app.placing && !app.aim && (ui.drawer || !!app.sel);
function shell() { const c = document.body.classList; c.toggle('wide', wide()); c.toggle('drawer', drawer()); c.toggle('card', app.scene === 'game' && !!app.world && !!app.sel && !!app.world.tw(app.sel)); }
function layout() { const r = $('stage').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); const hh = r.height * d, g = profile.set.gfx === 'fast' ? 2 : profile.set.gfx === 'sharp' ? 0 : app.low; R.resize(r.width * d, hh, g ? Math.round(Math.min(Math.max(hh, TUNE.sharp), hh * 2) * [1, .72, .5][g]) : 0); const ov = $('ov'); ov.width = r.width * d; ov.height = r.height * d; if (app.scene !== 'game') {
    R.zoom = 1;
    R.pan = [0, 0];
} R.fit(Math.min(.14, 62 / r.height), Math.min(.12, 58 / r.height)); }
// ---- the battle going on behind the menus
let demo = null;
function makeDemo() {
    const w = new World('plaza', 1, 5), spots = [];
    w.round = 12;
    w.phase = 'wave';
    w.lives = 1e9;
    // towers stand along the road at the back and the sides, so the middle stays clear for the buttons
    for (let x = -18; x <= 18; x += .5)
        for (let z = -10; z <= 6; z += .5) {
            const d = w.roads[0].dist(x, z);
            if (d > 1.7 && d < 2.8 && Math.hypot(x, z) > 5.4 && !(z > 1 && Math.abs(x) < 8) && spots.every(q => Math.hypot(q[0] - x, q[1] - z) > 4.1))
                spots.push([x, z]);
        }
    const ks = [['frost', [0, 0]], ['fire', [0, 1]], ['gale', [0]], ['cards', [0]], ['storm', [0]], ['prism', [1]], ['bandit', [0]], ['bubble', [0]], ['train', [0]], ['knight', [1]], ['light', [0]], ['thorn', [1]], ['hawk', [0]], ['tide', [0]]];
    spots.slice(0, ks.length).forEach(([x, z], i) => w.addTower(ks[i][0], x, z, 0, 8 + i, ks[i][1], 0));
    w.syncUnits();
    w.ev = [];
    return w;
}
function tickDemo(dt) {
    const w = demo;
    w.lives = 1e9;
    w.phase = 'wave';
    if (w.enemies.length < 16 && Math.random() < dt * 1.6) {
        const ks = Object.keys(ZOMBIES).filter(k => k !== 'titan'), e = w.spawn(ks[Math.floor(Math.random() * ks.length)], 1 + Math.floor(Math.random() * 6));
        e.hp = e.max = 900;
        e.gold = 0;
    }
    w.queue = [{ k: 'walker', tier: 1, t: 1e9 }];
    w.tick(dt);
    const was = muted;
    muted = true;
    const ev = w.ev;
    w.ev = [];
    const keepEv = ['zap', 'beam', 'ray', 'rail', 'wavehit', 'ring', 'nova', 'boom', 'pop', 'cone', 'sky', 'grab', 'die', 'blink'];
    app.world = w;
    for (const e of ev)
        if (keepEv.includes(e[0]))
            onEvent(e);
    app.world = null;
    muted = was;
}
// ---- the camera
const cam = { z: 1, x: 0, y: 0, t: 9, from: [0, 0] };
function runCam(dt) {
    if (app.scene !== 'game')
        return;
    if (calm)
        cam.t = 9;
    if (cam.t < 2.2) {
        cam.t += dt;
        const k = clamp((cam.t - .35) / 1.8), u = k * k * (3 - 2 * k);
        R.zoom = 2 - u;
        R.pan = [cam.from[0] * (1 - u), cam.from[1] * (1 - u)];
        R.view();
        return;
    }
    const hx = TUNE.mapX * (1 - 1 / cam.z), hz = TUNE.mapZ * (1 - 1 / cam.z);
    cam.x = clamp(cam.x, -hx, hx);
    cam.y = clamp(cam.y, -hz, hz);
    const k = 1 - Math.pow(.00002, dt);
    R.zoom += (cam.z - R.zoom) * k;
    R.pan = [R.pan[0] + (cam.x - R.pan[0]) * k, R.pan[1] + (cam.y - R.pan[1]) * k];
    // when a card slides over the tower that was just chosen, the map moves aside so the tower can still be seen
    const t = app.scene === 'game' && app.world && app.sel && !app.placing && !app.aim ? app.world.tw(app.sel) : undefined, W = $('gl').clientWidth;
    let aside = 0;
    if (t) {
        const u = (R.project(t.x + 1, 0, t.z)[0] - R.project(t.x, 0, t.z)[0]) * W;
        aside = Math.max(0, (R.project(t.x, 0, t.z)[0] * W + R.slide * u - ($('side').offsetLeft - $('stage').offsetLeft - 70)) / u);
    }
    R.slide += (aside - R.slide) * (calm ? 1 : Math.min(1, dt * 7));
    R.view();
}
// ---- drawing the battle
function orbiter(p, k, x, y, z, a, t, c) {
    p.at(x, y, z, -a, 1.25);
    switch (k) {
        case 'blade':
            p.ry(t * 14);
            p.put('cyl', 0, 0, 0, .5, .07, .5, '#dfe6ff', .2);
            for (let i = 0; i < 6; i++) {
                p.ry(1.0472);
                p.push().move(.3, 0, 0).rz(-1.57).rx(.3);
                p.put('pyr', 0, .06, 0, .18, .26, .06, '#ffffff', .3);
                p.pop();
            }
            p.put('cyl', 0, 0, 0, .18, .1, .18, c, 1);
            break;
        case 'dice':
            p.rx(t * 3).rz(t * 2.2);
            dieBlock(p, .62, '#ff3db8', .35);
            break;
        case 'earth':
            p.rx(t * 4);
            ballAt(p, .36, '#9a7e54', '#6f5836');
            break;
        case 'frost':
            p.put('gem', 0, 0, 0, .4, .8, .4, '#bff2ff', .6);
            break;
        case 'swarm':
            p.ry(1.57);
            flierAt(p, t * 2, { body: '#ffc23a', wing: '#e8f8ff', head: '#3a2a10', eye: '#ff6a3a' });
            break;
        case 'cards':
            p.ry(t * 4);
            cardFace(p, .42, true, .5);
            break;
        case 'grave':
            skullAt(p, .44, '#7fffc8');
            break;
        case 'thorn':
            p.rx(t * 3);
            p.put('gem', 0, 0, 0, .44, .44, .44, '#3fae52', .2);
            for (let i = 0; i < 4; i++) {
                p.rx(1.571);
                p.put('pyr', 0, .3, 0, .12, .2, .12, '#b8ff9a', .4);
            }
            break;
        case 'magnet':
            p.rx(1.57);
            gearAt(p, .34, '#9aa0ae', '#ff5a4a', t * 5);
            break;
        case 'knight':
            p.rx(1.4);
            swordAt(p, .9, '#ffd24a', .2);
            break;
        default:
            p.ry(t * 3);
            p.put('gem', 0, 0, 0, .42, .6, .42, c, 1.1);
    }
}
function drawWorld(w, dt) {
    const t = clock, T = w.map.theme, p = R.pen, play = app.scene === 'game', dark = w.map.mech === 'dark';
    R.begin();
    R.time = t;
    R.fov = play ? TUNE.viewFov : .62;
    let lamps = 0;
    if (w.map.mech !== 'grotto')
        for (const [x, z] of w.lamps) {
            if (w.towers.some(q => Math.hypot(q.x - x, q.z - z) < 1.15))
                continue;
            R.orb(x, 1.7, z, .9, T.lamp, dark ? .26 : .1);
            if (dark)
                R.glow(x, z, 1.7, T.lamp, .12);
            if (lamps++ < 11)
                R.light(x, 1.6, z, dark ? 5.5 : 3.5, T.lamp, dark ? 2.2 : .45);
        }
    for (const [k, x, z, s, yaw] of live)
        drawProp(p, k, x, z, s, yaw, T, t);
    for (const f of fx.flashes) {
        f.t += dt;
        R.light(f.x, 1.2, f.z, f.r * 1.6, f.c, 1.6 * Math.max(0, 1 - f.t / .3));
    }
    fx.flashes = fx.flashes.filter(f => f.t < .3);
    for (const z of w.zones) {
        if (z.kind === 'spikes' && !guest()) {
            const q = z;
            if (q.born === undefined || q.born > t)
                q.born = t;
        }
        drawZone(p, z, t);
        if ((z.kind === 'pool') && R.lights.length < 24)
            R.light(z.x, .6, z.z, 3, TD[z.k] ? TD[z.k].color : '#ff6a1f', .7);
    }
    for (const it of w.items) {
        drawItem(p, it, t, T);
        if (it.kind === 'shroom' && it.n > 0 && R.lights.length < 22)
            R.light(it.x, 1.2, it.z, 5, '#7affd8', 1.2);
    }
    for (const m of w.movers)
        drawMover(p, m, t);
    for (const u of w.units) {
        const tw = u.kind === 'turret' ? undefined : w.tw(u.tw), pt = tw && tw.parts[u.i];
        drawUnit(p, u, t, pt ? w.color(pt) : '#ff9a4d', pt ? pt.evo : []);
    }
    // towers
    for (const o of w.towers) {
        const v = feels.get(o.id), pt = o.parts[0], c = w.color(pt);
        if (v && v.drop < 0)
            continue;
        const was = v && v.evo < MORPH;
        p.flash = v && v.evo > MORPH - .2 && v.evo < MORPH + .14 ? 1 : 0;
        if (o.ult)
            drawUlt(p, o, t);
        else
            drawTower(p, pt.k, was ? v.was : pt.evo, o.x, o.z, o.aim, t, o.fire, 1, 0, v ? poseOf(v, o) : undefined);
        p.flash = 0;
        // towers that stand close together share their glow, so a packed corner does not wash out to white
        let near = 0;
        for (const q of w.towers)
            if (q !== o && Math.hypot(q.x - o.x, q.z - o.z) < 4)
                near++;
        const dim = 1 / (1 + .3 * near);
        R.glow(o.x, o.z, 1.7, c, .06 * dim);
        if (w.players.length > 1)
            R.ring(o.x, o.z, 1.2, o.p ? '#ff8ad0' : '#8ad8ff', .4, .1, 0);
        if (o.fire > 0)
            R.orb(o.x, 2.4, o.z, .7, c, .14 * dim);
        if (R.lights.length < 25)
            R.light(o.x, 2, o.z, 3.4, c, (o.fire > 0 ? .35 : .12) * dim);
        if (o.jam > 0) {
            R.ring(o.x, o.z, 1.3, '#ff3b4e', 1, .12, 8);
            R.orb(o.x, 2.2, o.z, .6, '#ff3b4e', .5 + .5 * Math.sin(t * 20));
        }
        if (o.boost > 0 || w.over > 0) {
            R.ring(o.x, o.z, 1.3 + Math.sin(t * 9) * .1, '#ffe14a', .9, .12);
            if (Math.random() < dt * 6)
                burst(o.x, .4, o.z, '#ffe14a', 1, 1, .08, { g: -3 });
        }
        if (o.lock > 0)
            R.ring(o.x, o.z, 1.5, '#ffc53d', 1, .12, 6);
        o.parts.forEach((q, i) => { const s = w.stats(o, i), qc = w.color(q); for (let j = 0; j < s.orb; j++) {
            const a = w.time * 2.2 + j * TAU / s.orb, r = 1.75 + s.orb * .06, x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r;
            orbiter(p, q.k, x, .85, z, a, t, qc);
            R.orb(x, .85, z, .7, qc, .25);
        } for (let j = 0; j < s.spin; j++) {
            const a = w.time * .9 + j * TAU / s.spin, L = s.atk === 'snipe' ? 6 : s.range * 1.1, b = [o.x + Math.cos(a) * L, .7, o.z + Math.sin(a) * L], f = [o.x, 2.1, o.z];
            p.line(f, b, .16, qc, 1.8);
            p.line(f, b, .07, '#ffffff', 1.2);
            R.orb(...b, .7, qc, .6);
        } });
    }
    for (const g of gone) {
        g.a += dt;
        const k = g.a / .4, pt = g.t.parts[0];
        if (k < 1 && !g.t.ult)
            drawTower(p, pt.k, pt.evo, g.t.x, g.t.z, g.t.aim, t, 0, Math.max(.02, 1 - k * k), 0, { y: k * 1.4, w: 1 - k * .4, h: 1 + k * .3, spin: k * k * 9, tilt: k * .3 });
    }
    gone = gone.filter(g => g.a < .4);
    // the ring round the chosen tower
    const sel = play ? w.tw(app.sel) : undefined;
    if (sel) {
        const s = w.stats(sel, 0), v = feels.get(sel.id), k = v && !calm ? easeBack(v.sel / .35) : 1, c = w.color(sel.parts[0]);
        if (s.atk !== 'snipe' || s.adm || s.asp) {
            R.ring(sel.x, sel.z, s.range * k, c, .9, .04, 0);
            R.glow(sel.x, sel.z, s.range * k, c, .07);
        }
        R.ring(sel.x, sel.z, 1.3 + Math.sin(t * 4) * .06, '#ffffff', 1, .1, 6);
    }
    // zombies
    for (const e of w.enemies) {
        const o = e;
        if (o.nx !== undefined) {
            e.x += (o.nx - e.x) * Math.min(1, dt * 14);
            e.z += (o.nz - e.z) * Math.min(1, dt * 14);
        }
        if (Math.abs(e.x) > TUNE.gateX + 1.1 || Math.abs(e.z) > TUNE.gateZ + 1.1)
            continue;
        const a = zSeen.get(e.id)?.a ?? 9, pop = calm ? 1 : easeBack(a / (e.boss ? .8 : .35)), lift = e.lift > 0 ? Math.sin(Math.min(1, e.lift * 2) * Math.PI / 2) * .9 : 0;
        drawZombie(p, e, t * (play ? app.speed : 1), { s: Math.max(.05, pop), y: lift, spin: e.bub > 0 ? Math.sin(t * 2 + e.id) * .8 : e.lift > 0 && e.k !== 'flyer' ? t * 5 : 0 });
        if (e.under > 0)
            continue;
        if (e.bub > 0)
            R.bubble(e.x, .8 * e.size + lift, e.z, 1.05 * e.size + .1, '#bfe6ff', 1.3);
        const g = e.k === 'gold' ? '#ffd24a' : TIER_COL[e.tier - 1] || '#ffffff';
        R.ring(e.x, e.z, .5 * e.size, e.boss ? '#ff3b4e' : g, e.boss ? 1 : .16, .14, e.boss ? 10 : 0);
        if (e.boss) {
            if (R.lights.length < 28)
                R.light(e.x, 2, e.z, 6, g, 2);
            R.glow(e.x, e.z, 3, '#ff3b4e', .4);
        }
        if (e.k === 'gold')
            R.orb(e.x, .8, e.z, 1, '#ffd24a', .4);
        if (e.stunT > 0 && !(e.iceT > 0))
            for (let i = 0; i < 3; i++) {
                const q = t * 5 + i * 2.1;
                R.orb(e.x + Math.cos(q) * .4 * e.size, 1.7 * e.size, e.z + Math.sin(q) * .4 * e.size, .2, '#ffe14a', .9);
            }
        if (e.shield > 0)
            R.orb(e.x, .8 * e.size, e.z, 1.1 * e.size, '#4aa8ff', .3);
        if (e.vulT > 0)
            R.ring(e.x, e.z, .75 * e.size, '#ff8a2a', .7, .16, 4);
    }
    for (const d of zDead) {
        // a quick swell, then it bursts into a handful of blocks
        d.a += dt;
        const k = d.a / .1, e = d.e, z = e.size;
        if (k < 1) {
            drawZombie(p, { ...e, hurt: .12 }, 0, { s: 1 + .22 * k, h: 1 - .12 * k });
            continue;
        }
        if (d.way)
            continue;
        d.way = 1;
        const g = e.k === 'gold' ? '#ffd24a' : TIER_COL[e.tier - 1] || '#ffffff', n = e.boss ? 0 : Math.min(16, Math.round(8 * Math.sqrt(z)));
        burst(e.x, .6 * z, e.z, '#6fc7ba', n, 2.2, .25 * Math.sqrt(z), { e: .15, up: 1.3 });
        burst(e.x, .6 * z, e.z, '#3d4a6a', n / 2, 1.9, .22 * Math.sqrt(z), { e: .1, up: 1.2 });
        burst(e.x, .8 * z, e.z, g, 5, 1.8, .1, { e: 1.6, g: 5 });
        ring(e.x, e.z, .75 * z, g, .28, .09);
    }
    zDead = zDead.filter(d => !d.way);
    // shots and effects
    for (const s of w.shots) {
        if (s.t < 0 || s.y === undefined)
            continue;
        drawShot(p, s, t);
        if (Math.random() < .5 && fx.bits.length < 500) {
            const c = s.c || TD[s.k]?.color || '#ffffff';
            fx.bits.push({ x: s.x, y: s.y, z: s.z, vx: 0, vy: .2, vz: 0, t: 0, T: .25, s: .09, c: rgb(c), e: 1.5, g: 2 });
        }
    }
    for (const h of w.holes) {
        const k = Math.min(1, h.t * 2);
        p.at(h.x, .5, h.z, 0);
        p.put('gem', 0, 0, 0, .9 * k, .9 * k, .9 * k, '#020005', 0);
        R.ring(h.x, h.z, h.r * k, '#b06bff', 1.1, .25, 0, .1);
        for (let i = 0; i < 3; i++)
            R.ring(h.x, h.z, h.r * ((1 - (t * 1.2 + i / 3) % 1)) * k + .1, '#8a3dff', .8, .12, 5, .08);
        if (R.lights.length < 28)
            R.light(h.x, 1, h.z, 4, '#8a3dff', 3);
    }
    for (const b of fx.bits) {
        b.t += dt;
        b.vy -= b.g * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        if (b.y < .05) {
            b.y = .05;
            b.vy *= -.4;
            b.vx *= .7;
            b.vz *= .7;
        }
        if (b.g < 4) {
            const k = Math.pow(.08, dt);
            b.vx *= k;
            b.vz *= k;
        }
        const s = b.s * (1 - b.t / b.T);
        p.at(b.x, b.y, b.z, b.t * 8);
        p.box(0, 0, 0, s, s, s, b.c, b.e);
    }
    fx.bits = fx.bits.filter(b => b.t < b.T);
    for (const l of fx.lines) {
        l.t += dt;
        const k = 1 - l.t / l.T;
        if (k <= 0)
            continue;
        if (l.zig) {
            let q = l.a;
            const n = 5;
            for (let i = 1; i <= n; i++) {
                const u = i / n, j = i < n ? .35 : 0, v = [l.a[0] + (l.b[0] - l.a[0]) * u + (Math.random() - .5) * j, l.a[1] + (l.b[1] - l.a[1]) * u + (Math.random() - .5) * j, l.a[2] + (l.b[2] - l.a[2]) * u + (Math.random() - .5) * j];
                p.line(q, v, l.w, l.c, 2.5);
                q = v;
            }
        }
        else {
            p.line(l.a, l.b, l.w * k, l.c, 2);
            p.line(l.a, l.b, l.w * k * .45, '#ffffff', 1.6);
        }
        R.orb(...l.b, .6, l.c, .7 * k);
    }
    fx.lines = fx.lines.filter(l => l.t < l.T);
    for (const q of fx.rings) {
        q.t += dt;
        const k = q.t / q.T;
        if (k < 1)
            R.ring(q.x, q.z, q.r * (.2 + .8 * easeOut(k)), q.c, 1.2 * (1 - k), q.w);
    }
    fx.rings = fx.rings.filter(q => q.t < q.T);
    for (const q of fx.cols) {
        q.t += dt;
        const k = q.t / q.T;
        if (k < 1)
            R.beam(q.x, q.z, q.w * (1 - k * .5), q.h * easeOut(k * 2.4), q.c, .9 * (1 - k));
    }
    fx.cols = fx.cols.filter(q => q.t < q.T);
    // gates, portals and each map's own trick
    for (const Q of w.roads) {
        const s = Q.at(outIn(Q, 1));
        R.light(s.x, 1.5, s.z, 4, '#ff3b4e', .4);
        if (Q.lines.length > 1)
            for (const q of [Q.lines[0][Q.lines[0].length - 1], Q.lines[1][0]]) {
                R.beam(q[0], q[1], 1.1, 4, '#b04dff', .8);
                R.ring(q[0], q[1], 1.1, '#c77dff', 1, .3, 6);
            }
        const e = Q.at(outIn(Q, -1));
    }
    if (play && w.phase === 'prep')
        for (const g of w.gates(w.round + 1)) {
            const Q = w.roads[g], d0 = outIn(Q, 1);
            for (let i = 0; i < 4; i++) {
                const k = (t * .5 + i / 4) % 1, q = Q.at(d0 + .6 + k * 6);
                R.ring(q.x, q.z, .34, '#ff5a72', 1.1 * Math.sin(k * Math.PI), .5);
            }
        }
    trick(w, t, dt);
    // what is about to be placed
    if (play && app.hover && app.placing) {
        const D = TD[app.placing], [hx, hz] = app.hover, ok = w.canPlace(hx, hz) && w.players[app.me].cash >= w.cost(app.placing, app.me), k = Math.min(1, dt * 24), lean = clamp((hx - ghost[0]) * .35, -.4, .4);
        ghost = [ghost[0] + (hx - ghost[0]) * k, ghost[1] + (hz - ghost[1]) * k];
        const no = refused < .4 && !calm ? Math.sin(refused * 50) * .16 * (1 - refused / .4) : 0, x = ghost[0] + no, z = ghost[1], r = rawStats(app.placing, []).range;
        p.tint = ok ? null : rgb('#ff2030');
        drawTower(p, app.placing, [], x, z, 0, t, 0, 1, 0, { y: .3 + Math.sin(t * 5) * .09, w: 1, h: 1, spin: 0, tilt: -lean });
        p.tint = null;
        const c = ok ? D.color : '#ff3b4e';
        if (D.atk !== 'snipe') {
            R.ring(x, z, r, c, 1, .05);
            R.glow(x, z, r, c, .12);
        }
        R.ring(x, z, 1.1, c, 1, .12, 8);
    }
    else if (play && app.hover && app.aim) {
        const P = PW[app.aim];
        let [x, z] = app.hover, ok = true;
        if (P.aim === 'road') {
            let best = 9;
            for (const Q of w.roads) {
                const q = Q.near(app.hover[0], app.hover[1]);
                if (q.q < best) {
                    best = q.q;
                    const s = Q.at(q.d);
                    x = s.x;
                    z = s.z;
                }
            }
            ok = best < 1.7;
        }
        else if (P.aim === 'field')
            ok = w.canPlace(x, z);
        else {
            const o = w.towers.find(q => q.p === app.me && Math.hypot(q.x - x, q.z - z) < 1.3);
            ok = !!o;
            if (o) {
                x = o.x;
                z = o.z;
            }
        }
        const c = ok ? '#ffc53d' : '#ff3b4e', r = P.id === 'totem' ? 4.5 : P.id === 'sentry' ? 4 : P.id === 'glue' ? 1.9 : 1.3;
        R.ring(x, z, r + Math.sin(t * 6) * .06, c, 1.1, .1, 8);
        R.glow(x, z, r, c, .25);
        R.beam(x, z, .7, 3, c, .5);
        if (P.aim === 'tower')
            for (const o of w.towers)
                if (o.p === app.me)
                    R.ring(o.x, o.z, 1.5, '#ffc53d', .6, .1, 6);
    }
    for (let i = 0; i < 12; i++) {
        const q = (t * .06 + i * .137) % 1;
        R.orb(Math.sin(i * 12.9) * 19, .3 + q * 4, Math.cos(i * 7.7) * 13 + Math.sin(t + i) * .4, .13, T.glow, .3 * Math.sin(q * 3.14));
    }
    R.shake *= Math.pow(.02, dt);
    if (R.shake < .004 || !profile.set.shake)
        R.shake = 0;
    if (!calm)
        for (let i = 0; i < 10; i++) {
            const a = i * 2.399, r = 4 + (i * 7.3) % 22, x = Math.cos(a + t * .03) * r * 1.1 + Math.sin(t * .4 + i) * .6, z = Math.sin(a + t * .03) * r * .8, y = 1 + (i % 5) * .6 + Math.sin(t * .7 + i * 2) * .5;
            R.orb(x, y, z, .16, i % 3 ? T.glow : T.lamp, .35 + .35 * Math.sin(t * 1.7 + i * 3));
        }
    R.render();
}
/** The moving part of each map's special rule. */
function trick(w, t, dt) {
    const p = R.pen, m = w.map;
    if (m.mech === 'clock') {
        const a = w.time * .9 * w.clockRate();
        for (const [l, q, c] of [[2.1, a, '#ffd98a'], [1.4, a * .2, '#ffffff']])
            p.line([0, .1, 0], [Math.sin(q) * l, .1, 0 - Math.cos(q) * l], .1, c, 1.2);
        R.ring(0, 0, 2.5, '#ffb347', .8, .05, 12);
    }
    if (m.mech === 'magma' && w.vent < 1.2 && w.phase === 'wave')
        R.glow(0, 0, 18, '#ff3a0a', .15 + .1 * Math.sin(t * 16));
    for (const [x, z, r] of m.discs || []) {
        const a = -w.turn * Math.PI / 3;
        for (let i = 0; i < 24; i++) {
            const q = i * TAU / 24 + a;
            p.at(x + Math.cos(q) * (r + .2), .1, z + Math.sin(q) * (r + .2), -q);
            p.box(0, 0, 0, .5, .22, .34, i % 2 ? '#a8743a' : '#8a5a2a');
        }
        if (w.turn > 0)
            R.ring(x, z, r, m.theme.glow, 1, .06, 12);
    }
    if (m.mech === 'belts')
        for (const Q of w.roads)
            for (let d = 1; d < Q.total - 1; d += 2.4) {
                const fast = w.belt(d) > 1, q = Q.at(Math.min(Q.total - .5, d + (t * (fast ? 2.2 : .8)) % 2.4));
                R.glow(q.x, q.z, .55, fast ? '#3dffb0' : '#ff9a3d', .55);
            }
    if (fx.tide < 2.6) {
        fx.tide += dt;
        const k = fx.tide / 2.6, z = 18 - Math.sin(k * Math.PI) * 15;
        for (let i = -38; i <= 38; i++) {
            const q = z + Math.sin(i * .6 + t * 3) * .5;
            p.at(i, .2, q, 0);
            p.box(0, 0, 0, 1.05, .4 * Math.sin(k * Math.PI) + .06, .5, i % 2 ? '#eaf6ff' : '#8fd0ff', .5);
            R.glow(i, q + 1.6, 2.6, '#2f7fd0', .22);
        }
    }
}
const FONT = '"Avenir Next","Segoe UI",system-ui,sans-serif';
function drawOverlay(w, dt) {
    const cv = $('ov'), c = cv.getContext('2d'), W = cv.width, H = cv.height, u = W / Math.max(1, cv.clientWidth) * clamp(R.zoom, 1, 1.5);
    c.clearRect(0, 0, W, H);
    if (app.scene !== 'game')
        return;
    const at = (x, y, z) => { const [a, b] = R.project(x, y, z); return [a * W, b * H]; };
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const e of w.enemies) {
        const hp = zSeen.get(e.id)?.hp ?? e.hp;
        if (e.boss || (hp >= e.max * .999 && e.shield <= 0) || e.x < -90 || e.under > 0)
            continue;
        const [x, y] = at(e.x, 1.9 * e.size + (e.k === 'flyer' ? 1 : 0), e.z), bw = 26 * u * Math.sqrt(e.size);
        c.fillStyle = '#0c0d15d0';
        c.beginPath();
        c.roundRect(x - bw / 2 - u, y - u, bw + 2 * u, 5 * u, 3 * u);
        c.fill();
        c.fillStyle = TIER_COL[e.tier - 1] || '#ffffff';
        c.fillRect(x - bw / 2, y, bw * clamp(hp / e.max), 3 * u);
        if (e.shield > 0) {
            c.fillStyle = '#6ab8ff';
            c.fillRect(x - bw / 2, y - 3 * u, bw * e.shield / e.smax, 2 * u);
        }
    }
    for (const t of w.towers) {
        const v = feels.get(t.id);
        if (v && v.drop < FALL)
            continue;
        const gt = t.p === app.me && w.gate(t);
        if (!gt && t.id !== app.sel && t.id !== app.hoverTower)
            continue;
        const [x, y] = at(t.x, 0, t.z + 1.1), s = gt ? 'Evolve' : t.ult ? 'Ultimate' : String(t.lvl);
        c.font = `700 ${11 * u}px ${FONT}`;
        const bw = c.measureText(s).width + 12 * u, lift = gt && !calm ? Math.abs(Math.sin(clock * 5)) * 4 * u : 0;
        c.fillStyle = gt ? '#ffc53d' : '#12141fd9';
        c.beginPath();
        c.roundRect(x - bw / 2, y - 8 * u - lift, bw, 16 * u, 8 * u);
        c.fill();
        c.fillStyle = gt ? '#2a1c00' : '#f2f4fb';
        c.fillText(s, x, y + .5 * u - lift);
    }
    const hov = app.hover && !app.placing && !app.aim && app.hoverTower ? w.tw(app.hoverTower) : null;
    if (hov && hov.id !== app.sel) {
        const n = hov.ult ? 'Ultimate' : towerName(hov.parts[0].k, hov.parts[0].evo), [x, y] = at(hov.x, 3.6 + hov.parts[0].evo.length * .5, hov.z);
        c.font = `700 ${13 * u}px ${FONT}`;
        const bw = c.measureText(n).width + 22 * u;
        c.fillStyle = '#12141fe8';
        c.beginPath();
        c.roundRect(x - bw / 2, y - 13 * u, bw, 26 * u, 8 * u);
        c.fill();
        c.fillStyle = '#f2f4fb';
        c.fillText(n, x, y + u);
    }
    // the zombie under the mouse says what it is and how much it has left
    app.hoverZ = 0;
    if (app.hover && !app.hoverTower && !app.placing && !app.aim) {
        const b = cv.getBoundingClientRect(), mx = (lastX - b.left) * W / b.width, my = (lastY - b.top) * H / b.height;
        let best = 20 * u, pick = null;
        for (const e of w.enemies) {
            if (e.x < -90 || e.under > 0)
                continue;
            const [x, y] = at(e.x, .8 * e.size, e.z), d = Math.hypot(x - mx, y - my) / Math.sqrt(e.size);
            if (d < best) {
                best = d;
                pick = e;
            }
        }
        if (pick) {
            const e = pick, n = e.boss || ZOMBIES[e.k].name, h = `${money(Math.max(1, Math.ceil(e.hp + Math.max(0, e.shield))))} health`, [x, y] = at(e.x, 2.5 * e.size + (e.k === 'flyer' ? 1 : 0), e.z);
            app.hoverZ = e.id;
            c.font = `700 ${12.5 * u}px ${FONT}`;
            const a = c.measureText(n).width, q = c.measureText(h).width, bw = a + q + 30 * u, l = clamp(x - bw / 2, 6 * u, W - bw - 6 * u);
            c.fillStyle = '#12141fe8';
            c.beginPath();
            c.roundRect(l, y - 13 * u, bw, 26 * u, 8 * u);
            c.fill();
            c.textAlign = 'left';
            c.fillStyle = '#f2f4fb';
            c.fillText(n, l + 11 * u, y + u);
            c.fillStyle = TIER_COL[e.tier - 1] || '#ffffff';
            c.fillText(h, l + a + 19 * u, y + u);
            c.textAlign = 'center';
        }
    }
    for (const t of fx.texts) {
        t.t += dt;
        const T = t.big ? 1.4 : .85, [x, y] = at(t.x, 1.8 + t.t * 1.5, t.z), k = calm ? 1 : easeBack(t.t / .18);
        c.globalAlpha = clamp((T - t.t) * 3);
        c.font = `800 ${(t.big ? 22 : 13) * u * Math.max(.1, k)}px ${FONT}`;
        c.lineWidth = 4 * u;
        c.strokeStyle = '#0c0d15';
        c.lineJoin = 'round';
        c.strokeText(t.s, x, y);
        c.fillStyle = t.c;
        c.fillText(t.s, x, y);
    }
    c.globalAlpha = 1;
    fx.texts = fx.texts.filter(t => t.t < (t.big ? 1.4 : .85));
}
// ---- pictures for the menus
function extents(r) { let top = .5, wide = .5; for (const s of SHAPES) {
    const b = r.bat['d' + s], D = b.data;
    for (let i = 0; i < b.n; i++) {
        const o = i * 16, hx = .5 * (Math.abs(D[o]) + Math.abs(D[o + 1]) + Math.abs(D[o + 2])), hy = .5 * (Math.abs(D[o + 4]) + Math.abs(D[o + 5]) + Math.abs(D[o + 6])), hz = .5 * (Math.abs(D[o + 8]) + Math.abs(D[o + 9]) + Math.abs(D[o + 10]));
        top = Math.max(top, D[o + 7] + hy);
        wide = Math.max(wide, Math.abs(D[o + 3]) + hx, Math.abs(D[o + 11]) + hz * .8);
    }
} return [top, wide]; }
function makePic(key) {
    const [kind, a, b] = key.split(':');
    let cv;
    if (kind === 'm')
        cv = mapPic(MAPS.find(m => m.id === a));
    else {
        if (!R2) {
            R2 = new Renderer(document.createElement('canvas'), true);
            R2.sunC = [1.15, 1.08, .98];
            R2.amb = [.46, .46, .56];
            R2.sun = norm3([.5, 1, .9]);
            R2.sat = 1.2;
        }
        const q = R2;
        q.resize(200, 200, 200);
        q.begin();
        if (kind === 't')
            drawTower(q.pen, a, (b || '').split('').map(Number), 0, 0, .45, 1.3, 0);
        else {
            const i = +a, boss = kind === 'b';
            drawZombie(q.pen, { k: boss ? 'walker' : a, tier: boss ? i + 1 : 2, x: 0, z: 0, yaw: .4, size: 1, hurt: 0, slowT: 0, stunT: 0, shield: 1, smax: 1, boss: boss ? BOSSES[i] : '', fast: boss && i % 2 === 1, id: 1, dotT: 0 }, 1);
        }
        const [h, w] = extents(q), e = .46, s = .42;
        q.fov = .4;
        const need = Math.max((h * Math.cos(e) + w * 1.1 * Math.sin(e)) / 2, w * 1.02) * 1.12, d = need / Math.tan(q.fov / 2);
        q.tgt = [0, h * .47, 0];
        q.eye = [Math.sin(s) * Math.cos(e) * d, h * .47 + Math.sin(e) * d, Math.cos(s) * Math.cos(e) * d];
        q.render({ ground: false, shadow: 5 });
        cv = q.cv;
    }
    cv.toBlob(x => { if (!x)
        return; pics[key] = URL.createObjectURL(x); document.querySelectorAll(`img[data-pic="${key}"]`).forEach(o => { o.src = pics[key]; }); waveKey = ''; app.dirty = true; }, kind === 'm' ? 'image/jpeg' : 'image/png', .86);
}
function runPics() { const end = performance.now() + (app.scene === 'game' ? 4 : 9); while (picQueue.length) {
    makePic(picQueue.shift());
    if (performance.now() > end)
        break;
} }
// ---- the loop
function frame(now) { requestAnimationFrame(frame); step(Math.min(.1, (now - lastT) / 1000 || 0)); lastT = now; }
let paintT = 0, speedT = -4, speedN = 0;
/** On a slow computer, draw a smaller picture so that the game stays smooth. */
function watchSpeed(dt) { if (profile.set.gfx !== 'auto' || app.low > 1 || document.hidden) {
    speedT = -2;
    speedN = 0;
    return;
} if ((speedT += dt) < 0)
    return; speedN++; if (speedT < 4)
    return; if (speedN / speedT < 38) {
    app.low++;
    layout();
    speedT = -2;
}
else
    speedT = 0; speedN = 0; }
const mood = () => { const w = app.world; return app.scene !== 'game' || !w || w.phase === 'over' || w.phase === 'won' ? 0 : w.phase === 'prep' ? 1 : w.enemies.some(e => e.boss) ? 3 : 2; };
function step(dt) {
    watchSpeed(dt);
    tickMusic(mood());
    clock += dt;
    refused += dt;
    runTimers(dt);
    runCam(dt);
    const w = app.world;
    if (app.scene === 'game' && w) {
        const still = ['pause', 'end', 'set', 'report'].includes(ui.modal) && !app.net;
        if (!guest() && !still) {
            acc += dt * app.speed;
            let n = 0;
            while (acc >= 1 / 60 && n++ < 16) {
                acc -= 1 / 60;
                w.tick(1 / 60, 1 / 60 / app.speed);
            }
            if (acc > .5)
                acc = 0;
        }
        const ev = w.ev;
        w.ev = [];
        for (const e of ev)
            onEvent(e);
        if (app.net && app.net.host) {
            outbox.push(...ev);
            netT -= dt;
            if (netT <= 0) {
                netT = .08;
                app.net.send(snapshot(w, outbox.splice(0), app.speed));
            }
        }
        shell();
        trackTowers(w, dt);
        trackZombies(w, dt);
        drawWorld(w, dt);
        drawOverlay(w, dt);
        if ((countT += dt) > 1) {
            countT = 0;
            countUp();
        }
        const me = w.players[app.me];
        roll('n-cash', Math.floor(me.cash), money, 5);
        roll('n-life', w.lives, money);
        roll('n-plat', profile.plat, money);
        patch('side', sideHtml());
        patch('hud', hudHtml());
        patch('dock', dockHtml());
    }
    else if (demo) {
        tickDemo(Math.min(dt, .05));
        const a = calm ? 0 : Math.sin(clock * .11) * .34;
        const sx = app.scene === 'menu' ? -6.5 : 0;
        R.tgt = [sx, .4, .6];
        R.eye = [Math.sin(a) * 25 + sx, 17, Math.cos(a) * 25];
        drawWorld(demo, dt);
        drawOverlay(demo, dt);
        roll('n-plat', profile.plat, money);
    }
    if (app.scene !== 'game' && (app.dirty || (paintT += dt) > .5)) {
        paintT = 0;
        app.dirty = false;
        patch('scene', sceneHtml());
    }
    else if (app.scene === 'game')
        patch('scene', '');
    patch('modals', modalHtml());
    if (ui.modal === 'slots')
        fillReels();
    if (ui.modal === 'gamble' && w) {
        const t = w.tw(ui.gid);
        if (t)
            runWheel(dt, w.gambleOdds(t, ui.step), '+' + ui.step, '-' + Math.max(0, t.lvl - Math.max(1, t.lvl - w.gambleDrop(t.lvl))));
    }
    else if (ui.modal === 'wheel' && w) {
        runRing();
        runWheel(dt, w.wheelOdds(app.me, ui.mult), 'x' + ui.mult, 'Lose');
    }
    else if (wheel.spin)
        runWheel(dt, wheel.ch, '', '');
    runRolls(dt);
    runPics();
    drawPage(dt);
    placeTip();
    if ((saveT += dt) > 2) {
        saveT = 0;
        flush();
    }
}
let tipEl = null, tipAt = 0;
function placeTip() {
    const box = $('tip');
    if (!tipEl || !tipEl.isConnected || app.placing || app.aim || clock < tipAt) {
        box.className = '';
        return;
    }
    const id = tipEl.dataset.tip || '';
    patch('tip', tipHtml(id));
    const r = tipEl.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, side = tipEl.closest('#side'), x = side ? side.getBoundingClientRect().left - w - 12 : clamp(r.left + r.width / 2 - w / 2, 10, innerWidth - w - 10), y = side ? clamp(r.top - 24, 10, innerHeight - h - 10) : r.top > innerHeight / 2 ? r.top - h - 12 : r.bottom + 12;
    box.style.left = x + 'px';
    box.style.top = y + 'px';
    box.className = id.startsWith('say') ? 'on small' : 'on';
}
// ---- buttons
function act(a) {
    const i = a.indexOf(':'), c = i < 0 ? a : a.slice(0, i), v = i < 0 ? '' : a.slice(i + 1), w = app.world;
    app.dirty = true;
    if (c === 'restart' && ui.modal === 'pause' && !ui.sure) {
        ui.sure = true;
        sfx('click');
        return;
    }
    ui.sure = false;
    if (!['level', 'gamble', 'spin', 'evo', 'sell', 'start', 'buy', 'perk', 'hero', 'modal', 'close', 'desel', 'sel', 'pause', 'tray', 'drawer', 'pin', 'undo', 'tree', 'power', 'ab', '-'].includes(c))
        sfx('click');
    switch (c) {
        case 'go':
            if (v === 'coop') {
                ui.coop = { mode: '', code: '', msg: '' };
                if (app.net) {
                    app.net.close();
                    app.net = null;
                }
            }
            if (app.scene === 'title')
                travel(() => go(v));
            else
                go(v);
            break;
        case 'solo':
            ui.mapFor = 'solo';
            go('maps');
            break;
        case 'diff':
            ui.diff = v;
            break;
        case 'gm':
            ui.mode = v;
            break;
        case 'map': {
            const solo = ui.mapFor === 'solo';
            app.local = ui.mapFor === 'local';
            app.me = 0;
            if (ui.mapFor !== 'host' && app.net) {
                app.net.close();
                app.net = null;
            }
            travel(() => startGame(v, solo ? 1 : 2, myGame()));
            break;
        }
        case 'daily': {
            const d = dailyGame();
            app.local = false;
            app.me = 0;
            travel(() => startGame(d.map.id, 1, { diff: 'medium', mode: 'standard', perks: [profile.perks], allowed: d.allowed, daily: true }, d.seed));
            break;
        }
        case 'continue':
            if (profile.game) {
                app.local = false;
                app.me = 0;
                travel(() => { try {
                    const o = JSON.parse(JSON.stringify(profile.game));
                    startGame(o.map, 1, {}, 1, World.load(o));
                }
                catch {
                    profile.game = null;
                    keep();
                    toast('That saved game could not be opened.', 'bad');
                } });
            }
            break;
        case 'cx':
            ui.codex = v;
            break;
        case 'tab':
            ui.tab = v;
            break;
        case 'tree':
            ui.codex = v;
            openBox('tree');
            break;
        case 'shop':
            ui.tab = v || 'power';
            if (app.scene === 'game')
                openBox('shop');
            else
                go('shop');
            break;
        case 'buy': {
            const P = PW[v];
            if (pay(P.price)) {
                profile.inv[v] = have(v) + 1;
                keep();
                bought(P.name);
            }
            else
                broke();
            break;
        }
        case 'perk': {
            const P = PERKS.find(q => q.id === v);
            if (perkLv(v) < P.max) {
                if (pay(perkPrice(P, perkLv(v)))) {
                    profile.perks[v] = perkLv(v) + 1;
                    keep();
                    bought(P.name);
                }
                else
                    broke();
            }
            break;
        }
        case 'hero':
            if (!profile.heroes.includes(v)) {
                if (pay(HERO_PRICE[v])) {
                    profile.heroes.push(v);
                    keep();
                    bought(TD[v].name);
                }
                else
                    broke();
            }
            break;
        case 'pick':
            app.placing = app.placing === v ? '' : v;
            app.aim = '';
            select(0);
            sfx('pick');
            if (app.placing && w && w.players[app.me].cash < w.cost(v, app.me)) {
                app.placing = '';
                refuse('Not enough money');
            }
            if (app.placing)
                ui.drawer = false;
            break;
        case 'sel':
            select(+v);
            break;
        case 'desel':
            select(0);
            ui.drawer = false;
            break;
        case 'drawer':
            if (drawer()) {
                ui.drawer = false;
                select(0);
                sfx('close');
            }
            else {
                ui.drawer = true;
                sfx('open');
            }
            break;
        case 'pin':
            profile.pinned = v !== '0';
            ui.drawer = false;
            if (!profile.pinned)
                select(0);
            keep();
            sfx(profile.pinned ? 'open' : 'close');
            shell();
            layout();
            break;
        case 'level':
            issue({ t: 'level', id: app.sel, n: +v || 1 });
            break;
        case 'evo':
            issue({ t: 'evo', id: app.sel, n: +v });
            break;
        case 'mode':
            issue({ t: 'mode', id: app.sel, m: +v });
            break;
        case 'gamble': {
            const t = w && w.tw(app.sel);
            if (t && t.p === app.me && !t.ult && !w.hero(t) && t.lvl < TUNE.maxLevel) {
                if (w.gate(t)) {
                    refuse('Pick an evolution first');
                    break;
                }
                ui.gid = t.id;
                ui.step = 1;
                openBox('gamble');
            }
            break;
        }
        case 'step':
            ui.step = +v;
            ui.gres = null;
            break;
        case 'spin':
            issue({ t: 'gamble', id: ui.gid, n: ui.step });
            break;
        case 'sell':
        case 'undo': {
            const t = w && (c === 'sell' ? w.tw(app.sel) : w.towers.filter(q => q.p === app.me && w.fresh(q)).pop());
            if (t && t.p === app.me) {
                const [x, y] = pageAt(t.x, 1.2, t.z), name = towerName(t.parts[0].k, t.parts[0].evo);
                if (issue({ t: 'sell', id: t.id })) {
                    coins(x, y, 8);
                    sfx('sell');
                    if (app.sel === t.id || c === 'sell')
                        select(0);
                    if (c === 'undo')
                        toast(`${name} taken back.`, '', icon('undo'));
                }
            }
            else if (c === 'undo')
                refuse('Nothing to take back');
            break;
        }
        case 'fuse': {
            const q = +v;
            ui.fuse = ui.fuse.includes(q) ? ui.fuse.filter(o => o !== q) : ui.fuse.length < 3 ? [...ui.fuse, q] : ui.fuse;
            break;
        }
        case 'ult':
            if (issue({ t: 'ult', ids: ui.fuse })) {
                ui.fuse = [];
                select(0);
            }
            break;
        case 'ab':
            issue({ t: 'ability', id: +v.split(':')[0], n: +v.split(':')[1] });
            break;
        case 'power':
            usePower(v);
            break;
        case 'tray':
            ui.tray = !ui.tray;
            sfx(ui.tray ? 'open' : 'close');
            break;
        case 'start':
            if (w && w.phase === 'prep') {
                sfx('pick');
                issue({ t: 'start' });
            }
            else {
                sfx('click');
                issue({ t: 'speed' });
            }
            break;
        case 'speed':
            issue({ t: 'speed' });
            break;
        case 'auto':
            issue({ t: 'auto' });
            break;
        case 'send':
            if (issue({ t: 'send', n: 100 }))
                sfx('coin');
            break;
        case 'swap':
            app.me = 1 - app.me;
            select(0);
            app.placing = '';
            break;
        case 'modal':
            if (v === 'bets' && w && w.phase !== 'prep') {
                refuse('Bets close when the round starts');
                break;
            }
            if (ui.modal === v)
                shutBox();
            else {
                const was = ui.modal;
                openBox(v);
                ui.from = was === 'pause' || was === 'end' ? was : '';
            }
            break;
        case 'close':
            shutBox();
            break;
        case 'pause':
            openBox('pause');
            break;
        case 'slot':
            issue({ t: 'slot' });
            break;
        case 'stake':
            ui.stake = +v;
            ui.mres = null;
            break;
        case 'mult':
            ui.mult = +v;
            ui.mres = null;
            break;
        case 'mwheel':
            issue({ t: 'wheel', stake: Math.floor(w.players[app.me].cash * ui.stake / 100), mult: ui.mult });
            break;
        case 'bt':
            ui.betType = +v;
            break;
        case 'bp':
            ui.betPart = +v;
            break;
        case 'bet':
            if (issue({ t: 'bet', b: ui.betType, stake: Math.floor(w.betCap() * ui.betPart) })) {
                sfx('buy');
                toast(`Bet placed on ${BET_NAMES[ui.betType]}.`, 'good', icon('bet'));
                ui.modal = '';
            }
            break;
        case 'unbet':
            issue({ t: 'bet', b: 0, stake: 0 });
            break;
        case 'rep':
            ui.repeat = !ui.repeat;
            break;
        case 'mute':
            muted = !muted;
            try {
                localStorage.setItem('gtd-mute', muted ? '1' : '0');
            }
            catch { /* blocked */ }
            volume();
            break;
        case 'gfx':
            profile.set.gfx = v;
            app.low = 0;
            speedT = -2;
            speedN = 0;
            keep();
            layout();
            break;
        case 'shake':
            profile.set.shake = v === 'on';
            keep();
            break;
        case 'full':
            try {
                const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
                p.catch(() => refuse('Full screen is not allowed here'));
            }
            catch {
                refuse('Full screen is not allowed here');
            }
            break;
        case 'free':
            issue({ t: 'free' });
            ui.modal = '';
            break;
        case 'restart':
            if (w) {
                const o = w.opt, n = w.players.length, m = w.map.id;
                travel(() => startGame(m, n, { ...o, perks: myGame().perks }));
            }
            break;
        case 'quit':
            travel(quit);
            break;
        case 'retry':
            if (ui.again) {
                const o = JSON.parse(ui.again), got = ui.earned;
                travel(() => { startGame(o.map, o.players.length, {}, 1, World.load(o)); ui.earned = got; later(.9, () => banner(`Round ${o.round + 1} again`, o.tries ? `${o.tries} ${o.tries > 1 ? 'tries' : 'try'} left` : 'This is your last try')); });
            }
            break;
        case 'cc':
            coopAct(v);
            break;
    }
}
function shutBox() { if (ui.modal === 'end')
    return; if (ui.modal)
    sfx('close'); ui.modal = ui.modal === 'pause' ? '' : ui.from; ui.from = ''; }
function bought(name) { sfx('buy'); toast(`${name} is yours.`, 'good', icon('check')); for (const e of Array.from(document.querySelectorAll('.bal')))
    bump(e, 1.12); if (lastBtn)
    bump(lastBtn.closest('.item'), 1.03); }
function broke() { sfx('bad'); nope(); toast('Not enough platinum. You earn it for every round you clear.', 'bad'); }
function usePower(id) { const P = PW[id], w = app.world; if (!w || !have(id))
    return; if ((w.used[app.me][id] || 0) >= TUNE.powerLimit) {
    refuse(`Only ${TUNE.powerLimit} of each per game`);
    return;
} if (P.wave && w.phase !== 'wave') {
    refuse('Wait for a round to start');
    return;
} app.placing = ''; select(0); if (P.aim) {
    app.aim = app.aim === id ? '' : id;
    sfx('pick');
}
else
    issue({ t: 'power', k: id, x: 0, z: 0 }); ui.drawer = false; }
async function coopAct(v) {
    const c = ui.coop, show = () => { app.dirty = true; }, val = () => $('c2').value;
    try {
        if (v === 'local') {
            ui.mapFor = 'local';
            go('maps');
            return;
        }
        if (v === 'copy') {
            await navigator.clipboard.writeText(c.code);
            toast('Copied.');
            return;
        }
        if (v === 'host') {
            c.mode = 'host';
            show();
            const n = app.net = new Net(true);
            n.onmsg = m => { if (m.hi)
                app.pal = m.hi; if (m.c && app.world) {
                m.c.p = 1;
                runCmd(m.c, false);
            } };
            n.onopen = () => { ui.mapFor = 'host'; toast('Your friend is here.', 'good'); go('maps'); };
            n.onclose = lost;
            c.code = await n.invite();
            show();
            return;
        }
        if (v === 'join') {
            c.mode = 'join';
            show();
            return;
        }
        if (v === 'answer') {
            const n = app.net = new Net(false);
            n.onopen = () => { n.send({ hi: profile.perks }); c.msg = 'Connected. The host is picking a map.'; show(); };
            n.onclose = lost;
            n.onmsg = m => { if (m.start) {
                app.local = false;
                startGame(m.start.map, 2, m.start.o, m.start.seed);
                app.me = 1;
            }
            else if (m.er)
                refuse(m.er);
            else if (m.s && app.world) {
                applySnapshot(app.world, m);
                app.speed = m.speed;
            } };
            const code = await n.join(val());
            c.code = code;
            c.msg = 'Waiting for the host.';
            show();
            return;
        }
        if (v === 'accept') {
            await app.net.accept(val());
            toast('Connecting.');
        }
    }
    catch {
        toast('That code did not work.', 'bad');
    }
}
function lost() { toast('Your friend left the game.', 'bad'); }
// ---- mouse and keys
function towerAt(w, x, z) { let best, d = .95; for (const t of w.towers)
    for (const up of [0, .9, 1.7 + t.parts[0].evo.length * .2]) {
        const q = Math.hypot(t.x - x, t.z - up - z) + up * .06;
        if (q < d) {
            d = q;
            best = t;
        }
    } return best; }
function listen() {
    const cv = $('gl'), stage = $('stage');
    let pan = false, drag = false, px = 0, py = 0, far = 0;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return R.pick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, over = (e) => { const r = cv.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom; };
    const place = (e) => { const w = app.world, [x, z] = pos(e), n = w.towers.length, k = app.placing; if (issue({ t: 'build', k, x, z }) && (guest() || w.towers.length > n) && !(e.shiftKey && w.players[app.me].cash >= w.cost(k, app.me) && !TD[k].hero))
        app.placing = ''; };
    document.addEventListener('pointerdown', e => {
        const el = e.target;
        if (el.classList.contains('veil')) {
            shutBox();
            return;
        }
        const b = el.closest('[data-a]');
        if (!b)
            return;
        if (b.disabled)
            return;
        e.preventDefault();
        px = e.clientX;
        py = e.clientY;
        far = 0;
        press(b, e.clientX, e.clientY);
        tipEl = null;
        act(b.dataset.a);
        if (app.placing && b.dataset.a.startsWith('pick:')) {
            drag = true;
            ghost = pos(e);
        }
    });
    document.addEventListener('pointermove', e => {
        if (app.scene !== 'game' || !app.world) {
            app.hover = null;
            return;
        }
        far = Math.max(far, Math.hypot(e.clientX - px, e.clientY - py));
        if (pan && (e.buttons & 7)) {
            const a = pos({ clientX: lastX, clientY: lastY }), q = pos(e);
            cam.x += a[0] - q[0];
            cam.y += a[1] - q[1];
            R.pan = [cam.x, cam.y];
            R.view();
        }
        else
            pan = false;
        lastX = e.clientX;
        lastY = e.clientY;
        const on = e.target === cv || (drag && over(e));
        app.hover = on ? pos(e) : null;
        const t = on && !app.placing && !app.aim ? towerAt(app.world, app.hover[0], app.hover[1]) : undefined, it = on && !app.placing && app.world.items.some(q => (q.kind === 'pumpkin' || q.n < 4) && Math.hypot(q.x - app.hover[0], q.z - app.hover[1]) < 1);
        app.hoverTower = t ? t.id : 0;
        cv.style.cursor = pan ? 'grabbing' : t || it ? 'pointer' : app.placing || app.aim ? 'none' : '';
    });
    document.addEventListener('pointerup', e => { if (drag && app.placing && app.scene === 'game' && far > 30 && over(e) && e.target === cv)
        place(e); drag = false; pan = false; });
    cv.addEventListener('pointerdown', e => {
        if (app.scene !== 'game' || !app.world)
            return;
        const w = app.world, [x, z] = pos(e);
        lastX = e.clientX;
        lastY = e.clientY;
        cam.t = 9;
        if (e.button === 2) {
            if (app.placing || app.aim) {
                app.placing = app.aim = '';
                sfx('close');
            }
            else
                pan = true;
            return;
        }
        if (e.button === 1) {
            pan = true;
            return;
        }
        if (app.aim) {
            const k = app.aim, before = w.used[app.me][k] || 0;
            issue({ t: 'power', k, x, z });
            if (guest() || (w.used[app.me][k] || 0) > before)
                app.aim = '';
            return;
        }
        if (app.placing) {
            place(e);
            return;
        }
        const it = w.items.find(q => (q.kind === 'pumpkin' || q.n < 4) && Math.hypot(q.x - x, q.z - z) < 1), t = towerAt(w, x, z);
        if (it && !t) {
            issue({ t: 'click', id2: it.id });
            return;
        }
        select(t ? t.id : 0);
        if (!t) {
            pan = true;
            ui.tray = false;
            ui.drawer = false;
        }
    });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    stage.addEventListener('wheel', e => { if (app.scene !== 'game' || ui.modal)
        return; e.preventDefault(); cam.t = 9; const g = pos(e), z = clamp(cam.z * Math.exp(-e.deltaY * .0016), 1, 2.6), k = cam.z / z; cam.x = g[0] + (cam.x - g[0]) * k; cam.y = g[1] + (cam.y - g[1]) * k; cam.z = z; if (z < 1.01)
        cam.x = cam.y = 0; }, { passive: false });
    document.addEventListener('pointerover', e => { const t = e.target.closest?.('[data-tip]'); if (t !== tipEl) {
        if (t && !tipEl)
            tipAt = clock + .14;
        tipEl = t;
    } });
    document.addEventListener('input', e => { const el = e.target, k = el.dataset && el.dataset.set; if (!k)
        return; profile.set[k] = +el.value / 100; if (muted && +el.value) {
        muted = false;
        try {
            localStorage.setItem('gtd-mute', '0');
        }
        catch { /* blocked */ }
    } keep(); volume(); app.dirty = true; if (k === 'sound')
        sfx('pick'); });
    document.addEventListener('keydown', e => {
        const b = document.activeElement;
        if (b && b.tagName === 'TEXTAREA')
            return;
        if ((e.key === 'Enter' || e.key === ' ') && b && b.dataset && b.dataset.a) {
            e.preventDefault();
            const r = b.getBoundingClientRect();
            press(b, r.left + r.width / 2, r.top + r.height / 2);
            act(b.dataset.a);
            return;
        }
        if (app.scene === 'title' && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            return act('go:menu');
        }
        if (app.scene !== 'game') {
            if (e.key === 'Escape' && ui.modal)
                shutBox();
            else if (e.key === 'Escape' && app.scene !== 'title') {
                sfx('close');
                go('menu');
            }
            return;
        }
        const hit = (a, fallback = a) => { const q = document.querySelector(`[data-a="${fallback}"]`); if (q) {
            const r = q.getBoundingClientRect();
            press(q, r.left + r.width / 2, r.top + r.height / 2);
        } act(a); };
        if (e.key === ' ') {
            e.preventDefault();
            if (ui.modal === 'gamble')
                hit('spin');
            else if (ui.modal === 'wheel')
                hit('mwheel');
            else if (ui.modal === 'slots')
                hit('slot');
            else if (!ui.modal)
                hit('start');
        }
        else if (e.key === 'u' && app.sel)
            hit('level:1');
        else if (e.key === 'g') {
            if (ui.modal === 'gamble')
                hit('spin');
            else if (app.sel && !ui.modal)
                hit('gamble');
        }
        else if (e.key === 'Tab' && app.local) {
            e.preventDefault();
            hit('swap');
        }
        else if (e.key === 'Escape') {
            if (app.placing || app.aim) {
                app.placing = app.aim = '';
                sfx('close');
            }
            else if (ui.modal)
                shutBox();
            else if (ui.tray)
                ui.tray = false;
            else if (app.sel)
                select(0);
            else if (drawer()) {
                ui.drawer = false;
                sfx('close');
            }
            else
                openBox('pause');
        }
        else if (e.metaKey || e.ctrlKey || e.altKey)
            return;
        else if (e.key.toLowerCase() === 'z' && !ui.modal)
            act('undo');
        else if (e.key.toLowerCase() === 'm')
            act('mute');
        else if ((e.key === 'Backspace' || e.key === 'Delete') && app.sel && !ui.modal)
            hit('sell');
        else if ((e.key === '1' || e.key === '2') && app.sel && !ui.modal)
            hit('evo:' + (+e.key - 1));
        else if (e.key.toLowerCase() === 'f' && !ui.modal && !e.metaKey && !e.ctrlKey) {
            if (profile.pinned)
                act('pin:0');
            else
                act('drawer');
        }
    });
}
let lastX = 0, lastY = 0;
function boot() {
    R = new Renderer($('gl'));
    listen();
    addEventListener('resize', layout);
    new ResizeObserver(layout).observe($('stage'));
    for (const d of TOWERS)
        pic('t:' + d.id + ':');
    for (const d of HEROES)
        pic('t:' + d.id + ':');
    for (const m of MAPS)
        pic('m:' + m.id);
    for (const k in ZOMBIES)
        pic('z:' + k);
    const q = new URLSearchParams(location.search), map = q.get('map');
    if (map) {
        app.local = q.get('players') === '2';
        startGame(map, app.local ? 2 : 1, { diff: q.get('diff') || 'medium', mode: q.get('mode') || 'standard', perks: [profile.perks, profile.perks] }, +(q.get('seed') || 7));
    }
    else
        go(q.get('scene') || 'title');
    window.game = { app, ui, fx, cam, act, issue, step, onEvent, feels, wheel, profile, World, get R() { return R; } };
    if (!q.get('manual'))
        requestAnimationFrame(frame);
}
boot();

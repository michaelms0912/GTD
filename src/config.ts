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

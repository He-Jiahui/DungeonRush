// Dawn across the pilgrim gorge. The sun, the baked terrain horizons and the reflection on the lake
// face the same way. Keep water, petals, actors and stone in one sky instead of the Ferry's night rig.
export function cragsDawn(base) {
  return {...base, sunDir:[.53274,.20791,-.82034],sunColor:[1,.84,.64],sunPower:3.3,
    ambient:[.205,.237,.29],hemiSky:[.63,.75,.92],hemiGround:[.34,.32,.28],hemiPower:.86,
    camFill:.34,camFillColor:[.76,.86,1],envIntensity:.78,
    zenith:[.08,.186,.36],horizon:[.46,.48,.49],horizonAway:[.265,.35,.48],glow:[1,.73,.46],
    cloudThin:[.53,.55,.58],cloudThick:[.21,.25,.32],ground:[.10,.13,.12],
    deck:[-.10,.23,.72,.10],ridge:[.095,.24,.055,.08],cloudSpeed:.38,
    fogSigma:.00175,fogHeight:15,fogAmb:[.25,.33,.42],fogSun:.65,fogGold:.043,
    rain:0,wet:.17,wind:.32,windDir:[.80,.60],lightning:false,shaft:12,flare:.06,
    shadowTint:[.87,.96,1.05],highTint:[1.04,1,.94],sat:1.01};
}

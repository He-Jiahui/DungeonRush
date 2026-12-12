// Cold sky reaches the crypt through missing voussoirs. Leave some reflected colour in
// the shade between the amber lanterns without lifting the darkest masonry joints.
export function reliquaryLight(base) {
  return {...base, sunDir:[-.34,.84,.42],sunColor:[.68,.80,1],sunPower:2.10,
    ambient:[.041,.052,.068],hemiSky:[.33,.43,.58],hemiGround:[.18,.145,.113],hemiPower:.60,
    envIntensity:.44,camFill:.32,camFillColor:[.63,.73,.83],
    zenith:[.027,.051,.099],horizon:[.115,.166,.216],horizonAway:[.066,.10,.15],glow:[.22,.29,.37],
    cloudThin:[.105,.14,.18],cloudThick:[.036,.054,.082],ground:[.025,.033,.034],
    fogSigma:.013,fogAmb:[.035,.064,.081],fogSun:.24,fireGlow:.32,fogGold:.025,
    dusk:[0,1,.13,0,0,0,0],petals:0,embers:0,rain:0,lightning:false,
    shadowTint:[.88,.98,1.07],highTint:[1.02,1,.98],sat:.98,flare:0};
}

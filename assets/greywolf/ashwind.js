// Late sun through a break in the storm, with blue sky light under the trees.
export function ashwindSky(base) {
  return { ...base,
    sunDir:[.60,.29,.75], sunColor:[1,.79,.52], sunPower:4.1,
    ambient:[.19,.23,.27], hemiSky:[.60,.73,.92], hemiGround:[.28,.245,.18], hemiPower:.82,
    camFill:.38, camFillColor:[.77,.84,1], envIntensity:.82,
    zenith:[.095,.23,.46], horizon:[.79,.55,.34], horizonAway:[.30,.40,.51], glow:[1,.68,.36],
    cloudThin:[.41,.44,.49], cloudThick:[.15,.185,.245], ground:[.09,.084,.063],
    deck:[-.055,.20,.91,.12], ridge:[.072,0,.029,.13],
    fogSigma:.0048, fogHeight:10, fogAmb:[.27,.32,.39], fogGold:.043, shaft:16,
    rain:0, wet:.16, wind:.46, windDir:[.86,.51], lightning:false,
    shadowTint:[.86,.96,1.07], highTint:[1.035,1,.95], sat:1.0,
  };
}

// Fixed player and camera positions for comparing terrain and cues across quality tiers.
function road(id, poses) {
  return poses.map(([name,x,z,yaw,pitch,distance])=>({name,run:new Function('h',`h.ensure(${JSON.stringify(id)}, Q); h.pose(${JSON.stringify({x,z,yaw,pitch,distance})});`)}));
}
export const SETS={steppe:road('dg.steppe',[
 ['wagon-ring',44,22,0,.16,7],['leaning-ring',110,74,1.4,.24,10],['dry-ford',168,85,1.6,.28,11],['overlook',98,115,3,.24,12],['unbroken-ring',45,146,0,.23,10],
]), town:road('dg.tallowgate', [['river-gate',100,16,0,.14,8],['chandlers',99,56,0,.21,9],['assay',155,81,0,.17,10],['unlit',79,109,0,.38,12],['parade',151,143,3.14,.27,12],['hoard',168,201,0,.27,10]]), crags:road('dg.crags',[['shrine',50,15,0,.12,9],['switchback',62,81,1.3,.24,10],['falls',131,98,0,.17,10],['bridge',184,125,0,.28,10],['weighing',56,132,0,.22,10],['gate',100,191,0,.15,9]])};

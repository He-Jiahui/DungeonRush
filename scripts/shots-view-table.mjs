// Fixed player and camera positions for comparing terrain and cues across quality tiers.
function road(id, poses) {
  return poses.map(([name,x,z,yaw,pitch,distance])=>({name,run:new Function('h',`h.ensure(${JSON.stringify(id)}, Q); h.pose(${JSON.stringify({x,z,yaw,pitch,distance})});`)}));
}
export const SETS={steppe:road('dg.steppe',[
 ['wagon-ring',44,22,0,.16,7],['leaning-ring',110,74,1.4,.24,10],['dry-ford',168,85,1.6,.28,11],['overlook',98,115,3,.24,12],['unbroken-ring',45,146,0,.23,10],
])};

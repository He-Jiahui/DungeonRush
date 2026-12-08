// Exterior lots shared by the LanternTown bake and Moonwake's conifer scatter.
// The Rampart west of the Bailey is playable; the eastern garden bays end at x=172.
export const baileyStreets = [
  { x: 181, z: 56 },
  { x: 202, z: 63 },
];
// [bake chunk, offset along street]; the cafe (3) spans 17.3 m including eaves.
export const baileyFronts = [[0, 0], [1, 12], [2, 24], [3, 41], [0, 57]] as const;
export const baileyHall = { x: 180, z: 131 };

/** Keep tree crowns out of the two streets and the square around the clock hall. */
export function inBaileyBuildingLot(x: number, z: number, margin: number): boolean {
  return baileyStreets.some((s) =>
    x >= s.x - 6 - margin && x <= s.x + 15 + margin &&
    z >= s.z - 5 - margin && z <= s.z + 62 + margin) ||
    (Math.abs(x - baileyHall.x) <= 23 + margin &&
      z >= baileyHall.z - 5 - margin && z <= baileyHall.z + 18 + margin);
}

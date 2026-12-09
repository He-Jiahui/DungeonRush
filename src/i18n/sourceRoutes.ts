type RouteNames = readonly [dungeon: string, entry: string, relic: string, exit: string];

/** Navigation landmarks use stable room IDs in both the blueprint and the content catalog. */
export const sourceRouteEnglish: Record<string, RouteNames> = {
  'gw.courtyard': ['Training Courtyard', 'Training Path', 'Target Yard', 'Sword Trial'],
  'gw.outpost': ['Wasteland Outpost', 'Marsh Trail', 'Keep Strongroom', 'South Gate Beacon'],
  'gw.sunken_bell_mine': ['Sunken Bell Mine', 'Bellmouth Shed', 'Blind Pump House', 'Twin-Furnace Flue'],
  'gw.goblin_caves': ['Goblin Caves · 2×2', 'Training Path', 'Cave Crypt · Relic Chest', 'Goblin Mine · Portal'],
  'gw.goblin_caves_3x3': ['Goblin Caves · 3×3', 'Training Path', 'Mole Tunnel · Relic Chest', 'Goblin Mine · Portal'],
  'gw.goblin_caves_4x4': ['Goblin Caves · 4×4', 'Training Path', 'Spider Cave · Relic Chest', 'Goblin Maze A · Portal'],
  'gw.goblin_caves_5x5': ['Goblin Caves · 5×5', 'Training Path', 'Cavern Lake A · Relic Chest', 'Cave Tunnel · Portal'],
  'gw.huangquan_ferry': ['Huangquan Ferry', 'Soul Guide Slope', 'Hall of Rebirth', 'Old Road Soul Circle'],
  'gw.yanluo_hall': ['Hall of Yanluo', 'Spirit Way', 'Judgment Bench', 'West Gate Soul Circle'],
  'scene.stonehenge-solstice': ['Stonehenge Solstice', 'Stone Avenue', 'Heel Stone', 'Stone Circle Altar'],
  'scene.lanterntown': ['LanternTown', 'South Gate Lantern Street', 'Fountain Square', 'Terrace Monument'],
  'scene.golden-line': ['The Golden Line', 'Wheatfield Crossing', 'Trackside Signal', 'Golden Line Terminus'],
  'scene.unsung-vale': ['Unsung Vale', 'Dawn Terrace', 'South Arcade', 'Valley Overlook'],
  'scene.night-watch': ['Moonlit Night Watch', 'Moonlit Camp', 'Leaf-Strewn Patrol Path', 'Moonshadow Watchpost'],
  'scene.rune-court': ['Runic Casting Court', 'Stone Court Entrance', 'Rune Targets', 'Seal Altar'],
  'scene.bending-yard': ['Elemental Bending Yard', 'Trial Starting Ground', 'Elemental Training Field', 'Final Bending Trial'],
  'scene.ritual-circle': ['Candlelit Ritual Circle', 'Candleway Entrance', 'Rune Circle', 'Ritual Gate'],
};

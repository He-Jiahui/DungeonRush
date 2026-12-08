import { gearDrawing, currencies } from './equipment';
import { ultimates } from './skill/ultimates';
import type { AbilityDef, Grade, GearSlot, HudRoleTag, Role, School } from '../../core/types';
import { skillArt } from './skill/recipes';
import { glyph, symbol, type Glyph, type Layer } from './atlas';
import type { Mark } from './verb/paths';
import { GRADE } from '../../data/gear/budget';
export { glyph, symbol };
const schoolFields: Record<School, [Mark, string]> = {
  physical: ['edge', '#594B41'],
  fire: ['ember', '#802E22'],
  frost: ['frost', '#305F7B'],
  storm: ['bolt', '#51437C'],
  shadow: ['veil', '#563558'],
  holy: ['sun', '#786127'],
  nature: ['bloom', '#30684D'],
  arcane: ['sigil', '#4D457F'],
};
const families: Record<string, [Mark, string]> = {
  tank: ['shield', '#84ABD5'],
  dps: ['edge', '#CD8BDC'],
  heal: ['lamp', '#EBD98F'],
  pal: ['maul', '#E0B464'],
  rog: ['knot', '#83B5AB'],
  mage: ['feather', '#B08BE0'],
  priest: ['bell', '#BEB2D2'],
  ash: ['ember', '#D78768'],
  snare: ['bow', '#A9BD79'],
  gale: ['post', '#7EBCCF'],
  mask: ['helm', '#9DB786'],
  hawk: ['wing', '#CBAD8E'],
};
export const roleMark: Record<Role, Mark> = { tank: 'shield', healer: 'mendRing', dps: 'edge' };
export const resourceMarks: Record<string, Mark> = {
  Grit: 'maul',
  Fervor: 'bell',
  Verve: 'edge',
  Tally: 'book',
  Ink: 'feather',
  Glow: 'lamp',
  Piety: 'sun',
  Kindling: 'ember',
  Tension: 'bow',
  Static: 'bolt',
  Rain: 'rain',
  Dolor: 'veil',
  Resin: 'tonic',
  Keen: 'wing',
};
export function skillGlyphDef(a: AbilityDef): Glyph {
  const [verb, subject, step] = skillArt[a.id] ?? ['dart'];
  const [crest, rim] = families[a.id.split('.')[0]] ?? ['star', '#D2B890'];
  const [fieldMark, field] = schoolFields[a.school ?? 'physical'];
  const ult = a.tags?.includes('ultimate') || a.id.endsWith('.ult');
  const layers: Layer[] = [
    { mark: fieldMark, color: '#252733', scale: 0.83, x: 3, y: 9 },
    { mark: crest, color: rim, scale: 0.29, x: 1, y: 2 },
    {
      mark: Object.hasOwn(ultimates, a.id) ? (a.id as keyof typeof ultimates) : verb,
      color: '#FFF2D3',
      scale: subject ? 0.76 : 0.83,
      x: subject ? 1 : 5,
      y: 6,
      angle: step === 1 ? -30 : step === 2 ? 35 : 0,
    },
  ];
  if (subject) layers.push({ mark: subject, color: rim, scale: 0.52, x: 28, y: 22 });
  const pips: Mark[] = [];
  if (a.hudTags?.includes('charge')) pips.push('thrust');
  if (a.channel) pips.push('beam');
  if (a.hudTags?.includes('empower')) pips.push('star');
  if (a.hudTags?.some((t) => t === 'aoe_damage' || t.startsWith('group_'))) pips.push('ring');
  if (a.effects.some((e) => e.type === 'zone')) pips.push('clock');
  return { field, rim, double: ult, layers, pips: pips.slice(0, 2) };
}
const duty: Record<HudRoleTag, Mark> = {
  damage_reduction: 'wall',
  group_damage_reduction: 'wall',
  mobility: 'leap',
  shield: 'shield',
  group_shield: 'shield',
  group_taunt: 'taunt',
  taunt: 'taunt',
  aoe_damage: 'thrust',
  single_damage: 'thrust',
  group_heal: 'mend',
  single_heal: 'mend',
  silence: 'cut',
  crowd_control: 'snare',
  summon: 'summon',
  revive: 'bloom',
  interrupt: 'crack',
  cleanse: 'cleanse',
  empower: 'star',
  charge: 'lunge',
  channel: 'beam',
};
export function dutyGlyph(tag: HudRoleTag, label: string) {
  const g = symbol(duty[tag]);
  if (tag.startsWith('group_') || tag === 'aoe_damage') {
    g.layers[0] = { ...g.layers[0], x: 8, y: 8, scale: 0.75 };
    for (const [x, y] of [
      [0, 0],
      [44, 0],
      [22, 44],
    ])
      g.layers.push({ mark: 'sun', color: '#89DCBD', scale: 0.3, x, y });
  }
  return glyph(g, label, 16);
}
const bases: Record<string, Mark> = {
  wardmaul: 'maul',
  oathbreaker: 'crack',
  gloamfangs: 'edge',
  thornpair: 'claw',
  lumenrod: 'beam',
  dawnstaff: 'post',
  bulwarkplate: 'shield',
  gloamleathers: 'veil',
  sunwovenrobe: 'sun',
  keen: 'mark',
  quickening: 'clock',
  warding: 'ward',
  resolve: 'anchor',
  duelist: 'thrust',
  chalice: 'tonic',
  wayfarer: 'star',
};
export function gearGlyph(
  slot: GearSlot,
  label: string,
  baseId?: string,
  grade?: Grade,
  role?: Role,
  stars = 0,
  setEmblem?: Mark,
) {
  const base = baseId?.split('.')[1],
    primary = slot === 'weapon' ? (bases[base ?? ''] ?? 'spear') : slot;
  const mark = bases[base ?? ''] ?? (role ? roleMark[role] : 'sigil');
  const color = grade ? GRADE[grade].hue : '#D9D6CC';
  const drawing = gearDrawing(slot, role, base);
  const layers: Layer[] = drawing ? [] : [{ mark: primary, color, scale: 0.91, x: 3, y: 3 }];
  if (baseId)
    layers.push({
      mark: setEmblem ?? (slot === 'weapon' && role ? roleMark[role] : mark),
      color: '#FFF2D3',
      scale: 0.37,
      x: 2,
      y: 36,
    });
  if (grade === 'green') layers.push({ mark: 'chain', color: '#4CC46B', x: 34, y: 0, scale: 0.45 });
  if (grade === 'gold') layers.push({ mark: 'crown', color: '#FFE9A8', x: 17, y: -2, scale: 0.42 });
  for (let i = 0; i < stars; i++)
    layers.push({ mark: 'star', color: '#FFF2D3', scale: 0.24, x: 3 + i * 15, y: 0 });
  return glyph({ layers, drawing, tint: color }, label, 32);
}

export function specGlyph(id: string, heavy: string, role: Role, label: string) {
  const [crest, color] = families[heavy.split('.')[0]] ?? ['sigil', '#DACCA9'];
  const verb = skillArt[heavy]?.[0] ?? 'star';
  return glyph(
    {
      rim: color,
      field: '#242733',
      layers: [
        { mark: crest, color, scale: 0.9, x: 2, y: 2 },
        { mark: verb, color: '#F5E7C4', scale: 0.62, x: 12, y: 10 },
        { mark: roleMark[role], color: '#98D6C6', scale: 0.32, x: 40, y: 39 },
      ],
    },
    label,
    32,
  );
}
const affixes:Record<string,Mark>={'affix.lastgasp':'burst','affix.groundswell':'wave','affix.kinship':'chain','affix.gnaw':'claw','affix.cornered':'snare','affix.aegis':'shield'};
export const affixGlyph=(id:string,name:string)=>glyph(symbol(affixes[id]??'sigil'),name,24);
export function currencyGlyph(key: 'shards' | 'xp' | 'talent' | 'seal' | 'bindthread' | 'emberglass', label: string) {
  if (key === 'shards' || key === 'bindthread' || key === 'emberglass')
    return glyph({ layers: [], drawing: currencies[key], tint: key === 'shards' ? '#86C9EF' : key === 'bindthread' ? '#B8D3AD' : '#EBA070' }, label, 16);
  return glyph(symbol(({ xp: 'leap', talent: 'star', seal: 'signet' } as const)[key]), label, 16);
}

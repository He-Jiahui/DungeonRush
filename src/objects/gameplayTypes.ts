import type {
  AbilityDef,
  StatusDef,
  ClassDef,
  EnemyDef,
  EffectDef,
  AffixDef,
  CustomEffectFn,
  BrainFactory,
} from '../core/types';
import type { BossScript } from '../bosses/brain';
import type { Keystone } from '../run/keystones';
import type { Blueprint } from '../run/blueprint';
import type { DungeonBeatScript } from '../run/beats/types';
import type { BattleAsset } from './battleAssets';
import type { FxObject, UnitObject } from './catalog';
import type { PatternDef } from '../mechanics/library';
import type { SetDef, SpecialDef } from '../data/gear/powers';
import type { ItemBase, PerkDef } from '../data/items';
import type { Preset } from '../audio/recipe';
import type { FixtureSite } from '../run/fixtureSites';
import type { SkillAxis } from '../timeline/axis';
/** Schema roots for both the native catalogue and the typed inspectors. */
export interface GameplayTypes {
  ability: AbilityDef;
  status: StatusDef;
  hero: ClassDef;
  enemy: EnemyDef;
  affix: AffixDef;
  handler: { implementation: CustomEffectFn; mode: 'native' | 'effects'; effects: EffectDef[] };
  brain: { implementation: BrainFactory };
  boss: BossScript;
  blueprint: Blueprint;
  route: DungeonBeatScript;
  keystone: Keystone;
  fixture: readonly FixtureSite[];
  pattern: PatternDef;
  gear: ItemBase;
  perk: PerkDef;
  set: SetDef;
  special: SpecialDef;
  audio: Preset;
  accent: FxObject;
  battle: BattleAsset;
  motion: { frames: number; duration: number; data: string };
  axis: SkillAxis;
  effect: EffectDef;
  unit: UnitObject;
}

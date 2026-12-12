import {authored} from '../objects/catalog';
import {activeProject} from '../objects/project';
import {axes, simulationKey, type SkillAxis} from '../timeline/axis';
import {montages} from '../montage/catalog';
import type { SkillMontage } from '../montage/model';
import {nativeExceptions} from '../mechanics/composition';
import { encounterTempo } from '../mechanics/encounterTempo';
import {density,asks} from '../mechanics/packs';
import { patterns, overlays, recipes, recipeWeights, slipTuning } from '../mechanics/library';
import { mechanicDecks } from '../mechanics/bindings';
import {homes} from '../data/gear/homes';
import {GRADE,SLOT_WEIGHT,LINE_WEIGHT} from '../data/gear/budget';
import {PRIMARY,SECONDARY,ADVANCED} from '../data/gear/attributes';
import {SETS,SPECIALS} from '../data/gear/powers';
import { installContent } from '../content';
import { allAbilities, allStatuses, allClasses, allEnemies, allAffixes } from '../core/registry';
import { hashString } from '../core/math';
import { TUNING } from '../core/tuning';
import { buildLayout } from '../run/layout';
import {scripts} from '../run/beats/scripts';
import { BLUEPRINTS } from '../run/dungeons';
import { ITEM_BASES, PERKS, RARITY, PER_ILVL, COMPANION_TALENT_ORDER } from '../data';
import { PARTY_SEATS } from '../core/types';
import { SEAT_DEFAULTS, FORMATION, AUTHORED_PARTY, MAX_PARTY } from '../core/party';
import { COMPANION_NAMES } from '../data';
import { deathLimitFor } from '../run/scaling';
import { en } from '../i18n/locales/en';
import { zhCN } from '../i18n/locales/zh-CN';
import { contentManifest } from '../i18n/content';
import sourceCollisionVersion from '../../assets/greywolf/collision-version.json';
installContent();
// Fifty-floor scaling and the base-level equipment wire format must agree across peers.
export const RULES_REVISION = 16;
// A local feedback mix cannot affect an effect payload, key, mute state or deadline.
function sharedAxis(axis: SkillAxis | SkillMontage) {
  if (axis.version === 2) return axis.notifies.some(n => n.payload?.some(p => p.feedback))
    ? { ...axis, notifies: axis.notifies.map(n => !n.payload ? n : { ...n,
        payload: n.payload.map(({ feedback, ...p }) => p) }) } : axis;
  return axis.events.some(k=>k.feedback) ? {...axis,events:axis.events.map(simulationKey)} : axis;
}
export const rulesFingerprint = (revision = RULES_REVISION) =>
  hashString(
    JSON.stringify([
      revision,sourceCollisionVersion,Array.from(montages.values(),sharedAxis),Array.from(axes.values(),sharedAxis),
      activeProject.notifyClasses,activeProject.battleAssets,
      Array.from(authored.values(),o=>o.kind==='skill'?{...o,axis:sharedAxis(o.axis)}:o),
      encounterTempo,
      PARTY_SEATS,
      SEAT_DEFAULTS,
      FORMATION,
      AUTHORED_PARTY,
      MAX_PARTY,
      COMPANION_NAMES,
      Array.from({ length: 20 }, (_, i) => [deathLimitFor(i + 1, 'solo'), deathLimitFor(i + 1, 'party')]),
      [...patterns.values()], overlays, recipes, recipeWeights, slipTuning, density, asks, nativeExceptions, mechanicDecks.map(s=>s.phases.map(p=>p.deck)),
      allAbilities(),
      allStatuses(),
      allClasses(),
      allEnemies(),
      allAffixes(),
      BLUEPRINTS,scripts,
      BLUEPRINTS.map((b) => buildLayout(b.info.id, 0)),
      ITEM_BASES,
      PERKS,
      RARITY,
      PER_ILVL, GRADE, SLOT_WEIGHT, LINE_WEIGHT, PRIMARY, SECONDARY, ADVANCED, homes, SETS, SPECIALS,
      COMPANION_TALENT_ORDER,
      TUNING.player,
      TUNING.run,
    ]),
  )
    .toString(16)
    .padStart(8, '0');
declare const DUNGEONRUSH_RULES_HASH: string | undefined;
declare const DUNGEONRUSH_CATALOG_HASH: string | undefined;
const hash = typeof DUNGEONRUSH_RULES_HASH === 'string' ? DUNGEONRUSH_RULES_HASH : rulesFingerprint();
// These two device preferences are never sent as network messages. Preserve the v12 catalog.
function sharedLabels(labels: object) {
  const shared: Record<string,unknown> = {...labels};
  delete shared['settings.controllerRumble'];
  delete shared['settings.controllerRumbleHint'];
  return shared;
}
export const catalogFingerprint = (english: object = en) =>
  hashString(JSON.stringify([sharedLabels(english), {...zhCN,ui:sharedLabels(zhCN.ui)}, contentManifest()]))
    .toString(16)
    .padStart(8, '0');
const catalogs = typeof DUNGEONRUSH_CATALOG_HASH === 'string' ? DUNGEONRUSH_CATALOG_HASH : catalogFingerprint();
export const catalogHash = () => catalogs;
export const contentHash = () => hash;

import {authored} from '../objects/catalog';
import {axes} from '../timeline/axis';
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
// Depth-three scaling, equipped seal resistance and richer loot share a host rules revision.
export const RULES_REVISION = 14;
export const rulesFingerprint = (revision = RULES_REVISION) =>
  hashString(
    JSON.stringify([
      revision,sourceCollisionVersion,[...axes.values()],[...authored.values()],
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
export const catalogFingerprint = (english: object = en) =>
  hashString(JSON.stringify([english, zhCN, contentManifest()]))
    .toString(16)
    .padStart(8, '0');
const catalogs = typeof DUNGEONRUSH_CATALOG_HASH === 'string' ? DUNGEONRUSH_CATALOG_HASH : catalogFingerprint();
export const catalogHash = () => catalogs;
export const contentHash = () => hash;

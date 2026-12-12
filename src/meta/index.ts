/**
 * Meta-progression entry point: profile persistence, levels, talents, gear and run rewards.
 * Headless-safe: storage falls back to memory under node; no DOM or three.js at module load.
 */
import type { IMeta } from '../core/types';
import { autoEquip } from './autoEquip';
import { equip, gearScore, salvage, salvageValue, unequip, upgradeCap, upgradeCost, upgradeItem } from './gear';
import { loadProfile, resetProfile, saveProfile, defaultSettings } from './profile';
import { allocate, buildMemberSpec, canAllocate, classFor, computeStats, refundTalents, talentPoints, xpToNext } from './progression';
import { applyRunResult } from './rewards';

export const meta: IMeta = {
  loadProfile,
  saveProfile,
  resetProfile,
  defaultSettings,
  getClass: classFor,
  xpToNext,
  talentPoints,
  canAllocate,
  allocate,
  refundTalents,
  equip,
  autoEquip,
  unequip,
  upgradeCost,
  upgradeCap,
  upgradeItem,
  salvageValue,
  salvage,
  gearScore,
  computeStats,
  buildMemberSpec,
  applyRunResult,
};

export { PROFILE_VERSION, PROFILE_KEY, BACKUP_KEY, UNREADABLE_KEY, newProfile, parseProfile } from './profile';
export { LEVEL_CAP, autoTalents, resolveAbility, kitAbilityIds } from './progression';
export { INVENTORY_CAP } from './gear';
export { setStore, createMemoryStore } from './storage';
export type { KeyValueStore } from './storage';

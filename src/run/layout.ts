import {sceneAsset} from '../objects/worldContent';
import {dungeonAsset} from './campaignLayout';
import { hashString, makeRng } from '../core/math';
import type { DungeonLayout } from '../core/types';
import { LayoutCanvas } from './canvas';
import { getBlueprint } from './dungeons';
import { clearAt, unreachableFloor } from './validate';

/** clearance radius checked around the spawn, room entries and portals (largest common body + margin) */
const POINT_CLEARANCE = 0.9;

/**
 * Rasterise a dungeon's hand-designed macro layout. The route is fixed per dungeon so par times hold; the seed only
 * varies prop scatter, cover variants and which side alcoves / wings exist. Throws if the result fails validation.
 */
export function buildLayout(dungeonId: string, seed: number): DungeonLayout {
  const authored=dungeonAsset(dungeonId);if(authored)return buildLayout(sceneAsset(authored.stages[0]).source,seed);
  const bp = getBlueprint(dungeonId);
  const rng = makeRng(hashString(dungeonId + '#layout#' + String(seed)));
  const canvas = new LayoutCanvas(bp.cols, bp.rows);
  for (const p of bp.packs) canvas.keepOutCircle(p.at, 3.5);
  canvas.keepOutCircle(bp.spawn, 3);
  bp.carve(canvas, rng);
  const layout = canvas.finish(bp.info.id, { ...bp.info.theme }, bp.spawn, bp.spawnYaw);
  if (bp.projectileWind) layout.projectileWind = bp.projectileWind;
  validate(layout, dungeonId);
  return layout;
}

function validate(layout: DungeonLayout, dungeonId: string): void {
  const bp = getBlueprint(dungeonId);
  const ids = layout.rooms.map((r) => r.id).join(',');
  if (ids !== bp.rooms.map((r) => r.id).join(',')) throw new Error(dungeonId + ': carved rooms ' + ids + ' do not match the blueprint');
  if (unreachableFloor(layout, layout.spawn) > 0) throw new Error(dungeonId + ': floor unreachable from spawn');
  const points = [layout.spawn, ...layout.rooms.flatMap((r) => [r.entry, r.center, ...r.portals])];
  for (const p of points) {
    if (!clearAt(layout, p, POINT_CLEARANCE, 'open')) throw new Error(dungeonId + ': no clearance at ' + p.x + ',' + p.z);
  }
}

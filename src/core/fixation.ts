import { vdist } from './math';
import type { ReplicatedEntity, Role, Vec2 } from './types';

export function fixationTarget<T extends Pick<ReplicatedEntity,'alive'|'id'|'role'|'pos'>>(
  party:readonly T[], origin:Vec2, excludeRole:Role,
):T|undefined {
  let nearest:T|undefined, distance=Infinity;
  for(const member of party){
    if(!member.alive || member.role===excludeRole)continue;
    const d=vdist(member.pos,origin);
    if(d<distance || (d===distance && nearest && member.id<nearest.id)){
      nearest=member;
      distance=d;
    }
  }
  return nearest;
}

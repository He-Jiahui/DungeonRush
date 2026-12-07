/** Serialize the complete resolved heritage kit, including all 20 legal companion talent points at cap. */
import { CLASS_KEYS } from '../src/core/types';
import { autoTalents, meta, newProfile } from '../src/meta';
import { registerClassContent } from '../src/data';
import { writeFileSync } from 'node:fs';
registerClassContent();
for (const cls of CLASS_KEYS) for (const level of [1,20]) {
  const profile = newProfile();
  profile.roles[cls].level = level;
  if (level === 20) profile.roles[cls].talents = autoTalents(cls, level);
  const member = meta.buildMemberSpec(profile, cls, {isPlayer:true});
  writeFileSync(`tests/fixtures/heritage/${cls}-${level}.json`, JSON.stringify(member, null, 2) + '\n');
}

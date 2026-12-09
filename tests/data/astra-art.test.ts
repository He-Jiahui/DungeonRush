import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import catalog from '../../assets/astra-runtime/catalog.json';
import provenance from '../../assets/astra-runtime/provenance.json';
import { astraUrl } from '../../src/art/astra';
import { installContent } from '../../src/content';
import { allClasses, getAbility, getEnemy } from '../../src/core/registry';
import { specsFor } from '../../src/core/specs';
import { BLUEPRINTS } from '../../src/run/dungeons';

type Source = { path: string; sha256: string; checkout_sha256?: string; replaces?: string; ability_id?: string; crop_regions_px?: Record<string,{ name:string }> };
const source: Source[] = JSON.parse(readFileSync('assets/generated/astra/MANIFEST.json','utf8'));
const byPath = new Map(source.map(e=>[e.path,e]));
const fileFor = (key: string) => provenance.files[key as keyof typeof provenance.files];
const sum = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
installContent();

test('every web edition resolves below the Pages mount and matches a current, reproducible source', () => {
  const superseded = new Set(source.map(e=>e.replaces).filter(Boolean));
  assert.deepEqual(Object.values(catalog).sort(), readdirSync('public/astra').sort());
  const checked = new Set<string>();
  for (const [key,file] of Object.entries(catalog)) {
    const record = fileFor(key), entry = byPath.get(record.path);
    assert.ok(entry && !superseded.has(entry.path),key);
    assert.equal(record.sourceSha256,entry.sha256,key);
    if (!checked.has(entry.path)) { assert.equal(sum(readFileSync(entry.path)),entry.checkout_sha256 ?? entry.sha256); checked.add(entry.path); }
    const data = readFileSync('public/astra/'+file);
    assert.equal(record.sha256,sum(data)); assert.ok(file.endsWith(record.sha256.slice(0,12)+'.webp'));
    assert.equal(data.toString('ascii',8,12),'WEBP');
    assert.equal(new URL(astraUrl(key)!, 'https://example.test/DungeonRush/').pathname,'/DungeonRush/astra/'+file);
  }
  assert.equal(astraUrl('foe.mob.tide.husk'),undefined);
});

test('all installed classes, named spec halves, ultimate abilities and dungeon identities have the right art', () => {
  for (const cls of allClasses()) {
    assert.ok(astraUrl('crest.'+cls.key));
    for (const spec of specsFor(cls)) {
      const sheet = byPath.get(fileFor(`hero.${cls.key}.${spec.index}`).path)!;
      const face = fileFor(`face.${cls.key}.${spec.index}`);
      assert.equal(face.path,sheet.path); assert.deepEqual([face.width,face.height],[112,112]);
      if (spec.index) assert.equal(sheet.crop_regions_px?.[spec.index===1?'left':'right'].name,spec.name);
      else assert.ok(sheet.path.endsWith('/'+cls.id.slice('class.'.length)+'.png'));
      const ult = getAbility(spec.kit.ult);
      assert.equal(byPath.get(fileFor('signature.'+ult.id).path)?.ability_id,ult.id);
    }
  }
  for (const bp of BLUEPRINTS) { assert.ok(astraUrl('route.'+bp.info.id)); assert.ok(astraUrl('loading.'+bp.info.id)); }
  for (const key of Object.keys(catalog).filter(k=>k.startsWith('foe.'))) assert.equal(getEnemy(key.slice(4)).id,key.slice(4));
});

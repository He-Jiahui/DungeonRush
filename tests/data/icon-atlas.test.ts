import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {createHash} from 'node:crypto';
import test from 'node:test';
import { installContent } from '../../src/content';
import { allAbilities, allAffixes, allStatuses, getAbility, registerStatuses } from '../../src/core/registry';
import { CLASS_DEFS, ITEM_BASES, PLAYER_ABILITIES } from '../../src/data';
import { skillLayers } from '../../src/ui/glyphs/composition';
import { statusArtId } from '../../src/ui/iconArt';
import manifest from '../../assets/icons/manifest.json';

const icons: Record<string, {atlas: string; x: number; y: number; w: number; h: number}> = manifest.icons;
const atlases: Record<string, {w: number; h: number}> = manifest.atlases;
const provenance = JSON.parse(readFileSync(new URL('../../assets/icons/PROVENANCE.json', import.meta.url), 'utf8'));

test('every base atlas ships as a WebP under 256 KB', () => {
  for (const atlas of Object.keys(atlases)) {
    const bytes = readFileSync(new URL(`../../assets/icons/${atlas}.webp`, import.meta.url));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', atlas);
    assert.ok(bytes.length < 256_000, `${atlas}: ${bytes.length} bytes`);
  }
});

test('the optional UI editions reproduce the original skill and status WebPs',()=>{
  for(const [name,count,sha] of [
    ['skills',3,'51faa6d1dd97104ed03e87eb2a4ef3b6cc2cdf0eda99a37a1247de296760e7ff'],
    ['status',2,'82ee8f50d5ded0f2468880ed32461b4a8ed0abcba8009a89c06f1c4e557e9eb7'],
  ] as const) {
    const hash=createHash('sha256');
    for(let i=0;i<count;i++){
      const part=readFileSync(new URL(`../../public/hd/ui-${name}/part-${String(i).padStart(2,'0')}.bin`,import.meta.url));
      assert.ok(part.length>0 && part.length<=240000);
      hash.update(part);
    }
    assert.equal(hash.digest('hex'),sha);
  }
});

test('every playable kit, item base, status and boss cast has sourced artwork', () => {
  installContent();
  const ids = [
    ...PLAYER_ABILITIES.map(a => 'skill.' + a.id), ...ITEM_BASES.map(i => 'gear.' + i.id),
    ...allStatuses().map(s => statusArtId(s.id)), ...allAffixes().map(a => a.id),
    ...allAbilities().filter(a => a.id.startsWith('boss.')).map(a => 'skill.' + a.id),
    ...CLASS_DEFS.flatMap(c => ['class.crest.' + c.key, 'role.' + c.role, 'res.' + c.key,
      ...c.talents.map(t => 'talent.' + t.id), ...(c.specs ?? []).flatMap(s => [
        'spec.' + s.id, ...(s.gauge ? ['gauge.' + s.id] : []),
        ...(s.resourceName && s.resourceName !== c.resourceName ? ['res.' + s.id] : []),
      ]),
    ]),
  ];
  for (const id of ids) assert.ok(icons[id], `Missing artwork: ${id}`);
  assert.deepEqual(Object.keys(icons).sort(), Object.keys(provenance.icons).sort());
  const seen = new Map<string, string>();
  for (const [id, rect] of Object.entries(icons)) {
    const size = atlases[rect.atlas];
    assert.ok(size && rect.w > 0 && rect.h > 0 && rect.x >= 0 && rect.y >= 0 &&
      rect.x + rect.w <= size.w && rect.y + rect.h <= size.h, `Invalid rect: ${id}`);
    const key = `${rect.atlas}:${rect.x}:${rect.y}`;
    assert.ok(!seen.has(key), `${id} shares artwork with ${seen.get(key)}`);
    seen.set(key, id);
    const record = provenance.icons[id];
    assert.ok(record.source && record.sourcePath && record.license && record.groundingQuote, id);
    if (record.source === 'astra-imagegen') assert.ok(provenance.sheets[record.promptRef].prompt.includes(record.cellPrompt), id);
  }
});


test('skill composition retains the source class, distinct actions and resolved timing', () => {
  installContent();
  for (const cls of CLASS_DEFS) {
    for (const spec of cls.specs ?? []) {
      const rects = new Set<string>();
      for (const id of new Set([...spec.pool, ...Object.values(spec.kit)])) {
        const layers = skillLayers(getAbility(id));
        assert.ok(layers, id);
        assert.equal(layers.owner.key, cls.key, id);
        assert.equal(layers.ultimate, id === spec.kit.ult, id);
        assert.ok(layers.mods.length <= 2, id);
        const rect = JSON.stringify(icons[layers.subject]);
        assert.ok(rect && !rects.has(rect), id);
        rects.add(rect);
      }
    }
  }
  assert.deepEqual(skillLayers(getAbility('mage.eq.sear'))?.mods, ['overtime']);
  assert.deepEqual(skillLayers(getAbility('mage.ult'))?.mods, ['channel', 'area']);
  const fold = getAbility('mage.fold');
  // A self-only talent shield uses a tiny circle but cannot affect an area.
  assert.deepEqual(skillLayers({ ...fold, effects: [...fold.effects, {
    type: 'shield', affects: 'self', shape: { kind: 'circle', radius: 0.5 }, amount: { power: 0.6 }, duration: 3,
  }] })?.mods, []);
});

test('modifier pips follow delivered pulses, delayed status payloads and real bites', () => {
  installContent();
  for (const [id, expected] of Object.entries({
    'heal.dm.thread': ['overtime'], 'mage.eq.fuse': ['area', 'overtime'], 'ash.fl.warden': [],
    'ash.fl.hound': ['area', 'overtime'], 'ash.fl.sic': ['area', 'overtime'], 'ash.fl.feed': ['area', 'overtime'],
    'heal.dm.lamp': ['overtime'],
  })) assert.deepEqual(skillLayers(getAbility(id))?.mods, expected, id);
});

test('a cyclic status payload terminates and still reaches an adjacent damage-over-time effect', () => {
  installContent();
  const base = { kind: 'debuff', duration: 4, description: 'Pip traversal fixture.' } as const;
  registerStatuses([
    { ...base, id: 'test.pip.a', name: 'A', onExpire: [{ type: 'status', status: 'test.pip.b' }] },
    { ...base, id: 'test.pip.b', name: 'B', onApply: [
      { type: 'status', status: 'test.pip.a' }, { type: 'status', status: 'st.ignited' },
    ] },
  ]);
  const def = { ...getAbility('mage.fold'), effects: [{ type: 'status', status: 'test.pip.a' } as const] };
  assert.deepEqual(skillLayers(def)?.mods, ['overtime']);
});

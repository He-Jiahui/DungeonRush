import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { installContent } from '../../src/content';
import { allAbilities, allAffixes, allStatuses } from '../../src/core/registry';
import { CLASS_DEFS, ITEM_BASES, PLAYER_ABILITIES } from '../../src/data';
import manifest from '../../assets/icons/manifest.json';

const icons: Record<string, {atlas: string; x: number; y: number; w: number; h: number}> = manifest.icons;
const atlases: Record<string, {w: number; h: number}> = manifest.atlases;
const provenance = JSON.parse(readFileSync(new URL('../../assets/icons/PROVENANCE.json', import.meta.url), 'utf8'));

test('every playable kit, item base, status and boss cast has sourced artwork', () => {
  installContent();
  const ids = [
    ...PLAYER_ABILITIES.map(a => 'skill.' + a.id), ...ITEM_BASES.map(i => 'gear.' + i.id),
    ...allStatuses().map(s => 'status.' + s.id), ...allAffixes().map(a => a.id),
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

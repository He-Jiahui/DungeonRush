import test from 'node:test';
import assert from 'node:assert/strict';
import {saveAsset} from '../../src/editor/saveAsset';
import {matches,nodes} from '../../src/montage/schema';
import ids from '../../src/editor/fieldIds.json';
import type {ProjectConfig} from '../../src/objects/project';
import {battleCatalog} from '../../src/objects/battleAssets';
import {initialValue} from '../../src/editor/fieldTable';
import axes from '../../src/data/skill-axes';

test('single-document saves overlay just the chosen record, even with unsaved sibling edits',()=>{
  const clean:ProjectConfig={version:1,axes:structuredClone(axes.slice(0,2)),objects:[]};
  const draft=structuredClone(clean);
  draft.axes[0].windup=3;
  draft.axes[1].windup=5;
  draft.battleAssets={items:[...battleCatalog().values()].slice(0,2),removed:[]};
  const first=saveAsset(clean,draft,{kind:'skill',id:draft.axes[0].id});
  assert.deepEqual(first,{...clean,axes:[draft.axes[0],clean.axes[1]]});
  const item=draft.battleAssets.items[1];
  assert.deepEqual(saveAsset(first,draft,{kind:'battle',id:item.id}),{...first,battleAssets:{items:[item],removed:[]}});
  assert.notEqual(clean.axes[0].windup,3);
  assert.equal(draft.axes[1].windup,5);
});

test('field roots cover every effect variant and the battle library',()=>{
  const effect=nodes[ids.effect];assert.ok(typeof effect!=='string'&&effect.union);
  for(const i of effect.union)assert.ok(matches(i,initialValue(i)),`variant ${i}`);
  for(const row of battleCatalog().values())assert.ok(matches(ids.effect,row.effect),row.id);
});

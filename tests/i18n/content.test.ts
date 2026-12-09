import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { allAbilities, allStatuses, allEnemies, allAffixes, allClasses } from '../../src/core/registry';
import { setLocale, setStrict, missing } from '../../src/i18n';
import { contentManifest } from '../../src/i18n/content';
import { renderRef, tc } from '../../src/i18n/messages';
import { itemName, perkName } from '../../src/ui/content';
import { PERKS, ITEM_BASES, makeItem } from '../../src/data/items';
import { auditCatalog } from '../../src/i18n/audit';
import { en } from '../../src/i18n/locales/en';
import { BLUEPRINTS } from '../../src/run/dungeons';
import { LOCALES, catalogs } from '../../src/i18n';
import { pending } from '../../src/i18n/pending';
installContent();
beforeEach(() => setLocale('en'));
test('registry descriptors resolve before the first manifest walk',()=>{
  assert.equal(renderRef({content:'ability',id:'tank.bash1'}),'Mace Swing');
  setStrict(true);try {assert.throws(()=>tc('ability','absent','name','Readable fallback'));} finally {setStrict(false);}
  assert.equal(tc('ability','absent','name','Readable fallback'),'Readable fallback');
});
test('all registered content and script fields resolve in English and pseudo without gaps', () => {
  const entries=contentManifest(), map=new Map(entries.map(e=>[e.key,e.english]));
  assert.equal(map.size,entries.length);
  for(const [kind,defs] of Object.entries({ability:allAbilities(),status:allStatuses(),enemy:allEnemies(),affix:allAffixes(),class:allClasses(),talent:allClasses().flatMap(c=>c.talents),itemBase:ITEM_BASES,perk:PERKS})) {
    for(const d of defs){assert.equal(map.get(`${kind}:${d.id}.name`),d.name); if ('description' in d && d.description) assert.equal(map.get(`${kind}:${d.id}.description`),d.description);}
  }
  for (const d of BLUEPRINTS) for (const r of d.rooms) {
    assert.equal(map.get(`room:${d.info.id}/${r.id}.name`), r.name);
    if (r.zone) assert.equal(map.get(`room:${d.info.id}/${r.id}.zone`), r.zone);
  }
  for(const e of entries){assert.ok(e.english.trim());const text=renderRef(e,'en-XA');assert.match(text,/^⟦.*⟧$/su);assert.deepEqual(text.match(/\d+/g),e.english.match(/\d+/g));}
  for(const l of LOCALES) assert.deepEqual(auditCatalog(l.status, l.id==='en'?{ui:en,content:Object.fromEntries(map)}:catalogs[l.id]!,pending[l.id]??{},entries),[]);
});
test('catalog audit rejects untracked gaps, stale pending, orphans, malformed placeholders and numeric drift',()=>{
  const catalog={ui:{...en,'fmt.unit.seconds':'{wrong} 43'},content:{'perk:x.name':'Now 8','perk:gone.name':'Gone'}};
  const errors=auditCatalog('complete',catalog,{'perk:x.name':'old'},[{key:'perk:x.name',english:'Was 7'},{key:'perk:y.name',english:'Missing'}]);
  const misplaced = {...en} as Partial<Record<keyof typeof en,string | {other:string}>>; delete misplaced['input.mouse'];
  const swapped=auditCatalog('complete',{ui:misplaced,content:{'input.mouse':'Mouse'}},{},[]);
  assert.ok(swapped.includes('orphan content input.mouse') && swapped.includes('missing input.mouse'));
  for(const kind of ['missing','orphan','stale','placeholder','numeric','complete']) assert.ok(errors.some(e=>e.includes(kind)), kind);
});
test('presentation uses stable item and perk ids; unknown content respects strict mode',()=>{
  const base=ITEM_BASES[0],perk=PERKS[0],it=makeItem('proof',base,'epic',10,[],perk);it.name='Stale';it.perk!.name='Stale';
  assert.equal(itemName(it),'Etched '+base.name); assert.equal(perkName(it.perk!),perk.name);
  setLocale('en-XA'); assert.match(itemName(it),/^⟦/); assert.match(perkName(it.perk!),/^⟦/);setLocale('en');
  const ref={content:'itemBase' as const,id:'x.unknown-item'};setStrict(true);assert.throws(()=>renderRef(ref));setStrict(false);
  assert.equal(renderRef(ref),'Unknown Item');assert.ok(missing.has('itemBase:x.unknown-item.name'));
});

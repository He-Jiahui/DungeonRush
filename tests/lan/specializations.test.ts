import {test} from 'node:test';
import assert from 'node:assert/strict';
import {installContent} from '../../src/content';
import {specOf} from '../../src/core/specs';
import {newProfile} from '../../src/meta';
import {summaryFromProfile} from '../../src/meta/summary';
import {readMessage} from '../../src/net/validate';
import {PROTOCOL} from '../../src/net/protocol';
installContent();
test('protocol eight admits a cross-role spec with four legal skills and rejects swapped roles and duplicate skills',()=>{
 const profile=newProfile();profile.roles.paladin.spec=2;
 const spec=specOf({classKey:'paladin',spec:2});
 const message={type:'sit',bag:[],seat:'healer',classKey:'paladin',spec:2,loadout:spec.defaultLoadout,summary:summaryFromProfile(profile,'paladin')};
 assert.equal(PROTOCOL,8);assert.ok(readMessage(message));assert.equal(readMessage({...message,seat:'tank'}),null);assert.equal(readMessage({...message,loadout:Array(4).fill(spec.pool[0])}),null);
});

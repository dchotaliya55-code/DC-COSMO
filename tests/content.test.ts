import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mergeContent,isOwnerIdentity} from '../app/content-merge.ts';
const base:any=[{id:'a',kind:'products',title:'Original',description:'',published:true,order:1}];
test('saved edits replace defaults across fresh page loads',()=>{const row={id:'a',data:JSON.stringify({...base[0],title:'Updated'})};assert.equal(mergeContent(base,[row])[0].title,'Updated');assert.equal(mergeContent(base,[row])[0].title,'Updated')});
test('drafts stay private, while owners can reopen them',()=>{const row={id:'a',data:JSON.stringify({...base[0],published:false})};assert.equal(mergeContent(base,[row]).length,0);assert.equal(mergeContent(base,[row],true).length,1)});
test('published new content is visible without rebuilding',()=>{const row={id:'new',data:JSON.stringify({...base[0],id:'new',title:'New product',order:2})};assert.equal(mergeContent(base,[row]).length,2)});
test('deleted seeded products never reappear from defaults',()=>{assert.equal(mergeContent(base,[{id:'a',data:'{"deleted":true}'}]).length,0)});
test('owner checks reject anonymous and other identities, and fail closed without configuration',()=>{assert.equal(isOwnerIdentity(null,'owner@example.test'),false);assert.equal(isOwnerIdentity('other@example.test','owner@example.test'),false);assert.equal(isOwnerIdentity('owner@example.test',undefined),false);assert.equal(isOwnerIdentity('OWNER@example.test','owner@example.test'),true)});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleHtml,cleanArticle} from '../app/article-content.ts';
import {entrySchema} from '../app/admin-schema.ts';
import {seed} from '../app/content.ts';
import {mergeContent} from '../app/content-merge.ts';
test('legacy Markdown renders headings, emphasis, lists and safe links without duplicate title',()=>{const html=articleHtml({title:'My article',body:'# My article\n\n### Useful section\n\n**Strong**, *italic* and [link](https://example.com).\n\n- First\n- Second'});assert.ok(!html.includes('###'));assert.ok(!html.includes('My article'));for(const tag of ['h3','strong','em','a','ul','li'])assert.ok(html.includes('<'+tag));});
test('unsafe markup and links are removed while rich text and underline survive',()=>{const html=cleanArticle('<script>alert(1)</script><p onclick="bad()"><u>Safe</u> <a href="javascript:alert(1)">bad</a><img src="x" onerror="bad()"></p>');assert.ok(!/script|onclick|onerror|<img/.test(html));assert.match(html,/<u>Safe<\/u>/)});
test('saving rich text and image preferences preserves the legacy article and other records',()=>{const original=seed.find(x=>x.kind==='journal')!;const edit=entrySchema.parse({...original,richBody:'<h2>Heading</h2><p><strong>Bold</strong> <em>italic</em> <u>underline</u></p><ol><li>One</li></ol>',coverFit:'contain',coverPosition:'top'});assert.equal(edit.body,original.body);const merged=mergeContent(seed,[{id:edit.id,data:JSON.stringify(edit)}]);assert.match(articleHtml(merged.find(x=>x.id===edit.id)!),/<ol>/);assert.deepEqual(mergeContent(seed,[],true).find(x=>x.id==='dew'),seed.find(x=>x.id==='dew'));assert.equal(merged.some(x=>x.id==='dew'),false)});

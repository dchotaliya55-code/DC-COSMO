import {marked} from 'marked';
import sanitizeHtml from './vendor/sanitize.js';
export function cleanArticle(html:string){return sanitizeHtml(html,{allowedTags:['p','h2','h3','strong','b','em','i','u','a','ul','ol','li','blockquote','br','hr'],allowedAttributes:{a:['href','title']},allowedSchemes:['https','http','mailto'],allowProtocolRelative:false,transformTags:{h1:'h2',a:(_,attrs)=>({tagName:'a',attribs:{...attrs,rel:'noopener noreferrer'}})}})}
export function articleHtml(entry:{body?:string;richBody?:string;title?:string}){
 const html=entry.richBody!==undefined?entry.richBody:marked.parse((entry.body||'').replace(/\\n/g,'\n'),{async:false});
 const safe=cleanArticle(html);
 return entry.title?safe.replace(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/gi,(all,level,text)=>sanitizeHtml(text,{allowedTags:[],allowedAttributes:{}}).trim().toLowerCase()===entry.title!.trim().toLowerCase()?'':all):safe;
}

import {cleanPublicEntry} from './public-presentation.ts';
import type {Entry} from './content';
export function mergeContent(defaults:Entry[],rows:{id:string;data:string}[],admin=false):Entry[]{const map=new Map(defaults.map(x=>[x.id,x]));for(const row of rows){const v=JSON.parse(row.data);if(v.deleted)map.delete(row.id);else map.set(row.id,v);}return [...map.values()].filter(x=>admin||(x.published&&!isLegacySample(x))).sort((a,b)=>(a.order||0)-(b.order||0)).map(x=>admin?x:publicEntry(x));}
export function isOwnerIdentity(email:string|undefined|null,configured:string|undefined){return !!(email&&configured&&email.toLowerCase()===configured.toLowerCase());}

export function publicEntry(entry:Entry):Entry{const {privateNotes,...rest}=entry;return cleanPublicEntry({...rest,...(rest.variants?{variants:rest.variants.map(({catalogueMrp,price,priceConfirmed,...v})=>({...v,...(priceConfirmed&&price!==undefined?{price,priceConfirmed}:{} )}))}:{})});}

/** Suppress explicitly fictional sample records, never clinical cautions or owner data. */
export function isLegacySample(x:Entry){if(x.catalogueSource)return false;const sampleIds=['dew','veil','root','lumen','basin','workshop','seminar'];return sampleIds.includes(x.id)&&/concept|fictional|sample formulation/i.test([x.description,x.body,x.location].join(' ')) || x.id==='announcement'&&x.description.includes('November ritual workshop');}

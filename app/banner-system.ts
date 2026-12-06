import type {Entry} from './content';
export const bannerConfig:Entry={id:'homepage-banner-config',kind:'banner-config',title:'Homepage banner settings',description:'',published:true,bannerAccent:'#be1e35'};
export function prepareBanner(e:Entry):Entry{
 if(e.kind!=='settings')return e;
 return {...e,bannerLayout:e.bannerLayout==='image'?'image':'overlay',bannerLegacyProduct:e.bannerLegacyProduct??e.bannerLayout==='split',published:e.published&&e.enabled!==false};
}
export function orderedBanners(items:Entry[]){return items.filter(e=>e.kind==='settings'&&e.published).sort((a,b)=>(a.order??0)-(b.order??0));}
export function bannerMatches(e:Entry,query:string){return [e.subtitle,e.title,e.description,e.ctaText].join(' ').toLowerCase().includes(query.trim().toLowerCase());}
export function themeFromPixels(data:ArrayLike<number>){let luminance=0,n=0;for(let i=0;i<data.length;i+=4){if(data[i+3]<128)continue;const c=[data[i],data[i+1],data[i+2]].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});luminance+=.2126*c[0]+.7152*c[1]+.0722*c[2];n++}return n&&luminance/n<.3?'dark':'light';}

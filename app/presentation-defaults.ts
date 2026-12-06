/** Editable presentation records; merged server-side with durable Studio overrides. */
import type {Entry} from './content';
import {productCategories,treatmentCategories,professionalCategories} from './catalog.ts';
const media=(name:string)=>'/api/media/catalogue-2026-'+name+'.webp';
const categoryImages:Record<string,string>={
 'daily-care':media('p19-i08'),serums:media('p16-i02'),'sun-protection':media('p19-i20'),cleansers:media('p19-i13'),moisturisers:media('p19-i15'),'body-care':'/images/category-body.svg','hair-care':media('p20-i11'),'gift-sets':'/images/category-gifts.svg',skin:'/images/hero.jpg',hair:'/images/ritual.jpg',body:'/images/category-body.svg',equipment:media('p02-i03'),supplies:media('p18-i02'),'beauty-facial':media('p04-i03'),'hydra-facial':media('p06-i01'),'diagnostic-devices':media('p07-i07'),microneedling:media('p09-i11'),'laser-equipment':media('p11-i04'),'slimming-body':media('p13-i12'),'clinic-furniture':media('p15-i04'),'professional-serums':media('p07-i10'),'pmu-equipment':media('p21-i01'),'professional-supplies':media('p08-i12'),'chemical-peels':media('p18-i02'),'pmu-supplies':media('p22-i01'),'pmu-pigments':media('p23-i03'),seminar:'/images/category-learning.svg',event:'/images/category-learning.svg',workshop:'/images/category-learning.svg'};
const introCopy=[
 ['products','The care collection','Your everyday care, beautifully considered.','Explore skincare and personal care from DC COSMO CLINIC. Find the right place to begin.'],
 ['treatments','Treatments & care','Find care that starts with you.','Explore skin, hair and body care, then speak with the clinic about your next step.'],
 ['equipment','For professionals','Equipment for your next chapter.','Explore professional machines, treatment supplies and essentials for your clinic.'],
 ['events','Learn & connect','Fresh ideas. Shared experiences.','Explore learning experiences and connect with DC COSMO CLINIC.'],
 ['journal','The care journal','Clear information. Everyday inspiration.','Ideas, information and thoughtful reading for your care routine.']
];
export const presentationDefaults:Entry[]=[
 {id:'global-branding',kind:'branding',title:'Global branding',description:'Shared DC COSMO CLINIC identity',published:true,logoPrimary:'/brand/dc-cosmo-full.png',logoIcon:'/brand/dc-cosmo-icon.png'},
 ...introCopy.map(([pageKey,subtitle,title,description])=>({id:'intro-'+pageKey,kind:'page-intro',pageKey,title,subtitle,description,published:true,image:'/images/intro-'+(pageKey==='equipment'?'professional':pageKey==='treatments'?'care':'collection')+'.svg',mobileImage:'/images/intro-'+(pageKey==='equipment'?'professional':pageKey==='treatments'?'care':'collection')+'-mobile.svg',focalX:50,focalY:50,mobileFocalX:50,mobileFocalY:50} as Entry)),
 ...([['products',productCategories],['treatments',treatmentCategories],['equipment',[{id:'equipment',label:'Equipment'},{id:'supplies',label:'Supplies'},...professionalCategories]],['events',[{id:'seminar',label:'Seminars'},{id:'event',label:'Events'},{id:'workshop',label:'Workshops'}]]] as const).flatMap(([group,categories])=>categories.map((c,i)=>({id:'category-'+group+'-'+c.id,kind:'category',title:c.label,description:'',categoryGroup:group,categoryKey:c.id,image:categoryImages[c.id],focalX:50,focalY:50,coverFit:group==='treatments'?'cover':'contain',order:i,published:true} as Entry))),
 {id:'announcement-welcome',kind:'announcement',title:'Welcome to DC COSMO CLINIC',description:'Skin & hair care, products and professional equipment.',published:true,enabled:true,order:10,link:'/contact',backgroundColor:'#155b46',textColor:'#ffffff'},
 {id:'announcement-institute',kind:'announcement',title:'DC COSMO CLINIC & INSTITUTE',description:'Explore cosmetology, trichology and laser science.',published:true,enabled:true,order:20,link:'/institute',backgroundColor:'#f7e9eb',textColor:'#64212b'}
];
const campaignImages=[media('p16-i02'),media('p02-i03'),media('p19-i08')];
const campaignMobile=[media('p16-i03'),media('p06-i01'),media('p20-i09')];
export function upgradeBanner(entry:Entry,index:number):Entry{
 if(entry.kind!=='settings'||entry.bannerVersion===2)return entry;
 const stableSlot:Record<string,number>={'cff2b5ff-5dc7-4b4f-8000-a98f1fb006b2':0,banner:1,'7f8a29d3-3c71-4b40-b9b3-4cdc9ef9b963':2};const slot=stableSlot[entry.id]??index;
 const preset=[{title:'A little care. A fresh beginning.',subtitle:'DC COSMO CLINIC',description:'Discover everyday skincare and personal care, thoughtfully brought together.',link:'/products',ctaText:'Discover products',bannerTheme:'rose'}, {title:'Built around your professional world.',subtitle:'FOR PROFESSIONALS',description:'Explore equipment and treatment supplies for the space you are creating.',link:'/equipment',ctaText:'Explore the range',bannerTheme:'mint'}, {title:'Make room for your everyday ritual.',subtitle:'DAILY CARE',description:'Explore our collection and find a starting point for your routine.',link:'/products?category=daily-care',ctaText:'Explore Daily Care',bannerTheme:'sage'}][slot%3];
 return {...entry,...preset,image:campaignImages[slot%3],mobileImage:campaignMobile[slot%3],bannerLayout:'split',bannerFit:'contain',bannerMobileFit:'contain',bannerVersion:2,bannerTextAlign:'left',bannerTextSide:'left',privateNotes:[entry.privateNotes,'Previous banner: '+JSON.stringify({title:entry.title,subtitle:entry.subtitle,image:entry.image,mobileImage:entry.mobileImage,link:entry.link})].filter(Boolean).join('\n')} as Entry;
}

/** One-time presentation correction for the owner's prepared laser artwork.
 * Kept as record metadata so Studio can subsequently choose any mode. Images,
 * copy, destination and publication settings always come from the saved record.
 */
export function correctPreparedBanner(entry:Entry):Entry{
 if(entry.id!=='51e42b88-6713-4cfc-bfac-60ec0fc6d6a2'||entry.bannerPresentationVersion===3)return entry;
 return {...entry,bannerLayout:'overlay',bannerFit:'contain',bannerMobileFit:'contain',bannerPresentationVersion:3};
}

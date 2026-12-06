'use client';
import './banner-system.css';
import {useRef,useEffect,useState,useCallback} from 'react';
import type {CSSProperties} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import type {Entry} from './content';
import {useCarousel} from './use-carousel';
import {safeDestination} from './catalog';
import {prepareBanner,orderedBanners,themeFromPixels} from './banner-system';
export function BannerSlide({entry,active=true,first=false,index=0,total=1,accent='#be1e35'}:{entry:Entry;active?:boolean;first?:boolean;index?:number;total?:number;accent?:string}){
 const s=prepareBanner(entry),imageOnly=s.bannerLayout==='image',root=useRef<HTMLDivElement>(null),image=useRef<HTMLImageElement>(null),[tone,setTone]=useState('light');
 const background=s.bannerLegacyProduct?({rose:'#f6e6eb',sage:'#e5eddf',mint:'#e4f1e9'}[s.bannerTheme||'mint']):'#e3eff7';
 const analyse=useCallback(()=>{const img=image.current,el=root.current;if(!img?.complete||!img.naturalWidth||!el)return;try{const mobile=el.ownerDocument.defaultView!.innerWidth<=700,w=el.clientWidth,h=el.clientHeight,c=el.ownerDocument.createElement('canvas');c.width=128;c.height=96;const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return;ctx.fillStyle=background;ctx.fillRect(0,0,128,96);const r=img.getBoundingClientRect(),base=el.getBoundingClientRect(),scale=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight),dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;ctx.drawImage(img,(r.left-base.left+(r.width-dw)/2)/w*128,(r.top-base.top+(r.height-dh)/2)/h*96,dw/w*128,dh/h*96);setTone(themeFromPixels(ctx.getImageData(10,mobile?4:18,mobile?108:49,mobile?46:60).data))}catch{setTone('light')}},[background,s.image,s.mobileImage]);
 useEffect(()=>{const el=root.current;if(!el)return;const ro=new ResizeObserver(()=>analyse());ro.observe(el);analyse();return()=>ro.disconnect()},[analyse]);
 return <div ref={root} className={'hero-slide banner-frame '+(imageOnly?'background-only':'background-text')+(s.bannerLegacyProduct?' legacy-product':'')+(active?' current':'')} style={{'--banner-accent':accent,'--banner-base':background} as CSSProperties} data-tone={tone} data-banner-id={s.id} role="group" aria-roledescription="slide" aria-label={`${index+1} of ${total}`} aria-hidden={!active} inert={!active}>
 <picture className="banner-art">{s.mobileImage&&<source media="(max-width:700px)" srcSet={s.mobileImage}/>}<img ref={image} src={s.image||'/images/clinic-welcome-v4.webp'} alt="" loading={first?'eager':'lazy'} fetchPriority={first?'high':'auto'} onLoad={analyse}/></picture>
 {!imageOnly&&<div className="banner-copy"><span className="banner-label">{s.subtitle}</span><h1>{s.title}</h1>{s.description&&<p>{s.description}</p>}{safeDestination(s.link)&&<a className="banner-cta" href={s.link}>{s.ctaText||'Explore'}</a>}</div>}
 {imageOnly&&safeDestination(s.link)&&<a className="banner-art-link" href={s.link} aria-label={s.ctaText||s.title}><span className="visually-hidden">{s.title}</span></a>}
 </div>;
}
export function HomeHero({items}:{items:Entry[]}){
 const slides=orderedBanners(items.map(prepareBanner)),{i,reduced,hidden,focused,setFocused,move,select}=useCarousel(slides),root=useRef<HTMLElement>(null),touch=useRef<{x:number;y:number}|null>(null),accent=items.find(x=>x.kind==='banner-config')?.bannerAccent||'#be1e35';
 useEffect(()=>{let keyboard=false;const sync=()=>setFocused(!!(keyboard&&root.current?.contains(document.activeElement)));const key=(e:KeyboardEvent)=>{if(e.key==='Tab'){keyboard=true;queueMicrotask(sync)}};const pointer=()=>{keyboard=false;setFocused(false)};document.addEventListener('keydown',key);document.addEventListener('pointerdown',pointer,true);document.addEventListener('focusin',sync);document.addEventListener('focusout',sync);window.addEventListener('pageshow',sync);return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',pointer,true);document.removeEventListener('focusin',sync);document.removeEventListener('focusout',sync);window.removeEventListener('pageshow',sync)}},[setFocused]);
 if(!slides.length)return null;
 return <section ref={root} className="clinic-hero cms-hero campaign-hero banner-system" aria-label="Homepage highlights" aria-roledescription={slides.length>1?'carousel':undefined} data-rotation-state={slides.length<2?'single':reduced?'reduced-motion':hidden?'hidden':focused?'keyboard-focus':'playing'} onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchEnd={e=>{const t=touch.current;if(t){const dx=e.changedTouches[0].clientX-t.x,dy=e.changedTouches[0].clientY-t.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)move(dx<0?1:-1)}touch.current=null}}>
 <div className="banner-stage"><div className="hero-slides">{slides.map((s,n)=><BannerSlide key={s.id} entry={s} index={n} total={slides.length} active={i===n} first={n===0} accent={accent}/>)}</div>{slides.length>1&&<><button className="banner-arrow banner-prev" aria-label="Previous banner" onClick={()=>move(-1)}><ChevronLeft/></button><button className="banner-arrow banner-next" aria-label="Next banner" onClick={()=>move(1)}><ChevronRight/></button></>}</div>
 {slides.length>1&&<div className="hero-controls carousel-controls"><div className="carousel-dots" aria-label="Choose a banner">{slides.map((s,n)=><button key={s.id} aria-label={'Go to banner '+(n+1)} aria-current={i===n?'true':undefined} onClick={()=>select(n)}/>)}</div></div>}
 </section>;
}

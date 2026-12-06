'use client';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {BannerSlide} from './home-hero';
import type {Entry} from './content';
import './public-site.css';
import './responsive-site.css';
import './campaign-site.css';
export function BannerPreview({entry,accent}:{entry:Entry;accent?:string}){
 const [device,setDevice]=useState('desktop'),[target,setTarget]=useState<HTMLElement|null>(null),[scale,setScale]=useState(1),box=useRef<HTMLDivElement>(null);
 const width=device==='desktop'?1440:device==='tablet'?768:390,height=device==='mobile'?970:device==='tablet'?780:650;
 useEffect(()=>{if(!box.current)return;let frame=0;const observer=new ResizeObserver(([e])=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>setScale(Math.min(1,e.contentRect.width/width)))});observer.observe(box.current);return()=>{observer.disconnect();cancelAnimationFrame(frame)}},[width]);
 return <section className="editor-panel banner-editor-preview"><h2>Responsive banner preview</h2><div className="banner-preview-devices" role="group" aria-label="Preview device">{['desktop','tablet','mobile'].map(d=><button type="button" className="button secondary small" aria-pressed={device===d} key={d} onClick={()=>setDevice(d)}>{d[0].toUpperCase()+d.slice(1)}</button>)}</div><div ref={box} className="banner-preview-box" style={{height:height*scale}}><iframe key={device} title={'Banner preview — '+device} sandbox="allow-same-origin" srcDoc="<!doctype html><html lang='en'><head><meta name='viewport' content='width=device-width,initial-scale=1'></head><body><div id='banner-preview-root'></div></body></html>" style={{width,height,transform:`scale(${scale})`,transformOrigin:'top left'}} onLoad={e=>{const doc=e.currentTarget.contentDocument;if(!doc)return;document.querySelectorAll('style,link[rel="stylesheet"]').forEach(n=>doc.head.appendChild(n.cloneNode(true)));setTarget(doc.getElementById('banner-preview-root'))}}/>{target&&createPortal(<div className="public-site"><section className="cms-hero clinic-hero campaign-hero banner-system"><div className="banner-stage"><div className="hero-slides"><BannerSlide entry={entry} accent={accent}/></div></div></section></div>,target)}</div></section>
}

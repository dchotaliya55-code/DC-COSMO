'use client';
import {useEffect,useState} from 'react';
import type {Entry} from './content';
import {activeAnnouncements,safeDestination} from './catalog';
export {contrastColor} from './announcement-style';
import {contrastColor} from './announcement-style';

export function AnnouncementBar({items}:{items:Entry[]}){
 const all=activeAnnouncements(items),[index,setIndex]=useState(0),[reduced,setReduced]=useState(true),[hidden,setHidden]=useState(true),[focused,setFocused]=useState(false);const signature=all.map(x=>x.id).join('|');
 useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce)'),update=()=>setReduced(m.matches),visibility=()=>setHidden(document.hidden);update();visibility();m.addEventListener('change',update);document.addEventListener('visibilitychange',visibility);return()=>{m.removeEventListener('change',update);document.removeEventListener('visibilitychange',visibility)}},[]);
 useEffect(()=>{if(all.length<2||reduced||hidden||focused)return;const t=setInterval(()=>setIndex(i=>(i+1)%all.length),6000);return()=>clearInterval(t)},[all.length,signature,reduced,hidden,focused]);
 if(!all.length)return null;return <aside className="top-announcement" aria-label="Clinic announcements" onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}}><div className="announcement-track">{all.map((a,n)=>{const bg=a.backgroundColor||'#155b46',fg=contrastColor(bg,a.textColor||'#ffffff'),active=n===index%all.length;const content=<><span className="announcement-title">{a.title}</span>{a.description&&<span> · {a.description}</span>}</>;return <div className={'announcement-message'+(active?' active':'')} key={a.id} aria-hidden={!active} inert={!active} style={{background:bg,color:fg,fontWeight:a.announcementBold?800:500,fontStyle:a.announcementItalic?'italic':'normal'}}>{safeDestination(a.link)?<a href={a.link}>{content}</a>:<span>{content}</span>}</div>})}</div></aside>;
}

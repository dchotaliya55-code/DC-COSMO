'use client';
import {useEffect,useState} from 'react';
import type {Entry} from './content';
/** One shared clock. Saved per-slide flags and ordinary renders cannot stop it. */
export function useCarousel(slides:Entry[]){
 const [index,setIndex]=useState(0),[ready,setReady]=useState(false),[focused,setFocused]=useState(false),[paused,setPaused]=useState(false),[hovered,setHovered]=useState(false),[reduced,setReduced]=useState(true),[hidden,setHidden]=useState(true),[interaction,setInteraction]=useState(0);
 const signature=slides.map(s=>s.id).join('|'),count=slides.length;
 useEffect(()=>{setIndex(v=>count?v%count:0)},[signature,count]);
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>{setReady(true);setReduced(media.matches);setHidden(document.visibilityState==='hidden'||document.hidden)};sync();media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);window.addEventListener('pageshow',sync);window.addEventListener('focus',sync);return()=>{media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);window.removeEventListener('pageshow',sync);window.removeEventListener('focus',sync)}},[]);
 const rotating=count>1&&!reduced&&!hidden&&!focused&&!paused;
 useEffect(()=>{if(!rotating)return;const id=setInterval(()=>setIndex(v=>(v+1)%count),5000);return()=>clearInterval(id)},[rotating,count,signature,interaction]);
 const activity=()=>setInteraction(v=>v+1);
 return {ready,i:count?index%count:0,reduced,hidden,focused,paused,hovered,enabled:true,rotating,setFocused,setPaused,setHovered,activity,move:(n:number)=>{activity();setIndex(v=>count?(v+n+count)%count:0)},select:(n:number)=>{activity();setIndex(count?Math.max(0,Math.min(n,count-1)):0)}};
}

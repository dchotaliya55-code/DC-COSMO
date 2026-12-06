'use client';
import {useEffect,useRef} from 'react';
/** Visible by default. Motion is progressive enhancement and never blocks focus. */
export function useEditorialMotion(key:string){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const element=root.current;if(!element)return;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer:IntersectionObserver|undefined;
  const clean=()=>{observer?.disconnect();element.querySelectorAll('[data-reveal]').forEach(n=>n.classList.remove('reveal-pending','reveal-visible'))};
  const start=()=>{
   clean();if(preference.matches||!('IntersectionObserver' in window))return;
   observer=new IntersectionObserver(items=>{items.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.remove('reveal-pending');target.classList.add('reveal-visible');observer?.unobserve(target)}})},{threshold:.08,rootMargin:'0px 0px -24px 0px'});
   element.querySelectorAll<HTMLElement>('[data-reveal]').forEach(n=>{if(!n.style.getPropertyValue('--reveal-delay'))n.style.setProperty('--reveal-delay',`${Array.from(n.parentElement?.children||[]).indexOf(n)%3*80}ms`);if(n.getBoundingClientRect().top>window.innerHeight*.88){n.classList.add('reveal-pending');observer!.observe(n)}});
  };
  const focus=(e:FocusEvent)=>{const n=(e.target as HTMLElement).closest('[data-reveal]');if(n){n.classList.remove('reveal-pending');n.classList.add('reveal-visible')}};
  start();preference.addEventListener('change',start);element.addEventListener('focusin',focus);
  return()=>{clean();preference.removeEventListener('change',start);element.removeEventListener('focusin',focus)};
 },[key]);
 return root;
}

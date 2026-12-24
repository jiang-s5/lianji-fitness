'use client'
import {useEffect,useState,useRef} from 'react'
import {Energy,Twinkle} from './energy'
import {fmt} from './model'

export const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
/** 数字从 0 滚动到目标值。 */
export function Count({to,on=true}:{to:number,on?:boolean}){
 const [v,setV]=useState(on?0:to)
 useEffect(()=>{
  if(!on||calm()){setV(to);return}
  let id=0;const t0=performance.now()
  const step=(t:number)=>{const k=Math.min(1,Math.max(0,(t-t0)/900));setV(to*(1-Math.pow(1-k,3)));if(k<1)id=requestAnimationFrame(step)}
  id=requestAnimationFrame(step)
  return ()=>cancelAnimationFrame(id)
 },[to,on])
 return <>{fmt(v===to||to%1?v:Math.round(v))}</>
}

// A short ballistic fan of paper flecks. Only mount it on interaction.
export function Pop({large=false}:{large?:boolean}){
 const root=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
  const el=root.current
  if(!el || matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const n=large?48:12
  const range=large?Math.min(340,innerWidth*.45):Math.min(92,innerWidth*.19)
  const all=Array.from({length:n},(_,i)=>{
   const chip=document.createElement('i')
   const color=['#ffb52b','#161616','#ffffff','#ffb52b','#ffd98a'][i%5]
   chip.style.backgroundColor=color
   if(i%3===0)chip.style.borderRadius='50%'
   el.appendChild(chip)
   const dir=i%2?-1:1, dy=range*(.48+Math.random()*.8), dx=dir*range*(.26+Math.random()*.86)
   const angle=(1+Math.random()*2)*360*dir
   const frames=Array.from({length:22},(_,j)=>{
    const t=j/21,x=dx*(1-Math.pow(1-t,2)),y=-2.45*dy*t+3.25*dy*t*t
    return {transform:'translate('+x+'px,'+y+'px) rotate('+angle*t+'deg) scaleY('+(0.3+Math.abs(Math.cos(11*t)))+')',opacity:Math.min(1,4*(1-t))}
   })
   const a=chip.animate(frames,{duration:(large?1150:530)*(1+Math.random()*.35),delay:Math.random()*90,fill:'both'})
   a.onfinish=()=>chip.remove()
   return a
  })
  return ()=>{all.forEach(a=>a.cancel());el.replaceChildren()}
 },[large])
 return <span ref={root} aria-hidden className={'paperPop'+(large?' widePop':'')}/>
}

function useTap(duration:number){
 const [hit,setHit]=useState(0)
 const [on,setOn]=useState(false)
 useEffect(()=>{
  if(!hit)return
  const id=setTimeout(()=>setOn(false),duration)
  return ()=>clearTimeout(id)
 },[hit,duration])
 return {hit,on,fire:()=>{setHit(i=>i+1);setOn(true)}}
}

/** 首页角色：没练时打瞌睡，练完庆祝，点一下会回应。 */
export function Buddy({mood,lines,level,watching=false}:{mood:'sleepy'|'ready'|'proud',lines:string[],/** 肚子里的能量，0–1 */ level:number,watching?:boolean}){
 const {hit,on,fire}=useTap(1900)
 const pose=mood==='sleepy'?'rest':mood==='proud'?'burst':'ready'
 return <button className={'buddy '+mood} aria-label="听听能量团怎么说" onClick={fire}>
  <span key={hit} className={'buddyBody'+(on?' hop':'')}><Energy pose={on&&mood==='sleepy'?'ready':pose} level={level}/>{on&&<Pop/>}</span>
  {watching&&<span aria-hidden className="finder"><i/><i/><i/><i/><b/></span>}
  {mood==='sleepy'&&!on&&<span aria-hidden className="snooze"><i>z</i><i>z</i></span>}
  {mood==='proud'&&<><Twinkle/><Twinkle/></>}
  {on&&<span key={'say'+hit} className="quip" role="status">{lines[(hit-1)%lines.length]}</span>}
 </button>
}

export function Celebration(){
 const [pulse,again]=useState(0)
 return <button className="hooray" onClick={()=>again(v=>v+1)} aria-label="再撒一次彩纸">
  <span key={pulse} className="taDa"><Energy pose="burst"/><Pop large/></span>
 </button>
}

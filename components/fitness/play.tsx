'use client'
import {useEffect,useState,useRef} from 'react'
import {Energy,Twinkle} from './energy'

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
   const color=['#ffb925','#fa613d','#6bc58b','#5799e1','#ffda65'][i%5]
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

export function Buddy({finished,remaining}:{finished:boolean,remaining:number}){
 const {hit,on,fire}=useTap(1750)
 const lines=[finished?'六关打通啦！':remaining>0?'这周还差 '+remaining+' 次！':'本周目标达成！','你来练，我来数！','我先歇一小会儿…']
 const mode=(hit+2)%3
 return <button className="buddy" aria-label="听听能量团怎么说" onClick={fire}>
  <span key={hit} className={'heroSprite '+(on?'trick'+mode:'')}>
   <Energy pose={on?(['ready','burst','rest'] as const)[mode]:finished?'rest':'ready'}/>
   {on&&mode!==2&&<Pop/>}
  </span>
  <Twinkle/><Twinkle/>
  {on&&<span key={'say'+hit} className="quip" role="status">{lines[mode]}</span>}
 </button>
}

export function TrailPlay({sleepy=false}:{sleepy?:boolean}){
 const {hit,on,fire}=useTap(sleepy?1400:920)
 return <button className={'playful '+(sleepy?'trailRest':'trailBurst')} aria-label={sleepy?'叫醒绿色能量团':'让红色能量团跳一跳'} onClick={fire}>
  {sleepy&&!on&&<span aria-hidden className="snooze"><i>z</i><i>z</i></span>}
  <span key={hit} className={on?(sleepy?'wakeUp':'hopSpin'):'still'}>
   <Energy pose={sleepy?(on?'ready':'rest'):'burst'}/>
  </span>
  {on&&<span key={'call'+hit} className="miniCall">{sleepy?'我醒着呢！':'第 '+hit+' 跳！'}</span>}
 </button>
}

export function Celebration(){
 const [pulse,again]=useState(0)
 return <button className="hooray" onClick={()=>again(v=>v+1)} aria-label="再撒一次彩纸">
  <span key={pulse} className="taDa"><Energy pose="burst"/><Pop large/></span>
 </button>
}

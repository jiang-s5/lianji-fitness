'use client'
import {useState} from 'react'
import Link from 'next/link'
import {Check, ChevronRight, Clock3, Dumbbell, LockKeyhole, Play, Trophy, Flag} from 'lucide-react'
import {Track} from './energy'
import {Buddy,TrailPlay,Pop} from './play'
import {date,plan,Session,sets,week} from './model'
import {SectionHead, PlanLink, Popup, useGym} from './shell'

export function MoveList({s}:{s:Session}){
 return <div className="moveList">{s.moves.map(([title,kg,n,r],i)=>
 <div key={title}><span className="num">{i+1}</span><b>{title}</b><span>{kg?kg+' 公斤':'自重'}</span><span>{n} 组 × {r} 次</span></div>
 )}</div>
}
export function Preview({index,close}:{index:number,close:()=>void}){
 const {p}=useGym(),s=plan[index],locked=index>p.done
 return <Popup title={s.name+'训练'} subtitle={date(s)+'　·　'+s.minutes+' 分钟　·　'+sets(s)+' 组'} onClose={close}>
 <div className="tags">{s.regions.map(r=><span key={r}>{r}</span>)}</div>
 <MoveList s={s}/>
 {locked?<button className="secondaryBtn" onClick={close}><LockKeyhole size={17}/>完成「{plan[index-1].name}」后解锁</button>:
 <Link className="primary" href={index<p.done?'/reports?i='+index:'/lesson'}>{index<p.done?'查看训练报告':'开始模拟训练'}</Link>}
 </Popup>
}
const stops=[50,33,47,66,56,35]
function Trail({open}:{open:(i:number)=>void}){
 const {p,unlock}=useGym()
 return <div className="trail">
  <TrailPlay/><TrailPlay sleepy/>
  <svg aria-hidden viewBox="0 0 100 600" preserveAspectRatio="none" className="routeLine">
   {stops.slice(1).map((x,i)=><path vectorEffect="non-scaling-stroke" key={i} d={'M'+stops[i]+' '+(i*100+50)+' C'+stops[i]+' '+(i*100+100)+' '+x+' '+(i*100+100)+' '+x+' '+(i*100+150)} stroke={i<p.done?'#ec9e49':'#c9baa2'} strokeWidth="4" strokeDasharray="4 11" fill="none" strokeLinecap="round"/>)}
  </svg>
  {plan.map((s,i)=>{
   const current=i===p.done,won=i<p.done, Icon=won?Check:current?Dumbbell:i===5?Trophy:LockKeyhole
   const content=<><div className="puck"><Icon size={current?37:won?32:26} strokeWidth={won?4:2.7}/></div>
    <div className="stopText"><b>{s.name}</b>{current&&<ChevronRight size={17} strokeWidth={3}/>}</div>
    {unlock===i&&current&&<Pop/>}</>
   const props={className:'stop '+(won?'won':current?'now':'later')+(stops[i]>52?' reverse':'')+(unlock===i?' unlock':unlock===i+1?' stamped':''),style:{left:stops[i]+'%'}}
   return <div className="stopRow" key={s.name}>{current?<Link href="/lesson" {...props}>{content}</Link>:<button {...props} onClick={()=>open(i)}>{content}</button>}</div>
  })}
 </div>
}
export default function TrainingMap(){
 const {p}=useGym(),s=plan[p.done]
 const [preview,show]=useState<number|null>(null)
 return <>
  <SectionHead title="训练地图"><PlanLink/></SectionHead>
  <div className="hero"><Track/><Buddy finished={!s} remaining={p.goal-p.done}/>
  <div className="heroCopy">
   <div className="eyebrow">{s?'今日训练 · 第 '+(p.done+1)+' 关':'本周成就'}</div>
   <h2>{s?s.name+'训练':'全章已通关！'}</h2>
   <div className="heroMeta">{s?<><Clock3/>{s.minutes} 分钟<i/><Dumbbell/>{s.moves.length} 个动作</>:<>六次训练全部完成</>}</div>
   <Link href={s?'/lesson':'/reports'} className="heroButton">{s?<Play fill="currentColor"/>:<Trophy/>}{s?'开始训练':'回顾训练'}</Link>
  </div></div>
  <div className="chapter"><Flag size={16} fill="#ff653a" strokeWidth={2}/>第二章 · 力量进阶<span/><Link href="/quests">{p.done} / 6 关<ChevronRight size={15}/></Link></div>
  <Trail open={show}/>

  {preview!==null&&<Preview index={preview} close={()=>show(null)}/>}
 </>
}
export function Schedule(){
 const {p,change}=useGym()
 const [preview,show]=useState<number|null>(null)
 return <><SectionHead title="训练计划"><Link className="text-link" href="/learn">返回地图</Link></SectionHead>
 <div className="box schedule">
 <div className="boxTitle"><h3>每周训练目标</h3><span className="muted">已完成 {p.done} 次</span></div>
 <div className="goal">{[3,4,5,6].map(n=><button key={n} aria-pressed={n===p.goal} disabled={p.claimed.includes(0)} onClick={()=>change({goal:n})}>{n} 次</button>)}</div>
 <p className="muted">{p.claimed.includes(0)?'本周奖励已领取，目标已锁定。':'选择目标次数，训练日历将同步更新。'}</p></div>
 <div className="box schedule"><div className="boxTitle"><h3>力量进阶</h3><span className="muted">12月21日 — 27日</span></div>
 {week.map((d,k)=>{
  const i=plan.findIndex(s=>s.day===k),s=plan[i]
  return <button className="agenda" key={k} disabled={!s} onClick={()=>show(i)}><span>周{d}</span><b>{s?s.name:'休息日'}</b>
  {s&&<><small>{s.minutes} 分钟</small><strong className={i<p.done?'isDone':i===p.done?'isNext':'isLocked'}>{i<p.done?'已完成':i===p.done?'待训练':'待解锁'}</strong><ChevronRight size={16}/></>}</button>
 })}
 </div>{preview!==null&&<Preview index={preview} close={()=>show(null)}/>}</>
}

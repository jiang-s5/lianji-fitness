'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { CalendarDays, ChevronRight, Check, Settings, RotateCcw } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { toast } from 'sonner'
import {Energy} from './energy'
import { Art, Body } from './art'
import { plan, xp, level, week, gems, streak, goods, initial, Player, storageKey, tasks,sets } from './model'

type Profile={p:Player,unlock:number,change:(part:Partial<Player>)=>void}
const GymContext=createContext<Profile>({p:initial,unlock:-1,change:()=>{}})
export const useGym=()=>useContext(GymContext)
export const fmt=(v:number)=>v.toLocaleString('en-US')
export function Popup({title,subtitle,onClose,children}:{title:string,subtitle:string,onClose:()=>void,children:ReactNode}){
 return <Dialog open onOpenChange={open=>{if(!open)onClose()}}><DialogContent className="fitness-modal">
  <DialogTitle>{title}</DialogTitle><DialogDescription>{subtitle}</DialogDescription>{children}
 </DialogContent></Dialog>
}
export function Gauge({value,max}:{value:number,max:number}){
 return <div className="gauge"><div style={{width:Math.min(100,100*value/max)+'%'}}/></div>
}
const faces=['portrait','sprint','relax'] as const
export function Face(){
 const {p}=useGym()
 return <Energy pose={faces[p.face]||'portrait'}/>
}
function SettingsPanel({close}:{close:()=>void}){
 const {p,change}=useGym(),router=useRouter()
 const [face,choose]=useState(p.face??0)
 const [name,rename]=useState(p.name),[confirm,ask]=useState(false)
 if(confirm)return <Popup title="重置模拟进度？" subtitle="将恢复初始的两次训练记录，清空本次体验中获得的奖励和装扮。" onClose={close}>
  <button className="primary" onClick={()=>{change(initial);close();router.replace('/learn');toast.success('已恢复初始进度')}}>确认重置</button>
  <button className="secondaryBtn" onClick={()=>ask(false)}>取消</button>
 </Popup>
 return <Popup title="我的练级" subtitle="本地模拟体验 · 进度仅保存在当前浏览器，不采集摄像头或身体数据。" onClose={close}>
  <div className="profileLevel"><b>等级 {level(p)}</b><span>{fmt(xp(p))} / {fmt(level(p)*200)} 经验</span></div>
  <Gauge value={xp(p)%200} max={200}/>
  <div className="faceChoices">{faces.map((pose,i)=><button key={pose} aria-pressed={i===face} onClick={()=>choose(i)}><Energy pose={pose}/>{['准备','发力','恢复'][i]}</button>)}</div>
  <label className="inputName">训练昵称<input value={name} maxLength={9} onChange={e=>rename(e.target.value)}/></label>
  <button className="primary" disabled={!name.trim()} onClick={()=>{change({name:name.trim(),face});close();toast.success('已保存头像和昵称')}}>保存</button>
  <button className="text-link" onClick={()=>ask(true)}><RotateCcw size={16}/>重置模拟进度</button>
 </Popup>
}
const routes=[['/learn','map','训练地图'],['/reports','report','训练报告'],['/quests','target','挑战任务'],['/leaderboard','cup','排行榜'],['/shop','shop','能量商店']]
export function Avatar(){
 const {p}=useGym(),frame=goods[p.worn]
 return <div className="avatar" style={{borderColor:frame?.color}}><Face/>{frame&&<Art name={frame.icon} size={18}/>}</div>
}
function Nav({open}:{open:()=>void}){
 const path=usePathname(),{p}=useGym()
 return <aside className="rail"><Link href="/learn" className="brand" aria-label="练级首页"><Energy pose="burst"/>练级</Link>
 <nav>{routes.map(([href,icon,title])=>{
  const chosen=path===href||(href==='/learn'&&path==='/courses')
  return <Link key={href} href={href} aria-label={title} aria-current={chosen?'page':undefined}><Art name={icon}/><span>{title}</span>
   {icon==='target'&&tasks(p).some((q,i)=>q.value>=q.max&&!p.claimed.includes(i))&&<i className="dot"/>}
  </Link>})}</nav>
 <button className="who" aria-label="体验设置" onClick={open}><Avatar/><span><strong>{p.name}</strong><small>等级 {level(p)}</small></span><Settings size={19}/></button>
 </aside>
}
function Stats({open}:{open:()=>void}){
 const {p}=useGym()
 return <div className="stats">
 <button onClick={open} className="mobileAvatar" aria-label="个人设置"><Avatar/><b>练级</b></button>
 <Link href="/courses" title="连续达标周数"><Art name="fire" size={28}/>{streak(p)} 周</Link>
 <Link href="/leaderboard" title="累计经验值"><Art name="bolt" size={27}/>{fmt(xp(p))}</Link>
 <Link href="/shop" title="可用能量石"><Art name="gem" size={29}/>{gems(p)}</Link>
 </div>
}
function Week(){
 const {p}=useGym()
 const current=plan[p.done]?.day
 return <Link className="box week" href="/courses">
  <div className="boxTitle"><h3>本周训练</h3><span><strong>{p.done}</strong> / {p.goal} 次</span></div>
  <div className="days">{week.map((d,i)=>{
   const hit=plan.slice(0,p.done).some(s=>s.day===i)
   return <div key={d} className={hit?'hit':i===current?'today':''}>{d}<b>{hit?<Check size={17} strokeWidth={4}/>:21+i}</b></div>
  })}</div>

 </Link>
}
function Recap(){
 const {p}=useGym(),s=plan[p.done-1]
 return <Link href="/reports" className="box recap">
  <div className="boxTitle"><h3>最近训练</h3><span className="muted">12月{21+s.day}日</span></div>
  <div className="recapBody"><div><strong>{s.name}</strong><p>{s.minutes} 分钟 · {sets(s)} 组</p>
  <div className="recapLink">查看报告<ChevronRight size={16}/></div></div>
  <div className="figurePair"><Body regions={s.regions}/><Body back regions={s.regions}/></div></div>

 </Link>
}
export function SectionHead({title,children}:{title:string,children?:ReactNode}){
 return <header className="topTitle"><h1>{title}</h1><span className="demoTag">模拟数据</span>{children}</header>
}
export function Shell({children}:{children:ReactNode}){
 const [p,setP]=useState(initial),[ready,setReady]=useState(false),[settings,setSettings]=useState(false)
 const path=usePathname()
 useEffect(()=>{
  try{
   const raw=localStorage.getItem(storageKey)
   if(raw)setP({...initial,...JSON.parse(raw)})
  }catch{}
  setReady(true)
 },[])
 useEffect(()=>{if(ready)delete document.documentElement.dataset.restoring},[ready])
 useEffect(()=>{if(ready)try{localStorage.setItem(storageKey,JSON.stringify(p))}catch{}},[p,ready])
 const [unlock,flash]=useState(-1)
 useEffect(()=>{
  if(path!=='/learn'||unlock<0)return
  const timer=setTimeout(()=>flash(-1),2200)
  return ()=>clearTimeout(timer)
 },[path,unlock])
 const change=(patch:Partial<Player>)=>{
  if(patch.done!==undefined)flash(patch.done===p.done+1?patch.done:-1)
  setP(old=>({...old,...patch}))
 }
 const open=()=>setSettings(true)
 return <GymContext.Provider value={{p,change,unlock}}>
 {path.startsWith('/lesson')?<main className="sessionView">{ready&&children}</main>:
 <div className="fitnessShell">
 <Nav open={open}/>
 <div className="gymGrid">
 <Stats open={open}/>
 <main className="mainArea" key={path}>{children}</main>
 <aside className={'stack'+(path==='/learn'?'':' wideOnly')}>
 {path!=='/courses'&&<Week/>}
 {path!=='/reports'&&<Recap/>}
 </aside>
 </div></div>}
 {settings&&<SettingsPanel close={()=>setSettings(false)}/>}
 </GymContext.Provider>
}
export const PlanLink=()=> <Link href="/courses" className="planLink"><CalendarDays size={18}/>训练计划<ChevronRight size={16}/></Link>

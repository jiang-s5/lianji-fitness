'use client'
import {ReactNode} from 'react'
import {usePathname} from 'next/navigation'
import Link from 'next/link'
import {ChevronLeft} from 'lucide-react'
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog'
import {Energy} from './energy'
import {Art} from './art'
import {gems,goods,level,tasks} from './model'
import {Store,useGym} from './store'

export function Popup({title,subtitle,onClose,children}:{title:string,subtitle:string,onClose:()=>void,children:ReactNode}){
 return <Dialog open onOpenChange={open=>{if(!open)onClose()}}><DialogContent className="modal">
  <DialogTitle>{title}</DialogTitle><DialogDescription>{subtitle}</DialogDescription>{children}
 </DialogContent></Dialog>
}
export function Gauge({value,max,label}:{value:number,max:number,label:string}){
 return <div className="gauge" role="progressbar" aria-label={label} aria-valuenow={Math.min(value,max)} aria-valuemin={0} aria-valuemax={max}><div style={{width:Math.min(100,100*value/max)+'%'}}/></div>
}
export const faces=['portrait','sprint','relax'] as const
export function Avatar(){
 const {p}=useGym(),frame=goods[p.worn]
 return <span className="avatar" style={{borderColor:frame?.color}}><Energy pose={faces[p.face]||'portrait'}/>{frame&&<Art name={frame.icon} size={18}/>}</span>
}
export function PageHead({title,back,children}:{title:string,back?:[string,string],children?:ReactNode}){
 return <header className="pageHead">
  {back&&<Link className="back" href={back[0]}><ChevronLeft size={20}/>{back[1]}</Link>}
  <h1>{title}</h1>{children}
 </header>
}
const tabs=[['/learn','weight','今天'],['/calendar','calendar','日历'],['/reports','report','报告'],['/stickers','sticker','贴纸'],['/me','','我的']]
const mine=['/me','/quests','/shop','/leaderboard']
function Nav(){
 const path=usePathname(),{p,today,ready}=useGym()
 const prize=ready&&tasks(p,today).some(q=>q.value>=q.max&&!p.claimed.includes(q.key))
 return <aside className="rail">
  <Link href="/learn" className="brand" aria-label="练级首页"><Energy pose="sprint"/>练级</Link>
  <nav aria-label="主导航">{tabs.map(([href,icon,title])=>{
   const on=href==='/me'?mine.includes(path):path===href
   return <Link key={href} href={href} aria-current={on?'page':undefined}>{icon?<Art name={icon} size={28}/>:<Avatar/>}<span>{title}</span>
    {href==='/me'&&prize&&<i className="dot"><span className="sr-only">有奖励可领取</span></i>}</Link>
  })}</nav>
  {ready&&<p className="railNote"><b>等级 {level(p)}</b><span><Art name="gem" size={17}/>{gems(p)}</span></p>}
 </aside>
}
function Frame({children}:{children:ReactNode}){
 const path=usePathname(),{ready}=useGym()
 if(path.startsWith('/lesson'))return <main className="session">{ready&&children}</main>
 if(path.startsWith('/next'))return <main>{ready&&children}</main>
 return <div className="app"><Nav/><main className="page" key={path}>{ready&&children}</main></div>
}
export function Shell({children}:{children:ReactNode}){
 return <Store><Frame>{children}</Frame></Store>
}

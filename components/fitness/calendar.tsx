'use client'
import {CSSProperties,useState} from 'react'
import Link from 'next/link'
import {ChevronLeft,ChevronRight} from 'lucide-react'
import {Energy} from './energy'
import {stampPose} from './home'
import {dateText,keyOf,Log,logBrief,logMinutes,logTitle,monday,parse,shift,streak,sum,weekday,weekNames} from './model'
import {useGym} from './store'
import {PageHead} from './shell'

export function LogRow({log}:{log:Log}){
 return <Link className="logRow" href={'/reports?id='+log.id}><Energy pose={stampPose(log)}/><span><b>{logTitle(log)}</b><small>{dateText(log.day)} · {log.source==='ai'?'AI 记录':'手动'}</small></span><em>{logMinutes(log)} 分钟<br/>{logBrief(log)}</em><ChevronRight size={18}/></Link>
}
export function Calendar(){
 const {p,today,change}=useGym()
 const [month,setMonth]=useState(today.slice(0,7)),[picked,pick]=useState(today)
 const first=month+'-01',d=parse(first),days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate()
 const move=(n:number)=>{const next=keyOf(new Date(d.getFullYear(),d.getMonth()+n,1));setMonth(next.slice(0,7));pick(next.slice(0,7)===today.slice(0,7)?today:next)}
 const byDay=new Map<string,Log[]>();p.logs.forEach(l=>byDay.set(l.day,[...(byDay.get(l.day)||[]),l]))
 const inMonth=p.logs.filter(l=>l.day.startsWith(month)),chosen=byDay.get(picked)||[]
 const locked=p.claimed.includes('w:'+monday(today)+':0')
 return <><PageHead title="打卡日历"/>
 <div className="twoCols"><section className="calendar">
  <header><button aria-label="上个月" onClick={()=>move(-1)}><ChevronLeft/></button><h2 aria-live="polite">{d.getFullYear()} 年 {d.getMonth()+1} 月</h2><button aria-label="下个月" disabled={month>=today.slice(0,7)} onClick={()=>move(1)}><ChevronRight/></button></header>
  <div className="monthGrid" key={month}>{weekNames.map(w=><small key={w} aria-hidden>{w}</small>)}
   {Array.from({length:days},(_,i)=>{
    const day=shift(first,i),logs=byDay.get(day)
    return <button key={day} style={{'--i':i,gridColumnStart:i?undefined:weekday(first)+1} as CSSProperties} className={(logs?'stamped ':'')+(day===today?'today ':'')} disabled={day>today} aria-pressed={day===picked} aria-label={dateText(day)+(logs?'，已打卡':'')} onClick={()=>pick(day)}>
     {logs?<Energy pose={stampPose(logs[0])}/>:i+1}</button>
   })}</div>
  <p className="legend"><Energy pose="sprint"/>AI 记录<Energy pose="portrait"/>手动打卡</p>
 </section>
 <div>
  <dl className="stats"><div><dt>本月打卡</dt><dd>{new Set(inMonth.map(l=>l.day)).size}<small>天</small></dd></div><div><dt>本月时长</dt><dd>{sum(inMonth,logMinutes)}<small>分钟</small></dd></div><div><dt>连续达标</dt><dd>{streak(p,today)}<small>周</small></dd></div></dl>
  <section className="block"><h2>{dateText(picked)}</h2>
   {chosen.length?chosen.map(l=><LogRow key={l.id} log={l}/>):<p className="quiet">{picked===today?<>今天还没练。到合作健身房会自动记录，也可以<Link href="/lesson">手动打卡</Link>。</>:'休息日。休息也是训练的一部分。'}</p>}</section>
  <section className="block"><h2 id="goal">每周练几天</h2>
   <div className="segments" role="group" aria-labelledby="goal">{[2,3,4,5,6].map(n=><button key={n} aria-pressed={n===p.goal} disabled={locked&&n!==p.goal} onClick={()=>change({goal:n})}>{n}</button>)}</div>
   <p className="quiet">{locked?'本周奖励已领取，下周可以再调整。':'每周练够 '+p.goal+' 天就算达标，哪几天练都可以，休息日不断签。'}</p></section>
 </div></div></>
}

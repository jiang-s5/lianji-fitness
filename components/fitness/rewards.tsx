'use client'
import Link from 'next/link'
import {useState} from 'react'
import {ChevronRight} from 'lucide-react'
import {toast} from 'sonner'
import {Energy} from './energy'
import {Art} from './art'
import {gems,goods,tasks,xp} from './model'
import {Popup,Avatar,Face,SectionHead,useGym,Gauge,fmt} from './shell'

export function Missions(){
 const {p,change}=useGym()
 return <><SectionHead title="挑战任务"/>
 <div className="callout"><Energy pose="burst"/><div><h2>每周挑战</h2><p>完成挑战领取能量石，装扮你的头像。</p></div></div>
 {tasks(p).map((q,i)=>{
 const got=p.claimed.includes(i)
 return <div className="box taskItem" key={q.title}>
 <div className="boxTitle"><Art name={q.icon} size={38}/><div><h3>{q.title}</h3><span className="prize"><Art name="gem" size={18}/>+{q.reward} 能量石</span></div>
 {q.value<q.max?<Link className="secondaryBtn" href="/learn">去训练</Link>:<button className="primary" disabled={got} onClick={()=>{change({claimed:[...p.claimed,i]});toast.success('已领取 '+q.reward+' 颗能量石')}}>{got?'已领取':'领取奖励'}</button>}</div>
 <div className="miniTrack"><Gauge value={q.value} max={q.max}/><b>{q.value} / {q.max} {q.unit}</b></div>
 </div>})}</>
}

export function Board(){
 const {p}=useGym()
 const [tab,setTab]=useState(0)
 const data=[['阿宁',2030,6],['大力丸',1680,5],['林夕',1490,4],['晨练小白',1350,3],['七七',1240,4],['隔壁老王',1100,2],['多多',940,1],[p.name,xp(p),p.done]] as [string,number,number][]
 const sorted=data.map(([name,points,count],i)=>({name,points,count,i})).sort((a,b)=>tab?b.count-a.count||b.points-a.points:b.points-a.points)
 return <><SectionHead title="排行榜"/>
 <div className="callout gold"><Energy pose="ready"/><div><h2>练级健身房 · 第 {sorted.findIndex(e=>e.i===7)+1} 名</h2><p>馆内模拟排名 · 同次数按累计经验排序</p></div></div>
 <div className="goal tabs">{['累计经验','本周训练'].map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>setTab(i)}>{t}</button>)}</div>
 <div className="box rankings">{sorted.map(({name,points,count,i},j)=><div key={i} className={'rankRow '+(i===7?'mine':'')}>
 <strong>{j+1}</strong>{i===7?<Avatar/>:<span className="initial" style={{background:['#e1ecff','#ffe6b3','#deefcb','#f3e2ff'][i%4]}}>{name[0]}</span>}<b>{name}{i===7?'（我）':''}</b>
 <span>{tab?count+' 次':fmt(points)+' 经验'}</span></div>)}</div></>
}

export function Shop(){
 const {p,change}=useGym(),[select,setSelect]=useState(-1)
 const item=goods[select]
 return <><SectionHead title="能量商店"/>
 <div className="callout ice"><Energy pose="rest"/><div><h2>{gems(p)} 颗能量石</h2><p>训练通关和完成挑战都能赚取能量石。</p></div><Link href="/quests" aria-label="查看挑战任务"><ChevronRight/></Link></div>
 <div className="merch">{goods.map((g,i)=>{
 const owned=p.owned.includes(i),active=p.worn===i,poor=gems(p)<g.price
 return <div className="box item" key={g.name}><div className="frame" style={{borderColor:g.color}}><Face/><Art name={g.icon} size={38}/></div>
 <h3>{g.name}</h3><span className="prize"><Art name="gem" size={19}/>{g.price}</span>
 <button className={owned?'secondaryBtn':'primary'} disabled={!owned&&poor} onClick={()=>owned?change({worn:active?-1:i}):setSelect(i)}>{active?'卸下':owned?'佩戴':poor?'能量石不足':'兑换'}</button></div>
 })}</div>
 {item&&<Popup title={'兑换'+item.name+'？'} subtitle={'使用 '+item.price+' 颗模拟能量石，兑换后将自动佩戴。'} onClose={()=>setSelect(-1)}>
 <button className="primary" onClick={()=>{if(item.price<=gems(p)&&!p.owned.includes(select)){change({owned:[...p.owned,select],worn:select});toast.success('已佩戴'+item.name)}setSelect(-1)}}>确认兑换</button>
 <button className="secondaryBtn" onClick={()=>setSelect(-1)}>取消</button></Popup>}</>
}

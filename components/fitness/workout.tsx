'use client'
import {useState, useEffect, Suspense} from 'react'
import {useSearchParams} from 'next/navigation'
import Link from 'next/link'
import {Check, X, ScanLine, Pause, Play, FastForward, Timer, ChevronRight} from 'lucide-react'
import {Energy} from './energy'
import {Celebration} from './play'
import {Art,Body} from './art'
import {plan,levels,Region,Session,sets,date,level} from './model'
import {useGym, Gauge, SectionHead, Popup} from './shell'
import {MoveList} from './map'

function Feedback({s}:{s:Session}){
 return <div className="feedback"><Energy pose="rest"/><div><b>能量团 · 训练小结</b><p>{s.note}</p></div></div>
}
function Numbers({s}:{s:Session}){
 return <div className="numbers">{[[s.minutes,'时长（分）'],[s.moves.length,'动作'],[sets(s),'完成组数'],[s.moves.reduce((v,m)=>v+m[2]*m[3],0),'动作次数']].map(([n,l])=><div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
}
export function Workout(){
 const {p,change}=useGym()
 const [index]=useState(p.done),s=plan[index]
 const [tick,setTick]=useState(0),[pause,freeze]=useState(false),[exit,ask]=useState(false)
 const end=s?sets(s):0,done=tick>=end
 useEffect(()=>{
  if(pause||exit||done)return
  const id=setInterval(()=>setTick(t=>Math.min(end,t+1)),1200)
  return ()=>clearInterval(id)
 },[pause,exit,done,end])
 useEffect(()=>{if(done&&index===p.done&&s)change({done:index+1})},[done,index,p.done,change,s])
 if(!s)return <div className="workout"><Link className="primary" href="/reports">本章已完成，查看报告</Link></div>
 if(done)return <div className="workout result"><div className="victory"><Celebration/><Art name="cup" size={64}/></div>
 <h1>{s.name} · 通关！</h1>
 <p>{level({...p,done:index+1})>level({...p,done:index})?'升到 '+level({...p,done:index+1})+' 级！':''}{plan[index+1]?' 已解锁下一关「'+plan[index+1].name+'」':'已点亮全部关卡！'}</p>
 <div className="rewards"><span><Art name="bolt"/>+120 经验值</span><span><Art name="gem"/>+20 能量石</span></div>
 <Numbers s={s}/><Feedback s={s}/>
 <Link className="primary" href={'/reports?i='+index} replace>查看 AI 训练报告<ChevronRight size={20}/></Link>
 <Link href="/learn" replace className="secondaryBtn">回到训练地图</Link>
 </div>
 let completed=0
 const rows=s.moves.map(([name,kg,n,reps])=>{
  const active=tick>=completed&&tick<completed+n
  const count=Math.max(0,Math.min(tick-completed,n))
  completed+=n
  return <div key={name} className={'exercise '+(active?'doing':count===n?'finished':'')}><i>{count===n?<Check size={18}/>:active?<ScanLine size={19}/>:<Timer size={16}/>}</i>
  <div><b>{name}</b><small>{kg?kg+' 公斤':'自重'} · 每组 {reps} 次</small></div>
  <strong key={count} className={count>0?'justCounted':''}>{count} / {n} 组</strong></div>
 })
 const seconds=Math.round(s.minutes*60*tick/end)
 return <div className="workout">
 <div className="workHeader"><button aria-label="退出训练" onClick={()=>ask(true)}><X/></button>第 {index+1} 关 · {s.name}<span>模拟训练</span></div>
 <div className={'scanner'+(pause?' paused':'')}><Energy key={pause?'pause':tick} pose={pause?'rest':'burst'}/>{tick>0&&!pause&&<span key={'plus'+tick} className="plusOne">+1 组</span>}<div className="scanStatus"><i/>{pause?'已暂停':'正在模拟 AI 识别'}</div>
 <b>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</b>
 <p>已记录 {tick} / {end} 组</p><Gauge value={tick} max={end}/></div>
 <div className="box exercises">{rows}</div>
 <p className="hint">加速模拟记录 · 不使用摄像头</p>
 <div className="workActions"><button className="secondaryBtn" onClick={()=>freeze(!pause)}>{pause?<Play size={17}/>:<Pause size={17}/>}{pause?'继续':'暂停'}</button>
 <button className="primary" onClick={()=>setTick(end)}><FastForward size={18}/>模拟完成训练</button></div>
 {exit&&<Popup title="退出这次模拟训练？" subtitle="未完成的进度不会计入本周训练。" onClose={()=>ask(false)}><button className="primary" onClick={()=>ask(false)}>继续体验</button><Link className="secondaryBtn" replace href="/learn">退出训练</Link></Popup>}
 </div>
}
function ReportView(){
 const {p}=useGym(),query=useSearchParams().get('i')
 const i=query&&Number.isInteger(+query)&&+query>=0&&+query<p.done?+query:p.done-1
 const s=plan[i]
 return <><SectionHead title="训练报告"><Link className="text-link" href="/learn">返回地图</Link></SectionHead>
 <div className="history">{plan.slice(0,p.done).map((item,k)=><Link key={k} replace scroll={false} className={k===i?'chosen':''} href={'/reports?i='+k}>{item.name}<small>12月{21+item.day}日</small></Link>).reverse()}</div>
 <div className="box details"><div className="boxTitle"><h3>{s.name}训练</h3><span className="muted">{date(s)}</span></div><Numbers s={s}/><Feedback s={s}/></div>
 <div className="box muscleBox"><div className="boxTitle"><h3>肌群训练图</h3><span className="hitLegend">本次训练部位</span></div>
 <div className="muscleContent"><div className="figurePair"><Body regions={s.regions}/><Body regions={s.regions} back/></div>
 <div className="muscleLevels">{(Object.keys(levels) as Region[]).map(r=>{
 const amount=plan.slice(0,i+1).filter(t=>t.regions.includes(r)).length
 const progress=levels[r]*100+({胸部:41,背部:18,肩部:5,手臂:48,核心:21,腿部:54})[r]+amount*35
 return <div key={r} className={s.regions.includes(r)?'trained':''}><b>{r}</b><Gauge value={progress%100} max={100}/><span>{Math.floor(progress/100)} 级</span></div>
 })}</div></div>
 <p className="muted">部位等级记录模拟训练的积累，不代表真实肌肉力量。</p></div>
 <div className="box movements"><div className="boxTitle"><h3>动作明细</h3><span className="text-link"><ScanLine size={16}/>AI 模拟记录</span></div>
 <MoveList s={s}/></div></>
}
export function Reports(){return <Suspense fallback={<><SectionHead title="训练报告"/><p className="muted" role="status">读取训练记录…</p></>}><ReportView/></Suspense>}

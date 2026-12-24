'use client'
import {Suspense,useEffect,useRef,useState} from 'react'
import {useRouter,useSearchParams} from 'next/navigation'
import Link from 'next/link'
import {Check,List,Minus,Plus,Share2,Undo2,X} from 'lucide-react'
import {Energy} from './energy'
import {Celebration,Count,Pop} from './play'
import {Art} from './art'
import {Poster} from './poster'
import {MoveArt,moveKey} from './stickers'
import {draftKey,fmt,activeMinutes,keyOf,level,Log,logMinutes,logReps,logSets,logTitle,logVolume,nextPlan,note,plan,planSets,SetRecord,streak} from './model'
import {useGym} from './store'
import {Popup} from './shell'

const restSeconds=90
type Draft={plan:number,start:number,last:number,cur:number,rest:number,sets:SetRecord[][]}
const fresh=(i:number):Draft=>({plan:i,start:Date.now(),last:0,cur:0,rest:0,sets:plan[i].moves.map(()=>[])})
function loadDraft(i:number):Draft{
 try{
  const d=JSON.parse(localStorage.getItem(draftKey)||'null') as Draft|null
  if(d&&d.plan===i&&d.sets.length===plan[i].moves.length)return d
 }catch{}
 return fresh(i)
}
const clock=(s:number)=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')

function Stepper({label,value,step,min,onChange}:{label:string,value:number,step:number,min:number,onChange:(v:number)=>void}){
 return <div className="stepper"><button aria-label={'减少'+label} disabled={value<=min} onClick={()=>onChange(Math.max(min,value-step))}><Minus/></button>
  <p aria-live="polite"><b>{fmt(value)}</b><span>{label}</span></p>
  <button aria-label={'增加'+label} onClick={()=>onChange(value+step)}><Plus/></button></div>
}
function Focus(){
 const {p,change}=useGym(),router=useRouter()
 const [d,setD]=useState(()=>loadDraft(nextPlan(p)))
 const [now,setNow]=useState(Date.now()),[panel,setPanel]=useState<'list'|'exit'|null>(null)
 const [edit,setEdit]=useState<{cur:number,set:SetRecord}|null>(null)
 const finished=useRef(false)
 const s=plan[d.plan],move=s.moves[d.cur],mine=d.sets[d.cur],total=d.sets.flat().length
 const rest=Math.max(0,Math.ceil((d.rest-now)/1000)),resting=rest>0
 // 默认值：本次上一组 → 上次训练同一动作 → 计划
 const before=p.logs.filter(l=>l.plan===d.plan).at(-1)?.items.find(x=>x.name===move.name)?.sets
 const value=edit?.cur===d.cur?edit.set:mine.at(-1)??before?.[0]??{kg:move.kg,reps:move.reps}
 const setValue=(part:Partial<SetRecord>)=>setEdit({cur:d.cur,set:{...value,...part}})

 useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),250);return ()=>clearInterval(id)},[])
 useEffect(()=>{
  if(finished.current)return
  try{total?localStorage.setItem(draftKey,JSON.stringify(d)):localStorage.removeItem(draftKey)}catch{}
 },[d,total])
 const wasResting=useRef(resting)
 useEffect(()=>{if(wasResting.current&&!resting&&d.rest)navigator.vibrate?.([120,80,120]);wasResting.current=resting},[resting,d.rest])
 // 训练时尽量保持屏幕常亮，不支持就算了
 useEffect(()=>{
  let lock:{release:()=>Promise<void>}|undefined,off=false
  const ask=()=>{if(document.visibilityState==='visible')navigator.wakeLock?.request('screen').then(l=>{off?l.release():lock=l}).catch(()=>{})}
  ask();document.addEventListener('visibilitychange',ask)
  return ()=>{off=true;document.removeEventListener('visibilitychange',ask);lock?.release().catch(()=>{})}
 },[])

 const finish=(x:Draft)=>{
  if(finished.current||!x.last)return
  finished.current=true
  const log:Log={id:x.last,day:keyOf(new Date(x.last)),source:'manual',plan:x.plan,goal:p.goal,items:s.moves.map((v,i)=>({name:v.name,regions:v.regions,sets:x.sets[i]})).filter(v=>v.sets.length),seconds:Math.max(60,Math.round((x.last-x.start)/1000))}
  try{localStorage.removeItem(draftKey)}catch{}
  change({logs:[...p.logs,log]})
  router.replace('/lesson?done='+log.id)
 }
 const complete=()=>{
  const t=Date.now(),sets=d.sets.map((x,i)=>i===d.cur?[...x,value]:x)
  const left=(i:number)=>sets[i].length<s.moves[i].sets
  const order=s.moves.map((_,i)=>(d.cur+i)%s.moves.length),next=order.find(left)
  const x={...d,sets,last:t,rest:t+restSeconds*1000,cur:next??d.cur}
  setNow(t);setEdit(null)
  if(next===undefined)finish(x);else setD(x)
 }
 const undo=()=>{
  // 撤销当前动作的上一组；当前动作还没开始就撤销前一个有记录的动作
  const i=mine.length?d.cur:d.sets.map((x,k)=>x.length&&k<d.cur?k:-1).reduce((a,b)=>Math.max(a,b),-1)
  if(i<0)return
  setEdit({cur:i,set:d.sets[i].at(-1)!})
  setD({...d,cur:i,rest:0,sets:d.sets.map((x,k)=>k===i?x.slice(0,-1):x)})
 }
 const canUndo=d.sets.some((x,i)=>x.length&&i<=d.cur)
 const extra=mine.length>=move.sets
 return <div className={'focus'+(resting?' resting':'')}>
  <header><button aria-label="退出训练" onClick={()=>total?setPanel('exit'):router.replace('/learn')}><X/></button>
   <p>{s.name}<b>{clock(Math.max(0,Math.floor((now-d.start)/1000)))}</b></p>
   <button aria-label="查看全部动作" onClick={()=>setPanel('list')}><List/></button></header>
  <div className="track" role="img" aria-label={'已完成 '+total+' 组，共 '+planSets(s)+' 组'}>{s.moves.map((x,i)=><i key={i} style={{flex:x.sets}}><i style={{width:Math.min(100,100*d.sets[i].length/x.sets)+'%'}}/></i>)}</div>
  {resting?<div className="focusBody">
   <div className="restRing"><svg viewBox="0 0 200 200" aria-hidden><circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="92" pathLength={1} strokeDasharray={1} strokeDashoffset={1-Math.min(1,(d.rest-now)/(restSeconds*1000))}/></svg>
    <Energy pose="rest"/><p className="countdown" role="timer">{clock(rest)}</p><p className="lead">休息一下</p></div>
   <p className="upNext">接下来：{move.name} · 第 {mine.length+1} 组</p>
  </div>:<div className="focusBody">
   <div className="buddyBox" key={total}>{moveKey(move.name)?<span className="bounce"><MoveArt name={move.name}/></span>:<Energy pose="burst" className="bounce"/>}{total>0&&<Pop/>}</div>
   <h1>{move.name}</h1>
   <p className="setDots" aria-label={'第 '+(mine.length+1)+' 组，共 '+move.sets+' 组'}>{Array.from({length:Math.max(move.sets,mine.length)},(_,i)=><i key={i} className={i<mine.length?'ok':i===mine.length?'on':''}>{i<mine.length?<Check size={16} strokeWidth={4}/>:i+1}</i>)}</p>
   <div className="steppers">{move.kg>0&&<Stepper label="公斤" value={value.kg} step={2.5} min={0} onChange={kg=>setValue({kg})}/>}<Stepper label="次" value={value.reps} step={1} min={1} onChange={reps=>setValue({reps})}/></div>
  </div>}
  <footer>{resting?<><button className="btn soft" onClick={()=>setD({...d,rest:d.rest+15e3})}>+15 秒</button><button className="btn main huge" onClick={()=>setD({...d,rest:0})}>跳过休息</button></>:
   <button className="btn main huge" onClick={complete}><Check strokeWidth={3.4}/>{extra?'再加一组':'完成第 '+(mine.length+1)+' 组'}</button>}
   <button className="undo" disabled={!canUndo} onClick={undo}><Undo2 size={16}/>撤销上一组</button></footer>
  {panel==='list'&&<Popup title="全部动作" subtitle="器械被占了？可以先跳到别的动作。" onClose={()=>setPanel(null)}>
   <div className="jump">{s.moves.map((x,i)=><button key={i} aria-current={i===d.cur} onClick={()=>{setD({...d,cur:i,rest:0});setPanel(null)}}><b>{x.name}</b><span>{d.sets[i].length} / {x.sets} 组</span></button>)}</div>
   {total>0&&<button className="btn soft" onClick={()=>finish(d)}>提前完成训练</button>}
  </Popup>}
  {panel==='exit'&&<Popup title="先停在这里？" subtitle={'已经完成 '+total+' 组。'} onClose={()=>setPanel(null)}>
   <button className="btn main" onClick={()=>finish(d)}>结束并打卡</button>
   <button className="btn soft" onClick={()=>router.replace('/learn')}>稍后继续</button>
   <button className="btn plain" onClick={()=>{finished.current=true;try{localStorage.removeItem(draftKey)}catch{};router.replace('/learn')}}>放弃这次记录</button>
  </Popup>}
 </div>
}
export function LogStats({log,animate=false}:{log:Log,animate?:boolean}){
 const volume=logVolume(log)
 const cells:[string,number,string][]=log.source==='ai'?[['在馆',logMinutes(log),'分钟'],['有效训练',activeMinutes(log),'分钟'],['热量（估）',Math.round(log.kcal??0),'千卡']]
  :[['时长',logMinutes(log),'分钟'],['完成',logSets(log),'组'],volume?['总重量',volume,'公斤']:['总次数',logReps(log),'次']]
 return <dl className="stats">{cells.map(([t,v,u])=><div key={t}><dt>{t}</dt><dd><Count to={v} on={animate}/><small>{u}</small></dd></div>)}</dl>
}
function Result({log}:{log:Log}){
 const {p,today}=useGym(),[share,setShare]=useState(false)
 const index=p.logs.indexOf(log),up=level({...p,logs:p.logs.slice(0,index+1)})>level({...p,logs:p.logs.slice(0,index)})
 const weeks=streak(p,today)
 return <div className="result"><Celebration/>
  <h1>打卡成功！</h1>
  <p className="lead">{logTitle(log)} · 第 {index+1} 次训练{weeks>0&&' · 连续达标 '+weeks+' 周'}</p>
  <LogStats log={log} animate/>
  <p className="say">{note(log,p.logs)}</p>
  <p className="gains"><span><Art name="bolt" size={24}/>+120 经验{up&&'，升到 '+level(p)+' 级'}</span><span><Art name="gem" size={24}/>+20 能量石</span></p>
  <button className="btn main huge" onClick={()=>setShare(true)}><Share2 size={20}/>生成打卡海报</button>
  <div className="btnRow"><Link className="btn soft" replace href={'/reports?id='+log.id}>看报告</Link><Link className="btn soft" replace href="/learn">回首页</Link></div>
  {share&&<Poster log={log} onClose={()=>setShare(false)}/>}
 </div>
}
function Switch(){
 const {p}=useGym(),id=useSearchParams().get('done')
 const log=id?p.logs.find(l=>l.id===Number(id)):undefined
 return log?<Result log={log}/>:id?<div className="result"><p className="lead">没有找到这次训练。</p><Link className="btn main" href="/learn">回首页</Link></div>:<Focus/>
}
export function Workout(){return <Suspense><Switch/></Suspense>}

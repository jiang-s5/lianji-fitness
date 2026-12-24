'use client'
import {Suspense,useEffect,useMemo,useState} from 'react'
import {useSearchParams} from 'next/navigation'
import Link from 'next/link'
import {Body} from './art'
import {Energy} from './energy'
import {actions,demoBack,toLog} from './detection'
import {activeMinutes,dateText,Item,Load,Log,logMinutes,logReps,logTitle,Region,regionLoads,sum} from './model'
import {calm} from './play'
import {Poster} from './poster'
import {Skeleton} from './skeleton'
import {useGym} from './store'

// 杠铃片配色，从重到轻。整页只有这四种彩色，含义固定。
const plate={'主练':'#d0202e','辅助':'#0b57b0','带到':'#f7c325','热身':'#0b7a45'}
type Tier=keyof typeof plate
const time=(t:number)=>new Date(t).toTimeString().slice(0,5)
const minutes=(s:number)=>Math.max(1,Math.round(s/60))

/** 一根杠铃：每个部位一片，越重的片练得越多。 */
function Barbell({loads,warm}:{loads:Load[],warm:boolean}){
 const list=[...loads.map(x=>({name:x.region as string,tier:x.level as Tier,h:58+x.share*82})),...(warm?[{name:'热身',tier:'热身' as Tier,h:58}]:[])]
 const w=Math.min(46,266/list.length)
 return <svg className="barbell" viewBox="0 0 360 150" role="img" aria-label={'训练负荷：'+loads.map(x=>x.region+x.level).join('，')}>
  <path d="M0 75H36" strokeWidth="9"/><path d="M36 75H360" strokeWidth="17"/><path d="M36 54V96" strokeWidth="11"/>
  {list.map((x,i)=><g key={x.name} className="plate" style={{animationDelay:i*110+'ms'}}><rect x={44+i*(w+2)} y={75-x.h/2} width={w} height={x.h} fill={plate[x.tier]}/>
   {Array.from(x.name).map((c,n)=><text key={n} x={44+i*(w+2)+w/2} y={75+(n?18:-3)} fill={x.tier==='带到'?'#15181a':'#fff'}>{c}</text>)}</g>)}
 </svg>
}
function Confirm({item,save}:{item:Item,save:(x:Item)=>void}){
 return <div className="confirm"><p>AI 不太确定这一段。</p><button onClick={()=>save({...item,check:false})}>是{item.name}</button>
  <label>不是，改成<select value="" onChange={e=>save({...item,name:e.target.value,regions:actions[e.target.value],check:false})}><option value="" disabled>选择动作</option>{Object.keys(actions).filter(n=>n!==item.name).map(n=><option key={n}>{n}</option>)}</select></label></div>
}
function Sheet({log,demo}:{log:Log,demo:boolean}){
 const {p,change}=useGym(),[local,setLocal]=useState(log),l=demo?local:log
 const loads=regionLoads(l),levelOf=(x:Item):Tier=>loads.find(v=>v.region===x.regions[0])?.level??'热身'
 const [at,setAt]=useState(()=>Math.max(0,l.items.findIndex(x=>x.regions[0]===loads[0]?.region))),[playing,play]=useState(false),[share,setShare]=useState(false)
 useEffect(()=>play(!calm()),[])
 const now=l.items[Math.min(at,l.items.length-1)],color=plate[levelOf(now)]
 const start=l.id-l.seconds*1000,reps=logReps(l)
 const save=(x:Item)=>{
  const items=l.items.map((v,i)=>i===at?x:v)
  demo?setLocal({...l,items}):change({logs:p.logs.map(v=>v.id===l.id?{...v,items}:v)})
 }
 const tone=Object.fromEntries(loads.map(x=>[x.region,plate[x.level]])) as Partial<Record<Region,string>>
 return <div className="sheet">
  <header className="bar"><Link href={demo?'/reports':'/reports?id='+l.id}>返回旧版</Link><span>{dateText(l.day)}{demo&&' · 示例数据'}</span></header>
  <section className="score">
   <h1>{logTitle(l)}</h1>
   <p className="huge"><b>{activeMinutes(l)}</b><span>分钟<br/>有效训练</span></p>
   <dl><div><dt>在馆</dt><dd>{logMinutes(l)}<small>分钟</small></dd></div><div><dt>动作次数</dt><dd>{reps}<small>次</small></dd></div><div><dt>消耗（估）</dt><dd>{Math.round(l.kcal??0)}<small>千卡</small></dd></div></dl>
   <Barbell loads={loads} warm={l.items.some(x=>!x.regions.length)}/>
  </section>
  <section className="motion">
   <div className="stage"><header><p><b>{now.name}</b><span>{now.start?time(now.start)+' 开始':''}</span></p><button onClick={()=>play(v=>!v)}>{playing?'暂停':'播放'}</button></header>
    <Skeleton name={now.name} color={color} playing={playing}/><p className="sample">示意动画，不是你的真实动作</p></div>
   <div className="strip" role="group" aria-label="在馆时间轴">{l.items.map((x,i)=>x.start&&<button key={i} aria-label={x.name} aria-pressed={i===at} onClick={()=>setAt(i)} style={{left:100*(x.start-start)/(l.seconds*1000)+'%',width:100*(x.seconds??0)/l.seconds+'%',background:plate[levelOf(x)]}}/>)}</div>
   <p className="ticks"><span>{time(start)} 进馆</span><span>空白处是休息</span><span>{time(l.id)} 离馆</span></p>
  </section>
  <section className="log"><h2>训练记录</h2>
   <table><thead><tr><th scope="col">开始</th><th scope="col">动作</th><th scope="col">次数</th><th scope="col">分钟</th></tr></thead>
    {l.items.map((x,i)=><tbody key={i} className={i===at?'sel':''}><tr onClick={()=>setAt(i)}><td>{x.start?time(x.start):''}</td><td><button aria-pressed={i===at} onClick={()=>setAt(i)}><i style={{background:plate[levelOf(x)]}}/>{x.name}{x.check&&<em>待确认</em>}</button></td><td>{x.reps||'—'}</td><td>{minutes(x.seconds??0)}</td></tr>
     {x.check&&i===at&&<tr><td colSpan={4}><Confirm item={x} save={save}/></td></tr>}</tbody>)}
    <tfoot><tr><td/><th scope="row">合计</th><td>{reps}</td><td>{minutes(sum(l.items,x=>x.seconds??0))}</td></tr></tfoot></table>
  </section>
  <section className="body"><h2>练到哪里</h2>
   <div><figure><Body regions={loads.map(x=>x.region)} tone={tone}/><Body back regions={loads.map(x=>x.region)} tone={tone}/></figure>
    <dl>{loads.map(x=><div key={x.region}><dt><i style={{background:plate[x.level]}}/>{x.region}<small>{x.level}</small></dt><dd>{x.items.join('、')}</dd></div>)}</dl></div>
   <p className="fine">根据动作推算，不是肌肉实测。</p>
  </section>
  <footer><Energy pose="burst"/><p><b>第 {demo?1:p.logs.findIndex(v=>v.id===l.id)+1} 次打卡</b>{demo?'这是示例，不计入你的记录。':'已自动记到日历里。'}</p>{!demo&&<button onClick={()=>setShare(true)}>生成海报</button>}</footer>
  {share&&<Poster log={l} onClose={()=>setShare(false)}/>}
 </div>
}
function View(){
 const {p}=useGym(),id=Number(useSearchParams().get('id'))
 const ai=p.logs.filter(l=>l.source==='ai'),mine=ai.find(l=>l.id===id)??ai.at(-1),demo=useMemo(()=>toLog(demoBack(Date.now()),3)!,[])
 return <Sheet key={(mine??demo).id} log={mine??demo} demo={!mine}/>
}
export function ReportNext(){return <Suspense><View/></Suspense>}

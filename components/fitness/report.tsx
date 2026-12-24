'use client'
import {CSSProperties,Suspense,useEffect,useState} from 'react'
import {useSearchParams} from 'next/navigation'
import Link from 'next/link'
import {HelpCircle,Pencil,RotateCcw,Share2} from 'lucide-react'
import {toast} from 'sonner'
import {Body} from './art'
import {Energy} from './energy'
import {LogRow} from './calendar'
import {LogStats} from './workout'
import {calm,Count,Pop} from './play'
import {Poster} from './poster'
import {actions} from './detection'
import {earnedBy,MoveArt,StickerArt} from './stickers'
import {bowls,dateText,fmt,Item,Load,Log,logMinutes,logTitle,note,Region,regionLoads,regions,shift,sum} from './model'
import {useGym} from './store'
import {PageHead,Popup} from './shell'

const time=(t:number)=>new Date(t).toTimeString().slice(0,5)
const span=(s:number)=>s<60?s+' 秒':Math.round(s/60)+' 分钟'
const colors={'主练':'#ffb52b','辅助':'#ffd683','带到':'#ffefcd'}

/** 肌肉图：先扫描，再按负荷从高到低逐个点亮。点部位可以看是哪些动作练到的。 */
function Muscles({loads,scan=false,active,onPick,caption}:{loads:Load[],scan?:boolean,active:Region|null,onPick:(r:Region|null)=>void,caption:string}){
 const [step,setStep]=useState(scan?-1:99)
 useEffect(()=>{
  if(!scan||calm()){setStep(99);return}
  let n=-1
  const next=()=>{n++;setStep(n);if(n<=loads.length)id=setTimeout(next,n?420:0)}
  let id=setTimeout(next,1500)
  return ()=>clearTimeout(id)
 // 只在挂载时播放一次，修改动作后不重播
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[])
 const shown=loads.slice(0,Math.max(0,step)),tone=Object.fromEntries(shown.map(x=>[x.region,colors[x.level]]))
 const newest=step<=loads.length&&step>0?shown.at(-1)?.region:null
 const pick=(r:Region)=>onPick(active===r?null:r)
 const props={regions:shown.map(x=>x.region),tone,active:active??newest}
 return <><div className={'muscleMap'+(step<0?' scanning':'')} onClick={e=>{const r=(e.target as Element).getAttribute('data-region') as Region|null;if(r&&loads.some(x=>x.region===r))pick(r);else if(active)onPick(null)}}>
   <figure><Body {...props}/><figcaption>正面</figcaption></figure><figure><Body back {...props}/><figcaption>背面</figcaption></figure>
   <p className="mapNote" role="status">{step<0?'正在分析动作…':caption}</p>
  </div>
  <div className="loads">{loads.map((x,i)=>{const on=i<step;return <button key={x.region} className={(on?'on ':'')+(x.level==='主练'?'top':'')} aria-pressed={active===x.region} onClick={()=>pick(x.region)}>
   <i style={{background:colors[x.level]}}/><b>{x.region}</b><em>{x.level}</em><small>{x.items.join('、')}</small></button>})}</div></>
}
function Fix({item,only,save,close}:{item:Item,only:boolean,save:(x:Item|null)=>void,close:()=>void}){
 return <Popup title={item.check?'这是「'+item.name+'」吗？':'修改动作'} subtitle={(item.start?time(item.start)+' 开始 · ':'')+span(item.seconds??0)+(item.reps?' · '+item.reps+' 次':'')} onClose={close}>
  {item.check&&<button className="btn main" onClick={()=>save({...item,check:false})}>没错，是{item.name}</button>}
  <p className="quiet">{item.check?'不是的话，选一个正确的：':'选择正确的动作：'}</p>
  <div className="picks">{Object.keys(actions).filter(n=>!item.check||n!==item.name).map(n=><button key={n} aria-pressed={n===item.name} onClick={()=>save({...item,name:n,regions:actions[n],check:false})}>{n}</button>)}</div>
  {!only&&<button className="btn plain" onClick={()=>save(null)}>这不是我做的，删除</button>}
 </Popup>
}
function AiDetail({log,fresh}:{log:Log,fresh:boolean}){
 const {p,change}=useGym(),[edit,setEdit]=useState(-1),[active,setActive]=useState<Region|null>(null)
 const loads=regionLoads(log)
 const save=(x:Item|null)=>{
  const items=x?log.items.map((v,i)=>i===edit?x:v):log.items.filter((_,i)=>i!==edit)
  change({logs:p.logs.map(l=>l.id===log.id?{...l,items}:l)});setEdit(-1);setActive(null);toast.success('已更新报告')
 }
 return <><div className="twoCols"><section className="block"><h2>今天练到的肌肉</h2>
   {loads.length?<Muscles loads={loads} scan={fresh} active={active} onPick={setActive} caption="点一块肌肉，看是哪些动作练到的"/>:<p className="quiet">这次以热身和拉伸为主，没有重点训练的部位。</p>}</section>
  <section className="block"><h2>训练时间线</h2><ol className={'timeline'+(fresh?' play':'')}>{log.items.map((x,i)=><li key={i} style={{'--i':i} as CSSProperties} className={(x.check?'check ':'')+(active&&!x.regions.includes(active)?'dim':'')}>
   <time>{x.start?time(x.start):''}</time><button onClick={()=>setEdit(i)}><MoveArt name={x.name}/><span><b>{x.name}</b><small>{span(x.seconds??0)}{x.reps?' · '+x.reps+' 次':''}</small></span>{x.check?<em><HelpCircle size={16}/>待确认</em>:<Pencil size={16} aria-label="修改"/>}</button></li>)}</ol></section></div>
  {edit>=0&&<Fix item={log.items[edit]} only={log.items.length===1} save={save} close={()=>setEdit(-1)}/>}
 </>
}
function ManualDetail({log}:{log:Log}){
 const [active,setActive]=useState<Region|null>(null)
 return <div className="twoCols"><section className="block"><h2>练到的肌肉</h2><Muscles loads={regionLoads(log)} active={active} onPick={setActive} caption="点一块肌肉，看是哪些动作练到的"/></section>
  <section className="block"><h2>每组记录</h2><ul className="moves">{log.items.map(x=><li key={x.name} className={active&&!x.regions.includes(active)?'dim':''}><MoveArt name={x.name}/><b>{x.name}</b><span>{x.sets.map((r,k)=><i key={k}>{r.kg?fmt(r.kg)+'×'+r.reps:r.reps+' 次'}</i>)}</span></li>)}</ul></section></div>
}
function Detail({log,fresh}:{log:Log,fresh:boolean}){
 const {p}=useGym(),[share,setShare]=useState(false),[round,replay]=useState(0),play=fresh||round>0,won=earnedBy(p,log)
 return <><PageHead title={logTitle(log)} back={['/reports','全部报告']}><button className="btn main" onClick={()=>setShare(true)}><Share2 size={18}/>分享</button><p>{dateText(log.day)} · {log.source==='ai'?'AI 记录':'手动记录'}</p></PageHead>
  <div className={'ticket'+(play?' play':'')} key={'t'+round}><LogStats log={log} animate={play}/>{!!log.kcal&&<p className="fun">{bowls(log.kcal)}</p>}<span className="mark" aria-label="已打卡">已打卡{play&&<Pop/>}</span></div>
  <p className="say withFace"><Energy pose={log.source==='ai'?'sprint':'portrait'}/><span>{note(log,p.logs)}</span></p>
  {won.length>0&&<section className={'block won'+(play?' play':'')}><h2>解锁了 {won.length} 张新贴纸<Link href="/stickers">贴纸册</Link></h2><div className="wonRow" tabIndex={0} role="group" aria-label="新贴纸">{won.map((s,i)=><span key={s.key} style={{'--i':i} as CSSProperties}><StickerArt s={s}/></span>)}</div></section>}
  {log.source==='ai'?<AiDetail key={log.id+'-'+round} log={log} fresh={play}/>:<ManualDetail log={log}/>}
  {log.source==='ai'&&<button className="btn plain replay" onClick={()=>{replay(n=>n+1);scrollTo({top:0,behavior:'smooth'})}}><RotateCcw size={16}/>重播报告动画</button>}
  {share&&<Poster log={log} onClose={()=>setShare(false)}/>}
 </>
}
function Overview(){
 const {p,today}=useGym(),[all,showAll]=useState(false),[active,setActive]=useState<Region|null>(null)
 if(!p.logs.length)return <><PageHead title="训练报告"/><div className="empty"><Energy pose="rest"/><h2>还没有训练记录</h2><p>到合作健身房练一次，这里会自动出现你的动作、时长和练到的肌肉。</p><Link className="btn main" href="/learn">回首页</Link><Link className="btn plain" href="/lesson">手动打卡</Link></div></>
 const recent=p.logs.filter(l=>l.day>shift(today,-7)),hours=sum(p.logs,logMinutes)/60,list=[...p.logs].reverse()
 const loads=recent.length?regionLoads({...recent[0],items:recent.flatMap(l=>l.items)}):[]
 const missing=regions.filter(r=>!loads.some(x=>x.region===r)),kcal=sum(recent,l=>l.kcal??0)
 return <><PageHead title="训练报告"/>
  <dl className="stats"><div><dt>累计打卡</dt><dd><Count to={p.logs.length}/><small>次</small></dd></div><div><dt>累计时长</dt><dd><Count to={Math.round(hours*10)/10}/><small>小时</small></dd></div>{kcal>0&&<div><dt>近 7 天热量（估）</dt><dd><Count to={Math.round(kcal)}/><small>千卡</small></dd></div>}</dl>
  <div className="twoCols"><section className="block"><h2>最近 7 天练到的肌肉</h2>
   {loads.length?<Muscles loads={loads} active={active} onPick={setActive} caption={missing.length?'还没练到：'+missing.join('、'):'六个部位都练到了，很均衡！'}/>:<p className="quiet">最近 7 天还没有训练。</p>}</section>
  <section className="block"><h2>训练记录</h2>{(all?list:list.slice(0,6)).map(l=><LogRow key={l.id} log={l}/>)}
   {!all&&list.length>6&&<button className="btn soft" onClick={()=>showAll(true)}>查看全部 {list.length} 次</button>}</section></div></>
}
function View(){
 const {p}=useGym(),query=useSearchParams(),log=p.logs.find(l=>l.id===Number(query.get('id')))
 return log?<Detail log={log} fresh={query.get('new')==='1'}/>:<Overview/>
}
export function Reports(){return <Suspense><View/></Suspense>}

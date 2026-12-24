'use client'
import React,{useEffect,useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {ChevronRight,Dumbbell,ScanLine,Share2} from 'lucide-react'
import {Energy,splash} from './energy'
import {Buddy} from './play'
import {Scene} from './scene'
import {album,StickerArt} from './stickers'
import {Poster} from './poster'
import {demoBack,demoEmpty,glimpses,toLog} from './detection'
import {chapterDone,chapterOf,chapterSize,dateText,draftKey,Log,logBrief,logMinutes,logTitle,monday,shift,streak,themeOf,weekDays,weekNames} from './model'
import {useGym} from './store'
import {Avatar,Popup} from './shell'

/** 满格能量是 AI 记录，浅的是手动打卡。 */
export const stampPose=(l:Log)=>l.source==='ai'?'sprint' as const:'portrait' as const
const clockText=(t:number)=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}

function Hero({onShare}:{onShare:(l:Log)=>void}){
 const {p,today,change}=useGym(),router=useRouter()
 const last=p.logs.at(-1),done=last?.day===today?last:null,visit=p.visit
 const [draft,setDraft]=useState(false),[ask,setAsk]=useState<'consent'|'leave'|null>(null)
 useEffect(()=>{try{setDraft(!!localStorage.getItem(draftKey))}catch{}},[])
 const enter=()=>change({ai:true,visit:{phase:'in',start:Date.now()}})
 const leave=(demo:'normal'|'empty')=>{setAsk(null);change({visit:{phase:'processing',start:visit!.start,demo}})}
 // 演示：等几秒代替后台出结果。接真实接口时换成查询或推送。
 useEffect(()=>{
  if(visit?.phase!=='processing')return
  const id=setTimeout(()=>{
   const log=toLog((visit.demo==='empty'?demoEmpty:demoBack)(Date.now()),p.goal)
   if(!log)return change({visit:{...visit,phase:'empty'}})
   change({logs:[...p.logs,log],visit:null})
   router.push('/reports?id='+log.id+'&new=1')
  },3200)
  return ()=>clearTimeout(id)
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[visit?.phase])

 const phase=visit?.phase??(done?'done':'idle')
 const days=weekDays(p,monday(today)),left=p.goal-days
 const mood={idle:'sleepy',in:'ready',processing:'ready',empty:'sleepy',done:'proud'}[phase] as 'sleepy'|'ready'|'proud'
 return <section className={'hero is-'+phase}>
  <div className="bubble">
   <p className="heroDate">{dateText(today)}</p>
   {phase==='in'&&<><h1>放心练，我盯着呢</h1>
    <p className="heroMeta"><i className="live"/>{clockText(visit!.start)} 进馆，AI 正在记录</p>
    <p className="heroHint">手机可以收起来了，练完自动出报告。</p></>}
   {phase==='processing'&&<><h1>别催，正在画贴纸</h1><p className="heroMeta" role="status">正在核对你今天做了哪些动作…</p><div className="working" aria-hidden><i/></div></>}
   {phase==='empty'&&<><h1>这次我没看清</h1>
    <p className="heroMeta">只看到几个瞬间：{glimpses(demoEmpty(0)).join('、')}</p>
    <p className="heroHint">没有识别到连续训练，所以没有自动打卡。</p></>}
   {phase==='done'&&<><h1>今天练到位了！</h1>
    <p className="heroMeta">{logTitle(done!)} · {logMinutes(done!)} 分钟 · {logBrief(done!)}</p></>}
   {phase==='idle'&&<><h1>{left>0&&left<p.goal?'再来 '+left+' 天就达标':'器械在等你，我也在'}</h1>
    <p className="heroMeta">不用点手机，AI 帮你记动作和时长</p></>}
  </div>
  <div className="buddyStage"><svg className="splash" viewBox="0 0 340 220" aria-hidden><path d={splash}/></svg>
   <Buddy key={mood} level={phase==='done'?1:Math.min(1,days/p.goal)} mood={mood} watching={phase==='in'||phase==='processing'} lines={phase==='in'?['最后一个！真的是最后一个','手机收起来，我替你数']:phase==='done'?['今天的你很能打','快去吃点好的','明天休息也算数']:[left>0?'这周还差 '+left+' 天！':'本周已达标！','躺着也行，反正我也躺着','走，就练二十分钟']}/></div>
  <div className="heroFoot">
   {phase==='in'&&<><div className="heroActions"><button className="btn soft" onClick={()=>setAsk('leave')}>模拟离馆（演示）</button></div></>}
   {phase==='empty'&&<><div className="heroActions"><Link className="btn main" href="/lesson" onClick={()=>change({visit:null})}>手动补记</Link><button className="btn soft" onClick={()=>change({visit:null})}>知道了</button></div></>}
   {phase==='done'&&<><div className="heroActions"><Link className="btn main" href={'/reports?id='+done!.id}>看报告</Link><button className="btn soft" onClick={()=>onShare(done!)}><Share2 size={19}/>海报</button></div>
    <Link className="heroMore" href="/lesson">{draft?'继续没练完的训练':'再手动记一次'}<ChevronRight size={16}/></Link></>}
   {phase==='idle'&&<><div className="heroActions"><button className="btn main" onClick={()=>p.ai?enter():setAsk('consent')}><ScanLine size={20}/>模拟进馆（演示）</button></div>
    <Link className="heroMore" href="/lesson"><Dumbbell size={16}/>{draft?'继续没练完的训练':'不在健身房？手动打卡'}<ChevronRight size={16}/></Link></>}
  </div>
  {ask==='consent'&&<Popup title="开启 AI 自动记录？" subtitle="你在合作健身房训练时，场内摄像头会识别你的动作、次数和时长，用来生成训练报告。可以随时在「我的」里关闭。" onClose={()=>setAsk(null)}>
   <button className="btn main" onClick={()=>{setAsk(null);enter()}}>同意并开启</button><Link className="btn soft" href="/lesson">不开启，手动打卡</Link></Popup>}
  {ask==='leave'&&<Popup title="模拟离馆" subtitle="选一种检测结果，看看用户会看到什么。" onClose={()=>setAsk(null)}>
   <button className="btn main" onClick={()=>leave('normal')}>识别正常</button><button className="btn soft" onClick={()=>leave('empty')}>只有单点，没有连续训练</button></Popup>}
 </section>
}
function Week(){
 const {p,today}=useGym(),start=monday(today),n=weekDays(p,start),weeks=streak(p,today)
 return <section className="week card">
  <div className="weekTop">
   <p className="bigStat">{weeks?<><b>{weeks}</b><span>周<br/>连续达标</span></>:<><b>{p.goal-n}</b><span>天<br/>就能达标</span></>}</p>
   <p className="weekGoal"><b>{n}</b> / {p.goal} 天<span>{n>=p.goal?'本周目标达成！':'本周已练'}</span></p>
  </div>
  <Link href="/calendar" className="weekDays" aria-label={'本周练了 '+n+' 天，查看日历'}>{weekNames.map((d,k)=>{
   const day=shift(start,k),log=p.logs.find(l=>l.day===day)
   return <span key={d} style={{'--i':k} as React.CSSProperties} className={day===today?'today':day<today?'past':''}><small>{d}</small>{log?<Energy pose={stampPose(log)}/>:<i>{Number(day.slice(8))}</i>}</span>
  })}</Link>
 </section>
}
function Newest(){
 const {p}=useGym(),all=album(p),got=all.filter(s=>s.log).sort((a,b)=>b.log!.id-a.log!.id)
 return <Link href="/stickers" className="newest card"><header><h2>贴纸册</h2><span>{got.length} / {all.length}<ChevronRight size={18}/></span></header>
  <div>{(got.length?got:all).slice(0,4).map(s=><StickerArt key={s.key} s={s} locked={!s.log}/>)}</div>
  {!got.length&&<p className="quiet">练一个新动作，就解锁一张贴纸。</p>}</Link>
}
export function Home(){
 const {p}=useGym(),chapter=chapterOf(p),[share,setShare]=useState<Log|null>(null)
 return <>
  <header className="topBar"><Link href="/learn" className="wordmark">练级</Link><Link href="/me" aria-label="我的"><Avatar/></Link></header>
  <Hero onShare={setShare}/><Week/><Newest/>
  <section className="journey"><header><h2>第 {chapter+1} 章 · {themeOf(chapter).name}</h2><span>{chapterDone(p)} / {chapterSize} 次</span></header>
   <Scene chapter={chapter} logs={p.logs.slice(chapter*chapterSize)}/></section>
  {share&&<Poster log={share} onClose={()=>setShare(null)}/>}
 </>
}

'use client'
import Link from 'next/link'
import {useState} from 'react'
import {ChevronRight} from 'lucide-react'
import {toast} from 'sonner'
import {Energy} from './energy'
import {Art} from './art'
import {Pop} from './play'
import {fmt,gems,goods,initial,level,levelProgress,monday,tasks,weekDays,xp} from './model'
import {sampleLogs} from './sample'
import {useGym} from './store'
import {Avatar,faces,Gauge,PageHead,Popup} from './shell'

const home:[string,string]=['/me','我的']
function Edit({close}:{close:()=>void}){
 const {p,change}=useGym(),[face,choose]=useState(p.face),[name,rename]=useState(p.name)
 return <Popup title="头像和昵称" subtitle="会显示在打卡海报上。" onClose={close}>
  <div className="faces">{faces.map((pose,i)=><button key={pose} aria-pressed={i===face} onClick={()=>choose(i)}><Energy pose={pose}/>{['准备','发力','恢复'][i]}</button>)}</div>
  <label className="field">昵称<input value={name} maxLength={9} onChange={e=>rename(e.target.value)}/></label>
  <button className="btn main" disabled={!name.trim()} onClick={()=>{change({name:name.trim(),face});close();toast.success('已保存')}}>保存</button>
 </Popup>
}
export function Me(){
 const {p,today,change}=useGym(),[panel,open]=useState<'edit'|'sample'|'clear'|null>(null)
 const prize=tasks(p,today).filter(q=>q.value>=q.max&&!p.claimed.includes(q.key)).length,lv=levelProgress(p)
 const close=()=>open(null)
 const sample=()=>{change({logs:sampleLogs(today),ai:true,claimed:[],owned:[],worn:-1,visit:null});close();toast.success('已载入示例记录')}
 return <><PageHead title="我的"/>
  <section className="profile"><Avatar/><div><h2>{p.name}</h2><p>{level(p)} 级 · 再 {lv.max-lv.value} 经验升级</p><Gauge label="等级经验" {...lv}/></div><button className="btn soft" onClick={()=>open('edit')}>编辑</button></section>
  <nav className="menu" aria-label="更多功能">
   <Link href="/quests"><Art name="target"/><span><b>挑战任务</b><small>每周更新，完成领能量石</small></span>{prize>0&&<em>{prize} 个可领取</em>}<ChevronRight/></Link>
   <Link href="/shop"><Art name="shop"/><span><b>能量商店</b><small>现有 {gems(p)} 颗能量石</small></span><ChevronRight/></Link>
   <Link href="/leaderboard"><Art name="cup"/><span><b>排行榜</b><small>对手是模拟数据</small></span><ChevronRight/></Link>
  </nav>
  <section className="block"><label className="switch"><span><b>AI 自动记录</b><small>开启后，你在合作健身房的训练会由场内摄像头识别并生成报告。</small></span><input type="checkbox" role="switch" checked={p.ai} onChange={e=>change({ai:e.target.checked,...(e.target.checked?{}:{visit:null})})}/></label></section>
  <section className="block"><h2>数据</h2><p className="quiet">记录只保存在这个浏览器里，换设备或清除浏览数据后会丢失。</p>
   <div className="btnRow"><button className="btn soft" onClick={()=>p.logs.length?open('sample'):sample()}>载入示例记录</button><button className="btn soft" disabled={!p.logs.length} onClick={()=>open('clear')}>清空记录</button></div></section>
  {panel==='edit'&&<Edit close={close}/>}
  {panel==='sample'&&<Popup title="用示例记录替换？" subtitle={'你现有的 '+p.logs.length+' 次训练记录和奖励会被覆盖，无法恢复。'} onClose={close}><button className="btn main" onClick={sample}>替换</button><button className="btn soft" onClick={close}>取消</button></Popup>}
  {panel==='clear'&&<Popup title="清空全部记录？" subtitle={'将删除 '+p.logs.length+' 次训练记录和所有奖励，无法恢复。'} onClose={close}><button className="btn main" onClick={()=>{change({...initial,name:p.name,face:p.face,goal:p.goal,ai:p.ai});close();toast.success('已清空')}}>清空</button><button className="btn soft" onClick={close}>取消</button></Popup>}
 </>
}
export function Missions(){
 const {p,today,change}=useGym(),[just,setJust]=useState('')
 return <><PageHead title="挑战任务" back={home}/>
  <div className="tasks">{tasks(p,today).map(q=>{const got=p.claimed.includes(q.key),ok=q.value>=q.max
   return <div key={q.key} className={'task'+(ok&&!got?' ready':'')}><Art name={q.icon} size={36}/><span><b>{q.title}</b><small>{Math.min(q.value,q.max)} / {q.max} {q.unit} · +{q.reward} 能量石</small><Gauge label={q.title} value={q.value} max={q.max}/></span>
    {ok?<button className="btn main" disabled={got} onClick={()=>{setJust(q.key);change({claimed:[...p.claimed,q.key]});toast.success('已领取 '+q.reward+' 颗能量石')}}>{got?'已领取':'领取'}{just===q.key&&<Pop/>}</button>:<Link className="btn soft" href="/learn">去训练</Link>}</div>})}</div></>
}
export function Board(){
 const {p,today}=useGym(),[tab,setTab]=useState(0)
 const rows=[...([['阿宁',2030,4],['大力丸',1680,3],['林夕',1490,3],['晨练小白',1350,2],['七七',1240,2],['隔壁老王',1100,1],['多多',940,1]] as [string,number,number][]).map(([name,points,days])=>({name,points,days,me:false})),{name:p.name,points:xp(p),days:weekDays(p,monday(today)),me:true}]
  .sort((a,b)=>tab?b.days-a.days||b.points-a.points:b.points-a.points)
 const score=(r:{points:number,days:number})=>tab?r.days+' 天':fmt(r.points)+' 经验'
 return <><PageHead title="排行榜" back={home}><p>对手是模拟数据</p></PageHead>
  <div className="segments" role="group" aria-label="排行方式">{['累计经验','本周天数'].map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>setTab(i)}>{t}</button>)}</div>
  <ol className="podium" key={tab}>{rows.slice(0,3).map((r,i)=><li key={r.name+r.me} className={'p'+(i+1)+(r.me?' me':'')}>{r.me?<Avatar/>:<i>{r.name[0]}</i>}<b>{r.name}{r.me&&'（我）'}</b><small>{score(r)}</small><strong>{i+1}</strong></li>)}</ol>
  <ol className="ranks" start={4}>{rows.slice(3).map((r,i)=><li key={r.name+r.me} className={r.me?'me':''}><strong>{i+4}</strong>{r.me?<Avatar/>:<i>{r.name[0]}</i>}<b>{r.name}{r.me&&'（我）'}</b><span>{score(r)}</span></li>)}</ol></>
}
export function Shop(){
 const {p,change}=useGym(),[select,setSelect]=useState(-1),item=goods[select],have=gems(p)
 return <><PageHead title="能量商店" back={home}><p className="purse"><Art name="gem" size={24}/>{have}</p></PageHead>
  <div className="goods">{goods.map((g,i)=>{const owned=p.owned.includes(i),worn=p.worn===i,poor=have<g.price
   return <div key={g.name}><span className="avatar large" style={{borderColor:g.color}}><Energy pose={faces[p.face]||'portrait'}/><Art name={g.icon} size={36}/></span><b>{g.name}</b><small><Art name="gem" size={17}/>{g.price}</small>
    <button className={'btn '+(owned?'soft':'main')} disabled={!owned&&poor} onClick={()=>owned?change({worn:worn?-1:i}):setSelect(i)}>{worn?'卸下':owned?'佩戴':poor?'还差 '+(g.price-have):'兑换'}</button></div>})}</div>
  {item&&<Popup title={'兑换'+item.name+'？'} subtitle={'使用 '+item.price+' 颗能量石，兑换后自动佩戴。'} onClose={()=>setSelect(-1)}>
   <button className="btn main" onClick={()=>{if(item.price<=have&&!p.owned.includes(select)){change({owned:[...p.owned,select],worn:select});toast.success('已佩戴'+item.name)}setSelect(-1)}}>确认兑换</button><button className="btn soft" onClick={()=>setSelect(-1)}>取消</button></Popup>}</>
}

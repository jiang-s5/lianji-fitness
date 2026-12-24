'use client'
import {createContext,ReactNode,useContext,useEffect,useState} from 'react'
import {initial,keyOf,legacyKey,Log,plan,Player,SetRecord,storageKey} from './model'

type Store={p:Player,today:string,ready:boolean,change:(part:Partial<Player>)=>void}
const Context=createContext<Store>({p:initial,today:'2000-01-01',ready:false,change:()=>{}})
export const useGym=()=>useContext(Context)

/** 早期记录只有计划编号和每组数据，补成现在的格式。 */
function upgrade(l:Log&{sets?:SetRecord[][]}):Log{
 if(l.items)return l
 const {sets=[],...rest}=l,s=plan[l.plan??0]
 return {...rest,source:'manual',items:s.moves.map((x,i)=>({name:x.name,regions:x.regions,sets:sets[i]??[]})).filter(x=>x.sets.length)}
}
function load():Player{
 try{
  const raw=localStorage.getItem(storageKey)
  if(raw){const p={...initial,...JSON.parse(raw)};return {...p,logs:p.logs.map(upgrade)}}
  // 旧版只有模拟进度，只沿用头像和昵称
  const old=JSON.parse(localStorage.getItem(legacyKey)||'null')
  if(old)return {...initial,name:old.name||initial.name,face:old.face||0}
 }catch{}
 return initial
}
export function Store({children}:{children:ReactNode}){
 const [p,setP]=useState(initial),[today,setToday]=useState('2000-01-01'),[ready,setReady]=useState(false)
 useEffect(()=>{
  // 日期和存档都只在浏览器里才有，读完再渲染页面内容
  const sync=()=>setToday(keyOf(new Date()))
  setP(load());sync();setReady(true)
  document.addEventListener('visibilitychange',sync)
  const id=setInterval(sync,60e3)
  return ()=>{document.removeEventListener('visibilitychange',sync);clearInterval(id)}
 },[])
 useEffect(()=>{if(ready)try{localStorage.setItem(storageKey,JSON.stringify(p))}catch{}},[p,ready])
 const change=(part:Partial<Player>)=>setP(old=>({...old,...part}))
 return <Context.Provider value={{p,today,ready,change}}>{children}</Context.Provider>
}

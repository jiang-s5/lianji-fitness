'use client'
import {CSSProperties,useState} from 'react'
import Link from 'next/link'
import {Energy} from './energy'
import {album,Sticker,StickerArt} from './stickers'
import {dateText} from './model'
import {useGym} from './store'
import {PageHead,Popup} from './shell'

export function Stickers(){
 const {p}=useGym(),[open,setOpen]=useState<Sticker|null>(null),all=album(p),got=all.filter(s=>s.log).length
 const sheet=(title:string,list:Sticker[])=><section className="block"><h2>{title}<small>{list.filter(s=>s.log).length} / {list.length}</small></h2>
  <div className="album">{list.map((s,i)=><button key={s.key} style={{'--i':i} as CSSProperties} aria-label={s.log?s.cap+'，已解锁':'未解锁：'+s.how} onClick={()=>setOpen(s)}><StickerArt s={s} locked={!s.log}/>{!s.log&&<small>{s.title}</small>}</button>)}</div></section>
 return <><PageHead title="贴纸册"/>
  <div className="speak"><Energy pose={got?'sprint':'portrait'} level={got/all.length}/><p>{got===all.length?'全收齐了！这本册子可以传家。':got?'收了 '+got+' 张，还有 '+(all.length-got)+' 张在器械后面躲着。':'一张都还没有。练一个动作，我就画一张给你。'}</p></div>
  {sheet('动作贴纸',all.filter(s=>s.how.startsWith('练一次')))}
  {sheet('里程碑',all.filter(s=>!s.how.startsWith('练一次')))}
  {open&&<Popup title={open.log?open.cap:'还没解锁'} subtitle={open.log?dateText(open.log.day)+' 解锁 · '+(open.times?open.title+'，一共练过 '+open.times+' 次':open.title):open.how+'就能拿到。'} onClose={()=>setOpen(null)}>
   <div className="stickerBig"><StickerArt s={open} locked={!open.log}/></div>
   {open.log?<Link className="btn main" href={'/reports?id='+open.log.id}>看那天的报告</Link>:<Link className="btn main" href="/learn">去训练</Link>}</Popup>}
 </>
}

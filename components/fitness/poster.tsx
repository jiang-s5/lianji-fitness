'use client'
import {useEffect,useRef,useState} from 'react'
import {Download,Share2} from 'lucide-react'
import {toast} from 'sonner'
import {Energy,splash} from './energy'
import {cutCss,earnedBy,Sticker,StickerArt} from './stickers'
import {activeMinutes,dateText,fmt,Log,logMinutes,logSets,logTitle,logVolume,logReps,Player,streak} from './model'
import {useGym} from './store'
import {Popup} from './shell'

const W=1080,H=1440,font='"PingFang SC","Microsoft YaHei",system-ui,sans-serif',hand='KuaiLe,'+font,ink='#161616'
/** 把页面里画好的 SVG 转成图片。样式不会跟过去，贴纸白边的样式要一起带上。 */
async function picture(svg:SVGElement,w:number){
 const el=svg.cloneNode(true) as SVGElement,[,,vw,vh]=svg.getAttribute('viewBox')!.split(' ').map(Number)
 el.setAttribute('xmlns','http://www.w3.org/2000/svg');el.setAttribute('width',String(w));el.setAttribute('height',String(w*vh/vw))
 const css=document.createElementNS('http://www.w3.org/2000/svg','style');css.textContent=cutCss;el.prepend(css)
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(el));await img.decode()
 return img
}
async function draw(log:Log,p:Player,art:HTMLElement,won:Sticker[]){
 await document.fonts.load('80px KuaiLe','练级').catch(()=>{})
 const svgs=Array.from(art.querySelectorAll('svg')),hero=await picture(svgs[0],won.length?500:680),small=await Promise.all(svgs.slice(1).map(x=>picture(x,290)))
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
 const c=canvas.getContext('2d')!
 const text=(s:string,x:number,y:number,size:number,{weight=700,color=ink,align='left' as CanvasTextAlign,max=undefined as number|undefined,face=font,cut=0}={})=>{c.font=weight+' '+size+'px '+face;c.textAlign=align;if(cut){c.strokeStyle='#fff';c.lineWidth=cut;c.lineJoin='round';c.strokeText(s,x,y,max)}c.fillStyle=color;c.fillText(s,x,y,max)}
 c.fillStyle='#f7f7f5';c.fillRect(0,0,W,H)
 c.fillStyle='#dededa';for(let y=20;y<H;y+=40)for(let x=20;x<W;x+=40){c.beginPath();c.arc(x,y,2.4,0,7);c.fill()}
 // 橙黄色块和角色
 const k=won.length?1.9:2.35,top=won.length?330:380
 c.save();c.translate(540-170*k,top);c.scale(k,k);c.fillStyle='#ffe4b0';c.fill(new Path2D(splash));c.restore()
 c.drawImage(hero,540-hero.width/2,won.length?292:330)
 text(dateText(log.day),80,118,38,{weight:600,color:'#5c5c58'})
 text(logTitle(log),74,248,122,{weight:400,face:hand,cut:30})
 text(log.source==='ai'?'AI 自动记录':'手动打卡',W-80,118,36,{weight:700,align:'right'})
 small.forEach((img,i)=>{
  const x=540+(i-(small.length-1)/2)*320,y=770
  c.save();c.translate(x,y+145);c.rotate([-.05,.04,-.03][i]);c.shadowColor='#0003';c.shadowBlur=14;c.shadowOffsetY=5;c.drawImage(img,-145,-140);c.shadowColor='transparent'
  text(won[i].cap,0,-104,38,{weight:400,face:hand,align:'center',cut:16});c.restore()
 })
 c.fillStyle='#fff';c.strokeStyle=ink;c.lineWidth=6;c.beginPath();c.roundRect(60,1070,W-120,306,44);c.fill();c.stroke()
 const volume=logVolume(log)
 ;(log.source==='ai'?[[String(activeMinutes(log)),'分钟有效训练'],[String(logReps(log)),'次动作'],[fmt(Math.round(log.kcal??0)),'千卡（估）']]:[[String(logMinutes(log)),'分钟'],[String(logSets(log)),'组'],volume?[fmt(volume),'公斤总重量']:[String(logReps(log)),'次']]).forEach(([n,l],i)=>{const x=220+i*320;text(n,x,1182,88,{weight:800,face:'ui-rounded,'+font,align:'center',max:290});text(l,x,1236,31,{weight:500,color:'#5c5c58',align:'center'})})
 c.fillStyle='#e4e4e0';c.fillRect(110,1266,W-220,3)
 const weeks=streak(p,log.day)
 text(p.name+(weeks?' · 连续达标 '+weeks+' 周':' · 第 '+(p.logs.findIndex(l=>l.id===log.id)+1)+' 次打卡'),110,1336,36,{max:660})
 text('练级',W-110,1342,58,{weight:400,face:hand,align:'right'})
 return new Promise<Blob>((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('empty')),'image/png'))
}
export function Poster({log,onClose}:{log:Log,onClose:()=>void}){
 const {p}=useGym(),[file,setFile]=useState<File|null>(null),[url,setUrl]=useState(''),[failed,fail]=useState(false)
 const art=useRef<HTMLDivElement>(null),won=earnedBy(p,log).slice(0,3)
 useEffect(()=>{
  let live=true,made=''
  draw(log,p,art.current!,won).then(b=>{if(!live)return;made=URL.createObjectURL(b);setFile(new File([b],'练级打卡-'+log.day+'.png',{type:'image/png'}));setUrl(made)}).catch(()=>live&&fail(true))
  return ()=>{live=false;if(made)URL.revokeObjectURL(made)}
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[log])
 const canShare=!!file&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]})
 const share=async()=>{try{await navigator.share({files:[file!]})}catch(e){if((e as Error).name!=='AbortError')toast.error('分享没有成功，可以先保存图片')}}
 return <Popup title="打卡海报" subtitle="保存图片，或直接分享给朋友。" onClose={onClose}>
  <div ref={art} hidden><Energy pose="burst"/>{won.map(s=><StickerArt key={s.key} s={s} bare/>)}</div>
  <div className="posterFrame">{url?<img src={url} alt={logTitle(log)+'打卡海报'}/>:<p role="status">{failed?'海报生成失败，请关闭后重试。':'正在生成…'}</p>}</div>
  <div className="btnRow">{canShare&&<button className="btn main" onClick={share}><Share2 size={18}/>分享</button>}
   {url&&<a className={'btn '+(canShare?'soft':'main')} href={url} download={file!.name}><Download size={18}/>保存图片</a>}</div>
 </Popup>
}

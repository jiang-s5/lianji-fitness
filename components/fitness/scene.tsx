import {CSSProperties} from 'react'
import Link from 'next/link'
import {Check,Dumbbell,Trophy} from 'lucide-react'
import {chapterSize,Log,logTitle} from './model'

type Point=[number,number]
// 路线从起点一路往上，最后一关在山顶。手机用竖版，宽屏用横版。
const layouts:{tall:{w:number,h:number,stops:Point[]},wide:{w:number,h:number,stops:Point[]}}={
 tall:{w:360,h:560,stops:[[92,502],[236,440],[122,354],[250,272],[116,196],[226,104]]},
 wide:{w:760,h:400,stops:[[70,318],[196,250],[326,318],[450,226],[574,262],[676,120]]}
}
const curve=(pts:Point[])=>pts.map(([x,y],i)=>{
 if(!i)return 'M'+x+' '+y
 const [a,b]=pts[i-1],my=(b+y)/2,mx=(a+x)/2
 return Math.abs(y-b)>Math.abs(x-a)*.45&&Math.abs(x-a)<170?'C'+a+' '+my+' '+x+' '+my+' '+x+' '+y:'C'+mx+' '+b+' '+mx+' '+y+' '+x+' '+y
}).join('')
const ink={stroke:'#161616',strokeWidth:3,strokeLinejoin:'round' as const,strokeLinecap:'round' as const}
const hills=['#fff','#f5f5f2','#ecece8']
const Tree=({x,y,s=1,pine=false}:{x:number,y:number,s?:number,pine?:boolean})=><g transform={`translate(${x} ${y}) scale(${s})`} {...ink} fill="#fff"><path d="M0 0v-20"/>{pine?<path d="M0-62-9-46h5l-10 15h7l-9 14h32l-9-14h7L4-46h5Z"/>:<path d="M0-60q19 14 18 30-1 14-18 14t-18-14q-1-16 18-30ZM-7-36q2-7 6-10"/>}</g>
const Cloud=({x,y,s=1}:{x:number,y:number,s?:number})=><path transform={`translate(${x} ${y}) scale(${s})`} {...ink} fill="#fff" d="M10 24a10 10 0 0 1 2-20 16 16 0 0 1 29-2 12 12 0 0 1 17 11 6 6 0 0 1-2 11Z"/>
const Kettlebell=({x,y}:{x:number,y:number})=><g transform={`translate(${x} ${y})`} {...ink}><path d="M-9-24q-5-16 9-16t9 16" fill="none" strokeWidth="6"/><path d="M-12-1q-9-8-5-17 5-9 17-9t17 9q4 9-5 17Z" fill="#ffb52b"/></g>
const Barbell=({x,y}:{x:number,y:number})=><g transform={`translate(${x} ${y}) rotate(-7)`} {...ink}><path d="M-36 0h72" strokeWidth="5"/><rect x="-29" y="-16" width="9" height="32" rx="3" fill="#ffb52b"/><rect x="20" y="-16" width="9" height="32" rx="3" fill="#ffb52b"/><rect x="-18" y="-10" width="6" height="20" rx="2" fill="#fff"/><rect x="12" y="-10" width="6" height="20" rx="2" fill="#fff"/></g>
function Board({kind,chapter,logs}:{kind:'tall'|'wide',chapter:number,logs:Log[]}){
 const done=logs.length
 const {w,h,stops}=layouts[kind],tall=kind==='tall'
 const route=curve(stops),walked=curve(stops.slice(0,done+1))
 return <div className={'scene '+kind} style={{aspectRatio:w+'/'+h}}>
  <svg viewBox={`0 0 ${w} ${h}`} aria-hidden>
   {tall?<>
    <circle cx="82" cy="78" r="38" {...ink} fill="#ffb52b"/><g className="drift"><Cloud x={268} y={40}/></g><g className="drift slow"><Cloud x={20} y={132} s={.7}/></g>
    <path {...ink} transform="scale(1.02 1)" fill={hills[0]} d="M-4 250Q70 170 150 150T226 118Q300 110 360 190V564H-4Z"/>
    <path {...ink} transform="scale(1.02 1)" fill={hills[1]} d="M-4 370q90-70 190-62t170-62v320H-4Z"/>
    <path {...ink} transform="scale(1.02 1)" fill={hills[2]} d="M-4 470q110-60 210-34t150-40v170H-4Z"/>
   </>:<>
    <circle cx="120" cy="86" r="46" {...ink} fill="#ffb52b"/><g className="drift"><Cloud x={300} y={48} s={1.2}/></g><g className="drift slow"><Cloud x={500} y={30} s={.8}/></g>
    <path {...ink} transform="scale(1.02 1)" fill={hills[0]} d="M-4 250q130-80 270-40t240-50 250-44v290H-4Z"/>
    <path {...ink} transform="scale(1.02 1)" fill={hills[1]} d="M-4 300q170-70 330-24t430-60v190H-4Z"/>
    <path {...ink} transform="scale(1.02 1)" fill={hills[2]} d="M-4 356q210-60 400-20t360-34v104H-4Z"/>
   </>}
   <path d={route} fill="none" stroke="#161616" strokeWidth="34" strokeLinecap="round"/>
   <path d={route} fill="none" stroke="#fff" strokeWidth="28" strokeLinecap="round"/>
   <path className="walked" pathLength={1} d={walked} fill="none" stroke="#ffb52b" strokeWidth="28" strokeLinecap="round"/>
   <path d={route} fill="none" stroke="#161616" strokeOpacity=".55" strokeWidth="2.5" strokeDasharray="8 10" strokeLinecap="round"/>
   {tall?<><Tree x={326} y={392}/><Tree x={300} y={408} s={.7} pine/><Tree x={30} y={300} s={.8}/><Tree x={330} y={206} s={.6} pine/><Kettlebell x={304} y={528}/><Barbell x={46} y={424}/></>
   :<><Tree x={36} y={250} s={.8}/><Tree x={262} y={222} s={.7} pine/><Tree x={724} y={300}/><Tree x={696} y={312} s={.7} pine/><Kettlebell x={452} y={366}/><Barbell x={222} y={366}/></>}
  </svg>
  {stops.map(([x,y],i)=>{
   const log=logs[i],state=log?'won':i===done?'now':'later',last=i===chapterSize-1
   const props={className:'stop '+state,style:{left:100*x/w+'%',top:100*y/h+'%','--i':i} as CSSProperties}
   const inner=<><span className="coin">{log?<Check size={22} strokeWidth={4}/>:last?<Trophy size={24}/>:i===done?<Dumbbell size={28}/>:<em>{chapter*chapterSize+i+1}</em>}</span>
    <b className={tall&&x>w/2?'left':''}>{log?logTitle(log):last?'登顶':i===done?'下一次打卡':'第 '+(chapter*chapterSize+i+1)+' 次'}</b></>
   return log?<Link key={i} href={'/reports?id='+log.id} {...props}>{inner}</Link>:<div key={i} {...props}>{inner}</div>
  })}
 </div>
}
export function Scene(props:{chapter:number,logs:Log[]}){
 return <><Board kind="tall" {...props}/><Board kind="wide" {...props}/></>
}

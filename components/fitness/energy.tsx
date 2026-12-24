import {CSSProperties,ReactNode,useId} from 'react'

// 能量团：黑白线稿角色。圆身子、大眼睛、肚子上一道波浪，波浪以下是「能量」，level 越高涨得越满。
// 全部是普通 SVG，不依赖图片；海报也直接用同一份图形。
export const inkColor='#161616',sun='#ffb52b'
/** 角色背后的手绘色块，340 × 220 */
export const splash='M52 38C96-4 170 22 226 14 296 6 338 62 322 116 312 176 246 214 170 206 104 218 34 198 20 134 10 96 20 66 52 38Z'
type P=[number,number]
export type Mood='look'|'cheer'|'sleep'|'tired'|'push'|'calm'
const line={fill:'none',stroke:inkColor,strokeWidth:4.6,strokeLinecap:'round' as const,strokeLinejoin:'round' as const}
const solid={...line,fill:'#fff'}

const at=(p:P[])=>p.length===3?`M${p[0]}Q${p[1]} ${p[2]}`:'M'+p.join('L')
/** 手脚：同一条线画两遍，外黑内白，就成了有描边的管子。三个点会弯成弧线。 */
export const Limb=({p,w=15}:{p:P[],w?:number})=><><path d={at(p)} {...line} strokeWidth={w}/><path d={at(p)} {...line} stroke="#fff" strokeWidth={w-8.6}/></>
export const Shoe=({x,y,r=0,flip=false}:{x:number,y:number,r?:number,flip?:boolean})=><g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip?-1:1} 1)`}><path {...solid} d="M-11 6C-14-4-9-12 0-11 5-10 6-5 13-4 21-3 24 1 23 7Z"/><path {...line} strokeWidth={7} d="M-10 7H22"/><path {...line} strokeWidth={3} d="M3-6 7-9M9-3l3-4"/></g>

function Face({mood}:{mood:Mood}){
 const cheeks=<path {...line} stroke={sun} strokeWidth={5.5} d="M-43 14l8 1M38 17l8 1"/>
 if(mood==='sleep')return <>{cheeks}<path {...line} d="M-33-2q10 9 21 0M13 0q10 9 21 0"/><path {...solid} strokeWidth={3.8} d="M-2 14q5-4 8 1 1 7-4 7-6-1-4-8Z"/></>
 if(mood==='push')return <>{cheeks}<path {...line} strokeWidth={5.4} d="M-33-14l17 8-17 9M35-13 18-5l17 9"/><path {...line} d="M-9 21q5-7 10 0t10 0"/></>
 if(mood==='calm')return <>{cheeks}<path {...line} strokeWidth={5} d="M-33 1q9-11 20 0M14 2q10-11 20 0"/><path {...line} d="M-6 12q7 8 14 0"/></>
 if(mood==='tired')return <>{cheeks}<path {...solid} d="M-36-9H-8Q-8 9-22 9T-36-9ZM11-8H39Q39 10 25 10T11-8Z"/><path fill={inkColor} d="M-23-7h11q0 9-6 9t-5-9ZM24-6h11q0 9-6 9t-5-9Z"/><path {...line} d="M-9 17q10-5 19 0"/><path {...line} strokeWidth={3.8} fill={sun} d="M-3 17v7q5 7 10 0v-7Z"/></>
 return <>{cheeks}<g className="eyes"><circle {...solid} cx={-22} cy={-7} r={16.5}/>{mood==='cheer'?<path {...line} strokeWidth={5.4} d="M13-1q10-13 24-3"/>:<circle {...solid} cx={23} cy={-4} r={15.5}/>}
   <circle fill={inkColor} cx={-16} cy={-12} r={8.6}/><circle fill="#fff" cx={-13} cy={-15} r={2.6}/>{mood==='look'&&<><circle fill={inkColor} cx={29} cy={-9} r={8.2}/><circle fill="#fff" cx={32} cy={-12} r={2.5}/></>}</g>
  {mood==='cheer'?<><path fill={inkColor} {...{stroke:inkColor}} strokeWidth={4} strokeLinejoin="round" d="M-8 13q9 3 19-2 1 21-9 21-9 0-10-19Z"/><path fill={sun} d="M-2 26q4-5 9-2 0 6-5 6-3 0-4-4Z"/></>:<path {...line} d="M-6 15q5 7 12 1"/>}</>
}
const shape='M-59 3C-62-34-34-61 2-60 38-60 62-33 60 4 59 39 33 60-2 60-36 60-57 38-59 3Z'
/** 身体和脸，以 (x,y) 为中心。w/h 可以压扁或拉长。 */
export function Ball({x=100,y=92,s=1,r=0,w=1,h=1,mood='look',level=.3}:{x?:number,y?:number,s?:number,r?:number,w?:number,h?:number,mood?:Mood,level?:number}){
 const id='e'+useId().replace(/:/g,''),top=58-Math.max(.08,Math.min(1,level))*112
 return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s*w} ${s*h})`}>
  <clipPath id={id}><path d={shape}/></clipPath>
  <path d={shape} fill="#fff"/>
  <g clipPath={`url(#${id})`}><path className="juice" fill={sun} d={`M-150 ${top+7}q22-15 45-3t45-1 45-5 45-2 45-4 45 0V80H-150Z`}/></g>
  <path d={shape} {...line} strokeWidth={5/s}/>
  <path {...line} strokeWidth={4} d="M-43-26q6-13 17-20"/>
  <Face mood={mood}/>
 </g>
}
const Shadow=({x=100,y=190,w=52}:{x?:number,y?:number,w?:number})=><ellipse cx={x} cy={y} rx={w} ry={5} fill="#16161618"/>

export const poses={
 ready:{box:'14 22 172 176',label:'准备好的能量团',level:.34},
 burst:{box:'6 4 188 194',label:'跳起来庆祝的能量团',level:.95},
 rest:{box:'14 58 172 128',label:'趴着休息的能量团',level:.14},
 sprint:{box:'35 27 130 130',label:'能量团头像，开心',level:.8},
 relax:{box:'35 27 130 130',label:'能量团头像，放松',level:.45},
 portrait:{box:'35 27 130 130',label:'能量团头像',level:.08}
}
const bodies:Record<keyof typeof poses,(level:number)=>ReactNode>={
 ready:l=><><Shadow/><Limb p={[[80,140],[78,176]]}/><Limb p={[[120,140],[122,176]]}/><Shoe x={76} y={182} flip/><Shoe x={124} y={182}/><Limb p={[[46,106],[24,116],[34,138]]}/><Limb p={[[154,106],[176,116],[166,138]]}/><Ball level={l}/></>,
 burst:l=><><Shadow w={40}/><Limb p={[[78,134],[62,150],[44,146]]}/><Limb p={[[118,138],[134,150],[128,170]]}/><Shoe x={38} y={148} r={62} flip/><Shoe x={130} y={174} r={-14}/><Limb p={[[48,90],[24,82],[22,58]]}/><Limb p={[[150,82],[178,72],[172,40]]}/><Ball y={90} r={-6} mood="cheer" level={l}/><path {...line} stroke={sun} strokeWidth={6} d="M156 22l-6-11M173 18l2-13M188 27l9-8"/></>,
 rest:l=><><Shadow y={181} w={76}/><Ball y={126} w={1.24} h={.9} mood="tired" level={l}/><Limb p={[[52,166],[48,176]]} w={22}/><Limb p={[[146,166],[150,176]]} w={22}/></>,
 sprint:l=><Ball mood="cheer" level={l}/>,relax:l=><Ball mood="calm" level={l}/>,portrait:l=><Ball level={l}/>
}
export function Energy({pose='ready',className='',level}:{pose?:keyof typeof poses,className?:string,level?:number}){
 const x=poses[pose]
 return <svg className={'energy '+className} viewBox={x.box} role="img" aria-label={x.label}>{bodies[pose](level??x.level)}</svg>
}
export const Twinkle=({style}:{style?:CSSProperties})=><svg viewBox="0 0 42 48" aria-hidden className="twinkle" style={style}><path d="M20 3Q21 20 39 23 22 26 20 45 18 26 3 23 17 20 20 3Z" stroke={inkColor} strokeWidth="3.4" strokeLinejoin="round" fill={sun}/></svg>
export {line,solid,Shadow}

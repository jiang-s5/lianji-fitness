'use client'
import {useEffect,useRef,useState} from 'react'

/**
 * 侧面骨架示意动画。角度 0 朝上、90 朝右、180 朝下；a、b 是动作的起止姿势，来回插值。
 * 拿到检测端的真实关键点后，把每帧关节坐标换进 joints() 的返回值即可，画法不用改。
 */
type Pose={at:[number,number], torso:number, ua:number, fa:number, th:number, sh:number, ua2?:number, fa2?:number, th2?:number, sh2?:number}
type Move={from:'foot'|'hip', a:Pose, b:Pose, seconds?:number, prop?:'bar'|'bell'|'back'|'lap', cable?:[number,number], bench?:[number,number,number], track?:'hand'|'shoulder'|'hip'}
const stand={at:[120,178] as [number,number],torso:0,ua:180,fa:176,th:180,sh:180}
const moves:Record<string,Move>={
 '深蹲':{from:'foot',prop:'back',track:'shoulder',a:{...stand,ua:150,fa:12},b:{...stand,torso:36,ua:170,fa:30,th:98,sh:207}},
 '弓步蹲':{from:'foot',prop:'bell',track:'hip',a:{...stand,at:[146,178],th:158,sh:180,th2:200,sh2:205},b:{...stand,at:[146,178],th:98,sh:183,th2:186,sh2:262}},
 '硬拉':{from:'foot',prop:'bar',track:'hand',a:{...stand,torso:72,ua:176,fa:180,th:138,sh:192},b:{...stand,ua:178,fa:178}},
 '臀推':{from:'hip',prop:'lap',track:'hip',bench:[30,72,146],a:{at:[112,166],torso:-62,ua:130,fa:80,th:52,sh:178},b:{at:[112,140],torso:-88,ua:150,fa:85,th:90,sh:178}},
 '卧推':{from:'hip',prop:'bar',track:'hand',bench:[48,142,141],a:{at:[132,132],torso:-90,ua:112,fa:2,th:100,sh:178},b:{at:[132,132],torso:-90,ua:8,fa:0,th:100,sh:178}},
 '俯卧撑':{from:'foot',track:'shoulder',a:{at:[48,176],torso:66,ua:180,fa:178,th:246,sh:246},b:{at:[48,176],torso:81,ua:248,fa:128,th:261,sh:261}},
 '推肩':{from:'hip',prop:'bell',track:'hand',bench:[92,134,144],a:{at:[112,138],torso:-4,ua:135,fa:4,th:94,sh:178},b:{at:[112,138],torso:-4,ua:10,fa:2,th:94,sh:178}},
 '高位下拉':{from:'hip',prop:'bar',track:'hand',bench:[92,134,144],cable:[132,-14],a:{at:[112,138],torso:-4,ua:20,fa:10,th:94,sh:178},b:{at:[112,138],torso:-14,ua:148,fa:22,th:94,sh:178}},
 '坐姿划船':{from:'hip',prop:'bell',track:'hand',bench:[66,112,156],cable:[232,112],a:{at:[90,150],torso:16,ua:104,fa:92,th:80,sh:112},b:{at:[90,150],torso:-6,ua:208,fa:84,th:80,sh:112}},
 '弯举':{from:'foot',prop:'bell',track:'hand',a:stand,b:{...stand,ua:174,fa:32}},
 '卷腹':{from:'hip',track:'shoulder',a:{at:[118,172],torso:-88,ua:-30,fa:-128,th:42,sh:152},b:{at:[118,172],torso:-46,ua:14,fa:-84,th:42,sh:152}},
 '骑行（单车）':{from:'hip',bench:[88,120,105],track:'hip',seconds:1.2,a:{at:[104,98],torso:38,ua:120,fa:98,th:104,sh:196,th2:158,sh2:186},b:{at:[104,98],torso:38,ua:120,fa:98,th:158,sh:186,th2:104,sh2:196}},
 '原地跑':{from:'hip',seconds:.9,track:'hip',a:{at:[118,98],torso:8,ua:140,fa:50,th:112,sh:204,ua2:222,fa2:130,th2:184,sh2:200},b:{at:[118,98],torso:8,ua:222,fa:130,th:184,sh:200,ua2:140,fa2:50,th2:112,sh2:204}},
 '原地跳跃':{from:'hip',seconds:1.2,track:'hip',a:{at:[114,116],torso:24,ua:215,fa:200,th:132,sh:212},b:{at:[120,74],torso:0,ua:18,fa:8,th:182,sh:184}},
 '摆臂热身':{from:'foot',track:'hand',seconds:2,a:{...stand,ua:205,fa:200,ua2:150,fa2:146},b:{...stand,ua:22,fa:18,ua2:330,fa2:334}},
 '拉伸':{from:'foot',track:'hand',seconds:5,a:{...stand,ua:30,fa:20},b:{...stand,torso:112,ua:168,fa:172,th:172,sh:184}}
}
type P=[number,number]
const add=([x,y]:P,deg:number,len:number):P=>{const r=deg*Math.PI/180;return [x+Math.sin(r)*len,y-Math.cos(r)*len]}
function joints(m:Move,k:number){
 const mix=(f:(p:Pose)=>number)=>f(m.a)+(f(m.b)-f(m.a))*k
 const at:P=[mix(p=>p.at[0]),mix(p=>p.at[1])],th=mix(p=>p.th),sh=mix(p=>p.sh)
 const knee=m.from==='foot'?add(at,sh,-40):add(at,th,42),hip=m.from==='foot'?add(knee,th,-42):at,foot=m.from==='foot'?at:add(knee,sh,40)
 const torso=mix(p=>p.torso),shoulder=add(hip,torso,54),elbow=add(shoulder,mix(p=>p.ua),29),hand=add(elbow,mix(p=>p.fa),27)
 const knee2=add(hip,mix(p=>p.th2??p.th),42),elbow2=add(shoulder,mix(p=>p.ua2??p.ua),29)
 return {hip,knee,foot,shoulder,elbow,hand,head:add(shoulder,torso*.92,21),knee2,foot2:add(knee2,mix(p=>p.sh2??p.sh),40),elbow2,hand2:add(elbow2,mix(p=>p.fa2??p.fa),27)}
}
const line=(...p:P[])=>p.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join('')

export function Skeleton({name,color,playing=true}:{name:string,color:string,playing?:boolean}){
 const m=moves[name]??moves['摆臂热身'],[k,setK]=useState(.35),clock=useRef(0)
 useEffect(()=>{
  if(!playing)return
  let id=0,last=performance.now()
  const step=(t:number)=>{clock.current+=Math.min(60,t-last)/1000;last=t;setK(.5-.5*Math.cos(clock.current*2*Math.PI/(m.seconds??2.6)));id=requestAnimationFrame(step)}
  id=requestAnimationFrame(step)
  return ()=>cancelAnimationFrame(id)
 },[playing,m])
 const j=joints(m,k),track=m.track??'hand',trail=Array.from({length:25},(_,i)=>joints(m,i/24)[track])
 const far=m.a.th2!==undefined||m.a.ua2!==undefined
 const held:P=m.prop==='back'?[j.shoulder[0]-6,j.shoulder[1]-3]:m.prop==='lap'?[j.hip[0],j.hip[1]-9]:j.hand
 return <svg className="skeleton" viewBox="0 -14 240 204" role="img" aria-label={name+'的示意动画'}>
  <path d="M0 184H240" className="floor"/>
  {m.bench&&<path d={`M${m.bench[0]} ${m.bench[2]}H${m.bench[1]}M${(m.bench[0]+m.bench[1])/2} ${m.bench[2]}V184`} className="bench"/>}
  {m.cable&&<path d={line(m.cable,j.hand)} className="cable"/>}
  <path d={line(...trail)} stroke={color} className="trail"/>
  {far&&<path d={line(j.hip,j.knee2,j.foot2)+line(j.shoulder,j.elbow2,j.hand2)} className="bone far"/>}
  <path d={line(j.shoulder,j.hip,j.knee,j.foot)} className="bone"/>
  <circle cx={j.head[0]} cy={j.head[1]} r="10" className="head"/>
  {(m.prop==='bar'||m.prop==='back'||m.prop==='lap')&&!m.cable&&<><circle cx={held[0]} cy={held[1]} r="19" fill={color}/><circle cx={held[0]} cy={held[1]} r="4" className="hub"/></>}
  <path d={line(j.shoulder,j.elbow,j.hand)} className="bone"/>
  {m.cable&&<path d={m.prop==='bar'?line([j.hand[0]-11,j.hand[1]],[j.hand[0]+11,j.hand[1]]):line([j.hand[0],j.hand[1]-8],[j.hand[0],j.hand[1]+8])} stroke={color} strokeWidth="7"/>}
  {m.prop==='bell'&&!m.cable&&<rect x={held[0]-9} y={held[1]-6} width="18" height="12" fill={color}/>}
  {[j.shoulder,j.elbow,j.hand,j.hip,j.knee,j.foot].map(([x,y],i)=><rect key={i} x={x-3} y={y-3} width="6" height="6" className="joint"/>)}
  <rect x={j[track][0]-5} y={j[track][1]-5} width="10" height="10" fill="none" stroke={color} strokeWidth="2.5"/>
 </svg>
}

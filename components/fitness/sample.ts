import {demoBack,demoLegs,demoPush,toLog} from './detection'
import {Log,monday,parse,plan,shift} from './model'

/** 示例记录：过去五周，每周两次到馆（AI）、一次在家（手动），不包含今天。 */
export function sampleLogs(today:string):Log[]{
 const start=shift(monday(today),-28),logs:Log[]=[],demos=[demoLegs,demoBack,demoPush]
 let visits=0
 for(let w=0;w<5;w++)for(const d of [0,2,5]){
  const day=shift(start,w*7+d)
  if(day>=today)continue
  const end=parse(day).getTime()+(19*60+d*7)*60e3
  if(d<5){
   const log=toLog(demos[visits++%3](end),3)!
   logs.push({...log,items:log.items.map(x=>({...x,check:false}))})
  }else logs.push({id:end,day,source:'manual',plan:3,goal:3,seconds:(23+w)*60,items:plan[3].moves.map(x=>({name:x.name,regions:x.regions,sets:Array.from({length:x.sets},()=>({kg:0,reps:x.reps+w}))}))})
 }
 return logs
}

export type Region = '胸部'|'背部'|'肩部'|'手臂'|'核心'|'腿部'
export type Movement = {name:string, regions:Region[], kg:number, sets:number, reps:number}
export type Session = {name:string, short:string, minutes:number, regions:Region[], moves:Movement[]}
export type SetRecord = {kg:number, reps:number}
/** 一次打卡里的一个动作。AI 记录有 start / seconds / reps；手动记录有 sets。 */
export type Item = {name:string, regions:Region[], sets:SetRecord[], start?:number, seconds?:number, reps?:number, /** 识别把握不大，等用户确认 */ check?:boolean}
/** 一次打卡。seconds 是从开始到结束的总时长，包含休息。 */
export type Log = {id:number, day:string, source:'ai'|'manual', /** 手动训练对应的计划 */ plan?:number, goal:number, seconds:number, kcal?:number, items:Item[]}

const m=(name:string,kg:number,sets:number,reps:number,...regions:Region[]):Movement=>({name,regions,kg,sets,reps})
export const plan:Session[]=[
 {name:'下肢基础',short:'腿部',minutes:45,regions:['腿部','核心'],moves:[
  m('杠铃深蹲',45,4,10,'腿部','核心'),m('腿举',70,4,12,'腿部'),m('哑铃弓步蹲',12,4,10,'腿部'),m('坐姿提踵',20,4,15,'腿部')]},
 {name:'背部强化',short:'背部',minutes:52,regions:['背部','手臂'],moves:[
  m('高位下拉',40,4,12,'背部','手臂'),m('坐姿划船',35,4,10,'背部','手臂'),m('单臂哑铃划船',16,4,10,'背部','手臂'),m('绳索直臂下压',15,3,12,'背部'),m('哑铃弯举',8,3,12,'手臂')]},
 {name:'胸肩力量',short:'胸肩',minutes:45,regions:['胸部','肩部','手臂'],moves:[
  m('杠铃卧推',50,4,10,'胸部','手臂'),m('上斜哑铃推举',16,4,10,'胸部','肩部'),m('蝴蝶机夹胸',25,3,12,'胸部'),m('坐姿哑铃推肩',12,4,10,'肩部','手臂'),m('哑铃侧平举',6,3,15,'肩部')]},
 {name:'核心稳定',short:'核心',minutes:25,regions:['核心'],moves:[
  m('卷腹',0,3,15,'核心'),m('仰卧抬腿',0,3,12,'核心'),m('死虫式',0,3,10,'核心'),m('鸟狗式',0,3,10,'核心')]},
 {name:'臀腿进阶',short:'臀腿',minutes:48,regions:['腿部','核心'],moves:[
  m('杠铃臀推',45,4,12,'腿部','核心'),m('罗马尼亚硬拉',40,4,10,'腿部'),m('坐姿腿弯举',25,3,12,'腿部'),m('腿举',75,4,12,'腿部')]},
 {name:'全身挑战',short:'全身',minutes:40,regions:['腿部','胸部','背部','肩部','核心','手臂'],moves:[
  m('徒手深蹲',0,3,15,'腿部'),m('俯卧撑',0,3,10,'胸部','手臂'),m('坐姿划船',35,3,12,'背部','手臂'),m('哑铃推肩',10,3,10,'肩部','手臂'),m('登山跑',0,3,20,'核心','腿部')]}
]
export const regions:Region[]=['胸部','肩部','背部','手臂','核心','腿部']

/** 每章的名字和配色，循环使用。hills 由远到近。 */
export const chapters=[
 {name:'晨光训练场'},
 {name:'森林耐力道'},
 {name:'海岸冲刺线'},
 {name:'暮色登顶路'}
]

// ---- 日期。统一用本地时区的 YYYY-MM-DD ----
export const weekNames='一二三四五六日'.split('')
export const keyOf=(d:Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
export const parse=(key:string)=>{const [y,mo,d]=key.split('-').map(Number);return new Date(y,mo-1,d)}
export const shift=(key:string,days:number)=>{const d=parse(key);d.setDate(d.getDate()+days);return keyOf(d)}
export const weekday=(key:string)=>(parse(key).getDay()+6)%7
export const monday=(key:string)=>shift(key,-weekday(key))
export const dateText=(key:string)=>{const d=parse(key);return (d.getMonth()+1)+'月'+d.getDate()+'日 周'+weekNames[weekday(key)]}

// ---- 训练统计 ----
export const planSets=(s:Session)=>s.moves.reduce((a,x)=>a+x.sets,0)
export const sum=<T,>(list:T[],f:(x:T)=>number)=>list.reduce((a,x)=>a+f(x),0)
export const itemReps=(x:Item)=>x.reps??sum(x.sets,r=>r.reps)
export const logSets=(l:Log)=>sum(l.items,x=>x.sets.length)
export const logReps=(l:Log)=>sum(l.items,itemReps)
export const logVolume=(l:Log)=>sum(l.items.flatMap(x=>x.sets),r=>r.kg*r.reps)
export const logMinutes=(l:Log)=>Math.max(1,Math.round(l.seconds/60))
export const activeMinutes=(l:Log)=>Math.max(1,Math.round(sum(l.items,x=>x.seconds??0)/60))
export const logRegions=(l:Log)=>regions.filter(r=>l.items.some(x=>x.regions.includes(r)))
export type Load={region:Region, level:'主练'|'辅助'|'带到', share:number, items:string[]}
/**
 * 各部位的训练负荷，从高到低。动作的第一个部位算主要发力，其余部位只计一半；
 * 时间本身是推算的，所以只给出档位，不显示分秒。手动记录没有时长，每组按一分钟估。
 */
export function regionLoads(l:Log):Load[]{
 const all=regions.map(region=>{
  const hits=l.items.filter(x=>x.regions.includes(region))
  return {region,items:Array.from(new Set(hits.map(x=>x.name))),score:sum(hits,x=>(x.seconds??x.sets.length*60)*(x.regions[0]===region?1:.5))}
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score)
 return all.map(({score,...x})=>{const share=score/all[0].score;return {...x,share,level:share>=.8?'主练':share>=.4?'辅助':'带到'}})
}
export function logTitle(l:Log){
 if(l.plan!==undefined)return plan[l.plan].name
 const top=regionLoads(l)[0]
 return top?top.region+'训练':'热身拉伸'
}
export const logBrief=(l:Log)=>l.source==='ai'?sum(l.items,()=>1)+' 个动作':logSets(l)+' 组'

export function note(l:Log,logs:Log[]){
 if(l.source==='ai'){
  const [a,b]=regionLoads(l),checks=l.items.filter(x=>x.check).length
  return (a?'今天主要练了'+a.region+(b?'，'+b.region+'也跟着出了力':'')+'。':'今天以热身和拉伸为主，活动开就很好。')+(checks?'有 '+checks+' 个动作我不太确定，帮我看一眼？':'')
 }
 const n=logSets(l),s=plan[l.plan??0],full=n>=planSets(s)
 const prev=logs.filter(x=>x.plan===l.plan&&x.id<l.id).at(-1)
 if(!prev)return '第一次练'+s.short+'，'+n+' 组都记下来了。下次会自动带出今天的重量。'
 const kg=logVolume(l)-logVolume(prev),reps=logReps(l)-logReps(prev)
 if(kg>0)return '总重量比上次多了 '+fmt(kg)+' 公斤，稳稳在进步！'
 if(kg===0&&reps>0)return '比上次多做了 '+reps+' 次，又往前一点点！'
 if(kg===0&&reps===0)return '和上次一样稳。下次可以试着加一点重量。'
 return full?'状态有起伏很正常，计划都做完了，来了就算数。':'今天完成了 '+n+' 组，能来就已经赢了一半。'
}
/** 热量换成好懂的说法，一碗米饭按 230 千卡估。 */
export const bowls=(kcal:number)=>'约等于 '+fmt(kcal/230)+' 碗米饭'
export const fmt=(v:number)=>(Math.round(v*10)/10).toLocaleString('en-US')

// ---- 玩家 ----
export const initial={face:0,name:'练友',goal:3,claimed:[] as string[],owned:[] as number[],worn:-1,logs:[] as Log[],
 /** 是否同意由场内摄像头记录 */ ai:false,
 /** 在馆状态。检测结果练完才返回，所以没有实时数据 */ visit:null as null|{phase:'in'|'processing'|'empty',start:number,demo?:'normal'|'empty'}}
export type Player=typeof initial
export const storageKey='lianji-player-v2'
export const legacyKey='lianji-demo-week-v1'
export const draftKey='lianji-draft-v1'

const perLevel=300
export const xp=(p:Player)=>p.logs.length*120
export const level=(p:Player)=>1+Math.floor(xp(p)/perLevel)
export const levelProgress=(p:Player)=>({value:xp(p)%perLevel,max:perLevel})
/** 手动训练按计划轮换，不受 AI 记录影响。 */
export const nextPlan=(p:Player)=>p.logs.filter(l=>l.source==='manual').length%plan.length
/** 地图每章六次打卡，哪种方式、练什么都算。 */
export const chapterSize=6
export const chapterDone=(p:Player)=>p.logs.length%chapterSize
export const chapterOf=(p:Player)=>Math.floor(p.logs.length/chapterSize)
export const themeOf=(chapter:number)=>chapters[chapter%chapters.length]

/** 某一周练了几天（同一天练两次只算一天）。 */
export const weekLogs=(p:Player,start:string)=>p.logs.filter(l=>monday(l.day)===start)
export const weekDays=(p:Player,start:string)=>new Set(weekLogs(p,start).map(l=>l.day)).size
/** 连续达标周数。本周还没达标不会断签；目标按当时的设置算，之后改目标不影响历史。 */
export function streak(p:Player,today:string){
 const met=(start:string)=>{const logs=weekLogs(p,start);return logs.length>0&&weekDays(p,start)>=Math.min(...logs.map(l=>l.goal))}
 let start=monday(today),n=met(start)?1:0
 for(start=shift(start,-7);met(start);start=shift(start,-7))n++
 return n
}

export const goods=[
 {name:'闪电头像框',price:120,color:'#ffb52b',icon:'bolt'},
 {name:'冰晶头像框',price:180,color:'#a6a6a0',icon:'gem'},
 {name:'烈焰头像框',price:260,color:'#e08a00',icon:'fire'},
 {name:'冠军头像框',price:420,color:'#161616',icon:'cup'}
]
const weeklyRewards=[50,30,60],chapterReward=100
export function tasks(p:Player,today:string){
 const start=monday(today),logs=weekLogs(p,start),c=chapterOf(p)
 // 刚通关的章节在领奖前继续显示
 const waiting=c>0&&!p.claimed.includes('c:'+(c-1)),shown=waiting?c-1:c
 return [
  {key:'w:'+start+':0',title:'完成本周目标',value:weekDays(p,start),max:p.goal,unit:'天',reward:weeklyRewards[0],icon:'target'},
  {key:'w:'+start+':1',title:'本周训练 120 分钟',value:sum(logs,logMinutes),max:120,unit:'分钟',reward:weeklyRewards[1],icon:'time'},
  {key:'w:'+start+':2',title:'本周练到 4 个部位',value:new Set(logs.flatMap(logRegions)).size,max:4,unit:'个',reward:weeklyRewards[2],icon:'weight'},
  {key:'c:'+shown,title:'点亮「'+themeOf(shown).name+'」',value:waiting?chapterSize:chapterDone(p),max:chapterSize,unit:'次',reward:chapterReward,icon:'cup'}
 ]
}
const rewardOf=(key:string)=>key.startsWith('c:')?chapterReward:weeklyRewards[Number(key.split(':')[2])]??0
export const gems=(p:Player)=>p.logs.length*20+sum(p.claimed,rewardOf)-sum(p.owned,i=>goods[i].price)

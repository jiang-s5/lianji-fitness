import {Item,Log,Region,keyOf} from './model'

/**
 * 摄像头检测结果 → app 记录。接真实接口时，把返回值整理成 DetectionResult[] 传给 toLog 即可。
 *
 * 字段对应检测后台「本次运动统计」：人物编号、开始时间、动作明细、次数、训练覆盖、活动热量、原始 / 未归类。
 * 每个动作各自的 startedAt / seconds / reps 在后台截图里看不到，需要接口补上。
 */
export type DetectedAction={name:string, startedAt:number, seconds:number, reps:number, /** 单点：只识别到一瞬间，不算训练 */ single:boolean, /** 0–1，没有就不传 */ confidence?:number}
export type DetectionResult={trackId:number, startedAt:number, endedAt:number, kcal:number, raw:number, unclassified:number, actions:DetectedAction[]}

/** 动作 → 参与部位，第一个是主要部位。检测端不返回肌肉，由这里推算；没列出的动作不点亮任何部位。 */
export const actions:Record<string,Region[]>={
 '深蹲':['腿部','核心'],'弓步蹲':['腿部'],'硬拉':['腿部','背部'],'臀推':['腿部'],
 '卧推':['胸部','手臂'],'俯卧撑':['胸部','手臂','核心'],'推肩':['肩部','手臂'],
 '高位下拉':['背部','手臂'],'坐姿划船':['背部','手臂'],'弯举':['手臂'],'卷腹':['核心'],
 '骑行（单车）':['腿部'],'原地跑':['腿部'],'原地跳跃':['腿部'],'摆臂热身':[],'拉伸':[]
}
const sure=.7

/** 同一个人走动后可能换编号，所以接收多段结果合并。没有连续训练时返回 null，不自动打卡。 */
export function toLog(results:DetectionResult[],goal:number):Log|null{
 const items:Item[]=results.flatMap(r=>r.actions).filter(a=>!a.single&&a.seconds>0).sort((a,b)=>a.startedAt-b.startedAt)
  .map(a=>({name:a.name,regions:actions[a.name]??[],start:a.startedAt,seconds:a.seconds,reps:a.reps,sets:[],check:a.confidence!==undefined&&a.confidence<sure}))
 if(!items.length)return null
 const start=Math.min(...results.map(r=>r.startedAt)),end=Math.max(...results.map(r=>r.endedAt))
 return {id:end,day:keyOf(new Date(end)),source:'ai',goal,seconds:Math.round((end-start)/1000),kcal:results.reduce((a,r)=>a+r.kcal,0),items}
}
export const glimpses=(results:DetectionResult[])=>Array.from(new Set(results.flatMap(r=>r.actions).filter(a=>a.single).map(a=>a.name)))

// ---- 演示数据。接上真实接口后可以整段删除 ----
type Row=[name:string,minute:number,seconds:number,reps:number,confidence?:number]
const make=(end:number,minutes:number,kcal:number,rows:Row[]):DetectionResult[]=>{
 const start=end-minutes*60e3
 return [{trackId:85,startedAt:start,endedAt:end,kcal,raw:0,unclassified:0,actions:rows.map(([name,m,seconds,reps,confidence=.95])=>({name,startedAt:start+m*60e3,seconds,reps,confidence,single:false}))}]
}
export const demoBack=(end:number)=>make(end,52,286,[['摆臂热身',1,150,0],['高位下拉',6,520,46],['坐姿划船',17,480,40],['硬拉',28,400,30,.52],['弯举',37,330,36],['拉伸',47,240,0]])
export const demoLegs=(end:number)=>make(end,46,312,[['骑行（单车）',1,480,0],['深蹲',11,560,44],['弓步蹲',23,380,40],['臀推',32,420,48],['拉伸',42,180,0]])
export const demoPush=(end:number)=>make(end,49,268,[['摆臂热身',1,130,0],['卧推',5,600,42],['推肩',18,450,40],['俯卧撑',29,260,36],['卷腹',36,300,50],['拉伸',44,220,0]])
/** 对应后台截图里 #88 那一行：只有单点，没有连续训练。 */
export const demoEmpty=(end:number):DetectionResult[]=>[{trackId:88,startedAt:end-25e3,endedAt:end,kcal:1.4,raw:9,unclassified:9,actions:['原地跳跃','摆臂热身','原地跳跃'].map((name,i)=>({name,startedAt:end-20e3+i*5e3,seconds:0,reps:0,single:true}))}]

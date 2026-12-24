export type Region = '胸部'|'背部'|'肩部'|'手臂'|'核心'|'腿部'
export type Movement = [string, number, number, number]
export type Session = {name:string, day:number, minutes:number, regions:Region[], moves: Movement[], note:string}

// One fixed demo week. Movement fields are exercise, kg, sets, reps per set.
export const plan:Session[]=[
  {name:'下肢基础',day:0,minutes:45,regions:['腿部','核心'], moves:[
    ['杠铃深蹲',45,4,10],['腿举',70,4,12],['哑铃弓步蹲',12,4,10],['坐姿提踵',20,4,15]
  ],note:'这周从腿开始练，第一关就拿下了 16 组。你的训练地图亮起来了！'},
  {name:'背部强化',day:2,minutes:52,regions:['背部','手臂'], moves:[
    ['高位下拉',40,4,12],['坐姿划船',35,4,10],['单臂哑铃划船',16,4,10],['绳索直臂下压',15,3,12],['哑铃弯举',8,3,12]
  ],note:'高位下拉每组比上次多做了 2 次！背部训练打卡成功，下一关轮到胸肩了。'},
  {name:'胸肩力量',day:3,minutes:45,regions:['胸部','肩部','手臂'],moves:[
    ['杠铃卧推',50,4,10],['上斜哑铃推举',16,4,10],['蝴蝶机夹胸',25,3,12],['坐姿哑铃推肩',12,4,10],['哑铃侧平举',6,3,15]
  ],note:'卧推稳稳完成了 4 组，今天胸肩都练到了！这周第三次来馆，地图又亮了一格。'},
  {name:'核心稳定',day:4,minutes:25,regions:['核心'],moves:[
    ['卷腹',0,3,15],['仰卧抬腿',0,3,12],['死虫式',0,3,10],['鸟狗式',0,3,10]
  ],note:'四个动作，十二组专注。今天的主角是核心，明天的主角是你！'},
  {name:'臀腿进阶',day:5,minutes:48,regions:['腿部','核心'],moves:[
    ['杠铃臀推',45,4,12],['罗马尼亚硬拉',40,4,10],['坐姿腿弯举',25,3,12],['腿举',75,4,12]
  ],note:'这次腿举比周一多了 5 公斤。距离本章奖杯只差一关了！'},
  {name:'全身挑战',day:6,minutes:40,regions:['腿部','胸部','背部','肩部','核心','手臂'],moves:[
    ['徒手深蹲',0,3,15],['俯卧撑',0,3,10],['坐姿划船',35,3,12],['哑铃推肩',10,3,10],['登山跑',0,3,20]
  ],note:'六关全部点亮！翻翻这一周的报告，你已经把每个部位都练到了。'}
]
export const week = '一二三四五六日'.split('')
export const sets = (s:Session) => s.moves.reduce((a,m)=>a+m[2],0)
export const date = (s:Session) => '12月'+(21+s.day)+'日 · 周'+week[s.day]
export const total = (n:number) => plan.slice(0,n).reduce((a,s)=>a+s.minutes,0)
export const levels:Record<Region,number>={'胸部':7,'肩部':6,'背部':8,'手臂':7,'核心':5,'腿部':6}
export const goods = [
  {name:'闪电头像框',price:120,color:'#ffad15',icon:'bolt'},
  {name:'冰晶头像框',price:180,color:'#279ffc',icon:'gem'},
  {name:'烈焰头像框',price:260,color:'#fc6239',icon:'fire'},
  {name:'冠军头像框',price:420,color:'#9854ef',icon:'cup'}
]
export const initial = {face:0,name:'阿杰',done:2,goal:3,claimed:[] as number[],owned:[] as number[],worn:-1}
export type Player=typeof initial
export const xp=(p:Player)=>1280+120*(p.done-2)
export const level=(p:Player)=>1+Math.floor(xp(p)/200)
export const streak=(p:Player)=>4+Number(p.done>=p.goal)
export const tasks=(p:Player)=>[
  {title:'完成本周训练目标',value:p.done,max:p.goal,unit:'次',reward:50,icon:'target'},
  {title:'累计训练 150 分钟',value:total(p.done),max:150,unit:'分钟',reward:30,icon:'time'},
  {title:'完成 60 组动作',value:plan.slice(0,p.done).reduce((a,s)=>a+sets(s),0),max:60,unit:'组',reward:60,icon:'weight'},
  {title:'点亮本章全部关卡',value:p.done,max:plan.length,unit:'关',reward:100,icon:'cup'}
]
export const gems=(p:Player)=>360+(p.done-2)*20+p.claimed.reduce((v,i)=>v+tasks(p)[i].reward,0)-p.owned.reduce((v,i)=>v+goods[i].price,0)
export const storageKey='lianji-demo-week-v1'

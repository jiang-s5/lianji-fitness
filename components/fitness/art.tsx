import type {Region} from './model'
export {Art} from './print-icons'
/** 手绘小人。tone 指定每个部位的颜色；active 高亮一个部位，其余变暗。 */
export function Body({back=false,regions,tone,active}:{back?:boolean,regions:Region[],tone?:Partial<Record<Region,string>>,active?:Region|null}){
 const part=(r:Region)=>({'data-region':r,className:'part'+(regions.includes(r)?' on':'')+(active?active===r?' lit':' dim':''),fill:regions.includes(r)?tone?.[r]??'#ffb52b':'#fff',stroke:regions.includes(r)?'#161616':'#d9d9d4',strokeWidth:1.6})
 return <svg viewBox="4 0 102 198" role="img" aria-label={back?'背面肌群':'正面肌群'} stroke="#161616" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" fill="#fff">
  <path d="M48 32v12h14V32"/>
  {[1,-1].map(k=><g key={k} transform={k<0?'translate(110 0) scale(-1 1)':undefined}>
   <path d="M33 106 55 108v6l-4 36-1 33q1 7-9 7H27q-3-5 7-9l-1-31Q26 128 33 106Z"/>
   <path d="M34 45Q18 46 16 64l-5 29q-3 14 1 19 7 4 10-7l8-27Z"/>
   <path {...part('腿部')} d="M36 113q8 3 16 1-1 20-5 34H38Q31 130 36 113ZM38 153h8l-1 19q-3 4-6 0Z"/>
   <path {...part('手臂')} d="M18 66q6 2 10-2l-3 15-5 19h-6Z"/>
  </g>)}
  <path d="M40 43q15 5 30 0 11 2 13 9-1 20-6 34-1 12 1 23-23 4-46 0 2-11 1-23-5-14-6-34 2-7 13-9Z"/>
  {[1,-1].map(k=><g key={k} transform={k<0?'translate(110 0) scale(-1 1)':undefined}>
   <path {...part('肩部')} d="M37 46Q20 47 18 63q8 2 13-4Q32 51 37 46Z"/>
   {back?<><path {...part('背部')} d="M54 50q-9 0-16-3-4 5-4 12 2 16 8 26l12 5Z"/><path {...part('核心')} d="M54 93 40 88q-2 9-3 17 9 2 17 2Z"/></>:<>
    <path {...part('胸部')} d="M54 53q-10-4-18 1-3 14 8 17 9 0 10-5Z"/><path {...part('核心')} d="M54 75q-9-1-13 3 0 14 1 26 6 2 12 2ZM43 85h11M43 95h11"/></>}
  </g>)}
  {back?<path fill="#161616" d="M39 22Q38 5 55 5t16 17q-1 8-4 11-12 4-24 0-3-3-4-11Z"/>:<><path d="M39 21Q39 5 55 5t16 16q0 16-16 16T39 21Z"/><path fill="#161616" d="M39 19Q38 4 55 4t16 15Q63 17 58 11 50 19 39 19Z"/><path fill="none" strokeWidth="2.4" d="M49 24v1M61 24v1M52 30q3 2 6 0"/></>}
 </svg>
}

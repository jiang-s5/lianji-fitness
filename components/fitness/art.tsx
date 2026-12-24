import type {Region} from './model'
export {Art} from './print-icons'
export function Body({back=false,regions}:{back?:boolean,regions:Region[]}){
 const paint=(r:Region)=>regions.includes(r)?'#ff8054':'#d6dee5'
 return <svg viewBox="0 0 86 176" role="img" aria-label={back?'背面肌群':'正面肌群'}>
  <path fill="#d1dce2" d="M33 11Q33 1 43 1t10 10l-2 8-4 5h-8l-4-5z"/>
  {[1,-1].map(k=><g key={k} transform={k<0?'translate(86 0) scale(-1 1)':undefined} stroke="#fff" strokeWidth="1.1" strokeLinejoin="round">
   <path fill={back?paint('背部'):'#d6dee5'} d="M37 21q0 6-16 10l21 6V26z"/>
   <path fill={paint('肩部')} d="M27 30Q11 30 13 49l10-6 8-11z"/>
   <path fill={paint('手臂')} d="M13 48l10-5-5 17-9 6zm-4 17 9-5-11 24-6-2z"/>
   <path fill="#d6dee5" d="M1 82l6 2 2 5-3-1-1 7-5-6z"/>
   {back?<><path fill={paint('背部')} d="M42 36 29 31l-7 12 10 12 10-6zm0 14-10 6-9-10 4 16 15 13z"/><path fill={paint('核心')} d="m27 64 15 12v9l-16-4 3-8z"/></>:<>
    <path fill={paint('胸部')} d="M42 35 30 32l-8 11 3 8 11 1 6-4z"/>
    <path fill={paint('核心')} d="M25 52l8 1 1 16 7 17-15-8 3-8zM34 53l8-4v10h-8zm0 7h8v8h-7zm1 9h7v15z"/>
   </>}
   <path fill={back?paint('腿部'):'#c8d3dd'} d="m26 79 16 7v11l-14 1-5-6z"/>
   <path fill={paint('腿部')} d="m24 92 12 7 2 22-7 6-8-16zM37 99l5-3-3 24zM31 128l7-6 1 17-6 20-4-1-2-19z"/>
   <path fill="#c4d0da" d="m29 158 5 1 1 10-16 4 1-5z"/>
  </g>)}
 </svg>
}

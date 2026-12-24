import {useId} from 'react'

// All poses share the approved, unmodified character sheet. The viewBox and
// silhouette of each sprite are in the sheet's 1774 × 887 coordinate space.
const poses={
 ready:{
 box:'48 237 458 564',
 path:'M78 516C32 374 121 252 264 254C423 257 523 394 477 531C517 585 459 621 428 614Q404 638 373 654L375 686Q416 705 416 750C484 762 476 788 274 788C80 788 38 764 130 749Q129 713 175 685L178 648Q145 626 128 605C78 618 41 559 78 516Z M254 677L258 739H290L298 677Z',
 label:'准备训练的黄色能量团'},
 burst:{
 box:'602 129 544 666',
 path:'M636 504C572 331 699 228 828 231Q956 234 1019 339C1043 247 1185 312 1100 396L1090 398Q1073 427 1049 448Q1047 552 958 608Q957 645 932 660C950 747 836 748 851 635L830 635C811 767 674 693 703 593L683 570Q619 568 636 504Z M1007 215L1015 151Q1017 141 1026 144L1050 153Q1061 155 1051 169L1021 221Q1007 229 1007 215Z M1041 237L1081 188Q1088 180 1097 196L1108 210Q1113 216 1103 219L1049 242Q1040 246 1041 237Z',
 label:'跃起的红色能量团'},
 rest:{
 box:'1126 420 566 384',
 path:'M1182 746C1117 688 1152 565 1215 508C1350 376 1560 442 1632 575C1667 650 1650 717 1610 745C1740 765 1689 788 1412 788C1200 790 1055 768 1182 746Z',
 label:'休息中的绿色能量团'},
 sprint:{box:'638 235 389 389',path:'M602 440a222 222 0 1 0 444 0a222 222 0 1 0-444 0',label:'发力头像'},
 relax:{box:'1223 438 327 327',path:'M1140 635a245 245 0 1 0 490 0a245 245 0 1 0-490 0',label:'恢复头像'},
 portrait:{box:'79 269 393 393',path:'M57 463a218 218 0 1 0 436 0a218 218 0 1 0-436 0',label:'能量团头像'}
}
export function Energy({pose='ready',className=''}:{pose?:keyof typeof poses,className?:string}){
 const id='energy'+useId().replace(/:/g,'')
 const sprite=poses[pose]
 return <svg className={'energy '+className} viewBox={sprite.box} role="img" aria-label={sprite.label}>
 <defs><clipPath id={id}><path d={sprite.path}/></clipPath></defs>
 <image width="1774" height="887" href="/energy.webp" clipPath={'url(#'+id+')'}/>
 {pose==='ready'&&<g className="eyesClosed" fill="#ffb72c">
  <ellipse cx="232" cy="370" rx="68" ry="76" transform="rotate(16 232 370)"/>
  <ellipse cx="382" cy="400" rx="65" ry="74" transform="rotate(12 382 400)"/>
  <path d="M194 380q36 -28 72 8M347 407q37 -28 71 8" stroke="#211405" strokeWidth="12" fill="none" strokeLinecap="round"/>
 </g>}
 </svg>
}
export function Track(){
 return <svg className="paperTrack" viewBox="0 0 640 230" aria-hidden preserveAspectRatio="none">
 <path fill="#ffab36" d="M170 230C295 144 440 255 648 53V240H170Z"/>
 <path fill="#ffce60" d="M205 230C333 161 485 258 648 85V240H205Z"/>
 <path fill="#ffefcb" d="M249 230C365 176 508 264 648 119V240H249Z"/>
 <path fill="#298064" d="M321 230C403 202 546 255 648 154V240H321Z"/>
 </svg>
}
export function Twinkle(){
 return <svg viewBox="0 0 42 48" aria-hidden className="twinkle"><path d="M20 2Q21 20 40 23Q21 26 20 46Q18 26 2 23Q17 20 20 2Z" stroke="#2d211a" strokeWidth="2.6" strokeLinejoin="round" fill="#ffda62"/></svg>
}

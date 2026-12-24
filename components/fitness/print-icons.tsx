const icons:Record<string,JSX.Element>={
 map:<><path d="m5 11 9-4 13 5 9-4 3 26-11 4-14-5-11 4Z" fill="#8ed5a0"/><path d="M15 8 14 33l14 5-1-26Z" fill="#fff4d3"/><path d="m7 27 8-4 13 5 6-3" strokeDasharray="2 4"/><path fill="#ff613d" d="M21 26S11 17 11 11a10 10 0 1 1 20 0c0 6-10 15-10 15Z"/><circle cx="21" cy="11" r="3.7" fill="#fff9ea"/></>,
 report:<g transform="rotate(-7 21 21)"><rect x="6" y="5" width="30" height="35" rx="5" fill="#7eb8ed"/><rect x="10" y="9" width="22" height="26" rx="2" fill="#fff6dd"/><rect x="14" y="2" width="14" height="9" rx="3" fill="#5989bc"/><path d="M15 29v-5m6 5V17m6 12v-8" strokeWidth="3.8"/></g>,
 target:<><circle cx="19" cy="23" r="17" fill="#ff7052"/><circle cx="19" cy="23" r="11" fill="#fff4d7"/><circle cx="19" cy="23" r="5" fill="#ff7052"/><path d="M19 23 36 6"/><path d="m27 15 1-7 7-6 1 6 5 1-6 7Z" fill="#87c5e8"/></>,
 cup:<><path d="M11 9H3q0 15 13 15m15-15h8q0 15-13 15M18 26v7h6v-7" fill="#ffaf28"/><path d="M9 4h24v12a12 12 0 0 1-24 0z" fill="#ffc53b"/><path d="m21 8 2 4 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1z" fill="#fff9cf" strokeWidth="1.5"/><rect x="10" y="33" width="22" height="6" rx="2" fill="#ea7148"/></>,
 shop:<><path d="M13 15V9a8 8 0 0 1 16 0v6" strokeWidth="3"/><path d="M6 11h30l3 24q0 4-5 4H7q-5 0-4-5Z" fill="#b69ae5"/><path d="m23 15-11 12h8l-1 8 11-13h-8Z" fill="#fff099" strokeWidth="2"/></>,
 fire:<><path d="M19 2q10 3 10 15 5 0 5-6c18 36-41 39-25 3q1 6 5 7 7-8 5-19Z" fill="#ff6335"/><path d="M22 20q-2 7-6 8c-6 12 15 12 10-1Z" stroke="none" fill="#ffdc45"/></>,
 bolt:<path d="M16 3h18L23 17h13L12 40l4-17H5Z" fill="#ffca29"/>,
 gem:<><path d="M2 16 11 5h20l9 11-19 21Z" fill="#68b7ed"/><path d="m2 16 38 0M21 36 12 16l9-11 9 11Z" fill="#a2dcff" strokeWidth="2"/><path d="M5 15h7l-1-7" stroke="none" fill="#e7fbff"/></>,
 time:<><rect x="16" y="2" width="11" height="7" rx="2" fill="#7ea6cf"/><circle cx="21" cy="23" r="17" fill="#91baf4"/><circle cx="21" cy="23" r="12" fill="#fff8e5"/><path d="M21 15v9l6 2"/></>,
 weight:<g transform="rotate(-32 21 21)"><rect x="2" y="18" width="38" height="6" rx="1" fill="#faf1d6"/><rect x="6" y="10" width="8" height="22" rx="2" fill="#83bdea"/><rect x="28" y="10" width="8" height="22" rx="2" fill="#83bdea"/></g>
}
export function Art({name,size=32}:{name:string,size?:number}){
 return <svg aria-hidden width={size} height={size} viewBox="0 0 42 42" style={{flexShrink:0,overflow:'visible'}} fill="none" stroke="#261d16" strokeWidth="2.65" strokeLinejoin="round" strokeLinecap="round">{icons[name]}</svg>
}

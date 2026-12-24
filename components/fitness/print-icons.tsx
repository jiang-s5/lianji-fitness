const icons:Record<string,JSX.Element>={
 map:<><path d="m5 11 9-4 13 5 9-4 3 26-11 4-14-5-11 4Z" fill="#fff"/><path d="M15 8 14 33l14 5-1-26Z" fill="#fff"/><path d="m7 27 8-4 13 5 6-3" strokeDasharray="2 4"/><path fill="#ffb52b" d="M21 26S11 17 11 11a10 10 0 1 1 20 0c0 6-10 15-10 15Z"/><circle cx="21" cy="11" r="3.7" fill="#fff"/></>,
 calendar:<><rect x="4" y="7" width="34" height="31" rx="6" fill="#fff"/><path d="M4 17v-4q0-6 6-6h22q6 0 6 6v4Z" fill="#ffb52b"/><path d="M13 3v8M29 3v8" strokeWidth="3.4"/><path d="m14 27 5 5 9-9" strokeWidth="3.6" stroke="#161616"/></>,
 report:<g transform="rotate(-7 21 21)"><rect x="6" y="5" width="30" height="35" rx="5" fill="#fff"/><rect x="10" y="9" width="22" height="26" rx="2" fill="#fff"/><rect x="14" y="2" width="14" height="9" rx="3" fill="#fff"/><path d="M15 29v-5m6 5V17m6 12v-8" strokeWidth="3.8"/></g>,
 target:<><circle cx="19" cy="23" r="17" fill="#ffb52b"/><circle cx="19" cy="23" r="11" fill="#fff"/><circle cx="19" cy="23" r="5" fill="#ffb52b"/><path d="M19 23 36 6"/><path d="m27 15 1-7 7-6 1 6 5 1-6 7Z" fill="#fff"/></>,
 cup:<><path d="M11 9H3q0 15 13 15m15-15h8q0 15-13 15M18 26v7h6v-7" fill="#ffb52b"/><path d="M9 4h24v12a12 12 0 0 1-24 0z" fill="#ffb52b"/><path d="m21 8 2 4 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1z" fill="#fff" strokeWidth="1.5"/><rect x="10" y="33" width="22" height="6" rx="2" fill="#ffb52b"/></>,
 shop:<><path d="M13 15V9a8 8 0 0 1 16 0v6" strokeWidth="3"/><path d="M6 11h30l3 24q0 4-5 4H7q-5 0-4-5Z" fill="#fff"/><path d="m23 15-11 12h8l-1 8 11-13h-8Z" fill="#ffb52b" strokeWidth="2"/></>,
 fire:<><path d="M19 2q10 3 10 15 5 0 5-6c18 36-41 39-25 3q1 6 5 7 7-8 5-19Z" fill="#ffb52b"/><path d="M22 20q-2 7-6 8c-6 12 15 12 10-1Z" stroke="none" fill="#fff"/></>,
 bolt:<path d="M16 3h18L23 17h13L12 40l4-17H5Z" fill="#ffb52b"/>,
 gem:<><path d="M2 16 11 5h20l9 11-19 21Z" fill="#ffb52b"/><path d="m2 16 38 0M21 36 12 16l9-11 9 11Z" fill="#fff" strokeWidth="2"/><path d="M5 15h7l-1-7" stroke="none" fill="#fff"/></>,
 time:<><rect x="16" y="2" width="11" height="7" rx="2" fill="#fff"/><circle cx="21" cy="23" r="17" fill="#fff"/><circle cx="21" cy="23" r="12" fill="#fff"/><path d="M21 15v9l6 2"/></>,
 sticker:<g transform="rotate(-6 21 21)"><path d="M10 5h22q6 0 6 6v14L25 38H10q-6 0-6-6V11q0-6 6-6Z" fill="#fff"/><path d="M38 25H30q-5 0-5 5v8Z" fill="#ffb52b"/><path d="M14 15v3m11-3v3M14 25q5 5 9 1"/></g>,
 weight:<g transform="rotate(-32 21 21)"><rect x="2" y="18" width="38" height="6" rx="1" fill="#fff"/><rect x="6" y="10" width="8" height="22" rx="2" fill="#ffb52b"/><rect x="28" y="10" width="8" height="22" rx="2" fill="#ffb52b"/></g>
}
export function Art({name,size=32}:{name:string,size?:number}){
 return <svg aria-hidden width={size} height={size} viewBox="0 0 42 42" style={{flexShrink:0,overflow:'visible'}} fill="none" stroke="#161616" strokeWidth="2.65" strokeLinejoin="round" strokeLinecap="round">{icons[name]}</svg>
}

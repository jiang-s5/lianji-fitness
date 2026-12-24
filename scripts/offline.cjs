const fs=require('fs'),path=require('path')
const basedir=process.cwd()
const load=require('module').createRequire(path.join(basedir,'package.json'))
const esbuild=load('esbuild')
const read=f=>fs.readFileSync(f,'utf8')
const out=path.resolve('dist/练级-轻动版.html')
const bridge=`
import {useSyncExternalStore} from 'react'
function listen(fn){window.addEventListener('hashchange',fn);return ()=>window.removeEventListener('hashchange',fn)}
export function route(){return useSyncExternalStore(listen,()=>location.hash.slice(1)||'/learn')}
export function usePathname(){return route().split('?')[0]}
export function useSearchParams(){return new URLSearchParams(route().split('?')[1]||'')}
export function useRouter(){return {replace:href=>location.replace('#'+href),push:href=>{location.hash=href}}}
export default function Link({href,replace,scroll,children,...other}){
 return <a {...other} href={'#'+href} onClick={e=>{
  if (e.ctrlKey||e.metaKey||e.shiftKey||e.button) return
  e.preventDefault()
  if(replace) location.replace('#'+href)
  else location.hash=href
  if(scroll!==false) window.scrollTo(0,0)
 }}>{children}</a>
}
`
const entry=`
import {createRoot} from 'react-dom/client'
import {Toaster} from 'sonner'
import {Shell} from './components/fitness/shell'
import {Home} from './components/fitness/home'
import {Calendar} from './components/fitness/calendar'
import {ReportNext} from './components/fitness/report-next'
import {Reports} from './components/fitness/report'
import {Stickers} from './components/fitness/album'
import {Workout} from './components/fitness/workout'
import {Me, Missions, Shop, Board} from './components/fitness/profile'
import {usePathname} from 'next/navigation'
function App(){
 const path=usePathname()
 const Page=({'/learn':Home,'/calendar':Calendar,'/reports':Reports,'/next/report':ReportNext,'/lesson':Workout,'/stickers':Stickers,'/me':Me,'/shop':Shop,'/leaderboard':Board,'/quests':Missions})[path]||Home
 return <><Shell><Page/></Shell><Toaster position="top-center"/></>
}
createRoot(document.getElementById('root')).render(<App/>)
`
async function run(){
 const built=await esbuild.build({stdin:{contents:entry,resolveDir:basedir,loader:'tsx'},plugins:[{name:'offline',setup(b){
 b.onResolve({filter:/^next\/(link|navigation)$/},()=>({path:'router',namespace:'local'}))
 b.onLoad({filter:/.*/,namespace:'local'},()=>({contents:bridge,loader:'tsx',resolveDir:basedir}))
 }}],platform:'browser',bundle:true,minify:true,metafile:true,write:false,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},target:'es2020'})
 const tw=load('tailwindcss')({config:path.join(basedir,'tailwind.config.ts')})
 const {css}=await load('postcss')([tw]).process(read('app/globals.css'),{from:path.resolve('app/globals.css')})
 const font='data:font/woff2;base64,'+fs.readFileSync('public/kuaile.woff2').toString('base64')
 const styles=esbuild.transformSync(css+read('app/app.css')+read('app/report-next.css'),{loader:'css',minify:true}).code.replace(/\/kuaile\.woff2/g,font)
 const js=built.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
 const licenses=[read('LICENSE')]
 const pkgs=new Set(Object.keys(built.metafile.inputs).map(s=>s.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1]).filter(Boolean))
 for(const pkg of pkgs){
  const dir='node_modules/'+pkg
  const file=fs.readdirSync(dir).find(f=>/^license(\.txt|\.md)?$/i.test(f))
  if(file)licenses.push(pkg+'\n'+read(dir+'/'+file))
 }
 const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>练级 · AI 健身伙伴</title><style>'+styles+'</style></head><body><div id="root"></div><script>'+js+'</script><!--'+licenses.join('\n').replaceAll('--','—')+'--></body></html>'
 fs.mkdirSync(path.dirname(out),{recursive:true})
 fs.writeFileSync(out,html)
 console.log('Wrote',out,html.length)
}
run().catch(e=>{console.error(e);process.exit(1)})

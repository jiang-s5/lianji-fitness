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
export function useRouter(){return {replace:href=>location.replace('#'+href)}}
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
import TrainingMap,{Schedule} from './components/fitness/map'
import {Reports, Workout} from './components/fitness/workout'
import {Missions, Shop, Board} from './components/fitness/rewards'
import {usePathname} from 'next/navigation'
function App(){
 const path=usePathname()
 const Page=({'/learn':TrainingMap,'/reports':Reports,'/courses':Schedule,'/lesson':Workout,'/shop':Shop,'/leaderboard':Board,'/quests':Missions})[path]||TrainingMap
 return <><Shell><Page/></Shell><Toaster position="top-center" richColors/></>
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
 const styles=esbuild.transformSync(css+read('app/gym.css')+read('app/gym-pages.css')+read('app/print.css')+read('app/motion.css'),{loader:'css',minify:true}).code
 const energy='data:image/webp;base64,'+fs.readFileSync('public/energy.webp').toString('base64')
 const js=built.outputFiles[0].text.replaceAll('"/energy.webp"','window.energyAsset').replace(/<\/script/gi,'<\\/script')
 const licenses=[read('LICENSE')]
 const pkgs=new Set(Object.keys(built.metafile.inputs).map(s=>s.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1]).filter(Boolean))
 for(const pkg of pkgs){
  const dir='node_modules/'+pkg
  const file=fs.readdirSync(dir).find(f=>/^license(\.txt|\.md)?$/i.test(f))
  if(file)licenses.push(pkg+'\n'+read(dir+'/'+file))
 }
 const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>练级 · AI 健身伙伴</title><style>'+styles+'</style></head><body><div id="root"></div><script>window.energyAsset="'+energy+'";'+js+'</script><!--'+licenses.join('\n').replaceAll('--','—')+'--></body></html>'
 fs.mkdirSync(path.dirname(out),{recursive:true})
 fs.writeFileSync(out,html)
 console.log('Wrote',out,html.length)
}
run().catch(e=>{console.error(e);process.exit(1)})

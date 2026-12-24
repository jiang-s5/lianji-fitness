import type { Metadata, Viewport } from 'next'
import { Toaster } from 'sonner'
import { Shell } from '@/components/fitness/shell'
import { storageKey } from '@/components/fitness/model'
import './styles.css'

export const metadata: Metadata={
 title:{default:'练级 · AI 健身伙伴',template:'%s · 练级'},
 description:'记录每次训练，点亮你的成长地图',
 icons:{icon:'/power.svg'}
}
export const viewport: Viewport={
 width:'device-width',
 initialScale:1,
 viewportFit:'cover',
 themeColor:'#fffcf6'
}
// 有本地进度时，先隐藏服务端渲染的初始进度，等 Shell 读完存档再显示，避免数字跳变。
const restore=`try{if(localStorage.getItem('${storageKey}'))document.documentElement.dataset.restoring=''}catch(e){}`
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="zh-CN" suppressHydrationWarning>
  <head>
   <link rel="preload" as="image" href="/energy.webp" type="image/webp"/>
   <script dangerouslySetInnerHTML={{__html:restore}}/>
  </head>
  <body><Shell>{children}</Shell><Toaster position="top-center" richColors/></body>
 </html>
}

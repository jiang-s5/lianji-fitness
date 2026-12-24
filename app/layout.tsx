import type { Metadata, Viewport } from 'next'
import { Toaster } from 'sonner'
import { Shell } from '@/components/fitness/shell'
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
 themeColor:'#f7f7f5'
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="zh-CN">
  <head>
   <link rel="preload" as="font" href="/kuaile.woff2" type="font/woff2" crossOrigin="anonymous"/>
  </head>
  <body><Shell>{children}</Shell><Toaster position="top-center"/></body>
 </html>
}

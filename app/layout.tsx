import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import { Shell } from '@/components/fitness/shell'
import './globals.css'
import './gym.css'
import './gym-pages.css'
import './print.css'
import './motion.css'

export const metadata: Metadata={
 title:'练级 · AI 健身伙伴',
 description:'记录每次训练，点亮你的成长地图',
 icons:{icon:'/power.svg'}
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="zh-CN"><body><Shell>{children}</Shell><Toaster position="top-center" richColors/></body></html>
}

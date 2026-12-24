import type {Metadata} from 'next'
import {ReportNext} from '@/components/fitness/report-next'

export const metadata:Metadata={title:'训练报告（新版预览）'}
export default function Page(){return <ReportNext/>}

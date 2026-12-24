import type {Metadata} from 'next'
import {Reports} from '@/components/fitness/report'

export const metadata:Metadata={title:'训练报告'}
export default function Page(){return <Reports/>}

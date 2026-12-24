import type {Metadata} from 'next'
import {Calendar} from '@/components/fitness/calendar'

export const metadata:Metadata={title:'打卡日历'}
export default function Page(){return <Calendar/>}

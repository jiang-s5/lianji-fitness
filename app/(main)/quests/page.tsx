import type {Metadata} from 'next'
import {Missions} from '@/components/fitness/rewards'

export const metadata:Metadata={title:'挑战任务'}
export default function Page(){return <Missions/>}

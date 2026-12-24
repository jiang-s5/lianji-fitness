import type {Metadata} from 'next'
import {Board} from '@/components/fitness/profile'

export const metadata:Metadata={title:'排行榜'}
export default function Page(){return <Board/>}

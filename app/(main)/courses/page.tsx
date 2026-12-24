import type {Metadata} from 'next'
import {Schedule} from '@/components/fitness/map'

export const metadata:Metadata={title:'训练计划'}
export default function Page(){return <Schedule/>}

import type {Metadata} from 'next'
import {Me} from '@/components/fitness/profile'

export const metadata:Metadata={title:'我的'}
export default function Page(){return <Me/>}

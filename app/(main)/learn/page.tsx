import type {Metadata} from 'next'
import {Home} from '@/components/fitness/home'

export const metadata:Metadata={title:'今天'}
export default function Page(){return <Home/>}

import type {Metadata} from 'next'
import {Workout} from '@/components/fitness/workout'

export const metadata:Metadata={title:'训练中'}
export default function Page(){return <Workout/>}

import type {Metadata} from 'next'
import {Stickers} from '@/components/fitness/album'

export const metadata:Metadata={title:'贴纸册'}
export default function Page(){return <Stickers/>}

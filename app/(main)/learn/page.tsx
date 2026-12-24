import type {Metadata} from 'next'
import TrainingMap from '@/components/fitness/map'

export const metadata:Metadata={title:'训练地图'}
export default function Page(){return <TrainingMap/>}

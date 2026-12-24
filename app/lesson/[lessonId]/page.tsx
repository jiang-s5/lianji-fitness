import {redirect} from 'next/navigation'
export default function Past({params}:{params:{lessonId:string}}){redirect('/reports?i='+(Number(params.lessonId)-1))}

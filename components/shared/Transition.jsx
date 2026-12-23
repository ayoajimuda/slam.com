import { ViewTransition } from 'react'
import '@/styles/effects/transition.css'

export default function Transition({ children }) {
    return (
        <ViewTransition enter='page-enter' exit='page-exit' default='none'>
            <div className='page-transition'>{children}</div>
        </ViewTransition>
    )
}
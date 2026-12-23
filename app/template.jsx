import Transition from '@/components/shared/Transition'

// Fades between top-level pages. See components/PageTransition.jsx
export default function Template({ children }) {
    return <Transition>{children}</Transition>
}

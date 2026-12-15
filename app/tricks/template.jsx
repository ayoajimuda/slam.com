import PageTransition from '@/components/Transition'

// Fades between top-level pages. See components/PageTransition.jsx
export default function Template({ children }) {
    return <PageTransition>{children}</PageTransition>
}

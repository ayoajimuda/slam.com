import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import '@/styles/components/Menu.css'
import ThemeToggle from '@/components/ThemeToggle'

function MenuLink({ href, index, onNavigate, children }) {
    const pathname = usePathname()
    const active = href === pathname

    return (
        <Link className='nav-link' href={href} aria-current={active ? 'page' : undefined} onClick={(e) => onNavigate(e, href)} style={{ '--i': index }}>
            {children}
        </Link>
    )
}

export default function Menu() {
    
}
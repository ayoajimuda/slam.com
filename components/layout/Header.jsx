'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import '@/styles/components/Header.css'

/** Site header: logo on the left, menu button on the right. Sits over the top of every page. */
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="site-header">
      <Link href="/" className="site-logo" aria-label="SLAM.COM home">
        <Image src="/images/logo.png" alt="" width={90} height={77} priority />
      </Link>
      <button
        type="button"
        className="site-menu-button"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span aria-hidden="true">{menuOpen ? '–' : '+'}</span> MENU
      </button>
    </header>
  )
}
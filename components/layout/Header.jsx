'use client'

import Image from 'next/image'
import Link from 'next/link'
import Menu from '@/components/shared/Menu'
import '@/styles/components/Header.css'

export default function Header() {
  return (
    <header className="site-header">
      <Link href="/" className="site-logo" aria-label="SLAM.COM home">
        <Image src="/images/logo.png" alt="" width={90} height={77} priority />
      </Link>
      <Menu />
    </header>
  )
}
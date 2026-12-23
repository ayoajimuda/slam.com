'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import SplitLayout from '@/app/account/_components/SplitLayout'
import '@/styles/pages/account-page.css'

export default function SetupDone() {
    return (
        <SplitLayout centered>
            <p className='setup-step'> Step 3 of 3 // You&apos;re all set </p>
            <h1 className='setup-title'>WELCOME TO SLAM.COM</h1>
            <p className='setup-intro setup-intro-short'>
                Your setup is complete. Find your next trick and track your progress as you skate. 
            </p>
            <Link href="/tricks" className='button-primary setup-explore'>
                Explore tricks <ArrowRight size={16} aria-hidden="true"/>
            </Link>
        </SplitLayout>
    )
}
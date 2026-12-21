'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import SplitLayout from '@/components/account/SplitLayout'
import { LOGIN_PHOTOS } from '@/data/photosHandle'


// Picks a different side photo from last time (falls back to random if storage is blocked).
function rotatingPhoto() {
    let lastPhoto = null
    try {
        lastPhoto = sessionStorage.getItem('account-photo')
    } catch {}

    const choices = LOGIN_PHOTOS.filter((photo) => photo !== lastPhoto)
    const photo = choices[Math.floor(Math.random() * choices.length)] ?? LOGIN_PHOTOS[0]

    try {
        sessionStorage.setItem('account-photo', photo)
    } catch {}
    return photo
}

export default function SetupDone() {
    return (
        <SplitLayout photo={LOGIN_PHOTOS.done} centered>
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
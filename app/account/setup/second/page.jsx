'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Check, Loader } from 'lucide-react'

import SplitLayout from '@/app/account/_components/SplitLayout'
import { LEVEL_OPTIONS, TRICKS_BY_LEVEL, TRICKS_SHOWN } from '@/data/onboarding'
import { updateProfile, useRequireUser } from '@/lib/auth'
import { EMPTY_DRAFT, readDraft, saveDraft } from '@/lib/setupDraft'
import '@/styles/pages/account-page.css'

// Each tap moves a trick to the next state: not set → landed → still learning → not set
const NEXT_STATE = { undefined: 'landed', landed: 'learning', learning: undefined }
const STATE_LABEL = { landed: "I've got it", learning: 'Still learning' }

/** Step 2 of 3: the user marks the tricks they can already do. */
export default function SetupTricks() {
    const router = useRouter()
    const [draft, setDraft] = useState(EMPTY_DRAFT)
    const [showAll, setShowAll] = useState(false)
    const [error, setError] = useState(null)
    const [saving, setSaving] = useState(false)
    useRequireUser()

    useEffect(() => {
        setDraft(readDraft())
    }, [])

    const level = LEVEL_OPTIONS.find((option) => option.value === draft.level) ?? LEVEL_OPTIONS[1]
    const allTricks = TRICKS_BY_LEVEL[level.value] ?? []
    const tricks = showAll ? allTricks : allTricks.slice(0, TRICKS_SHOWN)
    const hiddenCount = allTricks.length - TRICKS_SHOWN

    const states = Object.values(draft.tricks)
    const landed = states.filter((state) => state === 'landed').length
    const learning = states.filter((state) => state === 'learning').length

    const toggle = (trick) => {
        setDraft((current) => {
            const tricksState = { ...current.tricks }
            const next = NEXT_STATE[tricksState[trick]]
            if (next) tricksState[trick] = next
            else delete tricksState[trick]
            return { ...current, tricks: tricksState }
        })
    }

    // Saves the tricks to the account and marks the setup as finished
    const handleContinue = async () => {
        if (saving) return
        saveDraft({ tricks: draft.tricks })
        setSaving(true)
        setError(null)
        try {
            await updateProfile({ tricks: draft.tricks, setupComplete: true })
            router.push('/account/setup/done')
        } catch (failure) {
            if (failure.status === 403) return router.replace('/account')
            setError(failure.message)
            setSaving(false)
        }
    }

    return (
        <SplitLayout backHref="/account/setup">
            <p className="setup-step">Step 2 of 3 // Your arsenal</p>
            <h1 className="setup-title">What&apos;s in your bag?</h1>
            <p className="setup-intro">
                Tap once for <strong>I&apos;ve got it</strong>, twice for <strong>still learning</strong>, a third tap
                clears it. This fills your skill tree.
            </p>

            <p className="setup-label">Most common at your level</p>
            <ul className="trick-grid">
                {tricks.map((trick) => {
                    const state = draft.tricks[trick]
                    return (
                        <li key={trick}>
                            <button
                                type="button"
                                className={`trick-chip ${state ? `is-${state}` : ''}`}
                                onClick={() => toggle(trick)}
                                aria-label={`${trick}: ${STATE_LABEL[state] ?? 'not set'}`}
                            >
                                <span>{trick}</span>
                                {state === 'landed' && <Check size={16} aria-hidden="true" />}
                                {state === 'learning' && <Loader size={16} aria-hidden="true" />}
                            </button>
                        </li>
                    )
                })}
            </ul>

            {hiddenCount > 0 && (
                <button type="button" className="setup-more" onClick={() => setShowAll((all) => !all)}>
                    {showAll ? 'Show fewer tricks' : `Show ${hiddenCount} more tricks`}
                </button>
            )}

            {error && <p className="field-error" role="alert">{error}</p>}

            <div className="xp-bar">
                <p className="xp-summary" aria-live="polite">
                    <span className="xp-counts">{landed} landed · {learning} learning</span>
                </p>
                <button type="button" className="button-primary xp-continue" onClick={handleContinue} disabled={saving}>
                    {saving ? 'Saving…' : 'Continue'} <ArrowRight size={18} aria-hidden="true" />
                </button>
            </div>
        </SplitLayout>
    )
}
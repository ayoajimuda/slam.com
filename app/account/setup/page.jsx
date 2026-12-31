'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import SplitLayout from '@/app/account/_components/SplitLayout'
import { LEARNING_OPTIONS, LEVEL_OPTIONS } from '@/data/onboarding'
import { updateProfile, useRequireUser } from '@/lib/auth'
import { EMPTY_DRAFT, readDraft, saveDraft } from '@/lib/setupDraft'
import '@/styles/pages/account-page.css'

/* Option cards that behave like radio buttons */
function OptionCards({ name, legend, options, value, onChange, columns }) {
    return (
        <fieldset className="setup-group">
            <legend className="setup-label">{legend}</legend>
            <div className={`option-grid option-grid-${columns}`}>
                {options.map((option) => (
                    <label key={option.value} className="option-card">
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={value === option.value}
                            onChange={() => onChange(option.value)}
                        />
                        <span className="option-title">{option.title}</span>
                        <span className="option-description">{option.description}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

/** Step 1 of 3: who is learning, their level, and an optional public handle. */
export default function SetupStart() {
    const router = useRouter()
    const user = useRequireUser()
    const [draft, setDraft] = useState(EMPTY_DRAFT)
    const [error, setError] = useState(null)
    const [saving, setSaving] = useState(false)

    // Loads earlier answers (e.g. after pressing Back on step 2)
    useEffect(() => {
        setDraft(readDraft())
    }, [])

    const update = (changes) => setDraft((current) => ({ ...current, ...changes }))

    // Saves the answers to the account, then moves on to step 2
    const handleSubmit = async (event) => {
        event.preventDefault()
        if (saving) return
        const { who, level } = draft
        const handle = draft.handle.trim()
        const displayName = draft.displayName.trim()
        saveDraft({ who, level, handle, displayName })

        setSaving(true)
        setError(null)
        try {
            // A blank handle keeps the one made at sign up
            await updateProfile({ who, level, displayName, ...(handle && { handle }) })
            router.push('/account/setup/second')
        } catch (failure) {
            if (failure.status === 403) return router.replace('/account')
            setError(failure.fields?.handle?.[0] ?? failure.message)
            setSaving(false)
        }
    }

    // The handle made at sign up, e.g. "Ayo Skates" → @ayoskates
    const suggestedHandle = user ? `@${user.handle}` : 'handle'

    return (
        <SplitLayout backHref="/account">
            <p className="setup-step">Step 1 of 3 // Welcome</p>
            <h1 className="setup-title">Set your starting point</h1>
            <p className="setup-intro">
                Two quick questions so we can point you at the right trick. You can change this anytime.
            </p>

            <form onSubmit={handleSubmit}>
                <OptionCards
                    name="who"
                    legend="Who's learning?"
                    options={LEARNING_OPTIONS}
                    value={draft.who}
                    onChange={(who) => update({ who })}
                    columns={3}
                />

                <OptionCards
                    name="level"
                    legend="Your skill level?"
                    options={LEVEL_OPTIONS}
                    value={draft.level}
                    onChange={(level) => update({ level, tricks: {} })}
                    columns={2}
                />

                <fieldset className="setup-group">
                    <legend className="setup-label">Public handle (optional)</legend>
                    <p className="setup-hint">
                        We already set you up with a handle for your public skater profile. Pick your own, or leave this blank to keep it.
                    </p>
                    <div className="setup-handle-row">
                        <input
                            className="field-input"
                            aria-label="Handle"
                            placeholder={suggestedHandle}
                            autoComplete="off"
                            value={draft.handle}
                            aria-invalid={Boolean(error)}
                            onChange={(event) => {
                                update({ handle: event.target.value })
                                setError(null)
                            }}
                        />
                        <input
                            className="field-input"
                            aria-label="Display name"
                            placeholder="Display name"
                            autoComplete="nickname"
                            value={draft.displayName}
                            onChange={(event) => update({ displayName: event.target.value })}
                        />
                    </div>
                    {error && <p className="field-error" role="alert">{error}</p>}
                </fieldset>

                <button type="submit" className="button-primary setup-continue-full" disabled={saving}>
                    {saving ? 'Saving…' : 'Continue'}
                </button>
            </form>
        </SplitLayout>
    )
}
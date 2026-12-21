'use client'

import { useEffect, useState } from "react"
import { useRouter } from 'next/navigation'
import SplitLayout from '@/components/account/SplitLayout'

/* Option cards that behave like radio buttons */
function OptionCards({ name, legend, options, value, onChange, columns }) {
    return (
        <fieldset className="setup-group">
            <legend className="setup-label">{legend}</legend>
            <div className={`option-grid option-grid-${columns}`}>
                {options.map((option) => (
                    <label key={option.value} className="option-card">
                        <input
                            type='radio'
                            name={name}
                            value={option.value}
                            checked={value === option.value}
                            onChange={() => onChange(option.value)}
                        />
                        <span className='option-title'>{option.title}</span>
                        <span className='option-description'>{option.description}</span>            
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

export default function SetupStart() {
    const router = useRouter()
    const [draft, setDraft] = useState(EMPTY_DRAFT)

    // Loads earlier answers
    useEffect(() => {
        setDraft(readDraft())
    }, [])

    const update = (changes) => setDraft((current) => ({ ...current, ...changes }))

    const handleSubmit = (event) => {
        event.preventDefault()
        const { who, level, handle, displayName } = draft
        saveDraft({ who, level, handle: handle.trim(), displayName: displayName.trim()})
        router.push('/account/setup/tricks')
    }

    // Until account exist, the suggested handle is the username from the sign-up form
    const suggestedHandle = draft.username ? `@${draft.username.toLowerCase().replace(/\s+/g, '')}` : 'handle'

    return (
        <SplitLayout photo={} backHref="/account">
            <p className="setup-step">Step 1 of 3 // Welcome</p>
            <h1 className="setup-title">Set your starting point</h1>
            <p className="setup-intro">
                Two quick questions so we can point you at the right trick. You can change this anytime.
            </p>
        </SplitLayout>
    )
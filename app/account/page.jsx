'use client'

import { useEffect, useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Eye, EyeOff, X } from 'lucide-react'
import { FaApple } from 'react-icons/fa'
import { FcGoogle } from 'react-icons/fc'

import SplitLayout from '@/components/account/SplitLayout'
import { LOGIN_PHOTOS } from '@/data/photosHandle'
import { PASSWORD_REQUIREMENTS } from '@/data/passwordRequirements'
import { saveDraft } from '@/lib/setupDraft'

const MODES = [
    { value: 'signup', label: 'Sign Up' },
    { value: 'signin', label: 'Sign In' },
]

const EMPTY_FORM = {
    username: '',
    email: '',
    emailOrUsername: '',
    password: '',
    repeatedPassword: '',
    rememberMe: false,
}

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

// Returns an error message per field, or an empty object when the form is valid.
function validate(values, mode) {
    const errors = {}
    if (mode === 'signup') {
        if (!values.username.trim()) errors.username = 'Enter a username'
        if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = 'Enter a valid email address'
        if (!PASSWORD_REQUIREMENTS.every((rule) => rule.test(values.password))) {
            errors.password = 'Password does not meet the requirements'
        }
        if (values.repeatedPassword !== values.password) errors.repeatedPassword = 'Passwords do not match'
    } else {
        if (!values.emailOrUsername.trim()) errors.emailOrUsername = 'Enter your email or username'
        if (!values.password) errors.password = 'Enter your password'
    }
    return errors
}

/** Text input with an uppercase label above it and an error message below. */
function Field({ label, error, children, id }) {
    return (
        <div className="field">
            <label htmlFor={id} className="field-label">{label}</label>
            {children}
            {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
        </div>
    )
}

/** Password input with a show/hide button. */
function PasswordInput({ error, ...inputProps }) {
    const [visible, setVisible] = useState(false)
    return (
        <div className="field-password">
            <input
                {...inputProps}
                className="field-input"
                type={visible ? 'text' : 'password'}
                placeholder="Enter your password"
            />
            <button
                type="button"
                className="field-eye"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? 'Hide password' : 'Show password'}
            >
                {visible ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
        </div>
    )
}

export default function Account() {
    const router = useRouter()
    const id = useId()

    // Starts empty so the server and browser render the same thing
    const [photo, setPhoto] = useState(null)
    const [mode, setMode] = useState('signup')
    const [values, setValues] = useState(EMPTY_FORM)
    const [errors, setErrors] = useState({})

    useEffect(() => {
        setPhoto(rotatingPhoto())
    }, [])

    const isSignUp = mode === 'signup'

    const changeMode = (next) => {
        setMode(next)
        setErrors({})
    }

    // Updates one field and clears its error as soon as the user edits it
    const update = (name) => (event) => {
        const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
        setValues((current) => ({ ...current, [name]: value }))
        setErrors((current) => ({ ...current, [name]: undefined }))
    }

    // Props shared by every input: id, value, change handler and error state
    const inputProps = (name) => ({
        id: `${id}-${name}`,
        value: values[name],
        onChange: update(name),
        'aria-invalid': Boolean(errors[name]),
        'aria-describedby': errors[name] ? `${id}-${name}-error` : undefined,
    })

    // TODO (authentication): send the details to the API here. For now the form only
    // checks the fields, then moves on so the rest of the flow can be tried.
    const handleSubmit = (event) => {
        event.preventDefault()
        const found = validate(values, mode)
        setErrors(found)
        if (Object.keys(found).length > 0) return

        if (isSignUp) {
            saveDraft({ username: values.username.trim() })
            router.push('/account/setup')
        } else {
            router.push('/')
        }
    }

    return (
        <SplitLayout photo={photo} backHref="/">
            <h1 className="account-title">{isSignUp ? 'Create your account' : 'Login to your account'}</h1>

            <div className="account-toggle" role="group" aria-label="Sign up or sign in">
                {MODES.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        className="account-toggle-option"
                        aria-pressed={mode === option.value}
                        onClick={() => changeMode(option.value)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>

            <form className="account-form" onSubmit={handleSubmit} noValidate>
                {isSignUp ? (
                    <>
                        <Field label="Username" id={`${id}-username`} error={errors.username}>
                            <input className="field-input" placeholder="Enter your username" autoComplete="username"
                                {...inputProps('username')} />
                        </Field>
                        <Field label="Email" id={`${id}-email`} error={errors.email}>
                            <input className="field-input" type="email" placeholder="Enter your email" autoComplete="email"
                                {...inputProps('email')} />
                        </Field>
                    </>
                ) : (
                    <Field label="Email/Username" id={`${id}-emailOrUsername`} error={errors.emailOrUsername}>
                        <input className="field-input" placeholder="Enter your email or username" autoComplete="username"
                            {...inputProps('emailOrUsername')} />
                    </Field>
                )}

                <Field label="Password" id={`${id}-password`} error={errors.password}>
                    <PasswordInput {...inputProps('password')} error={errors.password} autoComplete={isSignUp ? 'new-password' : 'current-password'} />
                </Field>

                {isSignUp && (
                    <ul className="account-password-rules" aria-label="Password requirements">
                        {PASSWORD_REQUIREMENTS.map((rule) => {
                            const isMet = rule.test(values.password)
                            return (
                                <li key={rule.label} className={`account-password-rule ${isMet ? 'is-met' : ''}`}>
                                    {isMet ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                                    <span>{rule.label}</span>
                                    <span className="sr-only">{isMet ? '(done)' : '(not yet)'}</span>
                                </li>
                            )
                        })}
                    </ul>
                )}

                {isSignUp ? (
                    <Field label="Repeat the password" id={`${id}-repeatedPassword`} error={errors.repeatedPassword}>
                        <PasswordInput {...inputProps('repeatedPassword')} error={errors.repeatedPassword} autoComplete="new-password" />
                    </Field>
                ) : (
                    <label className="account-remember">
                        <input type="checkbox" checked={values.rememberMe} onChange={update('rememberMe')} />
                        Remember me
                    </label>
                )}

                <button type="submit" className="button-primary account-submit">
                    {isSignUp ? 'Create Account' : 'Login'}
                </button>

                <p className="account-switch">
                    {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                    <button type="button" className="account-switch-link" onClick={() => changeMode(isSignUp ? 'signin' : 'signup')}>
                        {isSignUp ? 'Sign in' : 'Sign up'}
                    </button>
                </p>
            </form>

            <div className="account-divider"><span>or continue with</span></div>

            {/* TODO (authentication): connect these to Google and Apple sign-in. */}
            <div className="account-social">
                <button type="button" className="account-social-button account-google" aria-label="Continue with Google">
                    <FcGoogle size={24} />
                </button>
                <button type="button" className="account-social-button account-apple" aria-label="Continue with Apple">
                    <FaApple size={24} />
                </button>
            </div>
        </SplitLayout>
    )
}
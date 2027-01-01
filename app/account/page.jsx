'use client'

import { useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Eye, EyeOff, X } from 'lucide-react'
import { FaApple } from 'react-icons/fa'
import { FcGoogle } from 'react-icons/fc'

import SplitLayout from '@/app/account/_components/SplitLayout'
import { PASSWORD_REQUIREMENTS } from '@/data/passwordRequirements'
import { login, register } from '@/lib/auth'
import '@/styles/pages/account-page.css'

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

// Returns an error message per field, or an empty object when the form is valid.
function validate(values, mode) {
    const errors = {}
    if (mode === 'signup') {
        if (!values.username.trim()) errors.username = 'Enter a username'
        else if (/\s/.test(values.username.trim())) errors.username = "Usernames can't contain spaces"
        else if (!/^[\w.-]+$/.test(values.username.trim())) {
            errors.username = 'Use only letters, numbers, dots, dashes or underscores'
        }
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

// Turns the API's errors, e.g. { email: ['An account with that email already exists.'] },
// into one message per form field. Anything else shows above the submit button.
const FORM_FIELDS = ['username', 'email', 'password']

function serverErrors(error) {
    const found = {}
    for (const field of FORM_FIELDS) {
        if (error.fields?.[field]) found[field] = [].concat(error.fields[field]).join(' ')
    }
    if (Object.keys(found).length === 0) found.form = error.message
    return found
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

    const [mode, setMode] = useState('signup')
    const [values, setValues] = useState(EMPTY_FORM)
    const [errors, setErrors] = useState({})
    const [submitting, setSubmitting] = useState(false)

    const isSignUp = mode === 'signup'

    const changeMode = (next) => {
        setMode(next)
        setErrors({})
    }

    // Updates one field and clears its error as soon as the user edits it
    const update = (name) => (event) => {
        const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
        setValues((current) => ({ ...current, [name]: value }))
        setErrors((current) => ({ ...current, [name]: undefined, form: undefined }))
    }

    // Props shared by every input: id, value, change handler and error state
    const inputProps = (name) => ({
        id: `${id}-${name}`,
        value: values[name],
        onChange: update(name),
        'aria-invalid': Boolean(errors[name]),
        'aria-describedby': errors[name] ? `${id}-${name}-error` : undefined,
    })

    // Checks the fields here first, then sends them to the API.
    // The API checks everything again and its errors appear under the matching field.
    const handleSubmit = async (event) => {
        event.preventDefault()
        const found = validate(values, mode)
        setErrors(found)
        if (Object.keys(found).length > 0 || submitting) return

        setSubmitting(true)
        try {
            if (isSignUp) {
                await register({
                    username: values.username.trim(),
                    email: values.email.trim(),
                    password: values.password,
                })
                router.push('/account/setup')
            } else {
                const user = await login({
                    login: values.emailOrUsername.trim(),
                    password: values.password,
                    remember: values.rememberMe,
                })
                // Someone who signed up but never finished the setup steps goes back to them
                router.push(user.setupComplete ? '/' : '/account/setup')
            }
        } catch (error) {
            setErrors(serverErrors(error))
            setSubmitting(false)
        }
    }

    return (
        <SplitLayout backHref="/">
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

                {errors.form && <p className="field-error account-form-error" role="alert">{errors.form}</p>}

                <button type="submit" className="button-primary account-submit" disabled={submitting}>
                    {submitting ? (isSignUp ? 'Creating account…' : 'Signing in…') : (isSignUp ? 'Create Account' : 'Login')}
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
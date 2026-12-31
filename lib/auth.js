// Sign up, sign in, sign out and the signed-in user, on top of lib/api.js.
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { api } from '@/lib/api'
import { clearDraft } from '@/lib/setupDraft'

/** Creates the account and signs in. details: { username, email, password } */
export function register(details) {
    clearDraft()
    return api('/auth/register', { method: 'POST', body: details })
}

/** Signs in with an email or username. Returns the user. */
export function login({ login, password, remember }) {
    clearDraft()
    return api('/auth/login', { method: 'POST', body: { login, password, remember } })
}

export async function logout() {
    clearDraft()
    await api('/auth/logout', { method: 'POST' })
}

/** The signed-in user, or null when signed out. */
export async function getCurrentUser() {
    try {
        return await api('/auth/me')
    } catch (error) {
        if (error.status === 401 || error.status === 403) return null
        throw error
    }
}

/** Saves setup answers: { handle, displayName, who, level, tricks, setupComplete } */
export function updateProfile(changes) {
    return api('/auth/me', { method: 'PATCH', body: changes })
}

/**
 * For pages that need an account (the setup steps). Returns the user once loaded
 * (null until then) and sends signed-out visitors to the sign up page.
 */
export function useRequireUser() {
    const router = useRouter()
    const [user, setUser] = useState(null)

    useEffect(() => {
        let cancelled = false
        getCurrentUser()
            .then((found) => {
                if (cancelled) return
                if (found) setUser(found)
                else router.replace('/account')
            })
            .catch(() => {
                /* Server unreachable: stay on the page; saving will show the error */
            })
        return () => {
            cancelled = true
        }
    }, [router])

    return user
}

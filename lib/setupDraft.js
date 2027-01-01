// Keeps answer from the sign-up while the user moves between pages.

const KEY = 'slam-signup'

export const EMPTY_DRAFT = {
    username: '',
    who: 'self',
    level: 'beginner',
    handle: '',
    displayName: '',
    tricks: {},
}

export function readDraft() {
    try {
        return { ...EMPTY_DRAFT, ...JSON.parse(sessionStorage.getItem(KEY) ?? '{}')}
    } catch {
        return { ... EMPTY_DRAFT }
    }
}

export function saveDraft(changes) {
    const next = { ...readDraft(), ...changes }
    try {
        sessionStorage.setItem(KEY, JSON.stringify(next))
    } catch {
        /* Storage blocked: the steps still work, answers just won't carry over. */
    }
    return next
}

// Forgets the answers (on sign up, sign in and sign out, so one person's picks never show for another)
export function clearDraft() {
    try {
        sessionStorage.removeItem(KEY)
    } catch {}
}

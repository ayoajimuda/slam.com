<<<<<<< HEAD
// Talks to the Django API
// Next.js forwards /api/ to Django (see next.config.mjs), so the login cookie belongs to this
// site and the browser sends it with every request automatically.

// Thrown when the API say no
=======
// Talks to the Django API.
// Next.js forwards /api/* to Django (see next.config.mjs), so the login cookie belongs to this
// site and the browser sends it with every request automatically.

/** Thrown when the API says no. `fields` holds Django's errors, e.g. { email: ['…'] }. */
>>>>>>> 16d2e5012e8c7e7333beb21b2c29274cebcb620c
export class ApiError extends Error {
    constructor(status, fields = {}) {
        super(firstMessage(fields) ?? 'Something went wrong. Please try again.')
        this.status = status
        this.fields = fields
    }
}

function firstMessage(fields) {
    const value = fields.detail ?? fields.non_field_errors ?? Object.values(fields)[0]
    return Array.isArray(value) ? value[0] : value
}

function readCookie(name) {
    const match = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`))
    return match ? decodeURIComponent(match.split('=')[1]) : null
}

<<<<<<< HEAD
// Django rejects POST/PATCH request methods without the crsftoken cookie's value in a header,
// The cookie is set by GET /api/auth/csrf, and Django replaces it when you sign in.
async function csrfToken() {
    if (!readCookie('csrftoken')) {
        await fetch('api/auth/csrf', { credentials: 'same-origin', cache: 'no-store'})
=======
// Django rejects POST/PATCH without the csrftoken cookie's value in a header.
// The cookie is set by GET /api/auth/csrf, and Django replaces it when you sign in.
async function csrfToken() {
    if (!readCookie('csrftoken')) {
        await fetch('/api/auth/csrf', { credentials: 'same-origin', cache: 'no-store' })
>>>>>>> 16d2e5012e8c7e7333beb21b2c29274cebcb620c
    }
    return readCookie('csrftoken')
}

export async function api(path, { method = 'GET', body } = {}) {
    const headers = { Accept: 'application/json' }
    if (method !== 'GET') {
        headers['Content-Type'] = 'application/json'
        headers['X-CSRFToken'] = await csrfToken()
    }

    let response
    try {
        response = await fetch(`/api${path}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
            credentials: 'same-origin',
            cache: 'no-store',
        })
    } catch {
        throw new ApiError(0, { detail: "Can't reach SLAM.COM. Check your connection and try again." })
    }

    const data = response.status === 204 ? null : await response.json().catch(() => null)
    if (!response.ok) {
        // A 500 page from Next.js (e.g. Django isn't running) has no JSON body
        throw new ApiError(response.status, data ?? { detail: 'The server had a problem. Please try again.' })
    }
    return data
}

// Use a relative path so requests go through the Next.js dev server proxy (/api/* → localhost:3002/api/*).
// This keeps cookies same-origin (no cross-port SameSite=lax issues between :3000 and :3002).
const API_URL = '/api';

/**
 * Central fetch wrapper.
 *
 * On a 401 it silently tries POST /api/auth/refresh (once).
 * If the refresh succeeds the original request is retried transparently.
 * If it fails, an 'auth:expired' event is dispatched so AuthContext can
 * clear the stale session and redirect to /login.
 *
 * @param {string}  endpoint     Path starting with '/', e.g. '/products/1'
 * @param {object}  options      Fetch options (method, body, headers…)
 * @param {object}  [_meta]      Internal — pass { skipRefresh: true } on retries
 */
export async function fetchAPI(endpoint, options = {}, { skipRefresh = false } = {}) {
    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    if (!res.ok) {
        // ── Silent token refresh ─────────────────────────────────────────────
        // On 401, try to silently renew the access token before giving up.
        // skipRefresh prevents infinite loops on the refresh endpoint itself.
        if (res.status === 401 && !skipRefresh) {
            try {
                const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
                    method: 'POST',
                    credentials: 'include',
                });
                if (refreshRes.ok) {
                    // New access token cookie is now set — retry the original request
                    return fetchAPI(endpoint, options, { skipRefresh: true });
                }
            } catch { /* network error on refresh — fall through to auth:expired */ }
        }

        // Try to extract a human-readable message from the JSON body
        let message = `Erreur ${res.status}`;
        try {
            const body = await res.json();
            if (typeof body?.error === 'string' && body.error) message = body.error;
            else if (typeof body?.message === 'string' && body.message) message = body.message;
        } catch { /* ignore JSON parse errors */ }

        const err = new Error(message);
        err.status = res.status; // lets callers check e.g. if (err.status === 401)

        // Notify AuthContext so it can clear the stale session and redirect to /login
        if (res.status === 401 && typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('auth:expired'));
        }

        throw err;
    }

    return res.json();
}

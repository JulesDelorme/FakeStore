// Use a relative path so requests go through the Next.js dev server proxy (/api/* → localhost:3002/api/*).
// This keeps cookies same-origin (no cross-port SameSite=lax issues between :3000 and :3002).
const API_URL = '/api';

export async function fetchAPI(endpoint, options = {}) {
    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    if (!res.ok) {
        // Try to extract a message from the JSON body; fall back to the HTTP status text
        let message = `Erreur ${res.status}`;
        try {
            const body = await res.json();
            if (typeof body?.error === 'string' && body.error) message = body.error;
            else if (typeof body?.message === 'string' && body.message) message = body.message;
        } catch { /* ignore JSON parse errors */ }

        const err = new Error(message);
        err.status = res.status; // lets callers check e.g. if (err.status === 401)
        throw err;
    }

    return res.json();
}

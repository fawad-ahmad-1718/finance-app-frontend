// Backend URL from environment variable
// Set VITE_API_URL=https://your-backend.fly.dev in Vercel environment settings
const BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000') + '/api';

async function request(method, path, data = null) {
    const opts = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Accept':       'application/json',
        },
        credentials: 'include',  // send cookies cross-origin
    };

    if (data) opts.body = JSON.stringify(data);

    const res = await fetch(BASE + path, opts);

    if (res.status === 204) return null;

    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
        const err  = new Error(`Server error ${res.status}. Refresh and try again.`);
        err.errors = {};
        err.status = res.status;
        throw err;
    }

    const json = await res.json();

    if (!res.ok) {
        const err  = new Error(json.message ?? 'Something went wrong.');
        err.errors = json.errors ?? {};
        err.status = res.status;
        throw err;
    }

    return json;
}

export const api = {
    get:    (path)       => request('GET',    path),
    post:   (path, data) => request('POST',   path, data),
    put:    (path, data) => request('PUT',    path, data),
    patch:  (path, data) => request('PATCH',  path, data),
    delete: (path)       => request('DELETE', path),
};

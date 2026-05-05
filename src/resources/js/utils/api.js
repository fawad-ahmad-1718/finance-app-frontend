const BASE = '/api';

// Fetch Sanctum CSRF cookie before any state-changing request
async function initCsrf() {
    await fetch('/sanctum/csrf-cookie', {
        method:      'GET',
        credentials: 'include',
    });
}

// Read XSRF-TOKEN from cookie (set by Sanctum)
function getCsrf() {
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

async function request(method, path, data = null) {
    // Always get fresh CSRF cookie before POST/PUT/PATCH/DELETE
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
        await initCsrf();
    }

    const csrf = getCsrf();

    const opts = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Accept':       'application/json',
            'X-XSRF-TOKEN': csrf,
            'X-CSRF-TOKEN': csrf,
        },
        credentials: 'include',
    };

    if (data) opts.body = JSON.stringify(data);

    const res = await fetch(BASE + path, opts);

    if (res.status === 204) return null;

    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
        const err  = new Error(`Server error ${res.status}. Refresh the page and try again.`);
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

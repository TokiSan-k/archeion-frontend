/**
 * Typed API client — all requests to the Express backend go through here.
 * Uses credentials: 'include' so the HttpOnly JWT cookie is sent automatically.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
        this.name = 'ApiError';
    }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${BASE}${path}`, {
        ...init,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...init.headers },
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(res.status, data.message ?? 'Request failed');
    return data as T;
}

// ── Types ─────────────────────────────────────────────────────────────────────

export type User = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    resumeStoragePref: 'LOCAL' | 'CLOUD';
    resumeLocalPath?: string;
    createdAt: string;
};

export type Status = 'APPLIED' | 'SCREENING' | 'INTERVIEW' | 'OFFER' | 'REJECTED' | 'WITHDRAWN';

export type Company = { id: string; name: string; userId: string };
export type Category = { id: string; name: string; userId: string };

export type JobRecord = {
    id: string;
    uji?: string;
    userId: string;
    companyId: string;
    categoryId: string;
    company: Company;
    category: Category;
    jobLink: string;
    country: string;
    city?: string;
    emailUsed?: string;
    resumeFilename?: string;
    resumeStorageKey?: string;
    referralName?: string;
    referralEmail?: string;
    notes?: string;
    status: Status;
    appliedAt: string;
    updatedAt: string;
};

export type Pagination = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
};

// ── Auth ──────────────────────────────────────────────────────────────────────

type AuthResponse = { status: string; data: { user: User } };

export const api = {
    auth: {
        register: (body: { firstName: string; lastName: string; email: string; password: string }) =>
            request<AuthResponse>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),

        login: (body: { email: string; password: string }) =>
            request<AuthResponse>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),

        logout: () =>
            request<{ status: string }>('/api/auth/logout', { method: 'POST' }),

        me: () =>
            request<{ status: string; data: { user: User } }>('/api/auth/me'),

        updateProfile: (body: { resumeStoragePref?: 'LOCAL' | 'CLOUD'; resumeLocalPath?: string }) =>
            request<{ status: string; data: { user: User } }>('/api/auth/me', {
                method: 'PATCH', body: JSON.stringify(body),
            }),
    },

    // ── Records ────────────────────────────────────────────────────────────────

    records: {
        list: (params: Record<string, string | number | undefined> = {}) => {
            const qs = new URLSearchParams(
                Object.entries(params)
                    .filter(([, v]) => v !== undefined)
                    .map(([k, v]) => [k, String(v)])
            ).toString();
            return request<{ status: string; data: { records: JobRecord[]; pagination: Pagination } }>(
                `/api/records${qs ? `?${qs}` : ''}`
            );
        },

        get: (id: string) =>
            request<{ status: string; data: { record: JobRecord } }>(`/api/records/${id}`),

        create: (body: Partial<JobRecord>) =>
            request<{ status: string; data: { record: JobRecord } }>('/api/records', {
                method: 'POST', body: JSON.stringify(body),
            }),

        update: (id: string, body: Partial<JobRecord>) =>
            request<{ status: string; data: { record: JobRecord } }>(`/api/records/${id}`, {
                method: 'PUT', body: JSON.stringify(body),
            }),

        delete: (id: string) =>
            request<void>(`/api/records/${id}`, { method: 'DELETE' }),
    },

    // ── Companies ──────────────────────────────────────────────────────────────

    companies: {
        list: () =>
            request<{ status: string; data: { companies: Company[] } }>('/api/companies'),

        create: (name: string) =>
            request<{ status: string; data: { company: Company } }>('/api/companies', {
                method: 'POST', body: JSON.stringify({ name }),
            }),

        delete: (id: string) =>
            request<void>(`/api/companies/${id}`, { method: 'DELETE' }),
    },

    // ── Categories ─────────────────────────────────────────────────────────────

    categories: {
        list: () =>
            request<{ status: string; data: { categories: Category[] } }>('/api/categories'),

        create: (name: string) =>
            request<{ status: string; data: { category: Category } }>('/api/categories', {
                method: 'POST', body: JSON.stringify({ name }),
            }),

        delete: (id: string) =>
            request<void>(`/api/categories/${id}`, { method: 'DELETE' }),
    },

    // ── Resume ─────────────────────────────────────────────────────────────────

    resume: {
        /** Upload a file to R2 (CLOUD mode). */
        upload: (recordId: string, file: File) => {
            const body = new FormData();
            body.append('resume', file);
            return fetch(`${BASE}/api/records/${recordId}/resume`, {
                method: 'POST',
                credentials: 'include',
                body,
            }).then(async res => {
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new ApiError(res.status, data.message ?? 'Upload failed');
                return data as { status: string; data: { record: JobRecord } };
            });
        },

        /** Get a 15-min presigned download URL for a CLOUD resume. */
        getDownloadUrl: (recordId: string) =>
            request<{ status: string; data: { url: string } }>(`/api/records/${recordId}/resume`),
    },
};

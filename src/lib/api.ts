import type {
  ComputedPlan,
  CropInfo,
  DbMode,
  PlanInput,
  PlanRow,
  PlanWithSummary,
  User,
} from './types'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
    this.name = 'ApiError'
  }
}

async function parse<T>(response: Response): Promise<T> {
  const text = await response.text()
  if (!response.ok) {
    let message = 'Une erreur est survenue.'
    try {
      const payload = JSON.parse(text)
      if (payload?.error) message = payload.error
    } catch {
      /* ignore */
    }
    throw new ApiError(message, response.status)
  }
  return (text ? JSON.parse(text) : null) as T
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    credentials: 'include',
    headers: init.body ? { 'Content-Type': 'application/json' } : undefined,
    ...init,
  })
  return parse<T>(response)
}

export const api = {
  health: () => request<{ ok: boolean; mode: DbMode }>('/api/health'),
  catalog: () => request<{ crops: CropInfo[] }>('/api/catalog'),

  me: () => request<{ user: User | null; mode: DbMode }>('/api/auth/me'),
  login: (email: string, password: string) =>
    request<{ user: User; mode: DbMode }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string) =>
    request<{ user: User; mode: DbMode }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  forgotPassword: (email: string) =>
    request<{ ok: boolean; devLink?: string }>('/api/auth/reset', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  resetPassword: (token: string, password: string) =>
    request<{ user: User; mode: DbMode }>('/api/auth/update-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    }),

  plans: () => request<{ plans: PlanWithSummary[] }>('/api/plans'),
  plan: (id: string) => request<{ plan: PlanRow; computed: ComputedPlan }>(`/api/plans/${id}`),
  createPlan: (input: PlanInput) =>
    request<{ plan: PlanWithSummary }>('/api/plans', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  preview: (input: PlanInput) =>
    request<{ plan: ComputedPlan }>('/api/plans/preview', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  deletePlan: (id: string) => request<{ ok: boolean }>(`/api/plans/${id}`, { method: 'DELETE' }),
}

export async function downloadFile(path: string, fallbackName: string): Promise<void> {
  const response = await fetch(path, { credentials: 'include' })
  if (!response.ok) {
    throw new ApiError('Téléchargement impossible.', response.status)
  }

  const disposition = response.headers.get('content-disposition') ?? ''
  const match = /filename="?([^";]+)"?/.exec(disposition)
  const name = match?.[1] ?? fallbackName

  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

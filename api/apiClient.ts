import { fetchJson, fetchNoContent } from './httpClient'

const apiURL = process.env.API_URL!
const apiKey = process.env.API_KEY!

/** Cached answers about the sellers, their listings and the starred ones. */
export const SELLERS_TAG = 'sellers'

export async function apiGet<T>(
  path: string,
  cacheInSeconds: number = 600,
  tags?: string[],
  /** Key of a logged-in admin. Pass 0 as `cacheInSeconds` with it. */
  authKey?: string,
  extraHeaders?: Record<string, string>
): Promise<{ content: T; headers: Headers }> {
  const headers = new Headers({
    ...extraHeaders,
    'X-API-KEY': apiKey
  })
  if (authKey) headers.set('X-AUTH-KEY', authKey)
  // 0 → always fresh (search/filter results), otherwise cache for N seconds.
  return fetchJson(`${apiURL}/${path}`, {
    headers,
    ...(cacheInSeconds === 0
      ? { cache: 'no-store' as RequestCache }
      : { next: { revalidate: cacheInSeconds, tags } })
  })
}

export async function apiPost<T = void>(
  path: string,
  payload: { [key: string]: any },
  /** Key of a logged-in admin. */
  authKey?: string
): Promise<{ content: T; headers: Headers }> {
  const headers = new Headers({
    'X-API-KEY': apiKey,
    'content-type': 'application/json'
  })
  if (authKey) headers.set('X-AUTH-KEY', authKey)

  const reqInit: RequestInit = {
    method: 'POST',
    headers
  }
  if (payload && Object.keys(payload).length !== 0)
    reqInit.body = JSON.stringify(payload)

  return fetchJson(`${apiURL}/${path}`, reqInit)
}

export async function apiPostFormData(
  path: string,
  payload: FormData
): Promise<unknown> {
  const headers = new Headers({
    'X-API-KEY': apiKey
  })

  const reqInit: RequestInit = {
    method: 'POST',
    headers
  }
  if (payload) reqInit.body = payload

  const { content }: { content: unknown } = await fetchJson(
    `${apiURL}/${path}`,
    reqInit
  )
  return content
}

export async function apiPut(
  path: string,
  payload: { [key: string]: any }
): Promise<void> {
  const headers = new Headers({
    'X-API-KEY': apiKey,
    'content-type': 'application/json'
  })

  return fetchNoContent(`${apiURL}/${path}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(payload)
  })
}

export async function apiPatch(
  path: string,
  payload: { [key: string]: any },
  extraHeaders?: Record<string, string>
): Promise<void> {
  const headers = new Headers({
    ...extraHeaders,
    'X-API-KEY': apiKey,
    'content-type': 'application/json'
  })

  return fetchNoContent(`${apiURL}/${path}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(payload)
  })
}

export async function apiDelete(
  path: string,
  payload?: { [key: string]: any },
  /** Key of a logged-in admin. */
  authKey?: string,
  extraHeaders?: Record<string, string>
): Promise<void> {
  const headers = new Headers({
    ...extraHeaders,
    'X-API-KEY': apiKey,
    'content-type': 'application/json'
  })
  if (authKey) headers.set('X-AUTH-KEY', authKey)

  await fetchNoContent(`${apiURL}/${path}`, {
    method: 'DELETE',
    headers,
    ...(payload ? { body: JSON.stringify(payload) } : {})
  })
}

export async function apiPatchFormData(
  path: string,
  payload: FormData
): Promise<unknown> {
  const headers = new Headers({ 'X-API-KEY': apiKey })
  const { content }: { content: unknown } = await fetchJson(
    `${apiURL}/${path}`,
    { method: 'PATCH', headers, body: payload }
  )
  return content
}

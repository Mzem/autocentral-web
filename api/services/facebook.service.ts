import { apiGet, apiPost } from '../apiClient'

export type ConnectPagesResult = {
  connected: { merchantId: string; name: string }[]
  /** Names of the Pages Facebook did not let us read. */
  failed: string[]
}

/** Address of Facebook's login window (the app id and secret stay in the API). */
export async function getFacebookLoginUrl(
  redirectUri: string,
  state: string
): Promise<string> {
  const query = new URLSearchParams({ redirectUri, state })
  const { content } = await apiGet<{ url: string }>(
    `facebook-pages/login-url?${query}`,
    0
  )
  return content.url
}

export async function connectFacebookPages(
  code: string,
  redirectUri: string
): Promise<ConnectPagesResult> {
  const { content } = await apiPost<ConnectPagesResult>(
    'facebook-pages/connect',
    { code, redirectUri }
  )
  return content
}

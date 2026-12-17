const TOKEN_URL =
  'https://tdx.transportdata.tw/auth/realms/TDXConnect/protocol/openid-connect/token'
const API_URL = 'https://tdx.transportdata.tw/api/basic/v2/Rail'
const MAX_ATTEMPTS = 6
const REQUEST_INTERVAL_MS = 3_000
const DEFAULT_RETRY_SECONDS = 20
const TIMEOUT_MS = 60_000

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export type FetchJson = <T>(path: string) => Promise<T>

async function getToken(id: string, secret: string): Promise<string> {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: id,
      client_secret: secret,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) {
    throw new Error(
      `無法登入 TDX（HTTP ${response.status}），請檢查 .env 的金鑰。`,
    )
  }
  const body = (await response.json()) as { access_token: string }
  return body.access_token
}

/** 建立 TDX 讀取函式；遇到頻率限制（429）會依指示等待後重試。 */
export async function createTdxClient(
  id: string,
  secret: string,
): Promise<FetchJson> {
  const token = await getToken(id, secret)

  return async <T>(path: string): Promise<T> => {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      await wait(REQUEST_INTERVAL_MS)
      const response = await fetch(`${API_URL}/${path}?$format=JSON`, {
        headers: { authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (response.ok) return (await response.json()) as T
      if (response.status !== 429) {
        throw new Error(`TDX 讀取失敗：${path}（HTTP ${response.status}）`)
      }
      const retryAfter = Number(response.headers.get('retry-after'))
      await wait((retryAfter || DEFAULT_RETRY_SECONDS) * 1_000)
    }
    throw new Error(`TDX 讀取失敗：${path}（多次遇到頻率限制）`)
  }
}

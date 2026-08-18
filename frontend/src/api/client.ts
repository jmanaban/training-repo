// Generic HTTP client shared by every endpoint: builds URLs from encoded
// segments and returns failures as a typed ApiError union instead of throwing.
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE'

export interface RequestSpec {
    readonly method: HttpMethod
    readonly path: readonly (string | number)[]
    readonly body?: unknown
}

export type ApiError =
    | { readonly kind: 'network'; readonly message: string }
    | { readonly kind: 'http'; readonly status: number; readonly body: unknown }
    | { readonly kind: 'parse'; readonly message: string }
    | { readonly kind: 'contract'; readonly message: string }

export type ApiResult<T> =
    | { readonly ok: true; readonly data: T }
    | { readonly ok: false; readonly error: ApiError }

export type Decoder<T> = (raw: unknown) => T

export class DecodeError extends Error {}

function buildUrl(baseUrl: string, spec: RequestSpec): string {
    const url = new URL(baseUrl)
    const segments = spec.path.map((segment) => encodeURIComponent(String(segment)))
    url.pathname = [url.pathname.replace(/\/+$/, ''), ...segments].join('/')
    return url.toString()
}

export interface ApiClient {
    request<T>(spec: RequestSpec, decode: Decoder<T>): Promise<ApiResult<T>>
}

export function createApiClient(baseUrl: string): ApiClient {
    return {
        async request<T>(spec: RequestSpec, decode: Decoder<T>): Promise<ApiResult<T>> {
            let response: Response
            try {
                response = await fetch(buildUrl(baseUrl, spec), {
                    method: spec.method,
                    headers: { 'Content-Type': 'application/json' },
                    body: spec.body === undefined ? undefined : JSON.stringify(spec.body),
                })
            } catch (cause) {
                return { ok: false, error: { kind: 'network', message: String(cause) } }
            }

            if (!response.ok) {
                const body = await response.json().catch(() => null)
                return { ok: false, error: { kind: 'http', status: response.status, body } }
            }

            let raw: unknown
            try {
                raw = await response.json()
            } catch (cause) {
                return { ok: false, error: { kind: 'parse', message: String(cause) } }
            }

            try {
                return { ok: true, data: decode(raw) }
            } catch (cause) {
                return { ok: false, error: { kind: 'contract', message: String(cause) } }
            }
        },
    }
}

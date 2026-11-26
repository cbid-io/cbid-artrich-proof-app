import { API_BASE_URL } from '@/config'
import i18n from '@/i18n'

/**
 * 基础请求封装（基于 fetch），供 api 层统一调用
 */

const API_SUCCESS_CODES = new Set([1000, 0, 200])

/** 查询参数：接受普通对象，值支持基础类型 */
export type QueryParams = Record<string, string | number | boolean | undefined>

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  /** 查询参数 */
  params?: object
  /** 请求体，自动 JSON 序列化 */
  body?: unknown
}

/** 后端统一返回结构，按实际后端调整 */
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

function getApiLang(): string {
  const lang = i18n.language
  if (lang === 'zh_CN') return 'zh_CN'
  if (lang === 'zh_TW') return 'zh_CW'
  return 'en_US'
}

function buildHeaders(extra?: HeadersInit): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'T-lang': getApiLang(),
  }
  if (extra) {
    const normalized = new Headers(extra)
    normalized.forEach((value, key) => {
      headers[key] = value
    })
  }
  return headers
}

function buildUrl(path: string, params?: object): string {
  const url = new URL(
    path.startsWith('http') ? path : API_BASE_URL + path,
    window.location.origin,
  )
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) url.searchParams.append(key, String(value))
    })
  }
  return url.toString()
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { params, body, headers, ...rest } = options

  const response = await fetch(buildUrl(path, params), {
    headers: buildHeaders(headers),
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  })

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`)
  }

  const result = (await response.json()) as ApiResponse<T>
  if (!API_SUCCESS_CODES.has(result.code)) {
    throw new Error(result.message || 'Request error')
  }
  return result.data
}

export const http = {
  get: <T>(path: string, params?: object, options?: RequestOptions) =>
    request<T>(path, { method: 'GET', params, ...options }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { method: 'POST', body, ...options }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { method: 'PUT', body, ...options }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { method: 'DELETE', ...options }),
}

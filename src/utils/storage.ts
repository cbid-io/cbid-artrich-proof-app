/**
 * localStorage 封装，带 JSON 序列化与前缀
 */
const PREFIX = 'rwa_'

export function setStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* 忽略写入异常（隐私模式等） */
  }
}

export function getStorage<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : defaultValue
  } catch {
    return defaultValue
  }
}

export function removeStorage(key: string): void {
  localStorage.removeItem(PREFIX + key)
}

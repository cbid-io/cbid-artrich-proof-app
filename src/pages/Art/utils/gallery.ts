/** 解析 introPics JSON（`[{url}]` / 字符串数组），无数据时回退封面 */
export function parseGalleryPics(introPics?: string, fallback?: string): string[] {
  const urls: string[] = []
  if (introPics && introPics.trim() && introPics.trim() !== '[]') {
    try {
      const parsed: unknown = JSON.parse(introPics)
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === 'string' && item.trim()) {
            urls.push(item.trim())
          } else if (
            item &&
            typeof item === 'object' &&
            'url' in item &&
            typeof (item as { url: unknown }).url === 'string'
          ) {
            const url = (item as { url: string }).url.trim()
            if (url) urls.push(url)
          }
        }
      }
    } catch {
      // ignore malformed introPics
    }
  }
  if (urls.length === 0 && fallback) urls.push(fallback)
  return urls
}

import { useCallback, useState } from 'react'

/**
 * 通用异步调用 hook：统一管理 loading / error / data 状态。
 * 合约方法 hook 与 api 方法 hook 均基于此封装。
 */
export function useAsyncCallback<Args extends unknown[], Result>(
  fn: (...args: Args) => Promise<Result>,
) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<Result | null>(null)

  const run = useCallback(
    async (...args: Args): Promise<Result> => {
      setLoading(true)
      setError(null)
      try {
        const result = await fn(...args)
        setData(result)
        return result
      } catch (err) {
        const normalized = err instanceof Error ? err : new Error(String(err))
        setError(normalized)
        throw normalized
      } finally {
        setLoading(false)
      }
    },
    [fn],
  )

  return { run, loading, error, data }
}

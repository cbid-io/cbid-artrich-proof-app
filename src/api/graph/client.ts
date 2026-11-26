/** Flap / 艺术品 subgraph。浏览器可直接请求。 */
export const GRAPH_API_URL =
  'https://api.studio.thegraph.com/query/1748613/hackathon-thegraph/version/latest'

interface GraphResponse<T> {
  data?: T
  errors?: { message: string }[]
}

/** 执行 GraphQL 查询，失败时抛出第一条错误 */
export async function graphQuery<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(GRAPH_API_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  })
  if (!response.ok) {
    throw new Error(`subgraph ${response.status}`)
  }
  const body = (await response.json()) as GraphResponse<T>
  if (body.errors?.length) {
    throw new Error(body.errors[0]?.message || 'subgraph error')
  }
  if (!body.data) {
    throw new Error('subgraph empty')
  }
  return body.data
}

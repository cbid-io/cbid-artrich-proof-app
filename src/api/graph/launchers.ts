import { graphQuery } from '@/api/graph/client'

interface LauncherCreatedData {
  flapLauncherCreateds: { launcher: string }[]
}

const RECENT_QUERY = `
  query RecentLaunchers($first: Int!) {
    flapLauncherCreateds(first: $first, orderBy: blockTimestamp, orderDirection: desc) {
      launcher
    }
  }
`

/** 最近创建的 Launcher 地址。子图没有记录时返回空数组。 */
export async function listRecentLaunchers(first = 30): Promise<string[]> {
  try {
    const data = await graphQuery<LauncherCreatedData>(RECENT_QUERY, { first })
    return data.flapLauncherCreateds.map((row) => row.launcher).filter(Boolean)
  } catch {
    return []
  }
}

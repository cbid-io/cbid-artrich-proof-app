/** 路由路径常量，统一管理避免硬编码 */
export const ROUTE_PATHS = {
  /** 首页 */
  HOME: '/',
  /** 艺术品 */
  LIBRARY: '/library',
  /** 艺术品详情 */
  ART: '/art',
  ART_DETAIL: '/art/:nftContract/:nftId',
  /** 小程序 */
  MINI_PROGRAM: '/mini-program',
  /** 发射台 / 项目详情 */
  LAUNCHPAD: '/launchpad',
  /** 发射台详情路由模板（无 nft 信息时 nftContract 传 -、nftId 传 0） */
  LAUNCHPAD_DETAIL: '/launchpad/:nftContract/:nftId',
  /** 我的资产 */
  PORTFOLIO: '/portfolio',
  /** 我的资产功能子页（移动端） */
  PORTFOLIO_SECTION: '/portfolio/:section',
  /** 交易（买入/卖出详情，点击代币进入，需带 :id） */
  TRADE: '/trade',
  /** 交易详情路由模板 */
  TRADE_DETAIL: '/trade/:id',
  /** 排行榜 */
  LEADERBOARD: '/leaderboard',
  /** TradingView 介绍 */
  TRADING_VIEW: '/tradingview',
} as const

/** 侧边菜单配置，label 为 i18n key，icon 由 Sidebar 组件按 key 映射 */
export interface MenuItem {
  path: string
  labelKey: string
  /** 图标 key，映射到 @ant-design/icons */
  icon: string
  /** 角标文案的 i18n key（可选，如 HOT） */
  badgeKey?: string
}

export const MENU_ITEMS: MenuItem[] = [
  { path: ROUTE_PATHS.HOME, labelKey: 'menu.home', icon: 'home' },
  { path: ROUTE_PATHS.TRADE, labelKey: 'menu.trade', icon: 'trade' },
  { path: ROUTE_PATHS.LIBRARY, labelKey: 'menu.library', icon: 'library' },
  { path: ROUTE_PATHS.MINI_PROGRAM, labelKey: 'menu.miniProgram', icon: 'miniProgram' },
  { path: ROUTE_PATHS.LAUNCHPAD, labelKey: 'menu.launchpad', icon: 'launchpad' },
  { path: ROUTE_PATHS.LEADERBOARD, labelKey: 'menu.leaderboard', icon: 'leaderboard' },
  { path: ROUTE_PATHS.PORTFOLIO, labelKey: 'menu.portfolio', icon: 'portfolio' },
]

/** 进入子页时滚动到顶部（艺术品 / 代币交易 / 发射台选品） */
export function isDetailRoute(pathname: string): boolean {
  return (
    pathname.startsWith(`${ROUTE_PATHS.ART}/`) ||
    pathname.startsWith(`${ROUTE_PATHS.TRADE}/`) ||
    pathname.startsWith(`${ROUTE_PATHS.LAUNCHPAD}/`) ||
    pathname.startsWith(`${ROUTE_PATHS.PORTFOLIO}/`)
  )
}

/** 是否位于交易详情路由（/trade/:id），多个一级列表页离开前用它判断是否要保留缓存以便返回 */
export function isTradeDetailPath(pathname: string): boolean {
  return pathname.startsWith(`${ROUTE_PATHS.TRADE}/`)
}

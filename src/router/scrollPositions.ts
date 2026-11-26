import { MENU_ITEMS } from '@/router/routes'

/** 各路由滚动位置缓存（模块级，切换页面时互不干扰） */
const scrollPositions = new Map<string, number>()

const TOP_LEVEL_PATHS = new Set(MENU_ITEMS.map((item) => item.path))

let pageScrollEl: HTMLElement | null = null

export function isTopLevelRoute(pathname: string) {
  return TOP_LEVEL_PATHS.has(pathname)
}

export function bindPageScrollElement(el: HTMLElement | null) {
  pageScrollEl = el
}

export function getScrollTop(pathname: string) {
  return scrollPositions.get(pathname) ?? 0
}

export function setScrollTop(pathname: string, top: number) {
  scrollPositions.set(pathname, top)
}

/** 一级菜单进入某页时：清零缓存并立刻滚到顶部（同页再点也会滚顶） */
export function resetScrollToTop(pathname: string) {
  scrollPositions.set(pathname, 0)
  if (pageScrollEl) {
    pageScrollEl.scrollTop = 0
  }
}

/**
 * 向上查找真正的纵向滚动容器，供 IntersectionObserver 作 root。
 *
 * 注意：仅设置 overflow-x:auto 时，CSS 会把 overflow-y 也算成 auto，
 * 但这类节点通常随内容增高、并不真正纵向滚动。必须跳过，否则哨兵会一直
 * isIntersecting，导致打开列表就连载下一页。
 */
export function findScrollParent(el: HTMLElement | null): Element | null {
  let node: HTMLElement | null = el
  while (node) {
    const { overflowY } = getComputedStyle(node)
    if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') {
      // 仅当节点当前存在纵向溢出时，才视为纵向滚动根
      if (node.scrollHeight > node.clientHeight + 1) {
        return node
      }
    }
    node = node.parentElement
  }
  return null
}

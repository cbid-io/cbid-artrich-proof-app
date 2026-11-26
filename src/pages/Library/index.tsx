import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input, Segmented, Spin } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { AssetCard } from '@/components/AssetCard'
import { SectionHeader } from '@/components/SectionHeader'
import { useSearchGoods } from '@/api/mall/hooks/useSearchGoods'
import {
  consumeLibraryListPreserveFlag,
  getLibraryListCache,
  markLibraryListPreserveOnReturn,
  setLibraryListCache,
  trimLibraryListCache,
} from '@/api/mall/libraryListCache'
import { ROUTE_PATHS } from '@/router/routes'
import { findScrollParent } from '@/utils/findScrollParent'
import styles from './index.module.css'

const SEARCH_DEBOUNCE_MS = 300

function isArtDetailPath(pathname: string) {
  return pathname.startsWith(`${ROUTE_PATHS.ART}/`)
}

/** 艺术品：searchGoods 分页，触底自动加载 */
export function Library() {
  const { t } = useTranslation()
  const cached = getLibraryListCache()
  const [keyword, setKeyword] = useState(cached?.filters.keyword ?? '')
  const {
    list,
    loading,
    loadingMore,
    hasMore,
    search,
    loadMore,
    getSnapshot,
  } = useSearchGoods()
  const sentinelRef = useRef<HTMLDivElement>(null)
  const loadMoreRef = useRef(loadMore)
  loadMoreRef.current = loadMore
  const isInitialMount = useRef(true)

  // 进入页：详情返回保留；其它一级进入软刷新；之后 keyword 变更防抖查询
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      const preserve = consumeLibraryListPreserveFlag()
      if (preserve) return

      const filters = getLibraryListCache()?.filters ?? {
        keyword: keyword.trim() || undefined,
      }
      search(filters, { retainList: true }).catch(() => {})
      return
    }

    const timer = window.setTimeout(() => {
      search({ keyword: keyword.trim() || undefined }).catch(() => {})
    }, SEARCH_DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
  }, [keyword, search])

  // 离开页：详情保留全量；切到其它一级菜单只留前 20 条
  useEffect(() => {
    return () => {
      const snap = getSnapshot()
      setLibraryListCache({
        list: snap.list,
        pageIndex: snap.pageIndex,
        hasMore: snap.hasMore,
        filters: snap.filters,
        preserveOnReturn: false,
      })

      const nextPath = window.location.pathname
      if (isArtDetailPath(nextPath)) {
        markLibraryListPreserveOnReturn()
      } else if (nextPath !== ROUTE_PATHS.LIBRARY) {
        trimLibraryListCache(20)
      }
    }
  }, [getSnapshot])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasMore) return

    const root = findScrollParent(sentinel)
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreRef.current().catch(() => {})
        }
      },
      { root, rootMargin: '160px' },
    )
    observer.observe(sentinel)

    return () => observer.disconnect()
  }, [hasMore, list.length])

  const showInitialLoading = loading && list.length === 0

  return (
    <div className={styles.page}>
      <SectionHeader plain title={t('menu.library')} sub="Genesis Collection" />

      <div className={styles.toolbar}>
        <Segmented
          className={styles.filters}
          value="all"
          options={[{ label: t('common.all'), value: 'all' }]}
        />
        <Input
          className={styles.search}
          allowClear
          prefix={<SearchOutlined />}
          placeholder={t('library.searchPlaceholder')}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
      </div>

      {showInitialLoading ? (
        <div className={styles.empty}>
          <Spin tip={t('common.loading')} />
        </div>
      ) : list.length === 0 ? (
        <div className={styles.empty}>{t('library.empty')}</div>
      ) : (
        <>
          <div className={styles.grid}>
            {list.map((goods) => (
              <AssetCard key={goods.number} goods={goods} />
            ))}
          </div>
          <div ref={sentinelRef} className={styles.sentinel}>
            {loadingMore ? <Spin size="small" tip={t('common.loading')} /> : null}
            {!hasMore && !loadingMore ? (
              <span className={styles.endHint}>{t('library.noMore')}</span>
            ) : null}
          </div>
        </>
      )}
    </div>
  )
}

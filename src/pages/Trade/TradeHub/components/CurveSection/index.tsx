import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { SymbolKlineInterval } from '@/api/symbol'
import { useSymbolKline } from '@/api/symbol/hooks/useSymbolKline'
import { SymbolKlineChart } from '@/pages/Trade/components/SymbolKlineChart'
import { OnchainPriceChart } from '@/pages/Trade/components/OnchainPriceChart'
import { ROUTE_PATHS } from '@/router/routes'
import {
  fillKlineGapsCarryForward,
  toChartCandles,
  toOhlcMetaView,
  type ChartCandle,
} from '@/utils/symbolKline'
import styles from '../../index.module.css'

const INTERVALS: SymbolKlineInterval[] = ['1m', '5m', '15m', '1h', '4h']

interface CurveSectionProps {
  token?: string | null
  /** 刷新序号：交易成功后 +1，立即重拉 K 线（否则等 8s 轮询） */
  refreshKey?: number
  /**
   * 是否已毕业到外盘。
   * 未毕业 → 强制内盘自建 K 线；已毕业 → 强制外盘 Pancake 行情图。
   */
  isLaunched?: boolean
  /** 当前链 id（外盘行情图用） */
  chainId: number
  /** PancakeSwap 交易对地址（外盘行情图用） */
  poolAddress?: string | null
  /** 交易对地址解析中 */
  poolResolving?: boolean
}

/** 行情卡片：未毕业只显示内盘曲线，毕业后只显示外盘曲线 */
export function CurveSection({
  token,
  refreshKey = 0,
  isLaunched = false,
  chainId,
  poolAddress,
  poolResolving,
}: CurveSectionProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [interval, setInterval] = useState<SymbolKlineInterval>('5m')
  const [hoverCandle, setHoverCandle] = useState<ChartCandle | null>(null)

  // 由毕业状态唯一决定展示哪张图，不允许手动切到另一侧
  const showOuter = isLaunched
  const { data: kline, loading: klineLoading, reload } = useSymbolKline({
    token,
    interval,
    enabled: !showOuter,
  })

  // 交易成功后立即刷新内盘 K 线（外盘为第三方 iframe，无需）
  const mountedRef = useRef(false)
  useEffect(() => {
    if (showOuter) return
    if (!mountedRef.current) {
      mountedRef.current = true
      return
    }
    reload({ silent: true }).catch(() => {})
  }, [refreshKey, reload, showOuter])

  useEffect(() => {
    setHoverCandle(null)
  }, [token, showOuter])

  const lastCandle = useMemo(() => {
    if (showOuter) return null
    const filled = fillKlineGapsCarryForward(toChartCandles(kline), interval)
    return filled.length > 0 ? filled[filled.length - 1] : null
  }, [kline, interval, showOuter])

  const ohlcMeta = useMemo(() => {
    const candle = hoverCandle ?? lastCandle
    return candle ? toOhlcMetaView(candle) : null
  }, [hoverCandle, lastCandle])

  return (
    <div className={`${styles.card} ${styles.curveSection}`}>
      <div className={styles.cardTitle}>
        <span>{showOuter ? t('trade.pancakeCurve') : t('trade.bondingCurve')}</span>
        <button
          type="button"
          className={styles.tradingViewTag}
          onClick={() => navigate(ROUTE_PATHS.TRADING_VIEW)}
        >
          {t('menu.tradingView')}
        </button>
      </div>
      {showOuter ? (
        <OnchainPriceChart
          chainId={chainId}
          poolAddress={poolAddress ?? null}
          loading={poolResolving}
        />
      ) : (
        <>
          {ohlcMeta ? (
            <div className={styles.priceMeta}>
              <span className={styles.ohlcItem}>
                <span className={styles.ohlcLabel}>O</span>
                <span className={styles[ohlcMeta.tone]}>{ohlcMeta.openText}</span>
              </span>
              <span className={styles.ohlcItem}>
                <span className={styles.ohlcLabel}>H</span>
                <span className={styles[ohlcMeta.tone]}>{ohlcMeta.highText}</span>
              </span>
              <span className={styles.ohlcItem}>
                <span className={styles.ohlcLabel}>L</span>
                <span className={styles[ohlcMeta.tone]}>{ohlcMeta.lowText}</span>
              </span>
              <span className={styles.ohlcItem}>
                <span className={styles.ohlcLabel}>C</span>
                <span className={styles[ohlcMeta.tone]}>{ohlcMeta.closeText}</span>
              </span>
              <span className={styles[ohlcMeta.tone]}>
                {ohlcMeta.changeAbsText} ({ohlcMeta.changePctText})
              </span>
            </div>
          ) : (
            <div className={styles.priceMeta}>-</div>
          )}
          <div className={styles.klineToolbar}>
            {INTERVALS.map((it) => (
              <button
                key={it}
                type="button"
                className={`${styles.klineTab} ${interval === it ? styles.klineTabActive : ''}`}
                onClick={() => setInterval(it)}
              >
                {t(`trade.kline.interval.${it}`)}
              </button>
            ))}
          </div>
          <SymbolKlineChart
            candles={kline}
            interval={interval}
            loading={klineLoading}
            emptyText={klineLoading ? t('trade.chart.loading') : t('trade.chart.empty')}
            onHoverCandle={setHoverCandle}
          />
        </>
      )}
    </div>
  )
}

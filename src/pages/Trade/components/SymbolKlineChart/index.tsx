import { useEffect, useMemo, useRef } from 'react'
import {
  CandlestickSeries,
  ColorType,
  createChart,
  type AutoscaleInfo,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from 'lightweight-charts'
import type { SymbolKlineInterval, SymbolKlineItem } from '@/api/symbol'
import {
  fillKlineGapsCarryForward,
  formatKlinePrice,
  toChartCandles,
  type ChartCandle,
} from '@/utils/symbolKline'
import styles from './index.module.css'

interface SymbolKlineChartProps {
  candles: SymbolKlineItem[]
  interval: SymbolKlineInterval
  loading?: boolean
  emptyText?: string
  height?: number
  /** 十字光标悬停蜡烛；移出时回传 null */
  onHoverCandle?: (candle: ChartCandle | null) => void
}

/** 内盘 K 线：lightweight-charts；空桶沿用上一收盘；默认不显示成交量 */
export function SymbolKlineChart({
  candles,
  interval,
  loading,
  emptyText = '-',
  height = 360,
  onHoverCandle,
}: SymbolKlineChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const dataByTimeRef = useRef<Map<number, ChartCandle>>(new Map())
  const onHoverRef = useRef(onHoverCandle)
  onHoverRef.current = onHoverCandle

  const chartData = useMemo(
    () => fillKlineGapsCarryForward(toChartCandles(candles), interval),
    [candles, interval],
  )

  useEffect(() => {
    dataByTimeRef.current = new Map(chartData.map((c) => [c.time, c]))
  }, [chartData])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const chart = createChart(el, {
      height,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: 'rgba(255,255,255,0.55)',
      },
      grid: {
        vertLines: { color: 'rgba(255,255,255,0.06)' },
        horzLines: { color: 'rgba(255,255,255,0.06)' },
      },
      rightPriceScale: { borderVisible: false },
      timeScale: {
        borderVisible: false,
        timeVisible: true,
        secondsVisible: false,
        /** 各周期柱宽一致，不因 fitContent 被拉宽/压窄 */
        barSpacing: 10,
        minBarSpacing: 10,
        /** 最新 K 线与右边缘保持空隙（单位：柱数） */
        rightOffset: 8,
        lockVisibleTimeRangeOnResize: true,
      },
      crosshair: { mode: 1 },
    })

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#52c41a',
      downColor: '#ff4d4f',
      borderUpColor: '#52c41a',
      borderDownColor: '#ff4d4f',
      wickUpColor: '#52c41a',
      wickDownColor: '#ff4d4f',
      // 极小价格勿用内置 precision+minMove（易触发浮点刻度异常）；自定义格式化固定 11 位
      priceFormat: {
        type: 'custom',
        minMove: 1e-12,
        formatter: (price: number) => formatKlinePrice(price),
      },
      // 价格几乎持平时给一点可视区间，避免右侧轴出现 0.999… 乱刻度
      autoscaleInfoProvider: (original: () => AutoscaleInfo | null) => {
        const res = original()
        if (res?.priceRange == null) return res
        const { minValue, maxValue } = res.priceRange
        const mid = (minValue + maxValue) / 2
        const span = Math.max(maxValue - minValue, Math.abs(mid) * 0.05, 1e-14)
        return {
          ...res,
          priceRange: {
            minValue: mid - span / 2,
            maxValue: mid + span / 2,
          },
        }
      },
    })

    chart.subscribeCrosshairMove((param) => {
      if (!param.time) {
        onHoverRef.current?.(null)
        return
      }
      const t = typeof param.time === 'number' ? param.time : null
      if (t == null) {
        onHoverRef.current?.(null)
        return
      }
      onHoverRef.current?.(dataByTimeRef.current.get(t) ?? null)
    })

    chartRef.current = chart
    candleSeriesRef.current = candleSeries

    const onResize = () => {
      if (!containerRef.current) return
      chart.applyOptions({ width: containerRef.current.clientWidth })
    }
    onResize()
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      chart.remove()
      chartRef.current = null
      candleSeriesRef.current = null
    }
  }, [height])

  useEffect(() => {
    const candleSeries = candleSeriesRef.current
    const chart = chartRef.current
    if (!candleSeries || !chart) return

    if (chartData.length === 0) {
      candleSeries.setData([])
      return
    }

    candleSeries.setData(
      chartData.map((c) => ({
        time: c.time as UTCTimestamp,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      })),
    )
    // 固定柱宽，滚到最新并保留右侧空隙；不用 fitContent（会按数据量改柱宽）
    chart.timeScale().applyOptions({ barSpacing: 10, minBarSpacing: 10, rightOffset: 8 })
    chart.timeScale().scrollToRealTime()
  }, [chartData])

  const showEmpty = !loading && chartData.length === 0

  return (
    <div className={styles.wrap} style={{ height }}>
      <div ref={containerRef} className={styles.chart} />
      {loading && chartData.length === 0 ? (
        <div className={styles.overlay}>{emptyText}</div>
      ) : null}
      {showEmpty ? <div className={styles.overlay}>{emptyText}</div> : null}
    </div>
  )
}

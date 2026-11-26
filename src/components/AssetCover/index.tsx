import styles from './index.module.css'

const MA_MARK_SRC = '/images/ma_mark.png'

interface AssetCoverProps {
  /** HSL 色相，决定藏品主色 */
  hue: number
  /** 编号，如 001 */
  code?: string
  /** 真实封面图（有则优先展示） */
  coverImageSrc?: string
  /** 右上角数字护照角标（优先于 ma_mark） */
  qrImageSrc?: string
  /** 右上角展示 ma_mark 小图标，默认开启；详情/排行榜/资产页可关闭 */
  showMaMark?: boolean
  /** 角标框：seal 为圆形章，tile 为与卡片同色的方框 */
  markFrame?: 'seal' | 'tile'
  /** 图片填充方式，默认 cover；详情页可用 contain 完整显示 */
  objectFit?: 'cover' | 'contain'
  /** 高度，默认自适应 */
  height?: number | string
  className?: string
}

/**
 * 藏品封面：有 coverImageSrc 时展示真实图片，否则为暗色展柜 + 鎏金光环 + 器物剪影占位。
 */
export function AssetCover({
  hue,
  code,
  coverImageSrc,
  qrImageSrc,
  showMaMark = true,
  markFrame = 'seal',
  objectFit = 'cover',
  height,
  className,
}: AssetCoverProps) {
  const base = `hsl(${hue}, 30%, 42%)`
  const light = `hsl(${hue}, 42%, 62%)`
  const dark = `hsl(${hue}, 34%, 22%)`
  const markSrc = qrImageSrc ?? (showMaMark ? MA_MARK_SRC : undefined)
  const contain = objectFit === 'contain'

  return (
    <div
      className={`${styles.cover} ${contain ? styles.coverContain : ''} ${className ?? ''}`}
      style={{ height }}
    >
      {coverImageSrc ? (
        <img
          src={coverImageSrc}
          alt=""
          className={contain ? styles.photoContain : styles.photo}
        />
      ) : (
        <>
          <div
            className={styles.halo}
            style={{ background: `radial-gradient(closest-side, ${light}55, transparent)` }}
          />
          <svg className={styles.vase} viewBox="0 0 120 150" aria-hidden>
            <defs>
              <linearGradient id={`v-${hue}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={light} />
                <stop offset="55%" stopColor={base} />
                <stop offset="100%" stopColor={dark} />
              </linearGradient>
            </defs>
            <path
              d="M52 20 h16 v10 c10 6 16 18 16 34 c0 26 -8 40 -24 56 c-16 -16 -24 -30 -24 -56 c0 -16 6 -28 16 -34 z"
              fill={`url(#v-${hue})`}
              stroke="rgba(217,178,95,0.5)"
              strokeWidth="1.2"
            />
            <ellipse cx="60" cy="24" rx="10" ry="3.2" fill={dark} stroke="rgba(217,178,95,0.5)" strokeWidth="1" />
            <path d="M46 78 q14 8 28 0" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" fill="none" />
            <path d="M46 90 q14 8 28 0" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" fill="none" />
          </svg>
          <div className={styles.pedestal} />
        </>
      )}
      {code && <span className={styles.code}>#{code}</span>}
      {markSrc && (
        <span className={markFrame === 'tile' ? `${styles.qrBadge} ${styles.qrBadgeTile}` : styles.qrBadge}>
          <img
            src={markSrc}
            alt=""
            className={markFrame === 'tile' ? `${styles.qrImage} ${styles.qrImageTile}` : styles.qrImage}
          />
        </span>
      )}
    </div>
  )
}

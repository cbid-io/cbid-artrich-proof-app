import { RightOutlined } from '@ant-design/icons'
import styles from './index.module.css'

interface SectionHeaderProps {
  title: string
  sub?: string
  moreText?: string
  onMore?: () => void
  className?: string
  /** 首页：不要金色竖条，查看更多用强调色 */
  plain?: boolean
}

/** 区块标题：左侧竖条 + 标题，右侧可选“查看更多” */
export function SectionHeader({ title, sub, moreText, onMore, className, plain }: SectionHeaderProps) {
  const headerClass = [styles.header, plain ? styles.plain : '', className].filter(Boolean).join(' ')
  return (
    <div className={headerClass}>
      <div className={styles.left}>
        {plain ? null : <span className={styles.bar} />}
        <h2 className={styles.title}>{title}</h2>
        {sub && <span className={styles.sub}>{sub}</span>}
      </div>
      {moreText && (
        <button className={styles.more} onClick={onMore}>
          {moreText} <RightOutlined />
        </button>
      )}
    </div>
  )
}

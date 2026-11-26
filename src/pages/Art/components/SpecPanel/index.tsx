import { useTranslation } from 'react-i18next'
import styles from '../../index.module.css'

interface SpecPanelProps {
  items: { label: string; value: string }[]
}

/** 规格参数（年代/尺寸/材质/品相/艺术家等） */
export function SpecPanel({ items }: SpecPanelProps) {
  const { t } = useTranslation()

  if (items.length === 0) return null

  return (
    <div className={`${styles.section} ${styles.specPanel}`}>
      <h2 className={styles.sectionTitle}>{t('art.specifications')}</h2>
      <div className={styles.specGrid}>
        {items.map((item) => (
          <div key={item.label} className={styles.specRow}>
            <span className={styles.specLabel}>{item.label}</span>
            <span className={styles.specValue}>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

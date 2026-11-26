import { useTranslation } from 'react-i18next'
import styles from '../../index.module.css'

interface AboutPanelProps {
  brief: string
  intro: string
}

/** 藏品简介 + 详情（富文本） */
export function AboutPanel({ brief, intro }: AboutPanelProps) {
  const { t } = useTranslation()

  return (
    <div className={`${styles.section} ${styles.aboutPanel}`}>
      {brief ? (
        <div className={styles.aboutBlock}>
          <h2 className={styles.sectionTitle}>{t('art.brief')}</h2>
          <p className={styles.desc}>{brief}</p>
        </div>
      ) : null}
      {intro ? (
        <div className={styles.aboutBlock}>
          <h2 className={styles.sectionTitle}>{t('art.detail')}</h2>
          <div className={styles.introHtml} dangerouslySetInnerHTML={{ __html: intro }} />
        </div>
      ) : null}
    </div>
  )
}

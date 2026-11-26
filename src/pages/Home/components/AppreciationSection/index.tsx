import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { SectionHeader } from '@/components/SectionHeader'
import { APPRECIATION_ITEMS } from '../../appreciationItems'
import styles from './index.module.css'

/** 首页臻品鉴赏：一行两卡，跳转柴窑 / 丽人行站点 */
export function AppreciationSection() {
  const { t } = useTranslation()

  const rows = useMemo(
    () =>
      APPRECIATION_ITEMS.map((item) => ({
        id: item.id,
        href: item.href,
        coverSrc: item.coverSrc,
        passportQrSrc: item.passportQrSrc,
        passportCode: item.passportCode,
        titleText: t(item.titleKey),
        subtitleText: t(item.subtitleKey),
        metaLabelText: t(item.metaPriceKey),
        metaValueText: t(item.metaPriceValueKey),
        maTitleText: t(item.maTitleKey),
        passportLabelText: t('home.appreciation.passport'),
      })),
    [t],
  )

  return (
    <section>
      <SectionHeader plain title={t('home.appreciation.title')} />
      <div className={styles.grid}>
        {rows.map((row) => (
          <a
            key={row.id}
            className={styles.card}
            href={row.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className={styles.main}>
              <div className={styles.coverWrap}>
                <img className={styles.cover} src={row.coverSrc} alt={row.titleText} />
                <span className={styles.passportBadge} title={row.maTitleText}>
                  <img
                    className={styles.passportQr}
                    src={row.passportQrSrc}
                    alt={row.maTitleText}
                  />
                </span>
              </div>
              <div className={styles.info}>
                <p className={styles.subtitle}>{row.subtitleText}</p>
                <div className={styles.titleRow}>
                  <h3 className={styles.title}>{row.titleText}</h3>
                  <span className={styles.priceBlock}>
                    <span className={styles.metaLabel}>{row.metaLabelText}</span>
                    <span className={styles.metaValue}>{row.metaValueText}</span>
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.maRow}>
              <span className={styles.maLabel}>{row.passportLabelText}</span>
              <span className={styles.maCode}>{row.passportCode}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

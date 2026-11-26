import { useTranslation } from 'react-i18next'
import { Button } from 'antd'
import { RocketOutlined } from '@ant-design/icons'
import { CopyButton } from '@/components/CopyButton'
import { formatHkd } from '@/utils/format'
import type { ArtDisplayView } from '@/pages/Art/utils/display'
import styles from '../../index.module.css'

interface ArtInfoCardProps {
  display: ArtDisplayView
  nftExplorerUrl: string
  nftContractText: string
  onLaunch: () => void
}

/** 藏品信息卡：面包屑/标题/标签/估值/链上凭证/去发射按钮 */
export function ArtInfoCard({
  display,
  nftExplorerUrl,
  nftContractText,
  onLaunch,
}: ArtInfoCardProps) {
  const { t } = useTranslation()

  return (
    <div className={styles.infoCard}>
      <div className={styles.breadcrumb}>{display.code}</div>
      <div className={styles.artHeader}>
        <div className={styles.artHeaderMain}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{display.name}</h1>
          </div>
          <div className={styles.tags}>
            <span className={styles.tag}>{t(display.categoryKey)}</span>
            {display.onChain && <span className={styles.tag}>{t('art.onChain')}</span>}
          </div>
        </div>
        {display.qrImageSrc && (
          <div className={styles.qrSlot}>
            <img src={display.qrImageSrc} alt="" className={styles.qrImage} />
          </div>
        )}
      </div>

      {display.hasValuation ? (
        <div className={styles.valuationBox}>
          <span className={styles.valuationLabel}>{t('asset.valuation')}</span>
          <div className={styles.valuation}>{formatHkd(display.valuation)}</div>
        </div>
      ) : null}

      <div className={styles.chainCertCompact}>
        <div className={styles.chainCertCompactTitle}>{t('art.chainCert')}</div>
        <div className={styles.chainCertCompactGrid}>
          <div className={styles.chainCertCompactItem}>
            <span className={styles.statLabel}>{t('art.network')}</span>
            <span className={styles.statValue}>BNB Smart Chain</span>
          </div>
          <div className={styles.chainCertCompactItem}>
            <span className={styles.statLabel}>NFT Token ID</span>
            <span className={styles.statValue}>{display.tokenId || '—'}</span>
          </div>
          <div className={styles.chainCertCompactItem}>
            <span className={styles.statLabel}>{t('trade.contract')}</span>
            <span className={styles.statValue}>
              {nftExplorerUrl ? (
                <a
                  className={styles.addrLink}
                  href={nftExplorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={display.nftContract}
                >
                  {nftContractText}
                </a>
              ) : (
                nftContractText
              )}
              {display.nftContract && (
                <CopyButton
                  text={display.nftContract}
                  className={styles.addrCopy}
                  ariaLabel={t('art.copyContract')}
                />
              )}
            </span>
          </div>
          <div className={styles.chainCertCompactItem}>
            <span className={styles.statLabel}>{t('art.nftTime')}</span>
            <span className={styles.statValue}>{display.nftTimeStr || '—'}</span>
          </div>
        </div>
      </div>

      <Button
        type="primary"
        size="large"
        icon={<RocketOutlined />}
        className={styles.launchBtn}
        onClick={onLaunch}
      >
        {t('asset.launchNow')}
      </Button>
    </div>
  )
}

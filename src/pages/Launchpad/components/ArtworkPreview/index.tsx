import { useTranslation } from 'react-i18next'
import { Spin } from 'antd'
import { LinkOutlined } from '@ant-design/icons'
import { AssetCover } from '@/components/AssetCover'
import { CopyButton } from '@/components/CopyButton'
import { formatHkd } from '@/utils/format'
import { hasDisplayValue } from '@/utils/artwork'
import type { ArtworkView } from '@/pages/Launchpad/utils/artwork'
import styles from '../../index.module.css'

interface ArtworkPreviewProps {
  loading: boolean
  hasNft: boolean
  artwork: ArtworkView | null
  onSelectArtwork: () => void
  onClearArtwork: () => void
}

/** 左栏：已选藏品的信息卡片，或引导用户去选择藏品的占位入口 */
export function ArtworkPreview({
  loading,
  hasNft,
  artwork,
  onSelectArtwork,
  onClearArtwork,
}: ArtworkPreviewProps) {
  const { t } = useTranslation()

  if (loading && hasNft) {
    return (
      <div className={styles.placeholder}>
        <Spin tip={t('common.loading')} />
      </div>
    )
  }

  if (!artwork) {
    return (
      <div
        className={styles.placeholder}
        role="button"
        tabIndex={0}
        onClick={onSelectArtwork}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelectArtwork()
          }
        }}
      >
        <span className={styles.placeholderIcon}>◈</span>
        {t('launchpad.selectArtwork')}
      </div>
    )
  }

  const infoRows = [
    { label: t('launchpad.info.era'), value: artwork.era },
    { label: t('launchpad.info.size'), value: artwork.size },
    { label: t('launchpad.info.material'), value: artwork.material },
  ].filter((it) => hasDisplayValue(it.value))

  const chainRows = [
    { label: t('art.network'), value: artwork.networkLabel },
    { label: 'NFT Token ID', value: artwork.tokenId },
    { label: t('trade.contract'), value: artwork.nftContractShort, copyable: true },
    { label: t('art.nftTime'), value: artwork.nftTimeStr },
  ]

  return (
    <div className={styles.artwork}>
      <div className={styles.coverWrap}>
        <div className={styles.coverBadges}>
          <span className={styles.maMarkBadge}>
            <img src="/images/ma_mark.png" alt="" className={styles.maMarkImage} />
          </span>
          {artwork.onChain && (
            <span className={styles.onChainBadge} title={t('art.onChain')}>
              <LinkOutlined />
              <span>{t('art.onChain')}</span>
            </span>
          )}
        </div>
        <AssetCover
          hue={artwork.hue}
          coverImageSrc={artwork.coverImageSrc}
          showMaMark={false}
          objectFit="contain"
          className={styles.cover}
        />
      </div>
      <div className={styles.artworkMain}>
        <div className={styles.artworkName}>{artwork.name}</div>
        <div className={styles.artworkSub}>{artwork.number}</div>
        {artwork.valuation > 0 ? (
          <div className={styles.valuationRow}>
            <span className={styles.valuationLabel}>{t('asset.valuation')}</span>
            <span className={styles.valuation}>{formatHkd(artwork.valuation)}</span>
          </div>
        ) : null}
        {infoRows.length > 0 && (
          <div className={styles.infoList}>
            {infoRows.map((it) => (
              <div key={it.label} className={styles.infoRow}>
                <span className={styles.infoLabel}>{it.label}</span>
                <span className={styles.infoValue}>{it.value}</span>
              </div>
            ))}
          </div>
        )}
        <div className={styles.chainCert}>
          <div className={styles.chainCertTitle}>{t('art.chainCert')}</div>
          <div className={styles.chainCertGrid}>
            {chainRows.map((it) => (
              <div key={it.label} className={styles.chainCertItem}>
                <span className={styles.infoLabel}>{it.label}</span>
                <span className={styles.chainCertValue}>
                  {it.value}
                  {it.copyable && artwork.nftContract ? (
                    <CopyButton
                      text={artwork.nftContract}
                      className={styles.addrCopy}
                      ariaLabel={t('art.copyContract')}
                    />
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        </div>
        <button type="button" className={`${styles.clearBtn} ${styles.clearArtwork}`} onClick={onClearArtwork}>
          {t('launchpad.clearArtwork')}
        </button>
      </div>
    </div>
  )
}

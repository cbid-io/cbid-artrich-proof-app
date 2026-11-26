import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LinkOutlined } from '@ant-design/icons'
import { AssetCover } from '@/components/AssetCover'
import { RankBadge } from '@/components/RankBadge'
import { ROUTE_PATHS } from '@/router/routes'
import { launchDraftNavigate, readLaunchDraft } from '@/pages/Launchpad/draft'
import type { MallGoodsItem } from '@/api/mall'
import { formatHkd } from '@/utils/format'
import { hueFromNumber, toPrice } from '@/utils/artwork'
import styles from './index.module.css'

/** 上链成功 */
const NFT_STATUS_SUCCESS = 2

function hasText(value?: string): value is string {
  return !!value && value.trim().length > 0
}

type AssetCardLayout = 'vertical' | 'horizontal'

/** 精选资产卡片：封面 + 评级 + 名称 + 估值 + 立即发射 */
export function AssetCard({
  goods,
  layout = 'vertical',
}: {
  goods: MallGoodsItem
  layout?: AssetCardLayout
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const carriedDraft = launchDraftNavigate(readLaunchDraft(location.state))
  const onChain = goods.nftStatus === NFT_STATUS_SUCCESS
  const showValuation = goods.nowPrice != null && goods.nowPrice !== ''
  const era = hasText(goods.era) ? goods.era.trim() : ''
  const size = hasText(goods.size) ? goods.size.trim() : ''
  const showSpecs = !!era || !!size

  const goDetail = () =>
    navigate(
      `${ROUTE_PATHS.ART}/${encodeURIComponent(goods.nftContractAddress ?? '-')}/${goods.nftTokenId ?? 0}`,
      carriedDraft,
    )
  const goLaunch = () =>
    navigate(
      `${ROUTE_PATHS.LAUNCHPAD}/${encodeURIComponent(goods.nftContractAddress ?? '-')}/${goods.nftTokenId ?? 0}`,
      carriedDraft,
    )

  const onChainBadge = onChain ? (
    <span className={styles.onChainBadge} title={t('art.onChain')}>
      <LinkOutlined />
      <span>{t('art.onChain')}</span>
    </span>
  ) : null

  const specsBlock = showSpecs ? (
    <div className={styles.specs}>
      {era ? (
        <div className={styles.specRow}>
          <span className={styles.specLabel}>{t('launchpad.info.era')}</span>
          <span className={styles.specValue}>{era}</span>
        </div>
      ) : null}
      {size ? (
        <div className={styles.specRow}>
          <span className={styles.specLabel}>{t('launchpad.info.size')}</span>
          <span className={styles.specValue}>{size} CM</span>
        </div>
      ) : null}
    </div>
  ) : null

  return (
    <article
      className={`${styles.card} ${layout === 'horizontal' ? styles.horizontal : ''}`}
      onClick={goDetail}
    >
      <div className={styles.coverWrap}>
        {goods.rareLevel && (
          <div className={styles.rank}>
            <RankBadge rank={goods.rareLevel} />
          </div>
        )}
        {layout === 'vertical' && (
          <div className={styles.coverBadges}>
            <span className={styles.maMarkBadge}>
              <img src="/images/ma_mark.png" alt="" className={styles.maMarkImage} />
            </span>
          </div>
        )}
        <div className={styles.media}>
          <AssetCover
            hue={hueFromNumber(goods.number)}
            coverImageSrc={goods.image || goods.smallImage}
            showMaMark={false}
            className={styles.cover}
          />
          {onChainBadge}
        </div>
      </div>
      <div className={styles.body}>
        {layout === 'horizontal' ? (
          <>
            <div className={styles.catalogRow}>
              <span className={styles.catalogNo}>No. {goods.number}</span>
            </div>
            <h3 className={styles.name}>{goods.title}</h3>
            <div className={styles.divider} />
            {showValuation ? (
              <div className={styles.metaRow}>
                <span className={styles.metaLabel}>{t('asset.valuation')}</span>
                <span className={styles.value}>{formatHkd(toPrice(goods.nowPrice))}</span>
              </div>
            ) : null}
            <div className={styles.sizeRow}>
              <span className={styles.specLine}>
                {era ? (
                  <span className={styles.specRow}>
                    <span className={styles.specLabel}>{t('launchpad.info.era')}</span>
                    <span className={styles.specValue}>{era}</span>
                  </span>
                ) : null}
                {size ? (
                  <span className={styles.specRow}>
                    <span className={styles.specLabel}>{t('launchpad.info.size')}</span>
                    <span className={styles.specValue}>{size} CM</span>
                  </span>
                ) : null}
              </span>
              <button
                className={styles.launchBtn}
                onClick={(e) => {
                  e.stopPropagation()
                  goLaunch()
                }}
              >
                {t('asset.launchNow')}
              </button>
            </div>
            <span className={styles.cornerMark}>
              <img src="/images/ma_mark.png" alt="" />
            </span>
          </>
        ) : (
          <>
            <div className={styles.nameRow}>
              <span className={styles.name}>{goods.title}</span>
              <span className={styles.code}>{goods.number}</span>
            </div>
            {showValuation ? (
              <div className={styles.metaRow}>
                <span className={styles.metaLabel}>{t('asset.valuation')}</span>
                <span className={styles.value}>{formatHkd(toPrice(goods.nowPrice))}</span>
              </div>
            ) : null}
            {specsBlock}
            <button
              className={styles.launchBtn}
              onClick={(e) => {
                e.stopPropagation()
                goLaunch()
              }}
            >
              {t('asset.launchNow')}
            </button>
          </>
        )}
      </div>
    </article>
  )
}

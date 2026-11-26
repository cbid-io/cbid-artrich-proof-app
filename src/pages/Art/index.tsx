import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Spin } from 'antd'
import { ROUTE_PATHS } from '@/router/routes'
import { launchDraftNavigate, readLaunchDraft } from '@/pages/Launchpad/draft'
import { getNftExplorerUrl } from '@/config'
import { shortenAddress } from '@/utils/format'
import { hasDisplayValue } from '@/utils/artwork'
import { useArtGoodsDetail } from '@/pages/Art/hooks/useArtGoodsDetail'
import { parseGalleryPics } from '@/pages/Art/utils/gallery'
import { toArtDisplayView, toEmptyArtDisplayView } from '@/pages/Art/utils/display'
import { ArtGallery } from '@/pages/Art/components/ArtGallery'
import { ArtInfoCard } from '@/pages/Art/components/ArtInfoCard'
import { AboutPanel } from '@/pages/Art/components/AboutPanel'
import { SpecPanel } from '@/pages/Art/components/SpecPanel'
import styles from './index.module.css'

/** 艺术品详情（不含交易区） */
export function ArtDetail() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { nftContract: nftContractParam, nftId: nftIdParam } = useParams()
  const nftContract =
    nftContractParam && nftContractParam !== '-' ? decodeURIComponent(nftContractParam) : ''
  const nftTokenId =
    nftIdParam && nftIdParam !== '0' && Number.isFinite(Number(nftIdParam))
      ? Number(nftIdParam)
      : null

  const { loading, goods } = useArtGoodsDetail(nftContract, nftTokenId)

  const galleryPics = useMemo(
    () => parseGalleryPics(goods?.introPics, goods?.image ?? goods?.smallImage),
    [goods?.introPics, goods?.image, goods?.smallImage],
  )
  const [activePicIndex, setActivePicIndex] = useState(0)
  const [previewOpen, setPreviewOpen] = useState(false)

  useEffect(() => {
    setActivePicIndex(0)
  }, [galleryPics])

  const display = useMemo(() => {
    if (!goods) return toEmptyArtDisplayView(nftContract, nftTokenId)
    const activeSrc = galleryPics[activePicIndex] ?? galleryPics[0]
    return toArtDisplayView(goods, activeSrc)
  }, [goods, nftContract, nftTokenId, galleryPics, activePicIndex])

  if (!nftContract || nftTokenId == null) {
    return (
      <div className={styles.page}>
        <p className={styles.notFound}>{t('art.notFound')}</p>
      </div>
    )
  }

  if (loading && !goods) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>
          <Spin size="large" />
        </div>
      </div>
    )
  }

  if (!goods) {
    return (
      <div className={styles.page}>
        <p className={styles.notFound}>{t('art.notFound')}</p>
      </div>
    )
  }

  const onLaunch = () =>
    navigate(
      `${ROUTE_PATHS.LAUNCHPAD}/${encodeURIComponent(display.nftContract || '-')}/${display.tokenId || '0'}`,
      launchDraftNavigate(readLaunchDraft(location.state)),
    )

  const nftExplorerUrl =
    display.nftContract && display.tokenId
      ? getNftExplorerUrl(display.nftContract, display.tokenId)
      : ''
  const nftContractText = display.nftContract ? shortenAddress(display.nftContract, 6) : '—'

  const brief = goods?.brief?.trim() ?? ''
  const intro = goods?.intro?.trim() ?? ''

  const specItems = [
    { label: t('launchpad.info.era'), value: goods?.era },
    { label: t('launchpad.info.size'), value: goods?.size },
    { label: t('launchpad.info.material'), value: goods?.technique },
  ].filter((item): item is { label: string; value: string } => hasDisplayValue(item.value))

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <ArtGallery
          hue={display.hue}
          coverImageSrc={display.coverImageSrc}
          galleryPics={galleryPics}
          activePicIndex={activePicIndex}
          onActivePicIndexChange={setActivePicIndex}
          previewOpen={previewOpen}
          onPreviewOpenChange={setPreviewOpen}
        />

        <ArtInfoCard
          display={display}
          nftExplorerUrl={nftExplorerUrl}
          nftContractText={nftContractText}
          onLaunch={onLaunch}
        />
      </section>

      <div className={styles.sections}>
        <section className={specItems.length > 0 ? styles.insightsRow : undefined}>
          <AboutPanel brief={brief} intro={intro} />
          <SpecPanel items={specItems} />
        </section>
      </div>
    </div>
  )
}

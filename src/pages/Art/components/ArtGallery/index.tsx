import { Image } from 'antd'
import { AssetCover } from '@/components/AssetCover'
import styles from '../../index.module.css'

interface ArtGalleryProps {
  hue: number
  coverImageSrc?: string
  galleryPics: string[]
  activePicIndex: number
  onActivePicIndexChange: (index: number) => void
  previewOpen: boolean
  onPreviewOpenChange: (open: boolean) => void
}

/** 藏品主图 + 缩略图 + 大图预览 */
export function ArtGallery({
  hue,
  coverImageSrc,
  galleryPics,
  activePicIndex,
  onActivePicIndexChange,
  previewOpen,
  onPreviewOpenChange,
}: ArtGalleryProps) {
  return (
    <div className={styles.gallery}>
      <button
        type="button"
        className={styles.mainCoverBtn}
        disabled={!coverImageSrc}
        onClick={() => {
          if (coverImageSrc) onPreviewOpenChange(true)
        }}
        aria-label="preview"
      >
        <AssetCover
          hue={hue}
          coverImageSrc={coverImageSrc}
          showMaMark={false}
          objectFit="contain"
          className={styles.mainCover}
        />
      </button>
      {galleryPics.length > 1 && (
        <div className={styles.thumbs}>
          {galleryPics.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              className={`${styles.thumb} ${index === activePicIndex ? styles.thumbActive : ''}`}
              onClick={() => onActivePicIndexChange(index)}
              aria-label={`${index + 1}`}
            >
              <img src={src} alt="" className={styles.thumbImg} />
            </button>
          ))}
        </div>
      )}
      {galleryPics.length > 0 && (
        <Image.PreviewGroup
          items={galleryPics}
          preview={{
            visible: previewOpen,
            current: activePicIndex,
            onVisibleChange: (visible) => onPreviewOpenChange(visible),
            onChange: (current) => onActivePicIndexChange(current),
          }}
        />
      )}
    </div>
  )
}

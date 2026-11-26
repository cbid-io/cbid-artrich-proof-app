import { domainResource } from '@/config'

/** 首页臻品鉴赏条目（取自 chaiyao / lirenxing 品牌首页） */
export type AppreciationItem = {
  id: string
  titleKey: string
  subtitleKey: string
  metaPriceKey: string
  metaPriceValueKey: string
  maTitleKey: string
  /** 护照码原文（对方站点 VITE_MA_CODE） */
  passportCode: string
  coverSrc: string
  passportQrSrc: string
  href: string
}

export const APPRECIATION_ITEMS: AppreciationItem[] = [
  {
    id: 'chaiyao',
    titleKey: 'home.appreciation.items.chaiyao.title',
    subtitleKey: 'home.appreciation.items.chaiyao.subtitle',
    metaPriceKey: 'home.appreciation.items.chaiyao.metaPrice',
    metaPriceValueKey: 'home.appreciation.items.chaiyao.metaPriceValue',
    maTitleKey: 'home.appreciation.items.chaiyao.maTitle',
    passportCode: 'MA.100000.315.44/10.27044000.CIQI/001.001.000001',
    coverSrc: `${domainResource}/chai/chaiyao2.png`,
    passportQrSrc: `${domainResource}/chai/qr.png`,
    href: 'https://chaiyao.io/',
  },
  {
    id: 'lirenxing',
    titleKey: 'home.appreciation.items.lirenxing.title',
    subtitleKey: 'home.appreciation.items.lirenxing.subtitle',
    metaPriceKey: 'home.appreciation.items.lirenxing.metaPrice',
    metaPriceValueKey: 'home.appreciation.items.lirenxing.metaPriceValue',
    maTitleKey: 'home.appreciation.items.lirenxing.maTitle',
    passportCode: 'MA.100000.315.44/10.27044000.SHUHUA/001.001.000001',
    coverSrc: `${domainResource}/lrx/GZ-26-008-1.jpg`,
    passportQrSrc: `${domainResource}/lrx/lrx_ma.png`,
    href: 'https://lirenxing.io/',
  },
]

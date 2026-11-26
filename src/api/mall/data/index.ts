/**
 * 商城模块接口的参数与返回数据类型。
 */
import type { MoneyValue, NftChainFields } from '@/api/data/common'
import type { SymbolItem } from '@/api/symbol'

/** 分类分页查询基类，供推荐 / arts 元数据等接口复用 */
export interface MallCategoryPageQuery {
  categoryId?: number
  /** 第一页从 1 开始 */
  pageIndex: number
  pageSize: number
  /** 0 或 null：竞价商城藏品；1：我的藏品；9：全部藏品 */
  searchWay?: number
}

/** 藏品元数据查询参数，对应 MallArtsQueryMetadataForm */
export interface MallArtsQueryMetadataParams extends MallCategoryPageQuery {}

/** NFT metadata 属性项 */
export interface MallArtsMetadataAttribute {
  trait_type: string
  value: string
}

/** 藏品 NFT metadata，对应 artsQueryMetadata 返回项 */
export interface MallArtsMetadataItem {
  name: string
  description?: string
  image?: string
  appreciation_url?: string
  certificate_url?: string
  attributes?: MallArtsMetadataAttribute[]
}

/** 推荐拍品查询参数，对应 MallRecommendQueryForm */
export interface MallRecommendQueryParams extends MallCategoryPageQuery {}

/** 搜索拍品查询参数，对应 MallSearchGoodsQueryForm */
export interface MallSearchGoodsQueryParams {
  keyword?: string
  eras?: string[]
  categoryIds?: number[]
  minPrice?: number | string
  maxPrice?: number | string
  /** 0:全部商城藏品 1:我的商城藏品 */
  searchWay?: number
  /** 第一页从 1 开始 */
  pageIndex: number
  pageSize: number
}

/** 混合搜索参数，对应 MallMixSearchQueryForm */
export interface MallMixSearchQueryParams {
  keyword: string
}

/** 混合搜索结果，对应 MallMixSearchQueryDto */
export interface MallMixSearchResult {
  symbols: SymbolItem[]
  goods: MallGoodsItem[]
}

/** 藏品详情查询参数（按编号），对应 MallGoodsDetailQueryForm */
export interface MallGoodsDetailQueryParams {
  number: string
}

/** 藏品详情查询参数（按 NFT） */
export interface MallGoodsNftDetailQueryParams {
  nftContractAddress: string
  nftTokenId: number
}

/** 藏品详情，对应 MallGoodsDetailQueryDto */
export interface MallGoodsDetail extends NftChainFields {
  number: string
  userName?: string
  userNumber?: string
  title: string
  image?: string
  smallImage?: string
  categoryId?: number
  rareLevel?: string
  rareName?: number
  technique?: string
  estimatePriceMin?: MoneyValue
  estimatePriceMax?: MoneyValue
  status?: number
  lotStatus?: number
  upTime?: number
  placeType?: number
  placeTime?: number
  persistType?: number
  nowPrice?: MoneyValue
  saleType?: number
  bidEndTime?: number
  bidDepositMoney?: MoneyValue
  bidCommissionMoney?: MoneyValue
  bidPlusMinMoney?: MoneyValue
  bonusScore?: number
  bonusContribute?: number
  supplierId?: number
  barcode?: string
  introPics?: string
  brief?: string
  intro?: string
  size?: string
  era?: string
  hisValueDesc?: string
  artValueDesc?: string
  apprOrgId?: number
  apprOrgIntro?: string
  fidelity?: number
  certPics?: string
}

/** 推荐拍品，对应 MallGoodsQueryDto */
export interface MallGoodsItem extends NftChainFields {
  /** 藏品编号 */
  number: string
  title: string
  image?: string
  smallImage?: string
  categoryId?: number
  rareLevel?: string
  status?: number
  placeType?: number
  nowPrice?: MoneyValue
  /** 朝代 / 年代 */
  era?: string
  /** 尺寸 */
  size?: string
}

import { API_BASE_URL } from '@/config'
import { http } from '@/utils/request'
import type {
  MallArtsMetadataItem,
  MallArtsQueryMetadataParams,
  MallGoodsDetail,
  MallGoodsDetailQueryParams,
  MallGoodsItem,
  MallGoodsNftDetailQueryParams,
  MallMixSearchQueryParams,
  MallMixSearchResult,
  MallRecommendQueryParams,
  MallSearchGoodsQueryParams,
} from './data'

/** 对应 MallController 短路径 /api/mall */
const MALL_BASE = '/mall'

/** 商城接口封装 */
export class MallApi {
  queryRecommend(params: MallRecommendQueryParams): Promise<MallGoodsItem[]> {
    return http.post<MallGoodsItem[]>(`${MALL_BASE}/query/recommend`, params)
  }

  searchGoods(params: MallSearchGoodsQueryParams): Promise<MallGoodsItem[]> {
    return http.post<MallGoodsItem[]>(`${MALL_BASE}/search`, params)
  }

  mixSearch(params: MallMixSearchQueryParams): Promise<MallMixSearchResult> {
    return http.post<MallMixSearchResult>(`${MALL_BASE}/mixsearch`, params)
  }

  queryGoodsDetail(params: MallGoodsDetailQueryParams): Promise<MallGoodsDetail> {
    return http.post<MallGoodsDetail>(`${MALL_BASE}/query/goods/detail`, params)
  }

  queryGoodsDetailByNft(params: MallGoodsNftDetailQueryParams): Promise<MallGoodsDetail> {
    return http.get<MallGoodsDetail>(
      `${MALL_BASE}/arts/nftdetail/${encodeURIComponent(params.nftContractAddress)}/${params.nftTokenId}`,
    )
  }

  artsQueryMetadata(params: MallArtsQueryMetadataParams): Promise<MallArtsMetadataItem[]> {
    return http.post<MallArtsMetadataItem[]>(`${MALL_BASE}/arts/metadatas`, params)
  }

  /** 按 tokenId 查询单个 NFT metadata（ERC721 tokenURI，返回原始 JSON） */
  async artsQueryMetadataByTokenId(tokenId: string): Promise<MallArtsMetadataItem> {
    const response = await fetch(
      `${API_BASE_URL}${MALL_BASE}/arts/md/${encodeURIComponent(tokenId)}`,
    )
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText}`)
    }

    return (await response.json()) as MallArtsMetadataItem
  }
}

export const mallApi = new MallApi()

export * from './data'

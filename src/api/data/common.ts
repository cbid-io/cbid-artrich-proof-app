/**
 * API 层跨模块公用类型。
 * 只放真正被多个模块 / 多个接口复用的字段定义，避免重复声明。
 * 说明：后端统一返回壳 ApiResponse<T> 属于请求层职责，仍保留在 @/utils/request。
 */

/** 金额字段：后端可能返回数字或字符串 */
export type MoneyValue = number | string

/** NFT / 上链相关字段，MallGoodsDetail 与 MallGoodsItem 共用 */
export interface NftChainFields {
  /** 上链状态 0未上链，1上链中，2上链成功，3上链失败 */
  nftStatus?: number
  /** nft 上链时间（毫秒时间戳） */
  nftTime?: number
  /** nft 合约地址 */
  nftContractAddress?: string
  /** nft 代币ID */
  nftTokenId?: number
  /** nft 代币URI */
  nftTokenUri?: string
  /** NFT 元数据基础地址（alchemy.nft-base-url） */
  nftBaseUri?: string
}

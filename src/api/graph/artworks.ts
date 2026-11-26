import type { MallArtsMetadataItem, MallGoodsDetail, MallGoodsItem } from '@/api/mall'
import { graphQuery } from '@/api/graph/client'

const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000'

interface LaunchStateRow {
  id: string
  nftContract: string
  tokenId: string
  blocked: boolean
}

interface BatchMintRow {
  fromTokenId: string
  toTokenId: string
  baseURI: string
}

interface MintedRow {
  tokenId: string
  name: string
  tokenURI: string
  blockTimestamp: string
}

interface TransferRow {
  tokenId: string
  blockTimestamp: string
}

interface ArtworkPageData {
  artworkLaunchStates: LaunchStateRow[]
  artworkBatchMinteds: BatchMintRow[]
}

interface ArtworkHydrateData {
  artworkMinteds: MintedRow[]
  artworkNFTTransfers: TransferRow[]
}

interface ArtworkDetailData {
  artworkLaunchState: LaunchStateRow | null
  artworkBatchMinteds: BatchMintRow[]
  artworkMinteds: MintedRow[]
  artworkNFTTransfers: TransferRow[]
}

const PAGE_QUERY = `
  query ArtworkPage($first: Int!, $skip: Int!) {
    artworkLaunchStates(first: $first, skip: $skip, orderBy: tokenId, orderDirection: desc) {
      id
      nftContract
      tokenId
      blocked
    }
    artworkBatchMinteds(first: 50, orderBy: blockTimestamp, orderDirection: desc) {
      fromTokenId
      toTokenId
      baseURI
    }
  }
`

const HYDRATE_QUERY = `
  query ArtworkHydrate($tokenIds: [String!]) {
    artworkMinteds(where: { tokenId_in: $tokenIds }, first: 100) {
      tokenId
      name
      tokenURI
      blockTimestamp
    }
    artworkNFTTransfers(
      where: { tokenId_in: $tokenIds, from: "${ZERO_ADDRESS}" }
      first: 100
      orderBy: blockTimestamp
      orderDirection: asc
    ) {
      tokenId
      blockTimestamp
    }
  }
`

const DETAIL_QUERY = `
  query ArtworkDetail($id: ID!, $tokenId: String!) {
    artworkLaunchState(id: $id) {
      id
      nftContract
      tokenId
      blocked
    }
    artworkBatchMinteds(
      where: { fromTokenId_lte: $tokenId, toTokenId_gte: $tokenId }
      first: 1
      orderBy: blockTimestamp
      orderDirection: desc
    ) {
      fromTokenId
      toTokenId
      baseURI
    }
    artworkMinteds(where: { tokenId: $tokenId }, first: 1) {
      tokenId
      name
      tokenURI
      blockTimestamp
    }
    artworkNFTTransfers(
      where: { tokenId: $tokenId, from: "${ZERO_ADDRESS}" }
      first: 1
      orderBy: blockTimestamp
      orderDirection: asc
    ) {
      blockTimestamp
      tokenId
    }
  }
`

function traitValue(meta: MallArtsMetadataItem | null, names: string[]): string {
  const attributes = meta?.attributes ?? []
  for (const name of names) {
    const found = attributes.find((item) => item.trait_type === name && item.value.trim())
    if (found) return found.value.trim()
  }
  return ''
}

/** 链上写的是 art.rich 绝对地址。开发环境走已有的 /api 代理，避免浏览器跨域。 */
function toAppPath(url: string): string {
  try {
    const parsed = new URL(url)
    if (parsed.hostname === 'art.rich') {
      return `${parsed.pathname}${parsed.search}`
    }
  } catch {
    return url
  }
  return url
}

function metadataUrl(tokenId: string, batches: BatchMintRow[], minted?: MintedRow): string {
  const explicit = minted?.tokenURI?.trim()
  if (explicit) return explicit
  const id = BigInt(tokenId)
  const batch = batches.find((item) => {
    try {
      return BigInt(item.fromTokenId) <= id && id <= BigInt(item.toTokenId)
    } catch {
      return false
    }
  })
  const base = batch?.baseURI?.trim()
  if (!base) return ''
  return base.endsWith('/') ? `${base}${tokenId}` : `${base}/${tokenId}`
}

async function fetchMetadata(url: string): Promise<MallArtsMetadataItem | null> {
  if (!url) return null
  try {
    const response = await fetch(toAppPath(url))
    if (!response.ok) return null
    return (await response.json()) as MallArtsMetadataItem
  } catch {
    return null
  }
}

function secondsToMs(seconds?: string): number | undefined {
  if (!seconds) return undefined
  const value = Number(seconds)
  if (!Number.isFinite(value) || value <= 0) return undefined
  return value * 1000
}

function toGoodsItem(
  state: LaunchStateRow,
  meta: MallArtsMetadataItem | null,
  minted: MintedRow | undefined,
  mintedAtMs?: number,
): MallGoodsItem {
  const catalog = traitValue(meta, ['藏品编号'])
  const tokenId = Number(state.tokenId)
  return {
    number: catalog || state.tokenId,
    title: meta?.name?.trim() || minted?.name?.trim() || `#${state.tokenId}`,
    image: meta?.image,
    smallImage: meta?.image,
    era: traitValue(meta, ['创作年代', '朝代']),
    size: traitValue(meta, ['尺寸']),
    nftStatus: state.blocked ? 3 : 2,
    nftTime: mintedAtMs,
    nftContractAddress: state.nftContract,
    nftTokenId: Number.isSafeInteger(tokenId) ? tokenId : undefined,
    nftTokenUri: minted?.tokenURI,
  }
}

function matchesKeyword(item: MallGoodsItem, keyword: string): boolean {
  const haystack = `${item.title} ${item.number} ${item.nftTokenId ?? ''}`.toLowerCase()
  return haystack.includes(keyword)
}

/** 按页读取 artworkLaunchStates，并用铸造元数据补齐名称和图片 */
export async function searchArtworks(
  pageIndex: number,
  pageSize: number,
  keyword?: string,
): Promise<{ list: MallGoodsItem[]; fetched: number }> {
  const skip = Math.max(pageIndex - 1, 0) * pageSize
  const page = await graphQuery<ArtworkPageData>(PAGE_QUERY, { first: pageSize, skip })
  const states = page.artworkLaunchStates
  if (states.length === 0) return { list: [], fetched: 0 }

  const tokenIds = states.map((item) => item.tokenId)
  const extra = await graphQuery<ArtworkHydrateData>(HYDRATE_QUERY, { tokenIds })
  const mintedById = new Map(extra.artworkMinteds.map((item) => [item.tokenId, item]))
  const mintedAt = new Map<string, string>()
  for (const row of extra.artworkNFTTransfers) {
    if (!mintedAt.has(row.tokenId)) mintedAt.set(row.tokenId, row.blockTimestamp)
  }

  const list = await Promise.all(
    states.map(async (state) => {
      const minted = mintedById.get(state.tokenId)
      const meta = await fetchMetadata(metadataUrl(state.tokenId, page.artworkBatchMinteds, minted))
      const stamped = secondsToMs(mintedAt.get(state.tokenId) ?? minted?.blockTimestamp)
      return toGoodsItem(state, meta, minted, stamped)
    }),
  )

  const needle = keyword?.trim().toLowerCase()
  return {
    list: needle ? list.filter((item) => matchesKeyword(item, needle)) : list,
    fetched: states.length,
  }
}

/** 按合约和 tokenId 读取单件作品。subgraph 中不存在时返回 null */
export async function queryArtworkByNft(
  nftContract: string,
  nftTokenId: number,
): Promise<MallGoodsDetail | null> {
  const tokenId = String(nftTokenId)
  const id = `${nftContract.toLowerCase()}-${tokenId}`
  const data = await graphQuery<ArtworkDetailData>(DETAIL_QUERY, { id, tokenId })
  const state = data.artworkLaunchState
  if (!state) return null

  const minted = data.artworkMinteds[0]
  const meta = await fetchMetadata(metadataUrl(tokenId, data.artworkBatchMinteds, minted))
  const item = toGoodsItem(
    state,
    meta,
    minted,
    secondsToMs(data.artworkNFTTransfers[0]?.blockTimestamp ?? minted?.blockTimestamp),
  )

  return {
    ...item,
    brief: meta?.description?.trim() ?? '',
    intro: '',
    introPics: meta?.appreciation_url,
    technique: traitValue(meta, ['材质', '工艺']),
  }
}

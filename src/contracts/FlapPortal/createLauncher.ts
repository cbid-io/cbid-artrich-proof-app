import {
  AbiCoder,
  Contract,
  Interface,
  ZeroAddress,
  concat,
  getAddress,
  getBytes,
  hexlify,
  keccak256,
  type Provider,
  type Signer,
  type TransactionReceipt,
} from 'ethers'
import { CONTRACT_ADDRESS } from '@/config'
import { sameAddress } from '@/utils/format'
import { ArtworkNFTContract } from '@/contracts/ArtworkNFT'
import {
  FLAP_LAUNCH_FACTORY_ABI,
  FLAP_LAUNCHER_ABI,
  MINTED_TO_VAULT_ABI,
} from '@/contracts/FlapLaunchFactory/abi'
import { FlapLaunchFactoryContract } from '@/contracts/FlapLaunchFactory'
import type { ParsedLaunchConfig } from '@/pages/Launchpad/utils/launchParams'
import { FlapPortalContract } from './index'

/** 创建前本地或链上预检失败，message 为 i18n key */
export class LaunchPrecheckError extends Error {
  readonly i18nKey: string

  constructor(i18nKey: string) {
    super(i18nKey)
    this.name = 'LaunchPrecheckError'
    this.i18nKey = i18nKey
  }
}

const LAUNCHER_INIT_CODE = concat([
  '0x3d602d80600a3d3981f3363d3d373d3d3d363d73',
  '0x7777c57ff7dc441c1715b2e36fa581c48B782222',
  '0x5af43d82803e903d91602b57fd5bf3',
])
const LAUNCHER_INIT_CODE_HASH = keccak256(LAUNCHER_INIT_CODE)
const CONFIG_TYPES = [
  'tuple(address nftContract, uint256 nftTokenId, string symbol, string meta, bytes32 salt, uint256 supply, uint256 icoTokens, uint256 poolTokens, uint256 target, uint64 deadline, uint16 raiseToPoolBps, uint16 marketingBps, uint16 burnBps, uint16 dividendBps)',
]
/** 募资失败后才允许同一作品再开一轮 */
const STATUS_FAILED = 3
const SALT_ATTEMPTS = 32

export interface CreateLauncherResult {
  launcher: string
  predictedToken: string
  receipt: TransactionReceipt
}

function randomNonceStart(): bigint {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  let hex = '0x'
  for (const byte of bytes) hex += byte.toString(16).padStart(2, '0')
  const nonce = BigInt(hex)
  return nonce === 0n ? 1n : nonce
}

function writeUint256(target: Uint8Array, value: bigint) {
  let nonce = value
  for (let i = 31; i >= 0; i -= 1) {
    target[i] = Number(nonce & 0xffn)
    nonce >>= 8n
  }
}

/** 寻找预测地址以 7777 结尾且尚未部署的 salt */
async function findSalt(portal: string, provider: Provider): Promise<{ salt: string; predicted: string }> {
  const payload = new Uint8Array(85)
  payload[0] = 0xff
  payload.set(getBytes(portal), 1)
  payload.set(getBytes(LAUNCHER_INIT_CODE_HASH), 53)
  const saltBytes = payload.subarray(21, 53)
  let nonce = randomNonceStart()
  for (let found = 0; found < SALT_ATTEMPTS; nonce += 1n) {
    writeUint256(saltBytes, nonce)
    const digest = keccak256(payload)
    if (!digest.endsWith('7777')) continue
    found += 1
    const predicted = getAddress(`0x${digest.slice(-40)}`)
    const code = await provider.getCode(predicted)
    if (!code || code === '0x') return { salt: hexlify(saltBytes), predicted }
  }
  throw new LaunchPrecheckError('launchpad.msg.saltBusy')
}

function isDecodeMiss(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err)
  return message.includes('could not decode') || message.includes('BAD_DATA')
}

/** mintedToVault 可能在 NFT 或工厂上，只忽略“函数不存在”的解码失败 */
async function readMintedToVault(
  provider: Provider,
  nft: string,
  factory: string,
  tokenId: bigint,
): Promise<boolean> {
  for (const address of [nft, factory]) {
    try {
      const contract = new Contract(address, MINTED_TO_VAULT_ABI, provider)
      return Boolean(await contract.mintedToVault(tokenId))
    } catch (err) {
      if (!isDecodeMiss(err)) throw err
    }
  }
  throw new LaunchPrecheckError('launchpad.msg.notMintedToVault')
}

function encodeLauncherData(
  config: ParsedLaunchConfig,
  nftContract: string,
  nftTokenId: bigint,
  salt: string,
  deadline: bigint,
): string {
  return AbiCoder.defaultAbiCoder().encode(CONFIG_TYPES, [
    {
      nftContract,
      nftTokenId,
      symbol: config.symbol,
      meta: config.meta,
      salt,
      supply: config.supply,
      icoTokens: config.icoTokens,
      poolTokens: config.poolTokens,
      target: config.target,
      deadline,
      raiseToPoolBps: config.raiseToPoolBps,
      marketingBps: config.marketingBps,
      burnBps: config.burnBps,
      dividendBps: config.dividendBps,
    },
  ])
}

function readLauncherAddress(receipt: TransactionReceipt, factory: string): string {
  const iface = new Interface(FLAP_LAUNCH_FACTORY_ABI)
  for (const log of receipt.logs) {
    if (!sameAddress(log.address, factory)) continue
    try {
      const parsed = iface.parseLog(log)
      if (parsed?.name === 'FlapLauncherCreated') return String(parsed.args.launcher)
    } catch {
      /* 同一地址上的其他日志 */
    }
  }
  throw new LaunchPrecheckError('launchpad.msg.missingLauncher')
}

/**
 * 按 Portal 约定创建一轮募资。
 * 提交前核对作品、报价和流动性门槛，再模拟 newLauncher。
 */
export async function createLauncher(
  signer: Signer,
  nftContract: string,
  nftTokenId: bigint,
  config: ParsedLaunchConfig,
): Promise<CreateLauncherResult> {
  const provider = signer.provider
  if (!provider) throw new LaunchPrecheckError('launchpad.msg.connectFirst')

  const portalAddress = CONTRACT_ADDRESS.FLAP_PORTAL
  const factoryAddress = CONTRACT_ADDRESS.FLAP_LAUNCH_FACTORY
  if (!factoryAddress) throw new LaunchPrecheckError('launchpad.msg.factoryMissing')

  const portal = new FlapPortalContract(portalAddress, signer)
  const factory = new FlapLaunchFactoryContract(factoryAddress, provider)
  const nft = new ArtworkNFTContract(nftContract, provider)

  const [collection, vault, fee, multiplier, quote] = await Promise.all([
    factory.artworkCollection(),
    factory.redemptionVault(),
    portal.saltLockFee(),
    portal.launcherFactoryMultiplier(factoryAddress),
    portal.launchQuoteConfig(0, ZeroAddress),
  ])

  if (!sameAddress(nftContract, collection)) {
    throw new LaunchPrecheckError('launchpad.msg.collectionMismatch')
  }

  const [blocked, latest, owner, tokenName, mintedToVault] = await Promise.all([
    factory.blockedTokenIds(nftTokenId),
    factory.latestLauncher(collection, nftTokenId),
    nft.ownerOf(nftTokenId),
    nft.tokenName(nftTokenId),
    readMintedToVault(provider, collection, factoryAddress, nftTokenId),
  ])

  if (!tokenName.trim()) throw new LaunchPrecheckError('launchpad.msg.emptyName')
  if (!sameAddress(owner, vault)) throw new LaunchPrecheckError('launchpad.msg.notInVault')
  if (!mintedToVault) throw new LaunchPrecheckError('launchpad.msg.notMintedToVault')
  if (blocked) throw new LaunchPrecheckError('launchpad.msg.blocked')

  if (!sameAddress(latest, ZeroAddress)) {
    const launcher = new Contract(latest, FLAP_LAUNCHER_ABI, provider)
    const status = Number(await launcher.status())
    if (status !== STATUS_FAILED) throw new LaunchPrecheckError('launchpad.msg.roundOpen')
  }

  if (!multiplier.enabled || !quote.enabled || quote.quotePriceUsd === 0n) {
    throw new LaunchPrecheckError('launchpad.msg.factoryDisabled')
  }

  const poolFromRaise = (config.target * BigInt(config.raiseToPoolBps)) / 10_000n
  const poolQuote = config.creatorSeed + poolFromRaise
  const scaledFloor = (750n * 10n ** 18n * BigInt(multiplier.multiplierBps)) / 10_000n
  const floorUsd = (scaledFloor * config.supply + config.poolTokens - 1n) / config.poolTokens
  if ((poolQuote * quote.quotePriceUsd) / 10n ** 18n < floorUsd) {
    throw new LaunchPrecheckError('launchpad.msg.liquidityTooLow')
  }

  const block = await provider.getBlock('latest')
  const now = BigInt(block?.timestamp ?? Math.floor(Date.now() / 1000))
  const deadline = now + BigInt(config.deadlineDays) * 86_400n
  const { salt, predicted } = await findSalt(portalAddress, provider)
  const data = encodeLauncherData(config, nftContract, nftTokenId, salt, deadline)
  const value = config.creatorSeed + fee

  await portal.raw.newLauncher.staticCall(factoryAddress, data, { value })
  const tx = await portal.newLauncher(factoryAddress, data, value)
  const receipt = await tx.wait()
  if (!receipt || receipt.status !== 1) throw new LaunchPrecheckError('launchpad.msg.txFailed')

  return {
    launcher: readLauncherAddress(receipt, factoryAddress),
    predictedToken: predicted,
    receipt,
  }
}

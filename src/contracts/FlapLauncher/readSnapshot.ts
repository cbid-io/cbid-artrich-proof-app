import type { Provider } from 'ethers'
import { ZeroAddress } from 'ethers'
import { listRecentLaunchers } from '@/api/graph/launchers'
import { FlapLauncherContract } from '@/contracts/FlapLauncher'

const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/

export interface FlapLauncherSnapshot {
  launcher: string
  status: number
  target: bigint
  raised: bigint
  remaining: bigint
  deadline: bigint
  retryDeadline: bigint
  icoTokens: bigint
  creator: string
  token: string
  pair: string
  name: string
  symbol: string
  contribution: bigint
  refundable: bigint
  credit: bigint
  claimableBuyer: bigint
  claimableCreator: bigint
  now: bigint
  /** 已募集 / 目标，0–100 */
  progress: number
}

async function optional<T>(run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run()
  } catch {
    return fallback
  }
}

function sameAddress(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase()
}

function isZero(value: string): boolean {
  return !value || value.toLowerCase() === ZeroAddress
}

async function readLauncher(
  provider: Provider,
  launcher: string,
  account: string | null,
): Promise<FlapLauncherSnapshot | null> {
  const contract = new FlapLauncherContract(launcher, provider)
  let statusRaw: bigint
  try {
    statusRaw = await contract.status()
  } catch {
    return null
  }
  const status = Number(statusRaw)
  if (!Number.isInteger(status) || status < 0 || status > 3) return null

  const reader = account && !isZero(account) ? account : ZeroAddress
  const [target, raised, remaining, deadline, retryDeadline, icoTokens, creator, token, pair, name, symbol, contribution, refundable, credit, claimableBuyer, claimableCreator, block] =
    await Promise.all([
      optional(() => contract.target(), 0n),
      optional(() => contract.raised(), 0n),
      optional(() => contract.remaining(), 0n),
      optional(() => contract.deadline(), 0n),
      optional(() => contract.retryDeadline(), 0n),
      optional(() => contract.icoTokens(), 0n),
      optional(() => contract.creator(), ZeroAddress),
      optional(() => contract.token(), ZeroAddress),
      optional(() => contract.pair(), ZeroAddress),
      optional(() => contract.name(), ''),
      optional(() => contract.symbol(), ''),
      account ? optional(() => contract.contributions(reader), 0n) : Promise.resolve(0n),
      account ? optional(() => contract.refundable(reader), 0n) : Promise.resolve(0n),
      account ? optional(() => contract.credits(reader), 0n) : Promise.resolve(0n),
      account ? optional(() => contract.claimableBuyer(reader), 0n) : Promise.resolve(0n),
      optional(() => contract.claimableCreator(), 0n),
      provider.getBlock('latest'),
    ])

  const progress =
    target > 0n ? Math.min(100, Number((raised * 10000n) / target) / 100) : 0

  return {
    launcher,
    status,
    target,
    raised,
    remaining,
    deadline,
    retryDeadline: retryDeadline > 0n ? retryDeadline : deadline + 86400n,
    icoTokens,
    creator,
    token,
    pair,
    name,
    symbol,
    contribution,
    refundable,
    credit,
    claimableBuyer,
    claimableCreator,
    now: BigInt(block?.timestamp ?? Math.floor(Date.now() / 1000)),
    progress,
  }
}

/** 路由地址本身是 Launcher 时读取。不是 Launcher 返回 null，不访问子图。 */
export async function readFlapSnapshot(
  provider: Provider,
  routeAddress: string,
  account: string | null,
): Promise<FlapLauncherSnapshot | null> {
  if (!ADDRESS_RE.test(routeAddress)) return null
  const code = await provider.getCode(routeAddress)
  if (!code || code === '0x') return null
  return readLauncher(provider, routeAddress, account)
}

/** 已建池代币地址反查所属 Launcher。子图没有记录时返回 null。 */
export async function findFlapByToken(
  provider: Provider,
  tokenAddress: string,
  account: string | null,
): Promise<FlapLauncherSnapshot | null> {
  if (!ADDRESS_RE.test(tokenAddress)) return null
  const launchers = await listRecentLaunchers()
  for (const launcher of launchers) {
    if (!ADDRESS_RE.test(launcher) || sameAddress(launcher, tokenAddress)) continue
    const contract = new FlapLauncherContract(launcher, provider)
    const token = await optional(() => contract.token(), ZeroAddress)
    if (!isZero(token) && sameAddress(token, tokenAddress)) {
      return readLauncher(provider, launcher, account)
    }
  }
  return null
}

# Flap 前端对接

## 网络与项目发现

| 合约 | 地址来源与用途 |
| --- | --- |
| Portal | BNB Chain（56）和 BNB Testnet（97）均使用 `0x000042108465206185A077Edc3F3fd2b49060000`，见 [LaunchVaultAddresses.sol](LaunchVaultAddresses.sol)。使用 [IPortal](IPortal.sol) ABI 创建项目、读取锁盐费及流动性配置 |
| FlapLaunchFactory | 从目标部署的 Ignition 地址记录读取。用 [Factory ABI](FlapLaunchFactory.sol) 查当前轮、黑名单和已注册 Launcher |
| ArtworkNFT | `factory.artworkCollection()`。用 [NFT ABI](ArtworkNFT.sol) 读 `tokenName(id)`、`tokenURI(id)`、`ownerOf(id)` |
| ArtworkRedemptionVault | `factory.redemptionVault()`。用 [金库 ABI](ArtworkRedemptionVault.sol) 兑换 NFT、查询与领取兑换款 |
| FlapLauncher | 每轮独立地址。用 [Launcher ABI](FlapLauncher.sol) 读募资、发币、归属和用户余额 |

ABI 取对应源码编译产物的 `abi` 字段。来源文件中的合约接口与实际部署版本应匹配。查看 [v8 测试网地址记录](../../ignition/deployments/flap-launch-bsc-testnet-v8/deployed_addresses.json)。切换链或部署版本时按 `chainId + factory` 隔离数据。

- 当前轮取 `latestLauncher(collection, tokenId)`，零地址表示尚未创建。历史轮从工厂 `ArtworkLauncherBound(nftContract, nftTokenId, launcher)` 日志读取。用户操作按具体 Launcher 地址路由，旧轮退款仍走原地址。
- 作品名也作为发币名称。作品展示读 `tokenURI`，创建时的 `meta` 用于 Flap 代币元数据。发射后用 `token()` 和 `pair()` 读取实际地址，从 ERC-20 读取 `name()`、`symbol()`、`decimals()` 和用户余额。未发射时隐藏交易链接。

## 创建募资

创建由钱包签名调用 Portal。允许任意钱包创建。提交前检查作品属于工厂配置的集合，`ownerOf(id)` 为兑换金库，`mintedToVault(id)` 为 true，`blockedTokenIds(id)` 为 false，且当前轮为空或状态为 `Failed`。一次成功发射后，同一工厂的该作品无法再开新轮。

`data` 是对以下单个 tuple 的 ABI 编码，字段顺序与 `launcherDataSchema()` 一致。

| # | 字段 | 类型 | 单位与约束 |
| --- | --- | --- | --- |
| 1 | nftContract | address | 工厂配置的 NFT 集合 |
| 2 | nftTokenId | uint256 | 作品 ID，链上作品名须非空 |
| 3 | symbol | string | 非空代币符号 |
| 4 | meta | string | Flap 代币元数据，按目标 Portal 约定传入 |
| 5 | salt | bytes32 | 非零，预测地址末尾为 `7777` 且无代码 |
| 6 | supply | uint256 | 18 位，100 至 10¹⁵ 枚 |
| 7 | icoTokens | uint256 | 18 位，买家份额，大于零 |
| 8 | poolTokens | uint256 | 18 位，入池代币，大于零；与买家份额之和不超过总供应量 |
| 9 | target | uint256 | wei，募资目标，大于零 |
| 10 | deadline | uint64 | Unix 秒，严格晚于当前区块时间，最多 30 天 |
| 11 | raiseToPoolBps | uint16 | 1–9999 bps，募资入池比例 |
| 12 | marketingBps | uint16 | 营销权重 |
| 13 | burnBps | uint16 | 销毁权重 |
| 14 | dividendBps | uint16 | 分红权重 |

金额用 `bigint`，输入可用 `parseEther` 转换。买卖名义税率均为 `150 + 三项权重之和` bps，权重总和为 50–850。创建者代币份额为 `supply - icoTokens - poolTokens`，允许为零。租用 salt 的费用由 Portal 收取，种子资金单独计入 Launcher 托管。

`poolFromRaise = floor(target × raiseToPoolBps / 10000)` 必须大于零。`poolQuote = creatorSeed + poolFromRaise` 须在 uint112 范围内，种子金额须大于零，且 `poolTokens × poolQuote >= 1002001`。创建需启用工厂和原生 BNB 报价。对 kind `0` 和零地址读取报价，创建预检比较以下两个 18 位 USD 数值。

- 实际入池价值为 `floor(poolQuote × quotePriceUsd / 10^18)`。
- 最低价值为 `ceil(floor(750 × 10^18 × multiplierBps / 10000) × supply / poolTokens)`。

Portal 发射时会按届时的配置再校验。创建者提交前重新模拟，以覆盖配置、锁盐和作品状态的变化。

### viem 创建示例

假设 `publicClient`、`walletClient` 已配置同一目标链，`account` 为当前钱包账户，`portal`、`factory` 为该链地址，`config` 包含表中除 salt 之外的字段，`creatorSeed` 为 wei。后台或 Web Worker 可从随机非零起点搜索候选，模拟失败后按实际错误处理，若 salt 已占用则换候选并重新模拟。

```ts
import {
  concatHex, encodeAbiParameters, getCreate2Address, isAddressEqual,
  padHex, parseAbi, parseAbiParameters, parseEventLogs, toHex, zeroAddress,
} from "viem";

const portalAbi = parseAbi([
  "function SALT_LOCK_FEE() view returns (uint256)",
  "function launcherFactoryMultiplier(address factory) view returns (bool enabled, uint16 multiplierBps)",
  "function launchQuoteConfig(uint8 kind, address quoteToken) view returns (bool enabled, uint256 quotePriceUsd)",
  "function newLauncher(address launcherFactory, bytes data) payable returns (address launcher)",
]);
const factoryEvents = parseAbi([
  "event FlapLauncherCreated(address indexed launcher, address indexed creator, bytes32 indexed salt)",
]);
const configAbi = parseAbiParameters(
  "(address nftContract, uint256 nftTokenId, string symbol, string meta, bytes32 salt, uint256 supply, uint256 icoTokens, uint256 poolTokens, uint256 target, uint64 deadline, uint16 raiseToPoolBps, uint16 marketingBps, uint16 burnBps, uint16 dividendBps)",
);
const [fee, [factoryEnabled, multiplierBps], [quoteEnabled, quotePriceUsd]] =
  await Promise.all([
    publicClient.readContract({ address: portal, abi: portalAbi, functionName: "SALT_LOCK_FEE" }),
    publicClient.readContract({
      address: portal, abi: portalAbi, functionName: "launcherFactoryMultiplier", args: [factory],
    }),
    publicClient.readContract({
      address: portal, abi: portalAbi, functionName: "launchQuoteConfig", args: [0, zeroAddress],
    }),
  ]);

if (!factoryEnabled || !quoteEnabled || quotePriceUsd === 0n) {
  throw new Error("工厂或 BNB 报价尚未启用");
}
const poolQuote = creatorSeed + config.target * BigInt(config.raiseToPoolBps) / 10_000n;
const scaledFloor = 750n * 10n ** 18n * BigInt(multiplierBps) / 10_000n;
const floorUsd = (scaledFloor * config.supply + config.poolTokens - 1n) / config.poolTokens;
if (poolQuote * quotePriceUsd / 10n ** 18n < floorUsd) {
  throw new Error("初始流动性低于当前门槛");
}

const initCode = concatHex([
  "0x3d602d80600a3d3981f3363d3d373d3d3d363d73",
  "0x7777c57ff7dc441c1715b2e36fa581c48B782222",
  "0x5af43d82803e903d91602b57fd5bf3",
]);
// nonceStart 为留有递增空间的随机正 bigint
let nonce = nonceStart;
let salt: `0x${string}`;
let predicted: `0x${string}`;
while (true) {
  salt = padHex(toHex(nonce++), { size: 32 });
  predicted = getCreate2Address({ from: portal, salt, bytecode: initCode });
  if (!predicted.endsWith("7777")) continue;
  const code = await publicClient.getCode({ address: predicted });
  if (!code || code === "0x") break;
}

const data = encodeAbiParameters(configAbi, [{ ...config, salt }]);
const { request } = await publicClient.simulateContract({
  address: portal, abi: portalAbi, functionName: "newLauncher",
  args: [factory, data], value: creatorSeed + fee, account,
});
const hash = await walletClient.writeContract(request);
const receipt = await publicClient.waitForTransactionReceipt({ hash });
if (receipt.status !== "success") throw new Error("创建失败");

const [created] = parseEventLogs({
  abi: factoryEvents, eventName: "FlapLauncherCreated",
  logs: receipt.logs.filter((log) => isAddressEqual(log.address, factory)),
});
if (!created) throw new Error("回执缺少 Launcher 创建事件");
const launcher = created.args.launcher;
```

`predicted` 为预期代币地址。锁盐发生在 Launcher 初始化时，创建交易支付全额即可。发射成功后以 `FlapTokenLaunched` 和 `token()` 更新代币地址。

## 认购、退款与领取

按最新区块时间读 `status()`。页面倒计时到零时重新读状态，金额仍以链上读值为准。

| 状态 | 读取 | 写入及完成判断 |
| --- | --- | --- |
| 0 `Raising` | `target()`、`raised()`、`remaining()`、`deadline()`、`contributions(account)` | `contribute()` 携带正数 wei。`Contributed` 给出实际接收、超额及累计募资 |
| 1 `PendingLiquidity` | `raised() == target()` 且尚未发射，区块时间早于 `retryDeadline()` | 任意钱包可 `retryLiquidity()`，等待发射事件，再读 `status()` |
| 2 `Launched` | `token()`、`pair()`、`launchedAt()`、`claimableBuyer(account)`、`claimableCreator()` | 有额度时 `claimBuyer()` 或由创建者 `claimCreator()`，检查 `TokensClaimed` |
| 3 `Failed` | `refundable(account)` | 有额度时 `refund(recipient)`，检查 `Refunded` 中的认购本金与种子金额 |

- 未募满时，`deadline` 当秒起可退款。已募满且未发射时，`retryDeadline = deadline + 24 小时` 当秒起可退款。创建者可取回尚未退过的种子资金，Portal 锁盐费已支付。退款收件地址须非零。
- 超额认购和成功发射后创建者的 `target - poolFromRaise` 记入 `credits(account)`。有余额即可 `withdrawCredit(recipient)`，用 `CreditWithdrawn` 和刷新余额确认。退款与提取余额分别操作。
- 最后一笔认购和重试可先用 `simulateContract` 模拟，并为发射执行路径预留约 900 万 gas。回执为 success 且出现 `LiquidityAttemptFailed` 时，认购仍有效，发射仍待处理。用 `Launched` 或 `FlapTokenLaunched` 和 `status() == 2` 确认证实建池。
- 买家份额为 `floor(icoTokens × contributions(account) / target)`。以 `launchedAt` 起算，买家满 30 天、创建者满 90 天时分别解锁各自份额向下取整的 10%，余量分别在随后 180 天和 365 天线性释放。显示 `claimable*` 的实时可领值。调用领取后刷新 `buyerClaimed(account)` 或 `creatorClaimed()`。

## NFT 兑换

1. 以金库绑定工厂当前轮为入口。确认 `status() == 2`、钱包地址与 `creator()` 不同、`redeemedArtwork(tokenId)` 为 false、NFT 当前仍由金库持有。
2. 读 `initialSupply()`，以代币最小单位计算 `amount = (initialSupply * 67n + 99n) / 100n`。在 `token()` 对应的 ERC-20 上检查 `balanceOf(account)` 和 `allowance(account, redemptionVault)`。授权不足时提交 `approve(redemptionVault, amount)`，等待成功并复读授权。
3. 在金库模拟并提交 `redeem(launcher)`。金库必须实际收到足额代币，接收 NFT 的合约钱包须支持 ERC-721 安全接收。成功后检查 `ArtworkRedeemed` 和 `ownerOf(tokenId)`，并更新 `redemptions(launcher)` 的兑换人与待领金额。
4. 原创建者在 `pendingProceeds > 0` 时调用 `claimRedemptionProceeds(launcher)`。核对 `RedemptionProceedsClaimed`，刷新待领金额和余额。实物交付依项目线下条款执行。

后台权限和部署配置见 [后台管理对接](ADMIN_INTEGRATION.md)。

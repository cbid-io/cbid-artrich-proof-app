# 实时 K 线技术方案（pump.fun / four.meme / flap 模式）

> 目标读者：后端 / 前端开发同学。本文档定义把交易页价格曲线从「前端 mock K 线」升级为「链上真实成交驱动的多周期实时 K 线」所需的全部约定。

## 1. 背景与目标

**现状**
- 前端交易页（`src/pages/Trade/TradeHub/index.tsx`）K 线为前端 seed 生成的 mock 数据，图表组件已使用 TradingView 开源库 lightweight-charts（`src/pages/Trade/components/TradingViewChart`）。
- 当前价格已从合约实时读取：内盘 `RwaTradingHub.curveSpotPrice(token)`，外盘 PancakeRouter `getAmountsOut`。

**目标（对齐 pump.fun / four.meme / flap）**
- 每笔链上成交实时反映到 K 线；支持 1m/5m/15m/1h/4h/1d 多周期切换。
- 内盘（Bonding Curve）与外盘（毕业后 DEX）在同一时间轴上连续展示。
- 支持 BNB 计价，预留 USD / 市值计价扩展。

**核心结论**：合约事件已齐全、前端图表已就绪，唯一缺口是**后端 K 线索引与推送服务（Indexer + REST + WS）**。

## 2. 总体架构

```mermaid
flowchart LR
    subgraph chain[BSC 链上]
        HUB[RwaTradingHub<br/>CurveBuy / CurveSell / Graduated]
        PAIR[Pancake Pair<br/>Swap]
    end
    subgraph backend[后端]
        IDX[Indexer<br/>扫块 + WS 订阅]
        DB[(DB<br/>trades / candles / sync_state)]
        API[REST /kline /trades]
        WS[WebSocket 推送]
    end
    subgraph fe[前端]
        CHART[TradingViewChart<br/>lightweight-charts]
    end
    HUB --> IDX
    PAIR --> IDX
    IDX --> DB
    DB --> API
    IDX --> WS
    API -->|历史 K 线| CHART
    WS -->|最新蜡烛/逐笔| CHART
```

## 3. 数据源明细

### 3.1 内盘（Bonding Curve 阶段）

事件定义见 `src/contracts/RwaTradingHub/abi.ts`：

| 事件 | 字段 | 单笔成交价（BNB/token） | 成交量 |
| --- | --- | --- | --- |
| `CurveBuy(token, buyer, bnbIn, tokensOut, realBnbRaised)` | bnbIn = 用户投入的毛 BNB | `bnbIn * (BPS - taxBps) / BPS / tokensOut` | tokensOut |
| `CurveSell(token, seller, tokensIn, bnbOut, realBnbRaised)` | bnbOut = 用户到手净 BNB | `bnbOut * BPS / (BPS - taxBps) / tokensIn`（或直接 `bnbOut/tokensIn`，见下） | tokensIn |

> **税费口径必须统一**：`taxBps = PLATFORM_TAX_BPS + SECONDARY_TAX_BPS + 代币自身 creatorTax`（从 hub / token 合约读取，BPS=10000）。建议 indexer 统一采用「曲线口径价格」——即扣税后的净 BNB 与代币量之比，这样价格与 `curveSpotPrice` 连续，不会因税率出现系统性偏移。上线前用一笔真实交易对照 `curveSpotPrice` 校准公式。
>
> 兜底方案：如不想处理税率，每笔成交后直接补读一次 `curveSpotPrice(token)` 作为该笔的成交价（多一次 RPC，但绝对与合约一致）。

### 3.2 外盘（毕业后 DEX 阶段）

- `Graduated(token, pair, tokensToPool, bnbToPool, lpBurned)` 事件给出 pair 地址，写入 token → pair 映射，从毕业块开始订阅该 Pair。
- Pancake V2 `Swap(sender, amount0In, amount1In, amount0Out, amount1Out, to)`：按 token0/token1 方向算价（BNB 侧数量 / token 侧数量），成交量取 token 侧。

### 3.3 计价扩展（可选，二期）

- BNB/USD：Chainlink BNB/USD feed（链上，推荐）或 CEX 行情 API；indexer 在每根蜡烛内记录 `bnb_usd` 均价即可派生 USD K 线。
- 市值 K 线（pump.fun 默认视图）：`价格 × totalSupply`（totalSupply 固定 1e7×1e18，可直接前端换算）。

## 4. Indexer 设计

### 4.1 采集

- 双通道：**WebSocket `eth_subscribe(logs)` 实时** + **定时扫块补漏**（`eth_getLogs` 按块区间，过滤 hub 地址与已知 pair 地址的 topic）。
- 确认数：BSC 建议 15 块确认后落定；未满确认的数据标记 `pending`，仅用于实时推送。
- 重组处理：记录每笔 trade 的 `block_hash`；扫块时发现父块 hash 不连续则回滚该区间重扫。
- 断点续扫：`sync_state(last_synced_block)` 单行表，重启从断点继续。

### 4.2 存储（表结构建议）

```sql
-- 逐笔成交（原始事实表）
CREATE TABLE trades (
  id BIGSERIAL PRIMARY KEY,
  token CHAR(42) NOT NULL,
  tx_hash CHAR(66) NOT NULL,
  log_index INT NOT NULL,
  block_number BIGINT NOT NULL,
  block_hash CHAR(66) NOT NULL,
  ts TIMESTAMPTZ NOT NULL,            -- 块时间
  side SMALLINT NOT NULL,             -- 0=buy 1=sell
  market SMALLINT NOT NULL,           -- 0=curve 1=dex
  maker CHAR(42) NOT NULL,
  bnb_amount NUMERIC(78,0) NOT NULL,  -- wei
  token_amount NUMERIC(78,0) NOT NULL,
  price NUMERIC(38,18) NOT NULL,      -- BNB/token
  UNIQUE (tx_hash, log_index)
);
CREATE INDEX idx_trades_token_ts ON trades (token, ts);

-- 预聚合 K 线（只存 1m，其余周期查询时聚合或物化视图）
CREATE TABLE candles_1m (
  token CHAR(42) NOT NULL,
  bucket TIMESTAMPTZ NOT NULL,        -- 对齐到分钟
  open NUMERIC(38,18), high NUMERIC(38,18),
  low NUMERIC(38,18), close NUMERIC(38,18),
  volume_token NUMERIC(78,0),         -- token 量
  volume_bnb NUMERIC(78,0),           -- BNB 量（wei）
  trade_count INT,
  PRIMARY KEY (token, bucket)
);
```

- 聚合规则：写 trade 时增量更新当前 1m 蜡烛；5m/15m/1h/4h/1d 由 1m roll-up（物化视图或查询时聚合均可）。
- **空窗补蜡烛**：无成交的周期返回 `open=high=low=close=上一根 close, volume=0`（可在查询层补，不必落库）。
- 首根蜡烛 open 取代币的曲线初始价（`vBnb0 / ySale` 派生，或第一笔成交价）。

## 5. 接口定义（前后端契约）

风格沿用现有 `/cbid/pp/v1/*`（见前端 `src/api/symbol`）。

### 5.1 历史 K 线

```
GET /cbid/pp/v1/kline?token=0x...&interval=1m|5m|15m|1h|4h|1d&from=<unix秒>&to=<unix秒>&limit=500
```

响应（字段与 lightweight-charts 对齐，价格 BNB 计价、字符串避免精度丢失）：

```json
{
  "code": 0,
  "data": [
    { "time": 1789000000, "open": "0.00001234", "high": "0.00001300",
      "low": "0.00001200", "close": "0.00001280",
      "volume": "123456.78", "volumeBnb": "1.523" }
  ]
}
```

约定：`time` 为该周期起始 unix 秒（UTC 对齐）；按 time 升序；`limit` 默认 500 上限 1000；分页用 `to` 游标向前翻。

### 5.2 最近成交

```
GET /cbid/pp/v1/trades?token=0x...&limit=50
```

```json
{ "code": 0, "data": [
  { "ts": 1789000012, "side": "buy", "market": "curve",
    "maker": "0xabc...", "price": "0.00001280",
    "tokenAmount": "10000", "bnbAmount": "0.128", "txHash": "0x..." }
] }
```

### 5.3 WebSocket 实时推送

```
wss://<host>/cbid/pp/v1/ws
```

订阅 / 推送消息：

```json
// 订阅
{ "op": "sub", "channel": "kline", "token": "0x...", "interval": "1m" }
{ "op": "sub", "channel": "trade", "token": "0x..." }

// 推送（kline：当前未收盘蜡烛全量，收盘时带 closed=true 再推一次）
{ "channel": "kline", "token": "0x...", "interval": "1m", "closed": false,
  "data": { "time": 1789000020, "open": "...", "high": "...", "low": "...", "close": "...", "volume": "..." } }

{ "channel": "trade", "token": "0x...",
  "data": { "ts": 1789000012, "side": "buy", "price": "...", "tokenAmount": "...", "bnbAmount": "...", "maker": "0x...", "txHash": "0x..." } }
```

**降级方案**：WS 未就绪前，前端每 5s 轮询 `GET /kline?limit=2` 取最新两根做 `series.update()`，接口先行即可联调。

## 6. 前端改造点（本仓库）

1. 新增 `src/api/kline/`（类式封装，参考 `src/api/symbol` 的 `SymbolApi` 模式）：`getKline(token, interval, from, to)`、`getTrades(token)` + hooks。
2. `src/pages/Trade/TradeHub/index.tsx`：删除 `buildMockCandles`，历史数据走 `getKline`，实时走 WS/轮询。
3. `src/pages/Trade/components/TradingViewChart`：
   - props 增加 `onVisibleRangeChange`（向前翻页加载更多历史）；
   - 暴露增量更新方法（`series.update(bar)`），避免整表 `setData` 重绘；
   - 周期切换按钮（复用现有 chartToolbar 样式）。
4. 毕业前后拼接：后端已在同一张表内连续输出（market 字段区分），前端无需特殊处理；仅在图上可选加一条「毕业」竖线标记（`Graduated` 时间戳，可从 symbol 详情接口带出）。
5. 计价切换（二期）：BNB/USD/市值三态按钮，USD=×bnbUsd，市值=×totalSupply。

## 7. 里程碑与分工

| 阶段 | 后端 | 前端 | 验收 |
| --- | --- | --- | --- |
| M1 历史 K 线 | indexer（扫块+落库+聚合）+ `GET /kline` `/trades` | api/kline 模块 + 图表接真数据 + 周期切换 | 测试网发币买卖，图表出现真实蜡烛 |
| M2 实时化 | WS 推送（或先轮询扛住） | series.update 增量刷新 + 成交流水列表 | 买入后 ≤3s 图表跳动 |
| M3 毕业衔接 | Graduated→pair 订阅、外盘 Swap 入库 | 毕业标记线 | 毕业前后 K 线连续无断档 |
| M4 计价扩展 | bnb_usd 采集 | BNB/USD/市值切换 | 三种视图数值正确 |

联调用例：① 新发币首笔 initialBuy 出首根蜡烛；② 连续买卖聚合正确（对照 curveSpotPrice）；③ 空窗 10 分钟补平蜡烛；④ 毕业交易后外盘价接续；⑤ 链重组不产生重复 trade（tx_hash+log_index 唯一约束）。

## 8. 自建 vs 第三方索引对比

| 方案 | 内盘（curve 阶段） | 外盘（DEX） | 实时性 | 成本/备注 |
| --- | --- | --- | --- | --- |
| 自建 indexer（推荐） | ✅ 唯一可行 | ✅ | WS 秒级 | 需维护节点/RPC 配额 |
| The Graph 子图 | ✅ 可写自定义 mapping | ✅ | 轮询为主，分钟级 | 免运维但实时性弱，托管服务收费 |
| Codex.io / Bitquery / Moralis | ❌ 不识别自定义曲线事件 | ✅ 现成 K 线 API | 好 | 按量付费；只能覆盖毕业后 |

> pump.fun / four.meme / flap 均为自建 indexer + 自有 WS 推送；内盘事件是自定义合约事件，第三方通用 DEX API 无法覆盖，故 **M1 自建 indexer 不可省**。

---
title: '2026-W51 GitHub 周报：Microsoft 亲自下场砍 harness，周榜与月榜零交集'
description: '2026-12-08 ~ 2026-12-14 的 GitHub 热榜与涨星盘点——周榜总涨星 96,465 较上期涨 53.9%，但周榜与月榜零交集说明是换榜换出来的；微软开源 FreeHand 把 harness 砍成一个 bash 工具，Infisical 给出 Agent Vault 凭证代理方案'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-14
---

# 2026-W51 GitHub 周报

📅 数据窗口：2026-12-08 ~ 2026-12-14 ｜ 来源：GitHub Trending 官方口径

> **TL;DR**：周榜 **19 条**，总涨星 **96,465**，比上期 62,697 **涨 53.9%**。但本期最硬的数据不是涨星，而是**周榜与月榜零交集**——没有一个仓库同时留在两个窗口，**换榜是彻底的**；同期月榜 257,709，较上期 **回落 1.0%**。**周榜在涨、月榜在平，这是注意力换手，不是需求增长。** AI 相关仍占周榜 **18 条、94,125 star、97.6%**。本期三件事：**一，Microsoft 亲自下场做 harness**——`microsoft/FreeHand` 把主流 harness 的「预设工具 + 规则提示词 + 自动压缩」全部拆掉，只留**一个 `bash` 工具 + 约 200 词运行时描述 + 模型自己管上下文**；**二，Agent 的凭证边界被重新设计**——`Infisical` 的 **Agent Vault** 让代理在网络边界才拿到真实凭证，「被 prompt 注入的 agent 没有密钥可泄」；`openworker` 用 NVIDIA OpenShell 容器沙箱；`FreeHand` 则明说自己**没有沙箱**；**三，工具接入分出两条路**——`sculta` 用 1.7 MB 纯 Rust 二进制重写 3D 建模，`OpenCLI` 用 170+ 站点适配器把任意网站变成 CLI。

## 一、本周热榜全表（19 个）

> 榜位按 **Trending 页面顺序**，**不等于涨星排名**——涨星排序见第三节。

| 榜位 | 仓库 | 本周涨星 | 总 star | 语言 | 一句话 |
| --- | --- | ---: | ---: | --- | --- |
| 1 | [magnitudedev/magnitude](https://github.com/magnitudedev/magnitude) | +8,800 | 19,117 | Rust | 跨 GPU / RAM / SSD 混合推理 |
| 2 | [RinDig/icm-architect](https://github.com/RinDig/icm-architect) | +5,251 | 12,059 | Python | 文件夹结构即 Agent 架构 |
| 3 | [langbot-app/LangBot](https://github.com/langbot-app/LangBot) | +4,981 | 24,504 | Python | 聊天软件里的多平台 Agent |
| 4 | [mksglu/context-mode](https://github.com/mksglu/context-mode) | +3,596 | 39,312 | JavaScript | 工具输出外置到上下文之外 |
| 5 | [jesdga95/basalt](https://github.com/jesdga95/basalt) | +3,397 | 6,847 | C++ | Blackwell 推理引擎 |
| 6 | [BitterSecurity/Decepticon](https://github.com/BitterSecurity/Decepticon) | +3,924 | 12,172 | Python | 自主红队攻击 Agent |
| 7 | [thesysdev/openui](https://github.com/thesysdev/openui) | +4,643 | 23,445 | TypeScript | Generative UI 开放标准 |
| 8 | [Niko1221/Strata](https://github.com/Niko1221/Strata) | +9,653 | 62,758 | C++ | 消费级硬件跑大模型 |
| 9 | [koala73/worldmonitor](https://github.com/koala73/worldmonitor) | +2,340 | 94,311 | TypeScript | 全球情报看板 + MCP（非 AI 核心） |
| 10 | [stablyai/orca](https://github.com/stablyai/orca) | **+19,830** | 180,390 | TypeScript | 自有订阅跑 bot 舰队 |
| 11 | [andrewyng/openworker](https://github.com/andrewyng/openworker) | +2,385 | 23,490 | Python | 桌面 Agent + harness SDK |
| 12 | [PurpleDoubleD/locally-uncensored](https://github.com/PurpleDoubleD/locally-uncensored) | +3,362 | 8,668 | TypeScript | 本地 AI 工作室 |
| 13 | [Infisical/infisical](https://github.com/Infisical/infisical) | +1,735 | 34,030 | TypeScript | Agent Vault 凭证代理 |
| 14 | [unslothai/unsloth](https://github.com/unslothai/unsloth) | +2,418 | 83,884 | Python | 本地跑与训 LLM |
| 15 | [jackwener/OpenCLI](https://github.com/jackwener/OpenCLI) | +1,483 | 33,354 | JavaScript | 把任意网站变成 CLI |
| 16 | [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | +4,664 | 140,227 | — | DESIGN.md 设计上下文 |
| 17 | [hindsightai/hindsight](https://github.com/hindsightai/hindsight) | +7,709 | 72,639 | Python | 会学习的 Agent 记忆 |
| 18 | [jundot/omlx](https://github.com/jundot/omlx) | +1,041 | 25,681 | Python | Apple Silicon 推理服务 |
| 19 | [tt-a1i/archify](https://github.com/tt-a1i/archify) | +5,253 | 109,755 | JavaScript | Agent Skill 出架构图与讲解页 |

> AI 相关 18 条，占周榜涨星 **97.6%**。唯一非 AI 核心条目是 `koala73/worldmonitor`（地缘政治看板）。**5 条是往期已深读过的老面孔**：`context-mode`（[W43](../2026-W43/context-mode.md)）、`openui`（[W50](../2026-W50/openui.md)）、`orca`（[W50](../2026-W50/orca.md)）、`awesome-design-md`（[W50](../2026-W50/awesome-design-md.md)）、`hindsight`（[W43](../2026-W43/hindsight.md)，本周已从 `vectorize-io` 改名到 `hindsightai`）。

## 二、本月热榜（`since=monthly`，按月涨星降序）

| # | 仓库 | 本月涨星 | 总 star | 涨星/存量比 | 方向 |
| --- | --- | ---: | ---: | ---: | --- |
| 1 | [pingdotgg/t3code](https://github.com/pingdotgg/t3code) | **+40,460** | 99,521 | 40.7% | 跨设备 harness |
| 2 | [BaaRai/ARTEX](https://github.com/BaaRai/ARTEX) | +37,476 | 40,513 | **92.5%** | 自主渗透测试系统 |
| 3 | [elementalsouls/Claude-BugHunter](https://github.com/elementalsouls/Claude-BugHunter) | +32,751 | 38,185 | **85.8%** | 猎捕 skill 包 |
| 4 | [obra/superpowers](https://github.com/obra/superpowers) | +24,211 | 337,413 | 7.2% | agentic skill 框架 |
| 5 | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | +16,915 | 84,184 | 20.1% | 社交搜索 skill |
| 6 | [HKUDS/CLI-Anything](https://github.com/HKUDS/CLI-Anything) | +14,691 | 73,308 | 20.0% | 全软件 Agent 化 |
| 7 | [anthropics/skills](https://github.com/anthropics/skills) | +14,288 | 207,818 | 6.9% | 官方 Skills |
| 8 | [jingyaogong/minimind](https://github.com/jingyaogong/minimind) | +11,869 | 76,838 | 15.4% | 两小时训 64M 模型 |
| 9 | [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | +11,037 | 16,508 | **66.9%** | 本地视频工具 |
| 10 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | +9,345 | 18,009 | **51.9%** | Stitch 的 skill 包 |
| 11 | [cursor/plugins](https://github.com/cursor/plugins) | +7,838 | 24,148 | 32.5% | 官方插件规范 |
| 12 | [backnotprop/plannotator](https://github.com/backnotprop/plannotator) | +7,153 | 17,350 | 41.2% | 人在环路工作台 |
| 13 | [tradermonty/claude-trading-skills](https://github.com/tradermonty/claude-trading-skills) | +7,007 | 10,910 | **64.2%** | 交易 skill |
| 14 | [p-e-w/heretic](https://github.com/p-e-w/heretic) | +6,723 | 47,038 | 14.3% | 免训练改权重 |
| 15 | [obsidianmd/obsidian-skills](https://github.com/obsidianmd/obsidian-skills) | +6,484 | 58,641 | 11.1% | Obsidian 官方 skill |
| 16 | [LadybirdBrowser/ladybird](https://github.com/LadybirdBrowser/ladybird) | +4,770 | 71,631 | 6.7% | 独立浏览器（非 AI） |
| 17 | [arjun988/blender-skills](https://github.com/arjun988/blender-skills) | +4,691 | 7,512 | **62.4%** | 94 个 Blender skill |

> AI 相关 16 条，合计 **252,939 star，占月榜涨星 257,709 的 98.1%**（上期 89.1%）。月榜总量较上期 260,292 **回落 1.0%**。**上期头部的 `superpowers`、`t3code`、`Claude-BugHunter`、`CLI-Anything`、`anthropics/skills` 全部仍在月榜，但一个都没进周榜**——这正是「零交集」的来源。

## 三、本周涨星 TOP10

| # | 仓库 | 本周涨星 | 总 star | 涨星/存量比 | 读法 |
| --- | --- | ---: | ---: | ---: | --- |
| 1 | [stablyai/orca](https://github.com/stablyai/orca) | **+19,830** | 180,390 | 11.0% | 绝对值第一，靠基数吸量 |
| 2 | [Niko1221/Strata](https://github.com/Niko1221/Strata) | +9,653 | 62,758 | 15.4% | 大项目持续放量 |
| 3 | [magnitudedev/magnitude](https://github.com/magnitudedev/magnitude) | +8,800 | 19,117 | **46.0%** | 新项目爆发 |
| 4 | [hindsightai/hindsight](https://github.com/hindsightai/hindsight) | +7,709 | 72,639 | 10.6% | 老项目持续吸量 |
| 5 | [tt-a1i/archify](https://github.com/tt-a1i/archify) | +5,253 | 109,755 | 4.8% | 靠基数吸量 |
| 6 | [RinDig/icm-architect](https://github.com/RinDig/icm-architect) | +5,251 | 12,059 | **43.5%** | 新项目爆发 |
| 7 | [langbot-app/LangBot](https://github.com/langbot-app/LangBot) | +4,981 | 24,504 | 20.3% | 稳定放量 |
| 8 | [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | +4,664 | 140,227 | 3.3% | 靠基数吸量 |
| 9 | [thesysdev/openui](https://github.com/thesysdev/openui) | +4,643 | 23,445 | 19.8% | 稳定放量 |
| 10 | [BitterSecurity/Decepticon](https://github.com/BitterSecurity/Decepticon) | +3,924 | 12,172 | **32.2%** | 新项目爆发 |

## 四、新锐仓库（近 30 天新建，按 star 排序）

| # | 仓库 | star | 存活天数 | 最近提交 | 方向 |
| --- | --- | ---: | ---: | --- | --- |
| 1 | [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta) | 23,998 | 11 | 2026-12-13 | **纯 Rust 重写 headless 3D** |
| 2 | [larpcity/larp](https://github.com/larpcity/larp) | 16,775 | 8 | — | Xbox 兼容层（非 AI） |
| 3 | [erkamyaman/rust-anything](https://github.com/erkamyaman/rust-anything) | 16,583 | 27 | — | Rust 迁移闸门 |
| 4 | [tiann/iDroid](https://github.com/tiann/iDroid) | 11,768 | 4 | — | 跨系统应用虚拟化（非 AI） |
| 5 | [microsoft/FreeHand](https://github.com/microsoft/FreeHand) | 11,426 | 26 | 2026-12-14 | **微软的极简 harness** |
| 6 | [4lwayz/portwatch-vi](https://github.com/4lwayz/portwatch-vi) | 9,210 | 22 | — | GTA VI 追踪（非 AI） |
| 7 | [nvdriver/nvdriver](https://github.com/nvdriver/nvdriver) | 8,626 | 16 | — | 无描述（非 AI） |
| 8 | [skuza-oss/vodka](https://github.com/skuza-oss/vodka) | 8,445 | 7 | — | D3D12 兼容层（非 AI） |
| 9 | [Hut-hzf/ung220z-tool](https://github.com/Hut-hzf/ung220z-tool) | 8,299 | 28 | — | 路由器凭据提取 |
| 10 | [alesha-pro/llm.asm](https://github.com/alesha-pro/llm.asm) | 7,609 | 18 | — | 裸金属跑 35B MoE |
| 11 | [EL4CTEO/fast-anything](https://github.com/EL4CTEO/fast-anything) | 7,496 | 22 | — | 只重写慢的 5% |
| 12 | [krisgfx9/Wireless-Device-Battery-Monitor](https://github.com/krisgfx9/Wireless-Device-Battery-Monitor) | 7,367 | 27 | — | 电量托盘（非 AI） |
| 13 | [mxhm11cr/WSM](https://github.com/mxhm11cr/WSM) | 7,344 | 11 | — | Win 跑 macOS（非 AI） |
| 14 | [HKUDS/Game-Anything](https://github.com/HKUDS/Game-Anything) | 7,109 | 7 | — | Agent 化的游戏生成 |
| 15 | [DeadInternetStudios/100x-engineer-skill](https://github.com/DeadInternetStudios/100x-engineer-skill) | 6,860 | 20 | — | 形式化验证 skill |
| 16 | [nexu-io/opengame](https://github.com/nexu-io/opengame) | 6,847 | 18 | — | 本地 Agent 游戏工作室 |
| 17 | [AFK-surf/xnulinux](https://github.com/AFK-surf/xnulinux) | 6,515 | 23 | — | XNU 内核模块（非 AI） |
| 18 | [WhiteBr1ck/agy-powertools](https://github.com/WhiteBr1ck/agy-powertools) | 6,402 | 27 | — | Antigravity 增强插件 |
| 19 | [51bodila/all-uncensored-ai](https://github.com/51bodila/all-uncensored-ai) | 6,328 | 3 | — | 本地无审查模型 |
| 20 | [gary23w/f-ck_data_brokers](https://github.com/gary23w/f-ck_data_brokers) | 6,291 | 17 | — | 数据退订 + MCP |
| 21 | [INK-Q/agy-fast](https://github.com/INK-Q/agy-fast) | 5,584 | 24 | 2026-12-13 | **Antigravity 上下文加速插件** |
| 22 | [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) | 5,580 | 27 | — | 视觉主题（非 AI） |
| 23 | [Reukix/Reloc](https://github.com/Reukix/Reloc) | 5,447 | 18 | — | 定位模拟（非 AI） |
| 24 | [rokartur/rscode](https://github.com/rokartur/rscode) | 5,271 | 18 | — | Rust 重写 VS Code（非 AI） |
| 25 | [baidu/Unlimited-SVG](https://github.com/baidu/Unlimited-SVG) | 5,121 | 19 | — | 视觉转 SVG |

> 25 条合计 **218,301 star**，AI 相关 13 条、117,654 star，**占 53.9%**（上期 46.6%，回升 7.3 个百分点）。榜内出现两个明确信号：`sculta` **11 天 23,998 star**、开局即霸榜第一；`microsoft/FreeHand` **26 天 11,426 star**，排到第 5。

## 五、本周判断

1. **周榜涨 53.9% 仍然是「换榜」造出来的，本期证据比上期更硬。** 周榜总涨星 62,697 → 96,465（**+53.9%**），但**周榜与月榜零交集**——上期月榜的 5 个主力（`superpowers`、`t3code`、`Claude-BugHunter`、`CLI-Anything`、`anthropics/skills`）**一个都没进本周周榜**；同期月榜 260,292 → 257,709（**-1.0%**）。**判断：Trending 的换榜机制每期都会制造「暴涨」假象**，单周总量根本不是趋势指标——看趋势必须叠三周周榜，或直接看月榜。

2. **Microsoft 亲自下场做 harness，方向是「减法」而不是「加法」。** `microsoft/FreeHand`（Python，MIT，26 天 11,426 star）把主流 harness 的四层预设全部拆掉：策略层的规则与工作流提示词、执行层的几十个预设计工具、固定超时、阈值自动压缩——Freehand 的形态是**约 200 词纯描述性运行时提示 + 一个 `bash` 工具（超时由模型自定）+ 模型在运行时自己裁剪历史**，任务开始前模型只看到约 0.35K token 和一个工具。README 自称在 5 个 benchmark × 3 个模型家族共 11 个设置里「每次得分最高、成本最低」，对第一方 harness 高 5.1 分、成本低 45%。**关键反向数据它自己写清楚了**：换成 GPT-6 Sol / Claude Sonnet 5.5 / DeepSeek V4.1 Flash 等弱模型时**顺序反转**。**判断：harness 前沿正从「编排模型」转向「把控制权还给模型」，但前提是前沿模型。** 对内部平台的直接启示：**harness 应按模型档位分策略**。

3. **Agent 的凭证边界被重画成三种形态，边界外移是共识。** `Infisical` 的 **Agent Vault** 让 Agent 通过代理发请求，**真实凭证在网络边界才被附加**——官方原话是「一个被 prompt 注入的 agent 没有密钥可泄」，凭证从「进上下文」变成「不进上下文」；`openworker` 走容器路线：每个 Agent 一个 Linux 容器，只挂载本次会话的目录，无密钥、无其他文件，网络走白名单；`FreeHand` 则是**第三条路**：明说「Alpha，**没有沙箱**，命令以你的权限运行，也不会有任何确认」。**判断：Agent 运行时安全正从「一个沙箱方案」分裂成「凭证代理 / 容器隔离 / 明确不管」三条路线**，但三者共享同一个内核认知：**危险的不是模型，是模型能碰到什么**。对内部平台而言，跨信任边界集成时，凭证不该进入 Agent 的可达范围——这条与 A2A 场景下的最小权限原则一致。

4. **工具接入分成「专用窄接口」与「通用适配器」两派，本期两派同时放量。** 窄接口派：`sculta` 用 **1.7 MB 纯 Rust 二进制**重写 headless Blender 的建模 / 布尔 / 预览工作流，README 给的对比是冷启动评测加 GLB 导出从 1,306.8 ms 降到 **15.3 ms**、12 模型完成 token 少 3.49 倍、通过率从 79.1% 提到 95.5%–100%、MCP schema 只占 900 个 `o200k` token，**11 天 23,998 star**。通用适配器派：`OpenCLI` 把任意网站变成 CLI，带 **170+ 内置站点适配器**，走**已登录的 Chrome**，零 cookie 导出、零内置 LLM token 开销，并把命令契约固化成 `{ ok, data }` / `{ ok, error: { code, message, hint } }` 的 JSON。**判断：「窄接口换成功率」与「适配器换覆盖面」是两条都成立的路，但只有窄接口派能压住 token 与 schema 预算**。`sculta` 的作者在 W50 已用 `forma` 做过同一件事（[W50 深读](../2026-W50/forma.md)），**这是连续两周的同一模式，不是偶发**。

5. **Skill 生态在做减法：从「堆工具」转向「削上下文」。** `icm-architect` 的命题是**用文件夹结构替代编排代码**——编号文件夹承载时序、层级承载上下文作用域、纯 markdown 承载状态，主张「一个 agent 读对文件就能干出多 agent 框架的活」，并给了一套验证法：每步以 **check** 收尾、用 **walk test**（一个无记忆的 agent 只能靠文件定位、执行、汇报状态）验收；`agy-fast` 则把 Antigravity 里高频的搜索 / 大文件符号大纲 / 多文件编辑 / 构建测试**合并成 5 个批量 MCP 工具**，官方口径是每 10 次动作 **LLM 轮次 -33.7%、计费配额 -31.5%、工具返回上传 -39.7%**。**判断：Skill 与插件的竞争点正从「功能多少」移到「每次调用省多少上下文」**——这和 [context-mode](../2026-W43/context-mode.md) 把工具输出挪出上下文窗口是同一条路线，说明上下文预算已经是独立的产品指标。

## 六、数据口径与局限

- 涨星数一律用 **GitHub Trending 官方口径**（页面自带 stars this week / this month）。
- **GitHub REST 的 `/stargazers` 接口已全量下线**，无法自算任意窗口的精确涨星。
- **Trending 每页只有 15 条**（GitHub 已从 25 下调），本期页面给出 **19 条**——**不等于「Top 19 之外没有更多」**。
- **OSS Insight 等第三方 star 历史数据自 2026-05 起官方标注严重降级**，仅作趋势下界参考；本期未采用。
- 「涨星/存量比」区分「新项目爆发」与「大项目持续吸量」，对新项目天然偏高；榜位是页面顺序而非涨星排名。
- **周榜与月榜零交集**（上期有 5 个），已用两批原始数据逐条比对确认。
- 深读数据由 `gh api` 复核：`releases/latest`、仓库元数据（license / topics / 创建时间 / 最近提交）均来自 REST API。
- **需标注的异常**：`icm-architect` **最近提交停在 2026-10-24**、**无 release**、**无 topics**，本周仍涨 5,251 star（存量比 43.5%）——**纯流量驱动而非开发驱动**；`microsoft/FreeHand` **无 release**（桌面版未签名，README 要求手动 `xattr -cr` 清隔离属性）；`andrewyng/openworker` 最新 release 仍是 **v0.3.1（2026-10-05）**，push 活跃但两个月未发版，open issue **506**；`Infisical` license 为 **`NOASSERTION`**（README 自称 MIT）；`magnitudedev/magnitude` 与 `andrewyng/openworker` 均**无 topics**；`awesome-design-md` 是纯 Markdown 仓库，Trending 未给语言标签。
- **采集脚本环境注意**：`gh_weekly.py` 依赖 `gh` CLI 在 `PATH` 中。本次首次执行时 `gh` 不在 `PATH`（`metadata` 36 条全部 `metadata fetch failed`、`rising_new_repos` 为空），补上 `/opt/homebrew/bin` 后重跑才拿到完整数据——**是脚本可移植性问题，不是 GitHub 侧限流**。

## 下一步

- 按深读展开，或挑感兴趣的看
- 想看协议侧动向 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)
- 想对比上期 → [2026-W50 周报](../2026-W50/index.md)

## 如果你想

- 想知道这些 Agent Skill 怎么组织 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)
- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)
- 想看 Agent 平台怎么承载 → [Agent 平台架构](../../../ai-harness/agent-platform/index.md)

## 本期深读

| 仓库 | 方向 |
| --- | --- |
| [microsoft/FreeHand](./freehand.md) | 微软的极简 harness：一个 bash 工具 |
| [INK-Q/agy-fast](./agy-fast.md) | 把上下文开销压下来的 Antigravity 插件 |
| [wrong-nebula/sculta](./sculta.md) | 1.7 MB 纯 Rust 重写 headless 3D |
| [RinDig/icm-architect](./icm-architect.md) | 文件夹结构即 Agent 架构 |
| [tt-a1i/archify](./archify.md) | 用 Agent Skill 生成架构图与讲解页 |
| [andrewyng/openworker](./openworker.md) | 桌面 Agent 与四层治理架构 |
| [Infisical/infisical](./infisical.md) | Agent Vault：凭证不进入上下文 |
| [jackwener/OpenCLI](./opencli.md) | 把任意网站变成 Agent 的 CLI |
| [langbot-app/LangBot](./langbot.md) | 聊天软件里的多平台 Agent |
| [magnitudedev/magnitude](./magnitude.md) | 跨 GPU / RAM / SSD 的本地混合推理 |

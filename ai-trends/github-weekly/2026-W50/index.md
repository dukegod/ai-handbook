---
title: '2026-W50 GitHub 周报：周榜涨星翻倍但 13/15 是新面孔，Anthropic 把形式化证明送上榜首'
description: '2026-12-01 ~ 2026-12-07 的 GitHub 热榜与涨星盘点——周榜总涨星 62,697 较上期涨 137.0%，但 15 条里 13 条是新面孔，月榜同期反而回落 30.1%；Anthropic 的 Lean 4 形式化证明库 formal-math 空降榜首，stablyai/orca 用自有订阅跑 bot 舰队单周涨 15,240'
audience: intermediate
difficulty: 🟡
status: published
lastUpdated: 2026-12-07
---

# 2026-W50 GitHub 周报

📅 数据窗口：2026-12-01 ~ 2026-12-07 ｜ 来源：GitHub Trending 官方口径

> **TL;DR**：周榜 **15 条满额**，总涨星 **62,697**，比上期 26,449 **涨 137.0%**——但这个「翻倍」是**换榜换出来的**：15 条里 **13 条是新面孔**，只有 `last30days-skill` 和 `stitch-skills` 留在榜上。AI 相关仍占 **14 条、61,973 star，98.8%**（上期 94.6%）。本期三件事：**一，Anthropic 官方仓库 `formal-math` 空降周榜第一**——不是又一个 agent 框架，而是 6 个 Lean 4 机器可验证的形式化证明；**二，Agent 运行时分化出两个坐标系**——`stablyai/orca` 用你自己的订阅跑 bot 舰队（周涨 15,240，全榜第一），`yc-software/qm` 做团队级多人 harness；**三，「上下文」开始被写成契约**——`awesome-design-md` 用 134 份 `DESIGN.md`、`cursor/plugins` 用 `.cursor-plugin/plugin.json`、`thesysdev/openui` 用 OpenUI Lang。反向信号也值得记：月榜总量 **回落 30.1%**。

## 一、本周热榜全表（15 个）

> 榜位按 **Trending 页面顺序**，**不等于涨星排名**——涨星排序见第三节。

| 榜位 | 仓库 | 本周涨星 | 总 star | 语言 | 一句话 |
| --- | --- | ---: | ---: | --- | --- |
| 1 | [anthropics/formal-math](https://github.com/anthropics/formal-math) | +949 | 2,166 | Lean | 官方机器可验证证明 |
| 2 | [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | +5,939 | 136,170 | — | 134 份设计上下文 |
| 3 | [p-e-w/heretic](https://github.com/p-e-w/heretic) | +2,057 | 46,139 | Python | 免训练改权重 |
| 4 | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | +4,233 | 81,604 | Python | 跨源社交搜索 |
| 5 | [zhouxiaoka/autoclip](https://github.com/zhouxiaoka/autoclip) | +4,162 | 22,819 | Python | 本地剪辑 + MCP |
| 6 | [stablyai/orca](https://github.com/stablyai/orca) | **+15,240** | 161,485 | TypeScript | 自有订阅跑 bot 舰队 |
| 7 | [thesysdev/openui](https://github.com/thesysdev/openui) | +3,232 | 19,744 | TypeScript | Generative UI 标准 |
| 8 | [elementalsouls/Claude-BugHunter](https://github.com/elementalsouls/Claude-BugHunter) | +7,983 | 36,045 | Python | 85 个猎捕 skill |
| 9 | [kunkundi/crossdesk](https://github.com/kunkundi/crossdesk) | +2,822 | 12,196 | C++ | 远程桌面 + MCP |
| 10 | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | +4,658 | 80,070 | HTML | 54 种图表 skill |
| 11 | [obra/superpowers](https://github.com/obra/superpowers) | +5,642 | 334,098 | Shell | agentic skill 框架 |
| 12 | [yc-software/qm](https://github.com/yc-software/qm) | +405 | 16,456 | TypeScript | 团队多人 harness |
| 13 | [cursor/plugins](https://github.com/cursor/plugins) | +1,798 | 22,186 | TypeScript | 官方插件规范 |
| 14 | [bitcoin/bitcoin](https://github.com/bitcoin/bitcoin) | +724 | 91,877 | C++ | Bitcoin Core（非 AI） |
| 15 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | +2,853 | 17,048 | TypeScript | Stitch 的 skill 库 |

> AI 相关 14 条，占周榜涨星 **98.8%**（上期 94.6%）。**新进榜 13 条**：`formal-math`、`awesome-design-md`、`heretic`、`autoclip`、`orca`、`openui`、`Claude-BugHunter`、`crossdesk`、`diagram-design`、`superpowers`、`qm`、`cursor/plugins`、`bitcoin/bitcoin`。唯一非 AI 条目是 `bitcoin/bitcoin`。

## 二、本月热榜（`since=monthly`，按月涨星降序）

| # | 仓库 | 本月涨星 | 总 star | 涨星/存量比 | 方向 |
| --- | --- | ---: | ---: | ---: | --- |
| 1 | [pingdotgg/t3code](https://github.com/pingdotgg/t3code) | **+42,374** | 91,577 | 46.3% | 跨设备 harness |
| 2 | [elementalsouls/Claude-BugHunter](https://github.com/elementalsouls/Claude-BugHunter) | **+30,664** | 36,045 | **85.1%** | 猎捕 skill 包 |
| 3 | [obra/superpowers](https://github.com/obra/superpowers) | +24,444 | 334,098 | 7.3% | skill 框架 |
| 4 | [sherlock-project/sherlock](https://github.com/sherlock-project/sherlock) | +24,249 | 121,716 | 19.9% | 查社交账号（非 AI） |
| 5 | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | +18,721 | 67,966 | 27.5% | 反 AI 味设计 |
| 6 | [anthropics/skills](https://github.com/anthropics/skills) | +17,647 | 205,271 | 8.6% | 官方 Skills |
| 7 | [milind-soni/OpenMausBot](https://github.com/milind-soni/OpenMausBot) | +16,838 | 31,099 | **54.1%** | 带虚拟机的 bot |
| 8 | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | +14,858 | 81,604 | 18.2% | 社交搜索 skill |
| 9 | [HKUDS/CLI-Anything](https://github.com/HKUDS/CLI-Anything) | +13,363 | 71,588 | 18.7% | 全软件 Agent 化 |
| 10 | [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | +10,064 | 14,831 | **67.9%** | 本地视频工具 |
| 11 | [ZhuLinsen/daily_stock_analysis](https://github.com/ZhuLinsen/daily_stock_analysis) | +9,048 | 76,500 | 11.8% | 股票分析系统 |
| 12 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | +8,309 | 17,048 | 48.7% | Stitch skill 包 |
| 13 | [backnotprop/plannotator](https://github.com/backnotprop/plannotator) | +6,904 | 16,770 | 41.2% | 人在环路工作台 |
| 14 | [p-e-w/heretic](https://github.com/p-e-w/heretic) | +6,385 | 46,139 | 13.8% | 模型去审查 |
| 15 | [tradermonty/claude-trading-skills](https://github.com/tradermonty/claude-trading-skills) | +6,372 | 10,109 | **63.0%** | 交易 skill |
| 16 | [obsidianmd/obsidian-skills](https://github.com/obsidianmd/obsidian-skills) | +5,952 | 56,909 | 10.5% | Obsidian 官方 skill |
| 17 | [LadybirdBrowser/ladybird](https://github.com/LadybirdBrowser/ladybird) | +4,100 | 70,828 | 5.8% | 独立浏览器（非 AI） |

> AI 相关 15 条，合计 **231,943 star，占月榜涨星 260,292 的 89.1%**（上期 93.5%）。月榜总量比上期 372,438 **回落 30.1%**——**周榜暴涨、月榜回落，两个窗口方向相反**。

## 三、本周涨星 TOP10

| # | 仓库 | 本周涨星 | 总 star | 涨星/存量比 | 读法 |
| --- | --- | ---: | ---: | ---: | --- |
| 1 | [stablyai/orca](https://github.com/stablyai/orca) | **+15,240** | 161,485 | 9.4% | 绝对值第一 |
| 2 | [elementalsouls/Claude-BugHunter](https://github.com/elementalsouls/Claude-BugHunter) | +7,983 | 36,045 | **22.1%** | 新项目放量 |
| 3 | [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | +5,939 | 136,170 | 4.4% | 大项目吸量 |
| 4 | [obra/superpowers](https://github.com/obra/superpowers) | +5,642 | 334,098 | 1.7% | 靠基数吸量 |
| 5 | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | +4,658 | 80,070 | 5.8% | 稳定放量 |
| 6 | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | +4,233 | 81,604 | 5.2% | 唯一留存常客 |
| 7 | [zhouxiaoka/autoclip](https://github.com/zhouxiaoka/autoclip) | +4,162 | 22,819 | **18.2%** | 新项目放量 |
| 8 | [thesysdev/openui](https://github.com/thesysdev/openui) | +3,232 | 19,744 | **16.4%** | 新项目放量 |
| 9 | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | +2,853 | 17,048 | **16.7%** | 新项目放量 |
| 10 | [kunkundi/crossdesk](https://github.com/kunkundi/crossdesk) | +2,822 | 12,196 | **23.1%** | 新项目放量 |

## 四、新锐仓库（近 30 天新建，按 star 排序）

| # | 仓库 | star | 存活天数 | 最近提交 | 方向 |
| --- | --- | ---: | ---: | --- | --- |
| 1 | [erkamyaman/rust-anything](https://github.com/erkamyaman/rust-anything) | 14,781 | 20 | 2026-12-07 | Rust 迁移闸门 |
| 2 | [wrong-nebula/forma](https://github.com/wrong-nebula/forma) | 11,778 | **4** | 2026-12-07 | **重写 headless Blender** |
| 3 | [huami1314/GestaltX](https://github.com/huami1314/GestaltX) | 9,398 | 28 | 2026-12-03 | iOS 编辑器（非 AI） |
| 4 | [4lwayz/portwatch-vi](https://github.com/4lwayz/portwatch-vi) | 8,723 | 15 | 2026-12-07 | GTA VI 追踪（非 AI） |
| 5 | [Hut-hzf/ung220z-tool](https://github.com/Hut-hzf/ung220z-tool) | 7,508 | 21 | 2026-11-29 | 路由器凭据提取 |
| 6 | [nvdriver/nvdriver](https://github.com/nvdriver/nvdriver) | 7,410 | 9 | 2026-12-07 | 无描述（非 AI） |
| 7 | [larpcity/larp](https://github.com/larpcity/larp) | 6,933 | **1** | 2026-12-07 | Xbox 兼容层（非 AI） |
| 8 | [EL4CTEO/fast-anything](https://github.com/EL4CTEO/fast-anything) | 6,865 | 15 | 2026-12-05 | **只重写慢的 5%** |
| 9 | [pithings/unkernel](https://github.com/pithings/unkernel) | 6,673 | 24 | 2026-12-07 | 内核编译到 WASM |
| 10 | [krisgfx9/Wireless-Device-Battery-Monitor](https://github.com/krisgfx9/Wireless-Device-Battery-Monitor) | 6,472 | 20 | 2026-12-06 | 电量托盘（非 AI） |
| 11 | [alesha-pro/llm.asm](https://github.com/alesha-pro/llm.asm) | 6,469 | 12 | 2026-12-06 | **裸金属跑 35B MoE** |
| 12 | [simplexai-labs/linger](https://github.com/simplexai-labs/linger) | 6,321 | 27 | 2026-12-07 | 本地个人 Agent |
| 13 | [Eynnzerr/TelemetryCleaner](https://github.com/Eynnzerr/TelemetryCleaner) | 6,087 | 26 | 2026-12-02 | 安卓隐私清除（非 AI） |
| 14 | [nexu-io/opengame](https://github.com/nexu-io/opengame) | 5,921 | 11 | 2026-12-07 | **22 个 agent 的游戏工作室** |
| 15 | [AFK-surf/xnulinux](https://github.com/AFK-surf/xnulinux) | 5,852 | 16 | 2026-12-06 | XNU 内核模块（非 AI） |
| 16 | [deepseek-ai/chat-demo](https://github.com/deepseek-ai/chat-demo) | 5,681 | 24 | 2026-11-24 | 官方示例仓库 |
| 17 | [XinaTian/MROffice](https://github.com/XinaTian/MROffice) | 5,093 | 26 | 2026-12-07 | Office 编辑器 + MCP |
| 18 | [WhiteBr1ck/agy-powertools](https://github.com/WhiteBr1ck/agy-powertools) | 5,061 | 20 | 2026-12-06 | Antigravity 增强插件 |
| 19 | [Reukix/Reloc](https://github.com/Reukix/Reloc) | 5,016 | 11 | 2026-11-30 | 定位模拟（非 AI） |
| 20 | [ZiChuanLan/freebie-radar](https://github.com/ZiChuanLan/freebie-radar) | 4,971 | 24 | 2026-12-07 | 白嫖资源聚合 |
| 21 | [DeadInternetStudios/100x-engineer-skill](https://github.com/DeadInternetStudios/100x-engineer-skill) | 4,963 | 13 | 2026-12-06 | 形式化验证 skill |
| 22 | [gary23w/f-ck_data_brokers](https://github.com/gary23w/f-ck_data_brokers) | 4,862 | 10 | 2026-12-06 | 数据退订 + MCP |
| 23 | [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) | 4,843 | 20 | 2026-12-07 | 视觉主题（非 AI） |
| 24 | [mxhm11cr/WSM](https://github.com/mxhm11cr/WSM) | 4,658 | **4** | 2026-12-06 | Win 跑 macOS（非 AI） |
| 25 | [jhaizhou-ops/S2Arm](https://github.com/jhaizhou-ops/S2Arm) | 4,628 | 29 | 2026-12-07 | 游戏移植（非 AI） |

> 25 条合计 **166,967 star**，AI 相关 11 条、77,795 star，**占 46.6%**（上期 41.2%）。上期「GTA VI 跑 PC」占掉新锐榜，本期这类非 AI 项目退到第 3、4、7 位，**AI 占比回升 5.4 个百分点**。

## 五、本周判断

1. **周榜涨 137% 是「换榜」造出来的，不是生态升温。** 周榜总涨星 26,449 → 62,697（**+137.0%**），但 **13/15 是新面孔**，`plannotator`、`nod`、`ag-ui`、`obsidian-skills`、`ffmpeg-skill` 等上期主力**全部掉榜**；同期月榜 372,438 → 260,292（**-30.1%**）。**判断：Trending 的换榜机制本身就会制造「暴涨」假象**——单周总量不是趋势指标，看趋势要叠三周周榜或看月榜。本期最可靠的结论是「注意力在换手」，不是「需求在增长」。

2. **Anthropic 官方把「机器可验证的证明」推上榜首，能力评测范式在变。** `anthropics/formal-math` 空降周榜第一（Lean 4，Apache-2.0，涨星/存量 **43.8%**），6 个自包含项目对应 2026 年的硬骨头：Riemann zeta 函数零点、3SUM 与 APSP 亚二次算法、**ETH 的反驳**、**VP ≠ VNP**、格密码学量子算法、不变子空间问题。仓库按 **Palomar registry** 竞赛模板组织，CI 判过的标准是 **`lake build` 通过且受信 comparator 之外无 `sorry`**，再由独立 `nanoda` 内核 + `landrun` 沙箱交叉验证。**判断：模型能力评测正从「跑 benchmark 看分数」迁到「给出可复现的机器验证器」**。**对内部平台的启示**：任何「模型能不能做 X」的验收，都可以往「有没有独立验证器」上收，而不是靠人工抽检。

3. **Agent 运行时分化出两个坐标系：个人多 bot 舰队 vs 组织多 scope。** `stablyai/orca` 周涨 **15,240**（全榜第一），用**你自己的** Claude Code / Codex 订阅跑一支 bot 舰队——从 Slack / Linear / GitHub 派活，coordinator 把大任务拆给各自 worktree 里的 worker agent。`yc-software/qm` 走另一条路：**团队级多人 harness**，每人、每个房间各有独立的记忆、文件、权限、cron、web app 与持久沙箱，安全姿态三档（Strict 全审批 / Auto 默认禁内网 / Dangerous 无闸门）。**判断：agent 正从「一个 CLI 助手」变成「有身份、有权限边界、有常驻实例的组织成员」**。内部平台必须先想清楚站哪一边，再决定运行时要不要按「主体」而不是按「会话」切分。`orca` 11,494 个 open issue（6,741 真 issue + 4,753 PR，抽查均为真实用户反馈）说明它已在承载生产负载。

4. **「上下文」正在从自然语言退化成有 schema 的文件与协议。** `awesome-design-md` 收 **134 份** `DESIGN.md`，扩展成 9 个固定段落（含反模式与给 agent 的提示）；`cursor/plugins` 用 `.cursor-plugin/plugin.json` 把插件目录结构钉死，官方 + 第三方条目 **234 个**；`thesysdev/openui` 走第三种形态——**OpenUI Lang** 让模型直接流式输出 UI 结构，**比 JSON 少用最多 67% token**。**判断：Agent 的「上下文装配」正变成有版本、有格式、有校验的契约**——这跟 MCP 的工具接入、A2A 的跨系统协议是同一条路：把能力从提示词里挖出来，写成机器可校验的接口。

5. **「为 Agent 重写专用工具链」的窗口打开了，但收益数字要打折看。** `wrong-nebula/forma` 把 headless Blender 的 953 MB `bpy` 栈换成 **~1.7 MB** 的纯 Rust 二进制：冷启动评测 + GLB 导出从 1,306.8 ms 降到 **15.3 ms**，12 模型总 token 从 294,661 降到 84,551，**通过率从 79.1% 提到 95.5%–100%**，MCP 工具 schema 只占 900 个 `o200k` token——**4 天 11,778 star**。`alesha-pro/llm.asm` 更极端：UEFI Ring-0 裸金属，零 Linux / 零 CUDA / 零驱动 / 零 libc，手写 **26,641** 条 Ampere SASS 指令槽，单张 RTX 3090 上跑 `Qwen4-35B-A3B`，64K 上下文占 22,398 MiB，**145–150 tok/s**。**判断：为 agent 优化的专用工具链确实能换到数量级的收益**，但 star 数不等于可维护性——`forma` 的 README 写 ~1.7 MB，description 写 1.2 MB，本身就对不上；这类项目应按「能否复现它声称的基准」评估，而不是按 star。

## 六、数据口径与局限

- 涨星数一律用 **GitHub Trending 官方口径**（页面自带 stars this week / this month）。
- **GitHub REST 的 `/stargazers` 接口已全量下线**，无法自算任意窗口的精确涨星。
- **Trending 每页只有 15 条**（GitHub 已从 25 下调），本周周榜正好满额——**不等于「Top 15 之外没有更多」**。
- **OSS Insight 等第三方 star 历史数据自 2026-05 起官方标注严重降级**，仅作趋势下界参考；本期未采用。
- 「涨星/存量比」区分「新项目爆发」与「大项目持续吸量」，对新项目天然偏高；榜位是页面顺序而非涨星排名。
- 周榜与月榜同时在榜的有 5 个；深读数据由 `gh api` 复核。
- **需标注的异常**：`orca` open issue **11,494**（6,741 + 4,753），抽查为真实反馈非灌水；`qm` **1,197**（376 + 821），本周只涨 **405** star、存量 16,456，**存量大但本周不走量**；`Claude-BugHunter` 最新 release 仍是 **v2.1（2026-06-05）**，6 个月未发版而仓库仍在 push，月榜涨星/存量比 **85.1%**；`cursor/plugins` **无 LICENSE**、`crossdesk` license 为 `NOASSERTION`；`formal-math` 无 topics 无 release，`lattices/` 未提交 Palomar；`forma` description 写 1.2 MB 而 README 写 ~1.7 MB，**不一致**；`superpowers` 提交停在 **2026-11-28**；`awesome-design-md` 是纯 Markdown 仓库，Trending 未给语言标签。

## 下一步

- 按深读展开，或挑感兴趣的看
- 想看协议侧动向 → [A2A 协议行业深度调研](../../industry/a2a-protocol.md)
- 想对比上期 → [2026-W49 周报](../2026-W49/index.md)

## 如果你想

- 想知道这些 Agent Skill 怎么组织 → [AI Native 方法论](../../../ai-harness/index.md)
- 想看可复用组件 → [开源项目推荐](../../research-highlights/open-source.md)
- 想看工具链横评 → [AI 工具全景](../../../ai-coding/tools/overview.md)

## 本期深读

| 仓库 | 方向 |
| --- | --- |
| [anthropics/formal-math](./formal-math.md) | 机器可验证的形式化证明 |
| [stablyai/orca](./orca.md) | 用自有订阅跑 bot 舰队 |
| [yc-software/qm](./qm.md) | 团队级多人 agent harness |
| [elementalsouls/Claude-BugHunter](./claude-bughunter.md) | 85 个漏洞猎捕 skill |
| [thesysdev/openui](./openui.md) | Generative UI 开放标准 |
| [cursor/plugins](./plugins.md) | 官方插件规范与插件库 |
| [VoltAgent/awesome-design-md](./awesome-design-md.md) | DESIGN.md 设计上下文 |
| [wrong-nebula/forma](./forma.md) | 纯 Rust 重写 headless Blender |
| [alesha-pro/llm.asm](./llm-asm.md) | 裸金属 UEFI 上的 35B MoE |
| [nexu-io/opengame](./opengame.md) | 22 个本地 agent 的游戏工作室 |
